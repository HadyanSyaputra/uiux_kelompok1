/* Login page */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const user = document.getElementById('username');
  const pwd = document.getElementById('password');
  const btn = document.getElementById('btnLogin');

  const saved = localStorage.getItem('mwRemember');
  if (saved) { user.value = saved; document.getElementById('remember').checked = true; }

  document.getElementById('togglePwd').addEventListener('click', function () {
    const show = pwd.type === 'password';
    pwd.type = show ? 'text' : 'password';
    this.querySelector('i').className = show ? 'bi bi-eye' : 'bi bi-eye-slash';
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    form.classList.add('was-validated');
    if (!form.checkValidity()) return;

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Signing in...';
    if (document.getElementById('remember').checked) localStorage.setItem('mwRemember', user.value);
    else localStorage.removeItem('mwRemember');
    sessionStorage.setItem('mwUser', user.value.trim());
    setTimeout(() => { window.location.href = 'home.html'; }, 700);
  });
});
