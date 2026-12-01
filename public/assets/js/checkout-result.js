const params = new URLSearchParams(window.location.search);
const successful = params.get('status') === 'success';
const method = params.get('method');
const orderNumber = params.get('order') || '';
const orderId = params.get('id') || '';
const content = document.querySelector('#result-content');
const title = successful
  ? (method === 'cod' ? 'Đặt hàng thành công' : 'Thanh toán thành công')
  : 'Thanh toán chưa hoàn tất';
const message = successful
  ? (method === 'cod' ? 'Đơn hàng đã được ghi nhận. Bạn sẽ thanh toán khi nhận hàng.' : 'VNPay đã xác nhận thanh toán cho đơn hàng của bạn.')
  : 'Giao dịch VNPay chưa được xác nhận. Kiểm tra trạng thái đơn trong lịch sử mua hàng hoặc liên hệ cửa hàng nếu bạn đã bị trừ tiền.';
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
