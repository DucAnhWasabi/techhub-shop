const formatPrice = (value) => `${Number(value).toLocaleString('en-US')}đ`;
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function card(product) {
  const image = product.image_url
    ? `<img class="product-image" src="${escapeHtml(product.image_url)}" alt="${escapeHtml(product.name)}" loading="lazy">`
    : `<div class="product-image d-flex align-items-center justify-content-center">${escapeHtml(product.category)}</div>`;
  return `<div class="col-12 col-sm-6 col-xl-3"><a class="product-link" href="/products/${encodeURIComponent(product.slug)}"><article class="product-card">
    ${image}<div class="card-body"><div class="product-brand">${escapeHtml(product.brand)}</div><h3 class="h6 mt-2">${escapeHtml(product.name)}</h3>
    <p class="small text-secondary">${escapeHtml(product.short_description)}</p><div class="product-rating">${Number(product.average_rating).toFixed(1)} ★ <span>(${Number(product.rating_count)} đánh giá)</span></div>
    <div class="product-price mt-2">${formatPrice(product.price_vnd)}</div></div></article></a></div>`;
}

function renderMiniPages(target, source, current, total) {
  target.innerHTML = Array.from({ length: total }, (_, index) => {
    const page = index + 1;
    return `<button class="page-button ${page === current ? 'active' : ''}" data-source="${source}" data-page="${page}" aria-current="${page === current ? 'page' : 'false'}">${page}</button>`;
  }).join('');
}

async function loadSection(source) {
  try {
    const section = source === 'new' ? 'new-products' : 'best-products';
    const pager = document.querySelector(source === 'new' ? '#new-pagination' : '#best-pagination');
    const params = new URLSearchParams({ page: String(Number(pager.dataset.page || 1)), limit: '4' });
    const response = await fetch(`/api/products/${source === 'new' ? 'new' : 'best-sellers'}?${params}`);
    if (!response.ok) {
      throw new Error('Không thể kết nối với API. Vui lòng khởi động Docker Compose.');
    }
    const result = await response.json();
    const data = result.data || [];
    document.querySelector(`#${section}`).innerHTML = data.length
      ? data.map(card).join('') : '<div class="col-12 text-secondary">Chưa có sản phẩm.</div>';
    pager.dataset.page = result.page || 1;
    renderMiniPages(pager, source, result.page || 1, result.totalPages || 1);
  } catch (error) {
    console.error(`Error loading ${source} section:`, error);
    const section = source === 'new' ? 'new-products' : 'best-products';
    document.querySelector(`#${section}`).innerHTML = `<div class="col-12 text-warning">⚠️ ${escapeHtml(error.message)}</div>`;
    throw error;
  }
}

async function loadCategories() {
  try {
    const response = await fetch('/api/categories');
    if (!response.ok) {
      throw new Error('Không thể kết nối với API. Vui lòng khởi động Docker Compose.');
    }
    const result = await response.json();
    const data = result.data || [];
    document.querySelector('#categories').innerHTML = data.length 
      ? data.map((category) => `
        <div class="col-6 col-md-4 col-lg-2"><a class="category-tile" href="/categories/${encodeURIComponent(category.slug)}">
          <span class="category-symbol">${escapeHtml(category.name.slice(0, 2).toUpperCase())}</span><strong>${escapeHtml(category.name)}</strong>
          <small>${Number(category.product_count)} sản phẩm</small></a></div>`).join('')
      : '<div class="col-12 text-secondary">Chưa có danh mục.</div>';
  } catch (error) {
    console.error('Error loading categories:', error);
    document.querySelector('#categories').innerHTML = `<div class="col-12 text-warning">⚠️ ${escapeHtml(error.message)}</div>`;
    throw error;
  }
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-source][data-page]');
  if (!button) return;
  const pager = document.querySelector(button.dataset.source === 'new' ? '#new-pagination' : '#best-pagination');
  pager.dataset.page = button.dataset.page;
  loadSection(button.dataset.source).catch(() => {});
});

Promise.all([loadSection('new'), loadSection('best'), loadCategories()]).catch((error) => {
  console.error('Failed to load homepage data:', error);
  const errorMsg = error.message.includes('Failed to fetch') || error.message.includes('NetworkError')
    ? 'Không thể kết nối với server. Vui lòng khởi động Docker Compose bằng lệnh: docker compose up -d'
    : error.message;
  document.querySelector('#new-section').innerHTML = `<div class="alert alert-danger">
    <h4>⚠️ Lỗi tải dữ liệu</h4>
    <p>${escapeHtml(errorMsg)}</p>
    <hr>
    <p class="mb-0"><strong>Hướng dẫn khắc phục:</strong></p>
    <ol class="mb-0">
      <li>Khởi động Docker Desktop</li>
      <li>Mở PowerShell trong thư mục dự án</li>
      <li>Chạy: <code>docker compose up -d --build</code></li>
      <li>Đợi tất cả services khởi động</li>
      <li>Tải lại trang này</li>
    </ol>
  </div>`;
  document.querySelector('#best-section').style.display = 'none';
  document.querySelector('#categories').parentElement.style.display = 'none';
});
