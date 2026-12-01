const money = (value) => `${Number(value).toLocaleString('vi-VN')} đ`;
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const statusLabels = { pending: 'Chờ shop xác nhận', confirmed: 'Shop đã xác nhận', processing: 'Shop đang chuẩn bị hàng', shipped: 'Shop đã gửi hàng', delivered: 'Bạn đã xác nhận nhận hàng', cancelled: 'Đơn đã hủy' };
const pageSize = 10;
let page = 1;

async function load() {
  const response = await fetch(`/api/me/orders?page=${page}&limit=${pageSize}`);
  const result = await response.json();
  if (response.status === 401) { window.location.assign('/login'); return; }
  if (!response.ok) throw new Error(result.error || 'Không tải được lịch sử đơn hàng.');
  const target = document.querySelector('#orders-list');
  target.innerHTML = result.data.length ? result.data.map((order) => {
    const paymentLabel = order.payment_method === 'cod'
      ? (order.payment_status === 'paid' ? 'COD · đã thu khi giao' : 'COD · thu trực tiếp khi giao')
      : order.payment_status === 'paid' ? 'VNPay · đã thanh toán'
        : order.payment_status === 'failed' ? 'VNPay · thanh toán thất bại'
          : order.payment_status === 'cancelled' ? 'VNPay · đã hủy thanh toán' : 'VNPay · đang chờ thanh toán';
    const paymentTone = order.payment_status === 'paid' ? 'paid' : order.payment_status === 'failed' || order.payment_status === 'cancelled' ? 'failed' : 'pending';
    const status = statusLabels[order.status] || order.status;
    return `<a class="order-card" href="/orders/${encodeURIComponent(order.id)}"><div><span class="text-secondary small">${new Date(order.created_at).toLocaleString('vi-VN')}</span><h2 class="h6 mt-1 mb-0">${escapeHtml(order.order_number)}</h2><span class="small text-secondary">${order.items.map((item) => `${escapeHtml(item.name)} × ${Number(item.quantity)}`).join(' · ')}</span></div>
      <div class="text-end"><span class="status-badge status-${escapeHtml(order.status)}">Đơn: ${escapeHtml(status)}</span><span class="payment-badge payment-${paymentTone} d-block mt-1">${escapeHtml(paymentLabel)}</span><strong class="d-block mt-2">${money(order.total_vnd)}</strong></div></a>`;
  }).join('') : '<div class="empty-state">Bạn chưa có đơn hàng nào.</div>';
  document.querySelector('#orders-pagination').innerHTML = Array.from({ length: result.totalPages }, (_, index) => `<button class="page-button ${index + 1 === result.page ? 'active' : ''}" data-page="${index + 1}">${index + 1}</button>`).join('');
}

document.querySelector('#orders-pagination').addEventListener('click', (event) => {
  const nextPage = Number(event.target.dataset.page);
  if (!nextPage) return;
  page = nextPage; load().catch(showError);
});

function showError(error) { const box = document.querySelector('#orders-notice'); box.textContent = error.message; box.classList.remove('d-none'); }
load().catch(showError);
