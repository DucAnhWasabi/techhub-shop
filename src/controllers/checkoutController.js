const checkout = require('../services/checkoutService');
const vnpay = require('../services/vnpay');

async function quote(req, res) {
  res.json({ data: await checkout.quote(req, res, req.body) });
}

async function placeOrder(req, res) {
  const result = await checkout.placeOrder(req, res, req.body);
  if (req.body.paymentMethod === 'vnpay') {
    result.paymentUrl = vnpay.createPaymentUrl(result, req.ip);
    return res.status(201).json({ data: result });
  }
  res.status(201).json({ data: result });
}

async function vnpayReturn(req, res) {
  try {
    const result = await vnpay.processResult(req.query, req);
    const query = new URLSearchParams({ status: result.ok ? 'success' : result.paymentStatus === 'cancelled' ? 'cancelled' : 'failed', method: 'vnpay' });
    if (result.code) query.set('code', result.code);
    if (result.orderNumber) query.set('order', result.orderNumber);
    if (result.orderId) query.set('id', result.orderId);
    return res.redirect(`${(process.env.BASE_URL || '').replace(/\/$/, '')}/checkout/result?${query}`);
  } catch (error) {
    return res.redirect(`${(process.env.BASE_URL || '').replace(/\/$/, '')}/checkout/result?status=failed&method=vnpay&code=99`);
  }
}

async function vnpayIpn(req, res) {
  const result = await vnpay.processResult(req.query, req);
  const code = result.orderId ? '00' : result.code === '_order_not_found' ? '01' : result.code === '04' ? '04' : '97';
  res.json({ RspCode: code, Message: code === '00' ? 'Confirm Success' : 'Invalid signature or payment' });
}

module.exports = { placeOrder, quote, vnpayReturn, vnpayIpn };
