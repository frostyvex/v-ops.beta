# Ciclo Beta → Produção (sites separados)

1. Publicar esta cópia integral somente em `frostyvex/v-ops.beta`.
2. Testar a cópia local do V-OPS Beta, V-Drops e Assistant Beta. Não usar dados reais.
3. Testar preenchimento e anexo no SharePoint MV23; sempre cancelar o formulário, sem salvar.
4. Reunir logs do ícone 🐞 no V-OPS Beta e do painel Assistant no SharePoint.
5. Corrigir e repetir até o fluxo completo estar aprovado em Edge, Firefox Android e Safari iOS.
6. Só então preparar um pacote separado de promoção para `frostyvex/v-ops`.

## Deixar o Beta igual à produção
`python3 atualizar-beta.py <pasta do v-ops na branch site>` copia o app atual e refaz as diferenças do Beta. Se a produção mudar um trecho esperado, o script para: ajuste o script, nunca copie na mão. Depois: `python3 tests/isolamento.test.py`.
Recurso novo em teste aqui precisa ir antes para o script ou para a produção, senão a próxima atualização o apaga.

## O que NÃO copiar para a produção
- `firebase-config.js` do Beta (está vazio por segurança).
- `VOPS_BETA_LOCAL` e o bypass local do `vops-cloud.js`.
- `manifest.webmanifest` e `sw.js` Beta sem ajustar nomes/scope/cache.
- `beta-isolamento.js`, `beta-faixa.js`, a CSP da página, `SYNC_URL` vazio, a equipe fictícia e o bloqueio de envio do `v-drops.js`.
- A falta do vídeo de abertura: o Beta entra direto de propósito; a produção mantém o vídeo.
- Userscript Beta com updateURL `/v-ops.beta/`.
- Página Assistant Lab e banner de testes.

## O que será promovido depois da aprovação
- `v-drops.js` e suas chamadas em `index.html`.
- `vops-diagnostics.js` e o botão 🐞.
- Entrada `V-Drops · SharePoint` na tela Início.
- Ajustes de geração/transferência de imagem e clipboard.
- Alterações aprovadas no Assistant, reconstruídas como userscript estável com updateURL `/v-ops/`.

A produção manterá seu `firebase-config.js` atual, sua identidade PWA, configurações e sincronização. A promoção será preparada a partir do código de produção, nunca copiando o Beta inteiro sobre ele.
