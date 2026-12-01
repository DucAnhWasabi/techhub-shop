const db = require('../config/db');
const { parseInteger } = require('./catalogService');

async function listOrders(userId, query) {
  const page = parseInteger(query.page, 1, { max: 100000 });
  const limit = parseInteger(query.limit, 10, { min: 1, max: 20 });
  const count = await db.query('SELECT COUNT(*)::int AS total FROM orders WHERE user_id=$1', [userId]);
  const total = count.rows[0].total;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(page, totalPages);
  const { rows } = await db.query(
    `SELECT id,order_number,
       CASE WHEN o.payment_method='vnpay' AND o.payment_status IN ('failed','cancelled') THEN 'cancelled'
         WHEN o.status='confirmed'
         AND EXISTS (SELECT 1 FROM order_status_history h WHERE h.order_id=o.id AND h.status='confirmed' AND h.changed_by_user_id IS NULL AND h.note ILIKE '%VNPay sandbox payment successful%')
         AND NOT EXISTS (SELECT 1 FROM order_status_history h WHERE h.order_id=o.id AND h.status='confirmed' AND h.changed_by_user_id IS NOT NULL)
         THEN 'pending' ELSE o.status END AS status,
       payment_method,payment_status,total_vnd,created_at,
       (SELECT COALESCE(json_agg(json_build_object('name',product_name_snapshot,'quantity',quantity) ORDER BY id),'[]'::json)
        FROM order_items oi WHERE oi.order_id=o.id) AS items
     FROM orders o WHERE user_id=$1 ORDER BY created_at DESC,id DESC LIMIT $2 OFFSET $3`,
    [userId,limit,(currentPage-1)*limit]
  );
  return { data: rows, page: currentPage, limit, total, totalPages };
}

async function getOrder(userId, orderId) {
  const orderResult = await db.query(
    `SELECT id,order_number,
      CASE WHEN o.payment_method='vnpay' AND o.payment_status IN ('failed','cancelled') THEN 'cancelled'
        WHEN o.status='confirmed'
        AND EXISTS (SELECT 1 FROM order_status_history h WHERE h.order_id=o.id AND h.status='confirmed' AND h.changed_by_user_id IS NULL AND h.note ILIKE '%VNPay sandbox payment successful%')
        AND NOT EXISTS (SELECT 1 FROM order_status_history h WHERE h.order_id=o.id AND h.status='confirmed' AND h.changed_by_user_id IS NOT NULL)
        THEN 'pending' ELSE o.status END AS status,
      payment_method,payment_status,payment_reference,email,recipient_name,shipping_address_snapshot,subtotal_vnd,
      discount_vnd,loyalty_redeemed_vnd,tax_vnd,shipping_fee_vnd,total_vnd,created_at
     FROM orders o WHERE id=$1 AND user_id=$2`, [orderId,userId]
  );
  if (!orderResult.rowCount) return null;
  const order = orderResult.rows[0];
  const [items, history] = await Promise.all([
    db.query(
      `SELECT sku_snapshot,product_name_snapshot,variant_name_snapshot,unit_price_vnd,quantity,line_total_vnd
       FROM order_items WHERE order_id=$1 ORDER BY id`, [orderId]
    ),
    db.query(
      `SELECT status,note,changed_by_user_id,created_at FROM order_status_history h
       WHERE order_id=$1
         AND NOT (status='confirmed' AND changed_by_user_id IS NULL AND note ILIKE '%VNPay sandbox payment successful%')
       UNION ALL
       SELECT 'cancelled','VNPay payment was not completed.',NULL::uuid,o.updated_at FROM orders o
       WHERE o.id=$1 AND o.payment_method='vnpay' AND o.payment_status IN ('failed','cancelled')
         AND NOT EXISTS (SELECT 1 FROM order_status_history h WHERE h.order_id=o.id AND h.status='cancelled')
       ORDER BY created_at DESC`, [orderId]
    )
  ]);
  return { ...order, items: items.rows, statusHistory: history.rows };
}

async function confirmReceived(userId, orderId) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      'SELECT id,status,payment_method,total_vnd FROM orders WHERE id=$1 AND user_id=$2 FOR UPDATE', [orderId,userId]
    );
    if (!result.rowCount) throw Object.assign(new Error('KhÃ´ng tÃ¬m tháº¥y Ä‘Æ¡n hÃ ng.'), { status: 404 });
    const order = result.rows[0];
    if (order.status !== 'shipped') throw Object.assign(new Error('Chá»‰ cÃ³ thá»ƒ xÃ¡c nháº­n Ä‘Ã£ nháº­n hÃ ng khi shop Ä‘Ã£ gá»­i Ä‘Æ¡n.'), { status: 409 });

    await client.query(
      "UPDATE orders SET status='delivered',payment_status=CASE WHEN payment_method='cod' THEN 'paid' ELSE payment_status END,updated_at=NOW() WHERE id=$1", [orderId]
    );
    await client.query(
      "INSERT INTO order_status_history(order_id,status,note,changed_by_user_id) VALUES($1,'delivered','KhÃ¡ch hÃ ng xÃ¡c nháº­n Ä‘Ã£ nháº­n hÃ ng.', $2)", [orderId,userId]
    );
    const earned = Math.floor(Number(order.total_vnd) / 10000);
    const existing = await client.query("SELECT 1 FROM loyalty_points WHERE order_id=$1 AND type='earned'", [orderId]);
    if (earned > 0 && !existing.rowCount) {
      await client.query('UPDATE users SET loyalty_balance=loyalty_balance+$2,updated_at=NOW() WHERE id=$1', [userId,earned]);
      await client.query(
        "INSERT INTO loyalty_points(user_id,order_id,type,points,amount_vnd) VALUES($1,$2,'earned',$3,$4)", [userId,orderId,earned,earned*1000]
      );
    }
    await client.query('COMMIT');
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
  return getOrder(userId, orderId);
}

module.exports = { confirmReceived, getOrder, listOrders };
