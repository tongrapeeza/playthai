/* Login / Register page logic */
(function () {
  'use strict';
  var S = window.GV, U = window.GVUI, $ = U.$, $$ = U.$$;

  function safeNext() {
    var n = U.qs('next');
    if (!n || /^https?:|^\/\//i.test(n)) return '';
    return n;
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (S.currentUser()) {
      // เข้าสู่ระบบอยู่แล้ว
      var next = safeNext();
      location.replace(next || (S.currentUser().role === 'admin' ? 'admin.html' : S.currentUser().role === 'creator' ? 'studio.html' : 'index.html'));
      return;
    }
    var loginForm = $('#loginForm');
    if (loginForm) initLogin(loginForm);
    var regForm = $('#registerForm');
    if (regForm) initRegister(regForm);
  });

  function setErr(form, field, msg) {
    var wrap = form.querySelector('[data-field="' + field + '"]');
    if (!wrap) return;
    wrap.classList.add('invalid');
    if (msg) { var e = wrap.querySelector('.error'); if (e) e.textContent = msg; }
  }
  function clearErrs(form) { $$('.field', form).forEach(function (f) { f.classList.remove('invalid'); }); }

  function initLogin(form) {
    $$('.demo-fill').forEach(function (b) {
      b.addEventListener('click', function () {
        $('#email').value = b.getAttribute('data-email');
        $('#password').value = 'demo1234';
        clearErrs(form);
        $('#loginError').textContent = '';
        $('#password').focus();
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrs(form);
      var email = $('#email').value.trim(), pw = $('#password').value;
      var ok = true;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr(form, 'email', 'กรุณากรอกอีเมลให้ถูกต้อง'); ok = false; }
      if (!pw) { setErr(form, 'password', 'กรุณากรอกรหัสผ่าน'); ok = false; }
      if (!ok) return;
      var res = S.login(email, pw);
      if (!res.ok) { setErr(form, 'form', ''); $('#loginError').textContent = res.error; return; }
      U.toast('เข้าสู่ระบบสำเร็จ ยินดีต้อนรับ ' + res.user.name.split(' ')[0], 'success');
      var next = safeNext();
      var dest = next || (res.user.role === 'admin' || res.user.role === 'moderator' ? 'admin.html' : res.user.role === 'creator' ? 'studio.html' : 'index.html');
      setTimeout(function () { location.href = dest; }, 350);
    });
    ['email', 'password'].forEach(function (id) {
      $('#' + id).addEventListener('input', function () { this.closest('.field').classList.remove('invalid'); $('#loginError').textContent = ''; });
    });
  }

  function initRegister(form) {
    var roleFromUrl = U.qs('role');
    if (roleFromUrl === 'creator') {
      var r = form.querySelector('input[name="role"][value="creator"]'); if (r) r.checked = true;
    }
    function syncRole() {
      var role = (form.querySelector('input[name="role"]:checked') || {}).value;
      $('#devNameField').classList.toggle('hidden', role !== 'creator');
    }
    $$('input[name="role"]', form).forEach(function (r) { r.addEventListener('change', syncRole); });
    syncRole();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrs(form);
      var role = (form.querySelector('input[name="role"]:checked') || {}).value || 'player';
      var data = {
        name: $('#regName').value, email: $('#regEmail').value, role: role,
        devName: $('#regDevName').value.trim(),
        password: $('#regPassword').value, passwordConfirm: $('#regPassword2').value
      };
      var bad = false;
      if (data.name.trim().length < 2) { setErr(form, 'name'); bad = true; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) { setErr(form, 'email'); bad = true; }
      if (role === 'creator' && data.devName.length < 2) { setErr(form, 'devName'); bad = true; }
      if (data.password.length < 8) { setErr(form, 'password'); bad = true; }
      if (data.password !== data.passwordConfirm) { setErr(form, 'passwordConfirm'); bad = true; }
      if (!$('#regTerms').checked) { setErr(form, 'terms'); bad = true; }
      if (bad) return;

      var res = S.register(data);
      if (!res.ok) { setErr(form, res.field || 'form', res.error); return; }
      U.toast('สมัครสมาชิกสำเร็จ! ยินดีต้อนรับสู่ PLAY-THAI', 'success');
      setTimeout(function () { location.href = res.user.role === 'creator' ? 'studio.html?welcome=1' : 'index.html'; }, 450);
    });

    $$('input', form).forEach(function (inp) {
      inp.addEventListener('input', function () { var f = inp.closest('.field'); if (f) f.classList.remove('invalid'); });
      inp.addEventListener('change', function () { var f = inp.closest('.field'); if (f) f.classList.remove('invalid'); });
    });
  }
})();
