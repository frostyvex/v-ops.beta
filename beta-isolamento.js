/* V-OPS Beta · isolamento dos dados. Tem de ser o PRIMEIRO script de toda página do Beta.
   O navegador separa os dados por domínio, não por pasta: em frostyvex.github.io, o Beta e o V-Ops de produção
   dividem o mesmo localStorage. Aqui toda chave usada pelo Beta ganha o prefixo "beta:", então ele não vê nem
   altera voos, cadastro ou chave da equipe da produção. O resto do código continua usando os nomes de sempre.
   Isto evita mistura acidental. NÃO é barreira contra código malicioso: para isso o Beta precisa de outro domínio. */
(function (root) {
  'use strict';
  var P = 'beta:', SP = root.Storage && root.Storage.prototype, L;
  try { L = root.localStorage; } catch (e) { return; }
  if (!SP || !L || SP.__vopsBeta) return;
  var get = SP.getItem, set = SP.setItem, rem = SP.removeItem, key = SP.key, clear = SP.clear,
    len = Object.getOwnPropertyDescriptor(SP, 'length').get;
  function minhas() {
    var o = [], n = len.call(L), k;
    for (var i = 0; i < n; i++) { k = key.call(L, i); if (k !== null && k.indexOf(P) === 0) o.push(k); }
    return o;
  }
  SP.getItem = function (k) { return get.call(this, this === L ? P + k : k); };
  SP.setItem = function (k, v) { return set.call(this, this === L ? P + k : k, v); };
  SP.removeItem = function (k) { return rem.call(this, this === L ? P + k : k); };
  SP.key = function (i) { if (this !== L) return key.call(this, i); var k = minhas()[i]; return k === undefined ? null : k.slice(P.length); };
  SP.clear = function () { if (this !== L) return clear.call(this); minhas().forEach(function (k) { rem.call(L, k); }); };
  Object.defineProperty(SP, 'length', { configurable: true, enumerable: true, get: function () { return this === L ? minhas().length : len.call(this); } });
  Object.defineProperty(SP, '__vopsBeta', { value: true });
})(window);
