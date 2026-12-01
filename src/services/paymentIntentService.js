const crypto = require('crypto');
const db = require('../config/db');
const cart = require('./cartService');
const users = require('./users');
const { calculateTotals } = require('./pricing');
const { cleanText, isUuid } = require('./validation');
const { sendOrderConfirmation } = require('./mailer');

const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };

async function expirePending(client) {
  const { rows } = await client.query(
    `SELECT id,user_id,discount_id,points_reserved FROM payment_intents
     WHERE status='pending' AND expires_at<=NOW() FOR UPDATE SKIP LOCKED`
  );
  for (const intent of rows) {
    await client.query(
      `UPDATE variants v SET stock_quantity=v.stock_quantity+i.quantity,updated_at=NOW()
       FROM payment_intent_items i WHERE i.intent_id=$1 AND i.variant_id=v.id`, [intent.id]
    );
    if (intent.discount_id) {
      await client.query('UPDATE discounts SET used_count=GREATEST(used_count-1,0) WHERE id=$1', [intent.discount_id]);
    }
    if (intent.points_reserved > 0) {
      await client.query('UPDATE users SET loyalty_balance=loyalty_balance+$2,updated_at=NOW() WHERE id=$1', [intent.user_id,intent.points_reserved]);
    }
    await client.query(
      `UPDATE payment_intents SET status='expired',failure_code='expired',updated_at=NOW() WHERE id=$1`, [intent.id]
    );
  }
}

