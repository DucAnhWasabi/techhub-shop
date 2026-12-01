const params = new URLSearchParams(window.location.search);
const successful = params.get('status') === 'success';
const cancelled = params.get('status') === 'cancelled' || params.get('code') === '24';
const method = params.get('method');
const responseCode = params.get('code') || '';
const orderNumber = params.get('order') || '';
const orderId = params.get('id') || '';
const content = document.querySelector('#result-content');
const failureMessages = {
  '04': 'Thông tin số tiền trong phản hồi không khớp. Chưa thể xác nhận giao dịch; hãy liên hệ cửa hàng trước khi thử lại.',
  '11': 'Giao dịch đã hết thời gian chờ thanh toán. Hãy thử đặt hàng lại.',
  '51': 'Thanh toán thất bại vì tài khoản không đủ số dư. Đơn hàng đã được hủy; bạn có thể nạp thêm tiền hoặc chọn phương thức khác.',
  '65': 'Thanh toán thất bại vì vượt hạn mức giao dịch trong ngày.',
  '75': 'Ngân hàng đang bảo trì nên chưa thể xử lý thanh toán.',
  '97': 'Không xác minh được phản hồi thanh toán từ VNPay. Hãy kiểm tra lịch sử đơn hàng trước khi thử lại; nếu có phát sinh trừ tiền, liên hệ cửa hàng.'
};
const title = successful
  ? (method === 'cod' ? 'Đặt hàng thành công' : 'Thanh toán thành công')
  : cancelled ? 'Bạn đã hủy giao dịch' : responseCode === '51' ? 'Thanh toán thất bại: số dư không đủ' : 'Thanh toán thất bại';
const message = successful
  ? (method === 'cod' ? 'Đơn hàng đã được ghi nhận. Bạn sẽ thanh toán khi nhận hàng.' : 'VNPay đã xác nhận thanh toán. Đơn hàng đã được ghi nhận; trạng thái giao hàng sẽ được cập nhật riêng trong lịch sử đơn hàng.')
  : cancelled ? 'Bạn đã hủy giao dịch trên VNPay. Đơn hàng đã được hủy và chưa ghi nhận thanh toán.'
    : (failureMessages[responseCode] || `VNPay không xác nhận được thanh toán${responseCode ? ` (mã ${responseCode})` : ''}. Nếu bạn vẫn bị trừ tiền, vui lòng liên hệ cửa hàng kèm mã đơn.`);
const heading = document.createElement('h1');
heading.className = 'h2'; heading.textContent = title;
const detail = document.createElement('p'); detail.textContent = message;
content.append(heading, detail);
if (orderNumber) {
  const order = document.createElement('p');
  order.append('Mã đơn hàng: ');
  const number = document.createElement('strong'); number.textContent = orderNumber;
  order.append(number); content.append(order);
}
if (orderId && /^[0-9a-f-]{36}$/i.test(orderId)) {
  const link = document.querySelector('#order-link');
  link.href = `/orders/${orderId}`;
  link.classList.remove('d-none');
}
