(() => {
  const nav = document.querySelector('.site-navbar');
  if (!nav) return;

  const setVisible = (selector, visible) => {
    nav.querySelectorAll(selector).forEach((element) => { element.hidden = !visible; });
  };

  fetch('/api/auth/session', { credentials: 'same-origin' })
    .then((response) => response.ok ? response.json() : null)
    .then((result) => {
      const user = result?.data;
      setVisible('[data-nav-customer]', Boolean(user && user.role !== 'admin'));
      setVisible('[data-nav-admin]', Boolean(user && user.role === 'admin'));
      setVisible('[data-nav-login], [data-nav-register]', !user);
      setVisible('[data-nav-logout]', Boolean(user));
    })
    .catch(() => {});

  fetch('/api/cart', { credentials: 'same-origin' })
    .then((response) => response.ok ? response.json() : null)
    .then((result) => {
      const count = (result?.data?.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
      nav.querySelector('[data-nav-cart-count]').textContent = String(count);
    })
    .catch(() => {});

  nav.addEventListener('click', async (event) => {
    if (!event.target.closest('[data-nav-logout]')) return;
    const button = nav.querySelector('[data-nav-logout]');
    button.disabled = true;
    try {
      const csrf = await fetch('/api/auth/csrf', { credentials: 'same-origin' }).then((response) => response.json());
      const response = await fetch('/api/auth/logout', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'X-CSRF-Token': csrf.csrfToken, Accept: 'application/json' }
      });
      if (response.ok) window.location.assign('/');
    } catch (_error) {
      button.disabled = false;
    }
  });
})();