async function start(req, res, input = {}) {
  if (req.user && req.user.role !== 'customer') fail('Chá»‰ customer má»›i cÃ³ thá»ƒ checkout.', 403);
  const cartId = await cart.resolveCart(req, res);
  const client = await db.connect();
  let intent;
  try {
    await client.query('BEGIN');
    await expirePending(client);
    await client.query('SELECT id FROM carts WHERE id=$1 FOR UPDATE', [cartId]);
    const { rows: items } = await client.query(
      `SELECT ci.id AS cart_item_id,ci.quantity,v.id AS variant_id,v.sku,v.name AS variant_name,
       v.price_vnd,v.cost_vnd,v.stock_quantity,p.name AS product_name
       FROM cart_items ci JOIN variants v ON v.id=ci.variant_id JOIN products p ON p.id=v.product_id
       WHERE ci.cart_id=$1 AND v.is_active=TRUE AND p.status='active' ORDER BY ci.created_at FOR UPDATE OF ci,v`, [cartId]
    );
    if (!items.length) fail('Giá» hÃ ng Ä‘ang trá»‘ng.');
    for (const item of items) {
      item.unit_price_vnd = Number(item.price_vnd);
      item.line_total_vnd = item.unit_price_vnd * item.quantity;
      if (item.quantity > item.stock_quantity) fail(`${item.product_name} chá»‰ cÃ²n ${item.stock_quantity} sáº£n pháº©m.`, 409);
    }
    const subtotal = items.reduce((sum, item) => sum + item.line_total_vnd, 0);
    const couponCode = input.discountCode ? String(input.discountCode).trim().toUpperCase() : '';
    if (couponCode && !/^[A-Z0-9]{5}$/.test(couponCode)) fail('MÃ£ giáº£m giÃ¡ pháº£i gá»“m Ä‘Ãºng 5 kÃ½ tá»± chá»¯-sá»‘.');
    let discount = null;
    if (couponCode) {
      const found = await client.query(
        'SELECT id,discount_type,value,max_uses,used_count,is_active FROM discounts WHERE code=$1 FOR UPDATE', [couponCode]
      );
      if (!found.rowCount || !found.rows[0].is_active) fail('MÃ£ giáº£m giÃ¡ khÃ´ng tá»“n táº¡i hoáº·c Ä‘Ã£ bá»‹ táº¯t.');
      discount = found.rows[0];
      if (discount.used_count >= discount.max_uses) fail('MÃ£ giáº£m giÃ¡ Ä‘Ã£ háº¿t lÆ°á»£t sá»­ dá»¥ng.', 409);
    }
    const discountValue = discount ? Number(discount.value) : 0;
    const discountVnd = discount
      ? Math.min(subtotal, discount.discount_type === 'percent' ? Math.floor(subtotal * discountValue / 100) : discountValue)
      : 0;
    const pointsRequested = Number(input.pointsToRedeem || 0);
    if (!Number.isSafeInteger(pointsRequested) || pointsRequested < 0) fail('Sá»‘ Ä‘iá»ƒm sá»­ dá»¥ng pháº£i lÃ  sá»‘ nguyÃªn khÃ´ng Ã¢m.');

    let customer;
    let email;
    let fullName;
    let availablePoints = 0;
    if (req.user) {
      const account = await client.query(
        'SELECT id,email,full_name,loyalty_balance,is_banned FROM users WHERE id=$1 FOR UPDATE', [req.user.id]
      );
      if (!account.rowCount || account.rows[0].is_banned) fail('TÃ i khoáº£n khÃ´ng thá»ƒ checkout.', 403);
      customer = account.rows[0]; email = customer.email; fullName = customer.full_name;
      availablePoints = Number(customer.loyalty_balance);
    } else {
      email = input.email;
      fullName = input.fullName;
    }
    if (pointsRequested > availablePoints) fail(`Báº¡n hiá»‡n cÃ³ ${availablePoints} Ä‘iá»ƒm.`, 400);

    const addressInput = req.user && input.addressId
      ? null
      : (input.address || input);
    let shippingAddress;
    if (req.user && input.addressId) {
      if (!isUuid(input.addressId)) fail('Äá»‹a chá»‰ khÃ´ng há»£p lá»‡.');
      const found = await client.query(
        `SELECT recipient_name,phone,line1,line2,ward,district,province,postal_code
         FROM addresses WHERE id=$1 AND user_id=$2 FOR UPDATE`, [input.addressId,req.user.id]
      );
      if (!found.rowCount) fail('KhÃ´ng tÃ¬m tháº¥y Ä‘á»‹a chá»‰ giao hÃ ng.', 404);
      const a = found.rows[0];
      shippingAddress = { recipientName:a.recipient_name,phone:a.phone,line1:a.line1,line2:a.line2,ward:a.ward,district:a.district,province:a.province,postalCode:a.postal_code };
    } else {
      shippingAddress = users.validateAddress({
        recipientName: addressInput.recipientName || fullName, phone: addressInput.phone,
        line1: addressInput.line1, line2: addressInput.line2, ward: addressInput.ward,
        district: addressInput.district, province: addressInput.province, postalCode: addressInput.postalCode
      });
      shippingAddress = {
        recipientName:shippingAddress.recipientName,phone:shippingAddress.phone,line1:shippingAddress.line1,
        line2:shippingAddress.line2,ward:shippingAddress.ward,district:shippingAddress.district,
        province:shippingAddress.province,postalCode:shippingAddress.postalCode
      };
    }
    if (!req.user) {
      email = String(email || '').trim().toLowerCase();
      fullName = cleanText(fullName, 100);
      customer = await users.ensureGuestCustomer(client, {
        email, fullName,
        address: [shippingAddress.line1,shippingAddress.line2,shippingAddress.ward,shippingAddress.district,shippingAddress.province,shippingAddress.postalCode].filter(Boolean).join(', '),
        addressDetails: shippingAddress
      });
    }

    const totals = calculateTotals(subtotal,discountVnd,pointsRequested);
    const pointsReserved = Math.floor(totals.loyaltyRedeemedVnd / 1000);
    const orderNumber = `TH-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const inserted = await client.query(
      `INSERT INTO payment_intents(order_number,user_id,cart_id,email,recipient_name,shipping_address_snapshot,
       subtotal_vnd,discount_vnd,loyalty_redeemed_vnd,tax_vnd,shipping_fee_vnd,total_vnd,discount_id,points_reserved,expires_at)
       VALUES($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10,$11,$12,$13,$14,NOW()+INTERVAL '15 minutes')
       RETURNING id,order_number,user_id,email,recipient_name,shipping_address_snapshot,subtotal_vnd,
        discount_vnd,loyalty_redeemed_vnd,tax_vnd,shipping_fee_vnd,total_vnd,created_at`,
      [orderNumber,customer.id,cartId,email,shippingAddress.recipientName,JSON.stringify(shippingAddress),subtotal,
        discountVnd,totals.loyaltyRedeemedVnd,totals.taxVnd,totals.shippingFeeVnd,totals.totalVnd,discount?.id || null,pointsReserved]
    );
    intent = inserted.rows[0];
    for (const item of items) {
      const reserved = await client.query(
        'UPDATE variants SET stock_quantity=stock_quantity-$2,updated_at=NOW() WHERE id=$1 AND stock_quantity >= $2 RETURNING id',
        [item.variant_id,item.quantity]
      );
      if (!reserved.rowCount) fail(`${item.product_name} vá»«a háº¿t hÃ ng. HÃ£y cáº­p nháº­t giá» hÃ ng.`, 409);
      await client.query(
        `INSERT INTO payment_intent_items(intent_id,cart_item_id,variant_id,sku_snapshot,product_name_snapshot,
         variant_name_snapshot,unit_price_vnd,unit_cost_vnd,quantity,line_total_vnd)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [intent.id,item.cart_item_id,item.variant_id,item.sku,item.product_name,item.variant_name,
          item.unit_price_vnd,item.cost_vnd,item.quantity,item.line_total_vnd]
      );
    }
    if (discount) {
      const reserved = await client.query(
        'UPDATE discounts SET used_count=used_count+1 WHERE id=$1 AND is_active=TRUE AND used_count < max_uses RETURNING id', [discount.id]
      );
      if (!reserved.rowCount) fail('MÃ£ giáº£m giÃ¡ vá»«a háº¿t lÆ°á»£t sá»­ dá»¥ng.', 409);
    }
    if (pointsReserved > 0) {
      const reserved = await client.query(
        'UPDATE users SET loyalty_balance=loyalty_balance-$2,updated_at=NOW() WHERE id=$1 AND loyalty_balance >= $2 RETURNING id',
        [customer.id,pointsReserved]
      );
      if (!reserved.rowCount) fail('Äiá»ƒm thÆ°á»Ÿng vá»«a thay Ä‘á»•i. HÃ£y tÃ­nh láº¡i Ä‘Æ¡n hÃ ng.', 409);
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
  return { ...intent, payment_method:'vnpay', payment_status:'unpaid' };
}

