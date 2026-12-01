const crypto = require('crypto');
const db = require('../config/db');
const { sendOrderConfirmation } = require('./mailer');

function config() {
  if (!process.env.VNPAY_TMN_CODE || !process.env.VNPAY_HASH_SECRET || !process.env.VNPAY_URL || !process.env.VNPAY_RETURN_URL) {
    throw Object.assign(new Error('VNPay chưa được cấu hình.'), { status: 503 });
  }
  return { tmnCode: process.env.VNPAY_TMN_CODE, secret: process.env.VNPAY_HASH_SECRET, url: process.env.VNPAY_URL, returnUrl: process.env.VNPAY_RETURN_URL };
}
function canonical(params) {
  return Object.keys(params).filter((key) => key.startsWith('vnp_') && key !== 'vnp_SecureHash' && key !== 'vnp_SecureHashType')
    .sort().map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key]).replace(/%20/g, '+')}`).join('&');
}
function signature(params, secret) { return crypto.createHmac('sha512', secret).update(canonical(params), 'utf8').digest('hex'); }
function valid(params) {
  const { secret } = config();
  const given = String(params.vnp_SecureHash || '').toLowerCase();
  const expected = signature(params, secret);
  return given.length === expected.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}
function createPaymentUrl(order, ip) {
  const cfg = config();
  const now = new Date();
  const stamp = (date) => { const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(date).reduce((out, part) => (out[part.type] = part.value, out), {}); return `${parts.year}${parts.month}${parts.day}${parts.hour}${parts.minute}${parts.second}`; };
  const params = {
    vnp_Version: '2.1.0', vnp_Command: 'pay', vnp_TmnCode: cfg.tmnCode,
    vnp_Amount: String(Number(order.total_vnd) * 100), vnp_CurrCode: 'VND',
    vnp_TxnRef: order.order_number, vnp_OrderInfo: `Thanh toan don hang ${order.order_number}`,
    vnp_OrderType: 'other', vnp_Locale: 'vn', vnp_ReturnUrl: cfg.returnUrl,
    vnp_IpAddr: String(ip || '127.0.0.1').replace(/^::ffff:/, '').slice(0, 45),
    vnp_CreateDate: stamp(now), vnp_ExpireDate: stamp(new Date(now.getTime() + 15 * 60 * 1000))
  };
  params.vnp_SecureHash = signature(params, cfg.secret);
  return `${cfg.url}?${Object.keys(params).sort().map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`).join('&')}`;
}
async function clearPaidCart(order, req) {
  let cartResult = await db.query('SELECT id FROM carts WHERE user_id=$1', [order.user_id]);
  if (!cartResult.rowCount && req?.cookies?.['techhub.cart']) {
    const tokenHash = crypto.createHash('sha256').update(req.cookies['techhub.cart']).digest('hex');
    cartResult = await db.query('SELECT id FROM carts WHERE guest_token_hash=$1', [tokenHash]);
  }
  if (!cartResult.rowCount) return;
  await db.query(
    `DELETE FROM cart_items WHERE cart_id=$1 AND variant_id IN
     (SELECT variant_id FROM order_items WHERE order_id=$2 AND variant_id IS NOT NULL)`, [cartResult.rows[0].id, order.id]
  );
}

