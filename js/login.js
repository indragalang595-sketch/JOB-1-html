// ================== TOGGLE PASSWORD VISIBILITY ==================
const togglePass = document.getElementById('togglePass');
const passwordInput = document.getElementById('password');

if (togglePass) {
  togglePass.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    togglePass.textContent = isPassword ? '🙈' : '👁️';
  });
}

// ================== LOGIN FORM SUBMIT (DEMO) ==================
const loginForm = document.getElementById('loginForm');
const loginBtn = document.getElementById('loginBtn');
const errorMsg = document.getElementById('errorMsg');

if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    errorMsg.classList.remove('show');

    const username = document.getElementById('username').value.trim();
    const password = passwordInput.value.trim();

    loginBtn.classList.add('loading');

    // Simulasi proses autentikasi
    setTimeout(() => {
      if (username.length > 0 && password.length > 0) {
        // Demo: anggap kombinasi apapun valid lalu arahkan ke dashboard
        loginBtn.querySelector('.btn-text').textContent = '✓ Berhasil! Mengarahkan...';
        loginBtn.classList.remove('loading');
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 800);
      } else {
        loginBtn.classList.remove('loading');
        errorMsg.classList.add('show');
      }
    }, 1200);
  });
}