async function release(client, intent, status, code) {
  if (intent.status !== 'pending') return;
  await client.query(
    `UPDATE variants v SET stock_quantity=v.stock_quantity+i.quantity,updated_at=NOW()
     FROM payment_intent_items i WHERE i.intent_id=$1 AND i.variant_id=v.id`, [intent.id]
  );
  if (intent.discount_id) await client.query('UPDATE discounts SET used_count=GREATEST(used_count-1,0) WHERE id=$1', [intent.discount_id]);
  if (Number(intent.points_reserved) > 0) {
    await client.query('UPDATE users SET loyalty_balance=loyalty_balance+$2,updated_at=NOW() WHERE id=$1', [intent.user_id,intent.points_reserved]);
  }
  await client.query('UPDATE payment_intents SET status=$2,failure_code=$3,updated_at=NOW() WHERE id=$1', [intent.id,status,code]);
}

async function result(params, config) {
  const txnRef = typeof params.vnp_TxnRef === 'string' ? params.vnp_TxnRef : '';
  if (!txnRef || params.vnp_TmnCode !== config.tmnCode || params.vnp_CurrCode !== 'VND') {
    return { ok:false,accepted:false,code:'97' };
  }
  const client = await db.connect();
  let order;
  let shouldEmail = false;
  let outcome;
  try {
    await client.query('BEGIN');
    const found = await client.query('SELECT * FROM payment_intents WHERE order_number=$1 FOR UPDATE', [txnRef]);
    if (!found.rowCount) { await client.query('ROLLBACK'); return { ok:false,accepted:false,code:'01' }; }
    const intent = found.rows[0];
    if (String(Number(intent.total_vnd) * 100) !== String(params.vnp_Amount)) {
      await client.query('ROLLBACK'); return { ok:false,accepted:false,code:'04' };
    }
    if (intent.status === 'paid') {
      const paid = await client.query('SELECT * FROM orders WHERE id=$1', [intent.order_id]);
      await client.query('COMMIT');
      order = paid.rows[0];
      if (order && !order.confirmation_email_sent_at) {
        const { rows: items } = await db.query(
          `SELECT product_name_snapshot AS product_name,variant_name_snapshot AS variant_name,
           unit_price_vnd,quantity,line_total_vnd FROM order_items WHERE order_id=$1 ORDER BY id`, [order.id]
        );
        try {
          const sent = await sendOrderConfirmation({ ...order, items });
          if (sent) await db.query('UPDATE orders SET confirmation_email_sent_at=NOW() WHERE id=$1 AND confirmation_email_sent_at IS NULL', [order.id]);
        } catch (error) { console.error('VNPay confirmation email retry failed:', error.message); }
      }
      return { ok:true,accepted:true,code:'00',orderId:order?.id,duplicate:true };
    }
    if (intent.status !== 'pending') {
      await client.query('COMMIT');
      return { ok:false,accepted:true,code:intent.status === 'expired' ? 'expired' : 'failed' };
    }
    const paymentSucceeded = params.vnp_ResponseCode === '00' && params.vnp_TransactionStatus === '00';
    if (!paymentSucceeded) {
      await release(client,intent,'failed',String(params.vnp_ResponseCode || params.vnp_TransactionStatus || 'failed'));
      await client.query('COMMIT');
      return { ok:false,accepted:true,code:String(params.vnp_ResponseCode || params.vnp_TransactionStatus || 'failed') };
    }

    const inserted = await client.query(
      `INSERT INTO orders(order_number,user_id,email,recipient_name,shipping_address_snapshot,subtotal_vnd,
       discount_vnd,loyalty_redeemed_vnd,tax_vnd,shipping_fee_vnd,total_vnd,status,discount_id,payment_method,
       payment_status,payment_reference)
       VALUES($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9,$10,$11,'confirmed',$12,'vnpay','paid',$13)
       RETURNING *`,
      [intent.order_number,intent.user_id,intent.email,intent.recipient_name,intent.shipping_address_snapshot,
        intent.subtotal_vnd,intent.discount_vnd,intent.loyalty_redeemed_vnd,intent.tax_vnd,intent.shipping_fee_vnd,
        intent.total_vnd,intent.discount_id,params.vnp_TransactionNo || null]
    );
    order = inserted.rows[0];
    const { rows: items } = await client.query('SELECT * FROM payment_intent_items WHERE intent_id=$1 ORDER BY id', [intent.id]);
    for (const item of items) {
      await client.query(
        `INSERT INTO order_items(order_id,variant_id,sku_snapshot,product_name_snapshot,variant_name_snapshot,
         unit_price_vnd,unit_cost_vnd,quantity,line_total_vnd) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [order.id,item.variant_id,item.sku_snapshot,item.product_name_snapshot,item.variant_name_snapshot,
          item.unit_price_vnd,item.unit_cost_vnd,item.quantity,item.line_total_vnd]
      );
      if (intent.cart_id && item.cart_item_id) {
        await client.query(
          `UPDATE cart_items SET quantity=quantity-$2,updated_at=NOW()
           WHERE id=$1 AND cart_id=$3 AND quantity>$2`, [item.cart_item_id,item.quantity,intent.cart_id]
        );
        await client.query('DELETE FROM cart_items WHERE id=$1 AND cart_id=$2 AND quantity<=$3', [item.cart_item_id,intent.cart_id,item.quantity]);
      }
    }
    await client.query(
      `INSERT INTO order_status_history(order_id,status,note)
       VALUES($1,'confirmed','Thanh toÃ¡n VNPay thÃ nh cÃ´ng; Ä‘Æ¡n hÃ ng Ä‘Æ°á»£c xÃ¡c nháº­n.')`, [order.id]
    );
    if (intent.discount_id) {
      await client.query(
        'INSERT INTO discount_redemptions(discount_id,order_id,user_id,discount_vnd) VALUES($1,$2,$3,$4)',
        [intent.discount_id,order.id,intent.user_id,intent.discount_vnd]
      );
    }
    const pointsEarned = Math.floor(Number(intent.total_vnd) / 10000);
    if (Number(intent.points_reserved) > 0) {
      await client.query(
        `INSERT INTO loyalty_points(user_id,order_id,type,points,amount_vnd) VALUES($1,$2,'redeemed',$3,$4)`,
        [intent.user_id,order.id,-Number(intent.points_reserved),-Number(intent.loyalty_redeemed_vnd)]
      );
    }
    if (pointsEarned > 0) {
      await client.query('UPDATE users SET loyalty_balance=loyalty_balance+$2,updated_at=NOW() WHERE id=$1', [intent.user_id,pointsEarned]);
      await client.query(
        `INSERT INTO loyalty_points(user_id,order_id,type,points,amount_vnd) VALUES($1,$2,'earned',$3,$4)`,
        [intent.user_id,order.id,pointsEarned,pointsEarned*1000]
      );
    }
    await client.query(
      `UPDATE payment_intents SET status='paid',payment_reference=$2,order_id=$3,updated_at=NOW() WHERE id=$1`,
      [intent.id,params.vnp_TransactionNo || null,order.id]
    );
    shouldEmail = true;
    outcome = { ok:true,accepted:true,code:'00',orderId:order.id,duplicate:false };
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }

  if (shouldEmail) {
    const { rows: items } = await db.query(
      `SELECT product_name_snapshot AS product_name,variant_name_snapshot AS variant_name,
       unit_price_vnd,quantity,line_total_vnd FROM order_items WHERE order_id=$1 ORDER BY id`, [order.id]
    );
    try {
      const sent = await sendOrderConfirmation({ ...order, items });
      if (sent) await db.query('UPDATE orders SET confirmation_email_sent_at=NOW() WHERE id=$1', [order.id]);
    } catch (error) { console.error('KhÃ´ng gá»­i Ä‘Æ°á»£c email xÃ¡c nháº­n Ä‘Æ¡n VNPay:', error.message); }
  }
  return outcome;
}

async function getOrderForResult(orderId, userId = null) {
  const values = [orderId];
  const owner = userId ? ' AND user_id=$2' : '';
  if (userId) values.push(userId);
  const { rows } = await db.query(
    `SELECT id,order_number,user_id,email,recipient_name,shipping_address_snapshot,subtotal_vnd,discount_vnd,
     loyalty_redeemed_vnd,tax_vnd,shipping_fee_vnd,total_vnd,status,payment_method,payment_status,
     payment_reference,confirmation_email_sent_at,created_at FROM orders WHERE id=$1${owner}`, values
  );
  if (!rows.length) return null;
  const order = rows[0];
  const [items,history] = await Promise.all([
    db.query(`SELECT sku_snapshot,product_name_snapshot,variant_name_snapshot,unit_price_vnd,quantity,line_total_vnd
      FROM order_items WHERE order_id=$1 ORDER BY id`, [orderId]),
    db.query('SELECT status,note,created_at FROM order_status_history WHERE order_id=$1 ORDER BY created_at DESC,id DESC', [orderId])
  ]);
  return { ...order,items:items.rows,statusHistory:history.rows,emailSent:Boolean(order.confirmation_email_sent_at) };
}

module.exports = { getOrderForResult, release, result, start };
