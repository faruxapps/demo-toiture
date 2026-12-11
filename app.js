(function () {
  'use strict';

  var form = document.getElementById('quote-form');
  var success = document.getElementById('success');
  var again = document.getElementById('again');

  function fieldOf(id) {
    var el = document.getElementById(id);
    return { el: el, wrap: el.closest('.field'), err: document.getElementById(id + '-err') };
  }

  function setError(id, msg) {
    var f = fieldOf(id);
    f.err.textContent = msg || '';
    if (msg) { f.wrap.classList.add('invalid'); f.el.setAttribute('aria-invalid', 'true'); }
    else { f.wrap.classList.remove('invalid'); f.el.removeAttribute('aria-invalid'); }
  }

  function digits(s) { return (s || '').replace(/\D/g, ''); }

  function validate() {
    var ok = true;
    var first = null;
    function fail(id, msg) { setError(id, msg); if (!first) first = document.getElementById(id); ok = false; }

    var name = form.name.value.trim();
    if (name.length < 2) fail('name', 'Please enter your name.'); else setError('name');

    var phoneDigits = digits(form.phone.value);
    if (phoneDigits.length < 10 || phoneDigits.length > 11) fail('phone', 'Enter a 10-digit phone number so we can call you.'); else setError('phone');

    var email = form.email.value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('email', 'That email does not look right.'); else setError('email');

    if (form.address.value.trim().length < 4) fail('address', 'Enter the property address or ZIP code.'); else setError('address');

    if (!form.service.value) fail('service', 'Choose what you need help with.'); else setError('service');

    if (first) first.focus();
    return ok;
  }

  function formatPhone(raw) {
    var d = digits(raw);
    if (d.length === 11 && d[0] === '1') d = d.slice(1);
    if (d.length === 10) return '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
    return raw.trim();
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;
      document.getElementById('s-name').textContent = form.name.value.trim().split(/\s+/)[0];
      document.getElementById('s-phone').textContent = formatPhone(form.phone.value);
      document.getElementById('s-address').textContent = form.address.value.trim();
      document.getElementById('s-service').textContent = form.service.value;
      form.hidden = true;
      success.hidden = false;
      success.focus();
      success.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });

    ['name', 'phone', 'email', 'address', 'service'].forEach(function (id) {
      var el = document.getElementById(id);
      el.addEventListener('input', function () { if (el.closest('.field').classList.contains('invalid')) validate(); });
    });
  }

  if (again) {
    again.addEventListener('click', function () {
      form.reset();
      success.hidden = true;
      form.hidden = false;
      document.getElementById('name').focus();
    });
  }

  // Install button (Chrome / Edge / Android)
  var deferred = null;
  var installBtn = document.getElementById('install');
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (installBtn) installBtn.hidden = false;
  });
  if (installBtn) {
    installBtn.addEventListener('click', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.finally(function () { deferred = null; installBtn.hidden = true; });
    });
  }
  window.addEventListener('appinstalled', function () { if (installBtn) installBtn.hidden = true; });

  // Offline support
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      try { navigator.serviceWorker.register('/sw.js'); } catch (err) { /* ignore */ }
    });
  }
})();
