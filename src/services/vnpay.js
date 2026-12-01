const crypto = require('crypto');
const paymentIntents = require('./paymentIntentService');

function config() {
  if (!process.env.VNPAY_TMN_CODE || !process.env.VNPAY_HASH_SECRET || !process.env.VNPAY_URL || !process.env.VNPAY_RETURN_URL) {
    throw Object.assign(new Error('VNPay chÆ°a Ä‘Æ°á»£c cáº¥u hÃ¬nh.'), { status:503 });
  }
  return {
    tmnCode:process.env.VNPAY_TMN_CODE,
    secret:process.env.VNPAY_HASH_SECRET,
    url:process.env.VNPAY_URL,
    returnUrl:process.env.VNPAY_RETURN_URL
  };
}

function canonical(params) {
  return Object.keys(params)
    .filter((key) => key.startsWith('vnp_') && key !== 'vnp_SecureHash' && key !== 'vnp_SecureHashType')
    .sort()
    .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key]).replace(/%20/g,'+')}`)
    .join('&');
}

function signature(params, secret) {
  return crypto.createHmac('sha512',secret).update(canonical(params),'utf8').digest('hex');
}

function valid(params, secret) {
  if (!params || typeof params !== 'object' || Object.values(params).some(Array.isArray)) return false;
  const given = String(params.vnp_SecureHash || '').toLowerCase();
  const expected = signature(params,secret);
  if (!/^[a-f0-9]{128}$/.test(given) || given.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(given,'hex'),Buffer.from(expected,'hex'));
}

function stamp(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false
  }).formatToParts(date).reduce((out,part) => (out[part.type]=part.value,out),{});
  return `${parts.year}${parts.month}${parts.day}${parts.hour}${parts.minute}${parts.second}`;
}

function createPaymentUrl(order, ip) {
  const cfg = config();
  const now = new Date();
  const params = {
    vnp_Version:'2.1.0',vnp_Command:'pay',vnp_TmnCode:cfg.tmnCode,
    vnp_Amount:String(Number(order.total_vnd)*100),vnp_CurrCode:'VND',
    vnp_TxnRef:order.order_number,vnp_OrderInfo:`Thanh toan don hang ${order.order_number}`,
    vnp_OrderType:'other',vnp_Locale:'vn',vnp_ReturnUrl:cfg.returnUrl,
    vnp_IpAddr:String(ip || '127.0.0.1').replace(/^::ffff:/,'').slice(0,45),
    vnp_CreateDate:stamp(now),vnp_ExpireDate:stamp(new Date(now.getTime()+15*60*1000))
  };
  params.vnp_SecureHash = signature(params,cfg.secret);
  const query = Object.keys(params).sort()
    .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`).join('&');
  return `${cfg.url}?${query}`;
}

async function processResult(params) {
  const cfg = config();
  if (!valid(params,cfg.secret)) return { ok:false,accepted:false,code:'97' };
  return paymentIntents.result(params,cfg);
}

function assertConfigured() { config(); }

module.exports = { assertConfigured, createPaymentUrl, processResult };
