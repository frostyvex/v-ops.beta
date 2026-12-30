V-OPS Assistant Beta 0.1.8
==========================

Substitua no repositório v-ops.beta:
- index.html -> raiz
- assistant/vops-assistant.user.js -> pasta assistant
- assistant/vops-assistant.user.js.txt -> pasta assistant

Correção principal:
- Substitui a ponte postMessage por uma ponte DOM com MutationObserver.
- A página e o userscript trocam mensagens por atributos de um elemento DOM oculto.
- A lógica não depende de event.source nem de eventos CustomEvent entre contextos isolados.

Depois do commit:
1. Aguarde o GitHub Pages publicar.
2. Atualize o script no Tampermonkey pelo endereço:
   https://frostyvex.github.io/v-ops.beta/assistant/vops-assistant.user.js
3. Recarregue a página Beta.
4. Clique em "Verificar assistente".

O formulário SharePoint não é salvo nem enviado por esta versão.
