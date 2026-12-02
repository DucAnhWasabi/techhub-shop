const money = (value) => `${Number(value).toLocaleString('vi-VN')} đ`;
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const labels = { pending: 'Chờ shop xác nhận', confirmed: 'Shop đã xác nhận', processing: 'Đang chuẩn bị hàng', shipped: 'Shop đã gửi hàng', delivered: 'Bạn đã xác nhận nhận hàng', cancelled: 'Đã hủy' };
const paymentLabels = { paid: 'Đã thanh toán', unpaid: 'Chưa thanh toán', failed: 'Thanh toán thất bại', cancelled: 'Đã hủy thanh toán' };
const methodLabels = { cod: 'Thanh toán khi nhận hàng', vnpay: 'VNPay sandbox' };

async function load() {
  const id = window.location.pathname.split('/').pop();
  const response = await fetch(`/api/me/orders/${encodeURIComponent(id)}`);
  const result = await response.json();
  if (response.status === 401) { window.location.assign('/login'); return; }
  if (!response.ok) throw new Error(result.error || 'Không tìm thấy đơn hàng.');
  const order = result.data;
  const address = order.shipping_address_snapshot || {};
  const paymentLabel = order.payment_method === 'cod'
    ? (order.payment_status === 'paid' ? 'COD · đã thu khi giao' : 'COD · thu trực tiếp khi giao')
    : order.payment_status === 'paid' ? 'VNPay · đã thanh toán'
      : order.payment_status === 'failed' ? 'VNPay · thanh toán thất bại'
        : order.payment_status === 'cancelled' ? 'VNPay · đã hủy thanh toán' : 'VNPay · đang chờ thanh toán';
  const paymentTone = order.payment_status === 'paid' ? 'paid' : order.payment_status === 'failed' || order.payment_status === 'cancelled' ? 'failed' : 'pending';
  document.title = `${order.order_number} — TechHub`;
  const historyTable = order.statusHistory.length
    ? `<div class="table-responsive"><table class="table table-dark table-sm align-middle mb-0"><thead><tr><th>Trạng thái</th><th>Ghi chú</th><th class="text-nowrap">Thời gian cập nhật</th></tr></thead><tbody>${order.statusHistory.map((entry) => `<tr><td><span class="status-badge status-${escapeHtml(entry.status)}">${escapeHtml(labels[entry.status] || entry.status)}</span></td><td>${escapeHtml(entry.note || '—')}</td><td class="text-nowrap">${new Date(entry.created_at).toLocaleString('vi-VN')}</td></tr>`).join('')}</tbody></table></div>`
    : '<p class="small text-secondary mb-0">Chưa có cập nhật trạng thái.</p>';
  document.querySelector('#order-detail').innerHTML = `
    <div class="eyebrow">ORDER DETAILS</div><div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2"><h1 class="h2 mb-0">${escapeHtml(order.order_number)}</h1><span class="status-badge status-${escapeHtml(order.status)}">${escapeHtml(labels[order.status] || order.status)}</span></div>
    <p class="small text-secondary">Shop cập nhật các bước xử lý. Khi hàng tới tay bạn, hãy xác nhận đã nhận để hoàn tất đơn.</p>
    ${order.status === 'shipped' ? '<div class="delivery-confirm-box"><div><strong>Đơn hàng đang được vận chuyển</strong><span class="d-block small text-secondary mt-1">Khi đã nhận đủ sản phẩm, xác nhận để hoàn tất đơn.</span></div><button id="confirm-received" class="btn btn-success">Tôi đã nhận hàng</button></div>' : ''}
    <p class="text-secondary">Đặt lúc ${new Date(order.created_at).toLocaleString('vi-VN')}</p>
    <div class="d-flex flex-wrap gap-2 mb-3"><span class="payment-badge payment-${paymentTone}">Thanh toán: ${escapeHtml(paymentLabel)}</span></div>
    <div class="row g-4"><section class="col-lg-7"><div class="auth-panel p-4 rounded-4"><h2 class="h5">Sản phẩm</h2>${order.items.map((item) => `<div class="summary-line align-items-start py-2"><span>${escapeHtml(item.product_name_snapshot)}<small class="d-block text-secondary">${escapeHtml(item.variant_name_snapshot)} · ${escapeHtml(item.sku_snapshot)} × ${item.quantity}</small></span><strong>${money(item.line_total_vnd)}</strong></div>`).join('')}</div>
      <div class="auth-panel p-4 rounded-4 mt-3"><h2 class="h5">Lịch sử trạng thái (mới nhất trước)</h2>${historyTable}</div></section>
      <aside class="col-lg-5"><div class="auth-panel p-4 rounded-4"><h2 class="h5">Giao hàng & thanh toán</h2><p>${escapeHtml(order.recipient_name)}<br>${escapeHtml([address.line1,address.line2,address.ward,address.district,address.province,address.postalCode].filter(Boolean).join(', '))}<br>${escapeHtml(order.email)}</p>
        <div class="summary-line"><span>Phương thức</span><strong>${escapeHtml(methodLabels[order.payment_method] || order.payment_method)}</strong></div><div class="summary-line"><span>Trạng thái thanh toán</span><strong>${escapeHtml(order.payment_method === 'cod' && order.payment_status === 'unpaid' ? 'COD – thu tiền khi xác nhận nhận hàng' : paymentLabels[order.payment_status] || order.payment_status)}</strong></div>
        <div class="summary-line"><span>Tạm tính</span><strong>${money(order.subtotal_vnd)}</strong></div><div class="summary-line"><span>Giảm giá</span><strong>−${money(order.discount_vnd)}</strong></div><div class="summary-line"><span>Thuế</span><strong>${money(order.tax_vnd)}</strong></div><div class="summary-line"><span>Giao hàng</span><strong>${money(order.shipping_fee_vnd)}</strong></div><div class="summary-line"><span>Điểm đã dùng</span><strong>−${money(order.loyalty_redeemed_vnd)}</strong></div><hr class="border-secondary"><div class="summary-line total-line"><span>Tổng cộng</span><strong>${money(order.total_vnd)}</strong></div></div></aside></div>`;

  document.querySelector('#confirm-received')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const { csrfToken } = await fetch('/api/auth/csrf').then((res) => res.json());
      const receipt = await fetch(`/api/me/orders/${encodeURIComponent(id)}/received`, {
        method: 'POST', credentials: 'same-origin', headers: { 'X-CSRF-Token': csrfToken, Accept: 'application/json' }
      });
      const body = await receipt.json();
      if (!receipt.ok) throw new Error(body.error || 'Không xác nhận được đã nhận hàng.');
      await load();
    } catch (error) {
      const box = document.querySelector('#order-detail-notice');
      box.textContent = error.message;
      box.classList.remove('d-none');
      button.disabled = false;
    }
  });
}

load().catch((error) => { const box = document.querySelector('#order-detail-notice'); box.textContent = error.message; box.classList.remove('d-none'); });
