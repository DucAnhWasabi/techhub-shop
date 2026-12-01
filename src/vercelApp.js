const express = require('express');
const path = require('path');
const apiApp = require('./apiApp');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../frontend/views'));

// Vercel phân phối public/ qua CDN; middleware này giữ cách phục vụ assets khi chạy local.
app.use('/assets', express.static(path.join(__dirname, '../public/assets')));
app.use(apiApp);

app.get('/', (_req, res) => res.render('home'));
app.get('/privacy', (_req, res) => res.render('privacy'));
app.get('/products', (_req, res) => res.render('catalog', { pageTitle: 'Tất cả sản phẩm', categorySlug: '' }));
app.get('/categories/:slug', (req, res) => res.render('catalog', { pageTitle: 'Danh mục sản phẩm', categorySlug: req.params.slug }));
app.get('/search', (_req, res) => res.render('catalog', { pageTitle: 'Kết quả tìm kiếm', categorySlug: '' }));
app.get('/products/:slug', (_req, res) => res.render('product'));
app.get('/cart', (_req, res) => res.render('cart'));
app.get('/checkout', (_req, res) => res.render('checkout'));
app.get('/orders', (_req, res) => res.render('orders'));
app.get('/orders/:id', (_req, res) => res.render('order-detail'));
app.get('/login', (_req, res) => res.render('auth', { mode: 'login', title: 'Đăng nhập' }));
app.get('/register', (_req, res) => res.render('auth', { mode: 'register', title: 'Tạo tài khoản' }));
app.get('/forgot-password', (_req, res) => res.render('auth', { mode: 'forgot', title: 'Khôi phục mật khẩu' }));
app.get('/reset-password', (_req, res) => res.render('auth', { mode: 'reset', title: 'Đặt mật khẩu mới' }));
app.get('/set-password', (_req, res) => res.render('auth', { mode: 'set-password', title: 'Tạo mật khẩu' }));
app.get('/setup-password', (_req, res) => res.render('auth', { mode: 'setup-password', title: 'Tạo mật khẩu đăng nhập' }));
app.get('/check-email', (_req, res) => res.render('auth', { mode: 'check-email', title: 'Kiểm tra email' }));
app.get('/checkout/result', (_req, res) => res.render('checkout-result'));
app.get('/account', (_req, res) => res.render('account'));
app.get('/admin', (_req, res) => res.render('admin'));

module.exports = app;
