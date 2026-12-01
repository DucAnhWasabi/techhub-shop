const nodemailer = require('nodemailer');

function createTransport() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host:process.env.SMTP_HOST,
    port,
    secure:port === 465,
    auth:{ user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD }
  });
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g,(char) => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[char]);
}

function money(value) { return `${Number(value || 0).toLocaleString('en-US')}đ`; }

async function sendPasswordReset(email, code) {
  const transport = createTransport();
  if (!transport) {
    if (process.env.NODE_ENV !== 'production') console.info(`Mã khôi phục mật khẩu cho ${email}: ${code}`);
    return;
  }
  await transport.sendMail({
    from:process.env.SMTP_FROM || process.env.SMTP_USER,
    to:email,
    subject:'Mã xác minh khôi phục mật khẩu TechHub',
    text:`Mã xác minh đặt lại mật khẩu TechHub của bạn là ${code}. Mã chỉ dùng một lần và có hiệu lực trong 30 phút.`,
    html:`<p>Mã xác minh đặt lại mật khẩu TechHub của bạn là:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p><p>Mã chỉ dùng một lần và có hiệu lực trong 30 phút.</p>`
  });
}

async function sendOrderConfirmation(order) {
  const transport = createTransport();
  if (!transport) {
    if (process.env.NODE_ENV !== 'production') console.info(`Đơn ${order.order_number} đã tạo cho ${order.email}; SMTP chưa cấu hình nên chưa gửi email.`);
    return false;
  }
  const address = order.shipping_address_snapshot || {};
  const addressParts = [address.line1,address.line2,address.ward,address.district,address.province,address.postalCode || address.postal_code].filter(Boolean);
  const addressText = addressParts.join(', ');
  const lines = order.items.map((item) => {
    const name = `${item.product_name || item.product_name_snapshot} — ${item.variant_name || item.variant_name_snapshot}`;
    const quantity = Number(item.quantity);
    const unitPrice = money(item.unit_price_vnd || (Number(item.line_total_vnd) / quantity));
    const lineTotal = money(item.line_total_vnd);
    return {
      text:`${name} × ${quantity} · ${unitPrice}/sp · ${lineTotal}`,
      html:`<li>${escapeHtml(name)} × ${quantity} · ${unitPrice}/sp · <strong>${lineTotal}</strong></li>`
    };
  });
  const paymentMethod = order.payment_method === 'vnpay' ? 'VNPay' : 'Thanh toán khi nhận hàng (COD)';
  const text = [
    'TechHub đã nhận đơn hàng của bạn.',
    `Mã đơn: ${order.order_number}`,
    `Người nhận: ${order.recipient_name}`,
    `Địa chỉ: ${addressText}`,
    `Điện thoại: ${address.phone || ''}`,
    `Phương thức thanh toán: ${paymentMethod}`,
    ...lines.map((line) => line.text),
    `Tạm tính: ${money(order.subtotal_vnd)}`,
    `Giảm giá: ${money(order.discount_vnd)}`,
    `Thuế: ${money(order.tax_vnd)}`,
    `Phí giao hàng: ${money(order.shipping_fee_vnd)}`,
    `Tổng thanh toán: ${money(order.total_vnd)}`
  ].join('\n');
  await transport.sendMail({
    from:process.env.SMTP_FROM || process.env.SMTP_USER,
    to:order.email,
    subject:`TechHub xác nhận đơn hàng ${order.order_number}`,
    text,
    html:`<h2>TechHub đã nhận đơn hàng</h2>
      <p>Mã đơn: <strong>${escapeHtml(order.order_number)}</strong></p>
      <p>Người nhận: ${escapeHtml(order.recipient_name)}<br>Địa chỉ: ${escapeHtml(addressText)}<br>Điện thoại: ${escapeHtml(address.phone || '')}</p>
      <p>Phương thức thanh toán: ${escapeHtml(paymentMethod)}</p>
      <ul>${lines.map((line) => line.html).join('')}</ul>
      <p>Tạm tính: ${money(order.subtotal_vnd)}<br>Giảm giá: ${money(order.discount_vnd)}<br>Thuế: ${money(order.tax_vnd)}<br>Phí giao hàng: ${money(order.shipping_fee_vnd)}</p>
      <p>Tổng thanh toán: <strong>${money(order.total_vnd)}</strong></p>`
  });
  return true;
}

module.exports = { sendOrderConfirmation, sendPasswordReset };
