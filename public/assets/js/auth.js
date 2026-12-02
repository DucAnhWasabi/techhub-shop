const page = document.body.dataset.page;
const notice = document.querySelector('#notice');
let forgotStage = 'request';
let forgotEmail = '';

async function api(path, method = 'GET', data) {
  const headers = { Accept: 'application/json' };
  const options = { method, headers, credentials: 'same-origin' };
  if (!['GET', 'HEAD'].includes(method)) {
    const csrf = await fetch('/api/auth/csrf', { credentials: 'same-origin' }).then((r) => r.json());
    headers['Content-Type'] = 'application/json';
    headers['X-CSRF-Token'] = csrf.csrfToken;
    options.body = JSON.stringify(data || {});
  }
  const response = await fetch(path, options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Không thể thực hiện yêu cầu.');
  return result;
}

function show(message, isError = false) {
  notice.textContent = message;
  notice.className = `alert ${isError ? 'alert-danger' : 'alert-success'}`;
}

if (page === 'login') {
  const error = new URLSearchParams(window.location.search).get('error');
  if (error === 'account-banned') show('Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.', true);
  else if (error === 'oauth-failed') show('Đăng nhập qua mạng xã hội chưa thành công. Vui lòng thử lại.', true);
  else if (error === 'oauth-unavailable') show('Đăng nhập qua mạng xã hội chưa được cấu hình.', true);
}

const form = document.querySelector('form');
form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const value = (id) => document.querySelector(`#${id}`)?.value || '';
  try {
    if (page === 'register') {
      await api('/api/auth/register', 'POST', {
        email: value('email'), fullName: value('fullName'), address: value('address'), password: value('password')
      });
      window.location.assign('/account');
    } else if (page === 'login') {
      const result = await api('/api/auth/login', 'POST', { email: value('email'), password: value('password') });
      window.location.assign(result.data.role === 'admin' ? '/admin' : '/');
    } else if (page === 'forgot') {
      if (forgotStage === 'request') {
        forgotEmail = value('email');
        const result = await api('/api/auth/forgot-password', 'POST', { email: forgotEmail });
        show(result.message);
        form.innerHTML = `
          <label class="form-label" for="code">Mã xác minh 8 ký tự</label>
          <input class="form-control mb-3 text-uppercase" id="code" name="code" type="text" required minlength="8" maxlength="8" pattern="[A-Za-z0-9]{8}" autocomplete="one-time-code" autocapitalize="characters">
          <label class="form-label" for="password">Mật khẩu mới</label>
          <input class="form-control mb-4" id="password" type="password" required minlength="10" maxlength="128" autocomplete="new-password">
          <button class="btn btn-info w-100 fw-semibold">Xác minh và đặt mật khẩu</button>`;
        forgotStage = 'verify';
      } else {
        await api('/api/auth/reset-password', 'POST', { email: forgotEmail, code: value('code').toUpperCase(), newPassword: value('password') });
        show('Đặt lại mật khẩu thành công. Bạn có thể đăng nhập.');
        form.remove();
      }
    } else if (page === 'reset') {
      const result = await api('/api/auth/reset-password', 'POST', {
        email: value('email'), code: value('code').toUpperCase(), newPassword: value('password')
      });
      show(result.message);
      form.remove();
    } else if (page === 'setup-password') {
      const result = await api('/api/auth/request-password-setup', 'POST', { email: value('email') });
      show(result.message);
      form.remove();
    } else if (page === 'set-password') {
      const result = await api('/api/auth/set-password', 'POST', {
        token: new URLSearchParams(window.location.search).get('token'),
        password: value('password'), confirmPassword: value('confirmPassword')
      });
      show(result.message);
      form.remove();
      window.setTimeout(() => window.location.assign('/'), 900);
    }
  } catch (error) { show(error.message, true); }
});

if (page === 'login') {
  fetch('/api/auth/providers').then((response) => response.json()).then((providers) => {
    const links = [...document.querySelectorAll('#oauth-buttons a')];
    let enabled = false;
    for (const link of links) {
      const provider = link.href.includes('/google') ? 'google' : 'facebook';
      if (!providers[provider]) link.remove(); else enabled = true;
    }
    if (!enabled) document.querySelector('#oauth-note')?.classList.remove('d-none');
  }).catch(() => {});
}