async function processResult(params, req) {
  if (!valid(params)) return { ok: false, code: '97' };
  const client = await db.connect();
  let order, paymentStatus;
  try {
    await client.query('BEGIN');
    const result = await client.query('SELECT * FROM orders WHERE order_number=$1 FOR UPDATE', [params.vnp_TxnRef]);
    if (!result.rowCount) { await client.query('ROLLBACK'); return { ok: false, code: '_order_not_found' }; }
    order = result.rows[0];
    if (String(Number(order.total_vnd) * 100) !== String(params.vnp_Amount)) { await client.query('ROLLBACK'); return { ok: false, code: '04' }; }
    paymentStatus = order.payment_status;
    if (paymentStatus === 'unpaid' && params.vnp_ResponseCode === '00' && params.vnp_TransactionStatus === '00') {
      await client.query("UPDATE orders SET payment_status='paid',payment_reference=$2,updated_at=NOW() WHERE id=$1", [order.id, params.vnp_TransactionNo]);
      const earned = Math.floor(Number(order.total_vnd) / 10000);
      if (earned > 0) {
        const existing = await client.query("SELECT 1 FROM loyalty_points WHERE order_id=$1 AND type='earned'", [order.id]);
        if (!existing.rowCount) {
          await client.query('UPDATE users SET loyalty_balance=loyalty_balance+$2,updated_at=NOW() WHERE id=$1', [order.user_id, earned]);
          await client.query("INSERT INTO loyalty_points(user_id,order_id,type,points,amount_vnd) VALUES($1,$2,'earned',$3,$4)", [order.user_id, order.id, earned, earned * 1000]);
        }
      }
      paymentStatus = 'paid';
    } else if ((paymentStatus === 'unpaid' || (paymentStatus === 'failed' && order.status !== 'cancelled')) &&
      (params.vnp_ResponseCode !== '00' || params.vnp_TransactionStatus !== '00')) {
      const cancelled = params.vnp_ResponseCode === '24';
      const failureStatus = cancelled ? 'cancelled' : 'failed';
      await client.query("UPDATE orders SET payment_status=$2,status='cancelled',updated_at=NOW() WHERE id=$1", [order.id, failureStatus]);
      await client.query(
        `UPDATE variants v SET stock_quantity=v.stock_quantity+reserved.quantity,updated_at=NOW()
         FROM (SELECT variant_id,SUM(quantity)::int AS quantity FROM order_items WHERE order_id=$1 AND variant_id IS NOT NULL GROUP BY variant_id) reserved
         WHERE v.id=reserved.variant_id`, [order.id]
      );
      const redemptions = await client.query('DELETE FROM discount_redemptions WHERE order_id=$1 RETURNING discount_id', [order.id]);
      for (const redemption of redemptions.rows) {
        await client.query('UPDATE discounts SET used_count=GREATEST(used_count-1,0) WHERE id=$1', [redemption.discount_id]);
      }
      const redeemed = await client.query("DELETE FROM loyalty_points WHERE order_id=$1 AND type='redeemed' RETURNING user_id,points", [order.id]);
      for (const entry of redeemed.rows) {
        await client.query('UPDATE users SET loyalty_balance=loyalty_balance-$2,updated_at=NOW() WHERE id=$1', [entry.user_id, entry.points]);
      }
      const earnedBeforePayment = await client.query("DELETE FROM loyalty_points WHERE order_id=$1 AND type='earned' RETURNING user_id,points", [order.id]);
      for (const entry of earnedBeforePayment.rows) {
        await client.query('UPDATE users SET loyalty_balance=GREATEST(loyalty_balance-$2,0),updated_at=NOW() WHERE id=$1', [entry.user_id, entry.points]);
      }
      const note = cancelled ? 'Khách hàng đã hủy giao dịch VNPay.' : `Thanh toán VNPay thất bại (mã ${params.vnp_ResponseCode || 'không rõ'}).`;
      await client.query("INSERT INTO order_status_history(order_id,status,note) VALUES($1,'cancelled',$2)", [order.id, note]);
      paymentStatus = failureStatus;
    }
    await client.query('COMMIT');
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
  if (paymentStatus === 'paid') {
    try { await clearPaidCart(order, req); }
    catch (error) { console.error('Could not clear paid items from cart:', error.message); }
  }
  if (paymentStatus === 'paid' && params.vnp_ResponseCode === '00' && params.vnp_TransactionStatus === '00') {
    const { rows: items } = await db.query('SELECT product_name_snapshot AS product_name,variant_name_snapshot AS variant_name,quantity,line_total_vnd FROM order_items WHERE order_id=$1 ORDER BY id', [order.id]);
    if (order.payment_status !== 'paid') {
      try { await sendOrderConfirmation({ ...order, items }); } catch (error) { console.error('Could not send VNPay order email:', error.message); }
    }
  }
  const ok = paymentStatus === 'paid';
  return { ok, code: ok ? '00' : (paymentStatus === 'cancelled' ? '24' : paymentStatus === 'failed' ? (params.vnp_ResponseCode || '99') : params.vnp_ResponseCode), orderId: order.id, orderNumber: order.order_number, paymentStatus };
}
module.exports = { createPaymentUrl, processResult };
