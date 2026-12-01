(() => {
  if (new URLSearchParams(window.location.search).get('payment') !== 'success') return;

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[char]);
  const money = (value) => `${Number(value || 0).toLocaleString('en-US')}đ`;
  const done = document.querySelector('#checkout-done');
  const form = document.querySelector('#checkout-form');
  const steps = document.querySelector('.checkout-steps');
  const notice = document.querySelector('#checkout-notice');

  fetch('/api/checkout/result', { credentials:'same-origin', headers:{ Accept:'application/json' } })
    .then(async (response) => {
      const result = await response.json();
      if (!response.ok || !result.data) throw new Error('Không tải được chi tiết đơn hàng. Hãy kiểm tra lịch sử mua hàng.');
      return result.data;
    })
    .then((order) => {
      const address = order.shipping_address_snapshot || {};
      const addressText = [address.line1,address.line2,address.ward,address.district,address.province,address.postalCode || address.postal_code]
        .filter(Boolean).map(escapeHtml).join(', ');
      const items = order.items.map((item) => `
        <div class="summary-line small py-2 border-bottom border-secondary-subtle">
          <span>${escapeHtml(item.product_name_snapshot)} · ${escapeHtml(item.variant_name_snapshot)} × ${Number(item.quantity)}</span>
          <strong>${money(item.line_total_vnd)}</strong>
        </div>`).join('');
      const history = order.statusHistory.map((entry) => `
        <li class="mb-2"><strong>${escapeHtml(entry.status)}</strong> · ${escapeHtml(entry.note || '')}
          <span class="d-block small text-secondary">${escapeHtml(new Date(entry.created_at).toLocaleString('vi-VN'))}</span></li>`).join('');

      form.classList.add('d-none');
      steps.classList.add('d-none');
      notice.classList.add('d-none');
      done.classList.remove('d-none');
      done.innerHTML = `
        <div class="eyebrow">PAYMENT COMPLETE</div>
        <h2 class="h3 mt-2">Thanh toán thành công</h2>
        <p>Mã đơn hàng: <strong>${escapeHtml(order.order_number)}</strong></p>
        <p>Trạng thái: <strong>${escapeHtml(order.status)}</strong> · Thanh toán: <strong>Đã thanh toán VNPay</strong></p>
        <h3 class="h5 mt-4">Sản phẩm</h3>${items}
        <h3 class="h5 mt-4">Lịch sử trạng thái</h3><ol class="ps-3">${history}</ol>
        <div class="summary-line mt-3"><span>Tạm tính</span><strong>${money(order.subtotal_vnd)}</strong></div>
        <div class="summary-line"><span>Giảm giá</span><strong>−${money(order.discount_vnd)}</strong></div>
        <div class="summary-line"><span>Thuế</span><strong>${money(order.tax_vnd)}</strong></div>
        <div class="summary-line"><span>Phí giao hàng</span><strong>${money(order.shipping_fee_vnd)}</strong></div>
        <div class="summary-line total-line mt-2"><span>Tổng thanh toán</span><strong>${money(order.total_vnd)}</strong></div>
        <h3 class="h5 mt-4">Địa chỉ nhận hàng</h3>
        <p>${escapeHtml(address.recipientName || order.recipient_name)}<br>${addressText}<br>${escapeHtml(order.email)}</p>
        <p class="text-secondary">${order.emailSent ? 'Email xác nhận đã được gửi.' : 'Đơn đã được xác nhận nhưng email chưa gửi được. Hệ thống sẽ thử lại khi VNPay gửi thông báo giao dịch.'}</p>
        <a class="btn btn-info" href="/">Về cửa hàng</a>`;
    })
    .catch((error) => {
      form.classList.add('d-none');
      steps.classList.add('d-none');
      notice.textContent = `${error.message} Thanh toán đã được VNPay xác nhận.`;
      notice.className = 'alert alert-warning';
    });
})();
