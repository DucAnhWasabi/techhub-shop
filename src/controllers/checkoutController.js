const checkout = require('../services/checkoutService');
const vnpay = require('../services/vnpay');
const paymentIntents = require('../services/paymentIntentService');

async function quote(req, res) {
  res.json({ data: await checkout.quote(req,res,req.body) });
}

async function placeOrder(req, res) {
  if (req.body.paymentMethod === 'vnpay') vnpay.assertConfigured();
  const result = await checkout.placeOrder(req,res,req.body);
  if (req.body.paymentMethod === 'vnpay') {
    result.paymentUrl = vnpay.createPaymentUrl(result,req.ip);
    return res.status(201).json({ data:result });
  }
  res.status(201).json({ data:result });
}

async function vnpayReturn(req, res) {
  try {
    const result = await vnpay.processResult(req.query);
    if (result.ok && result.orderId) req.session.lastVnpayOrderId = result.orderId;
    if (!result.ok) {
      console.warn('VNPay return was not finalized', {
        code:result.code,
        accepted:result.accepted,
        txnRef:typeof req.query.vnp_TxnRef === 'string' ? req.query.vnp_TxnRef : undefined,
        responseCode:typeof req.query.vnp_ResponseCode === 'string' ? req.query.vnp_ResponseCode : undefined,
        transactionStatus:typeof req.query.vnp_TransactionStatus === 'string' ? req.query.vnp_TransactionStatus : undefined
      });
    }
    const payment = result.ok ? 'success' : result.accepted ? 'failed' : 'verify';
    return res.redirect(`${(process.env.BASE_URL || '').replace(/\/$/,'')}/checkout?payment=${payment}`);
  } catch (error) {
    console.error('VNPay return processing error:', error.message);
    return res.redirect(`${(process.env.BASE_URL || '').replace(/\/$/,'')}/checkout?payment=verify`);
  }
}

async function vnpayIpn(req, res) {
  const result = await vnpay.processResult(req.query);
  const code = result.accepted ? '00' : ['01','04'].includes(result.code) ? result.code : '97';
  res.json({ RspCode:code,Message:result.accepted ? 'Confirm Success' : 'Invalid payment notification' });
}

async function paymentResult(req, res) {
  const orderId = req.session?.lastVnpayOrderId;
  if (!orderId) return res.json({ data:null });
  const order = await paymentIntents.getOrderForResult(orderId,req.user?.id || null);
  if (!order) return res.json({ data:null });
  res.json({ data:order });
}

module.exports = { paymentResult, placeOrder, quote, vnpayReturn, vnpayIpn };
