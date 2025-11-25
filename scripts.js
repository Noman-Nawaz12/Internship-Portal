// scripts.js — defensive version to prevent native submit + robust AJAX (for folder '/111')
(function(){
  const BASE_PATH = '/111'; // keep this for your folder
  function debugLog(...args){ console.log('[AUTH DEBUG]', ...args); }

  // show that script loaded immediately
  debugLog('scripts.js loaded, BASE_PATH=', BASE_PATH);

  // helper notification (same as your existing one)
  function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300 ${ type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white' }`;
    notification.innerHTML = `<div class="flex items-center"><i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} mr-2"></i>${message}</div>`;
    document.body.appendChild(notification);
    setTimeout(() => { notification.classList.remove('translate-x-full'); }, 100);
    setTimeout(() => { notification.classList.add('translate-x-full'); setTimeout(() => { document.body.removeChild(notification); }, 300); }, 3000);
  }

  // existing small helpers (togglePassword, toggleAuth, open/close modal, counters)
  function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    if (input.type === "password") {
      input.type = "text";
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 pointer-events-none" viewBox="0 0 24 24" fill="currentColor"><path d="M12 5c-7 0-10 7-10 7s3 7 10 7 10-7 10-7-3-7-10-7zm0 12 c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/><line x1="3" y1="3" x2="21" y2="21" stroke="currentColor" stroke-width="2"/></svg>`;
    } else {
      input.type = "password";
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 pointer-events-none" viewBox="0 0 24 24" fill="currentColor"><path d="M12 5c-7 0-10 7-10 7s3 7 10 7 10-7 10-7-3-7-10-7zm0 12 c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/></svg>`;
    }
  }
  function toggleAuth(type){ if (type === 'signup'){ document.getElementById('loginForm')?.classList.add('hidden'); document.getElementById('signupForm')?.classList.remove('hidden'); } else { document.getElementById('signupForm')?.classList.add('hidden'); document.getElementById('loginForm')?.classList.remove('hidden'); } }
  function openAuth(type='login'){ document.getElementById('loginForm')?.classList.add('hidden'); document.getElementById('signupForm')?.classList.add('hidden'); if(type==='signup') document.getElementById('signupForm')?.classList.remove('hidden'); else document.getElementById('loginForm')?.classList.remove('hidden'); document.getElementById('authModal')?.classList.remove('hidden'); }
  function closeAuth(){ document.getElementById('authModal')?.classList.add('hidden'); }
  function animateCounters(){ const counters=document.querySelectorAll('.stats-counter'); counters.forEach(counter=>{ const target=parseInt(counter.textContent.replace(/\D/g,''))||0; const increment=Math.max(1,Math.floor(target/50)); let current=0; const timer=setInterval(()=>{ current+=increment; if(current>=target){ counter.textContent=counter.textContent.replace(/\d+/,String(target)); clearInterval(timer);} else { counter.textContent=counter.textContent.replace(/\d+/,String(Math.floor(current))); } },50);}); }
  document.addEventListener('DOMContentLoaded', animateCounters);

  // prevent native form submit (capture phase) for signup/login so browser never sends a native request
  document.addEventListener('submit', function(e){
    const form = e.target;
    if (!form) return;
    const id = form.id || '';
    if (id === 'signupFormElem' || id === 'loginFormElem') {
      // block native submit at capture stage
      debugLog('Native submit intercepted for', id);
      e.preventDefault();
      e.stopImmediatePropagation && e.stopImmediatePropagation();
      // call handler manually
      if (id === 'signupFormElem') handleSignup(form);
      else handleLogin(form);
    }
  }, true); // use capture: true

  // also add click listeners to submit buttons to prevent double submits
  document.addEventListener('click', function(e){
    const btn = e.target.closest('button[type="submit"]');
    if (!btn) return;
    const form = btn.form;
    if (!form) return;
    const id = form.id || '';
    if (id === 'signupFormElem' || id === 'loginFormElem') {
      // ensure forms won't do a native submit if JS is active
      e.preventDefault();
      e.stopPropagation();
      debugLog('Submit button click intercepted for', id);
      if (id === 'signupFormElem') handleSignup(form);
      else handleLogin(form);
    }
  }, true);

  // actual AJAX handlers (reusable)
  async function handleSignup(form){
    const url = `${BASE_PATH}/signup.php`;
    const fd = new FormData(form);
    debugLog('AJAX signup ->', url);
    try {
      const res = await fetch(url, { method: 'POST', body: fd, credentials: 'same-origin' });
      const text = await res.text();
      debugLog('signup response', res.status, text);
      if (res.status === 405) { showNotification('Server rejected POST (405). Check signup.php on server.', 'error'); return; }
      if (res.ok && text.trim() === 'success') { showNotification('Account created — please login.', 'success'); toggleAuth('login'); form.reset(); }
      else { showNotification(text || 'Signup failed', 'error'); }
    } catch (err) {
      debugLog('signup fetch error', err);
      showNotification('Network error. Check console.', 'error');
    }
  }

  async function handleLogin(form){
    const url = `${BASE_PATH}/login.php`;
    const fd = new FormData(form);
    debugLog('AJAX login ->', url);
    try {
      const res = await fetch(url, { method: 'POST', body: fd, credentials: 'same-origin' });
      const text = await res.text();
      debugLog('login response', res.status, text);
      if (res.status === 405) { showNotification('Server rejected POST (405). Check login.php on server.', 'error'); return; }
      if (res.ok && text.trim() === 'success') { window.location.href = `${BASE_PATH}/`; }
      else { showNotification(text || 'Login failed', 'error'); }
    } catch (err) {
      debugLog('login fetch error', err);
      showNotification('Network error. Check console.', 'error');
    }
  }

  // also hook up forms in case someone wants progressive enhancement
  document.addEventListener('DOMContentLoaded', function(){
    const signupForm = document.getElementById('signupFormElem');
    const loginForm = document.getElementById('loginFormElem');
    if (signupForm) {
      // ensure native action doesn't fire accidentally
      signupForm.addEventListener('submit', function(e){ e.preventDefault(); handleSignup(signupForm); });
    }
    if (loginForm) {
      loginForm.addEventListener('submit', function(e){ e.preventDefault(); handleLogin(loginForm); });
    }
  });

  // expose small helpers globally (your HTML expects these)
  window.togglePassword = togglePassword;
  window.openAuth = openAuth;
  window.closeAuth = closeAuth;
  window.toggleAuth = toggleAuth;
  window.showNotification = showNotification;
  window.animateCounters = animateCounters;

})();



fetch('/111/login.php', {
  method: 'POST',
  body: new URLSearchParams({ email: 'test@example.com', password: 'x' }),
  credentials: 'same-origin'
}).then(r => r.text()).then(t => console.log('resp:', t)).catch(e => console.error('err', e));
