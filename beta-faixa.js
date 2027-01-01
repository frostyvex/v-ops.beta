/* V-OPS Beta · faixa vermelha de aviso em toda página do Beta.
   No app ela entra dentro do cabeçalho fixo; nas outras páginas, fica presa no topo. Não dá para fechar, de propósito. */
(function (root) {
  'use strict';
  var D = root.document, ID = 'beta-faixa';
  var css = '#' + ID + '{box-sizing:border-box;width:100%;background:#B3263E;color:#fff;text-align:center;padding:9px 14px;font:800 21px/1.2 Inter,system-ui,sans-serif;letter-spacing:.02em}' +
    '#' + ID + ' small{display:block;margin-top:2px;font:600 15px/1.3 Inter,system-ui,sans-serif;letter-spacing:0}' +
    '#' + ID + '.solta{position:sticky;top:0;z-index:2147482000}' +
    '.beta-selo{flex:none;padding:3px 8px;border-radius:999px;background:#B3263E;color:#fff;font:800 14px/1.2 system-ui,sans-serif}.beta-aviso{display:inline-block;margin:2px 0;padding:2px 8px;border-radius:6px;background:#B3263E;color:#fff}' +
    '@media (max-width:640px){.beta-selo{display:none}}' +
    '@media (max-width:640px){#' + ID + '{font-size:18px;padding:7px 10px}#' + ID + ' small{font-size:14px}}@media print{#' + ID + '{display:none}}';
  function poe() {
    if (D.getElementById(ID)) return;
    var s = D.createElement('style'), f = D.createElement('div'), hd = D.getElementById('hd'), fb = D.getElementById('fb');
    s.textContent = css; D.head.appendChild(s);
    f.id = ID; f.setAttribute('role', 'note');
    f.innerHTML = 'AMBIENTE DE TESTE · V-OPS BETA<small>Nada aqui muda seus voos, a planilha ou a nuvem.</small>';
    if (hd) { hd.insertBefore(f, fb && fb.parentNode === hd ? fb : null); if (typeof root.fbar === 'function') root.fbar(); }
    else { f.className = 'solta'; D.documentElement.insertBefore(f, D.body); }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', poe); else poe();
})(window);
