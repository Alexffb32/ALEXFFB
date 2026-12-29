/* Aviso de cookies. Só há cookies essenciais; a escolha fica guardada para que
   qualquer análise futura só arranque com window.alexConsent() === 'accepted'. */
(function () {
  var NAME = 'alexffb_consent';
  function read() {
    var m = document.cookie.match(/(?:^|; )alexffb_consent=(accepted|essential)/);
    return m ? m[1] : null;
  }
  window.alexConsent = read;

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/assets/consent.css';
  document.head.appendChild(css);

  var box;
  function save(value) {
    var secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = NAME + '=' + value + '; Max-Age=15552000; Path=/; SameSite=Lax' + secure;
    box.remove();
    box = null;
    document.dispatchEvent(new CustomEvent('alex:consent', { detail: value }));
  }
  function open() {
    if (box) return;
    box = document.createElement('section');
    box.className = 'ck';
    box.setAttribute('aria-label', 'Cookies');
    box.innerHTML =
      '<p>Este site usa apenas cookies essenciais. Não há publicidade nem análise de visitas. ' +
      '<a href="/cookies/">Política de Cookies</a></p>' +
      '<div><button type="button" data-v="essential">Só o essencial</button>' +
      '<button type="button" data-v="accepted">Aceitar</button></div>';
    box.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-v');
      if (v) save(v);
    });
    document.body.appendChild(box);
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-cookies]')) open();
  });
  function start() { if (!read()) open(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
