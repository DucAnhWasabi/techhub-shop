const nodemailer = require('nodemailer');

function createTransport() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER ? {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD
    } : undefined
  });
}

async function sendPasswordReset(email, code) {
  const transport = createTransport();
  if (!transport) {
    // Chỉ hỗ trợ kiểm tra local; production không ghi mã xác minh ra log.
    if (process.env.NODE_ENV !== 'production') console.info(`Mã khôi phục mật khẩu cho ${email}: ${code}`);
    return;
  }
  await transport.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: 'Mã xác minh khôi phục mật khẩu TechHub',
    text: `Mã xác minh đặt lại mật khẩu TechHub của bạn là ${code}. Mã chỉ dùng một lần và có hiệu lực trong 30 phút.`,
    html: `<p>Mã xác minh đặt lại mật khẩu TechHub của bạn là:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p><p>Mã chỉ dùng một lần và có hiệu lực trong 30 phút.</p>`
  });
}

async function sendPasswordSetup(email, token) {
  const transport = createTransport();
  const setupUrl = `${(process.env.BASE_URL || 'http://localhost:8080').replace(/\/$/, '')}/set-password?token=${encodeURIComponent(token)}`;
  if (!transport) {
    if (process.env.NODE_ENV !== 'production') console.info(`Link đặt mật khẩu cho ${email}: ${setupUrl}`);
    return;
  }
  await transport.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: 'Tạo mật khẩu TechHub',
    text: `Mở liên kết sau để tạo mật khẩu cho tài khoản TechHub của bạn. Liên kết chỉ dùng một lần và hết hạn sau 30 phút: ${setupUrl}`,
    html: `<p>Mở liên kết để tạo mật khẩu cho tài khoản TechHub:</p><p><a href="${setupUrl}">Tạo mật khẩu</a></p><p>Liên kết chỉ dùng một lần và hết hạn sau 30 phút.</p>`
  });
}

async function sendOrderConfirmation(order) {
  const transport = createTransport();
  if (!transport) {
    if (process.env.NODE_ENV !== 'production') console.info(`Đơn ${order.order_number} đã tạo cho ${order.email}; SMTP chưa cấu hình nên chưa gửi email.`);
    return false;
  }
  const lines = order.items.map((item) => `${item.product_name} — ${item.variant_name} × ${item.quantity}: ${Number(item.line_total_vnd).toLocaleString('en-US')}đ`);
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  await transport.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: order.email,
    subject: `TechHub xác nhận đơn hàng ${order.order_number}`,
    text: `Cảm ơn bạn đã đặt hàng.\nMã đơn: ${order.order_number}\n${lines.join('\n')}\nTổng thanh toán: ${Number(order.total_vnd).toLocaleString('en-US')}đ`,
    html: `<h2>TechHub đã nhận đơn hàng</h2><p>Mã đơn: <strong>${escapeHtml(order.order_number)}</strong></p><ul>${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul><p>Tổng thanh toán: <strong>${Number(order.total_vnd).toLocaleString('en-US')}đ</strong></p>`
  });
  return true;
}

module.exports = { sendOrderConfirmation, sendPasswordReset, sendPasswordSetup };
