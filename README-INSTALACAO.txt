V-OPS Assistant Beta 0.1.6

Arquivos para substituir no repositório frost.../v-ops.beta:
- index.html (raiz)
- assistant/vops-assistant.user.js
- assistant/vops-assistant.user.js.txt

Depois do commit, abra o script publicado no Firefox/Edge e atualize a instalação no Tampermonkey.
No V-OPS Beta, recarregue a página e clique em Verificar assistente.

Esta versão troca a comunicação CustomEvent por uma ponte postMessage validada por origem e janela, para evitar depender do compartilhamento de CustomEvent entre o userscript e a página. Também mantém a detecção por meta tag e acrescenta fallback pelo caminho /v-ops.beta/.

Nenhum formulário é salvo automaticamente. Teste primeiro com dados DEMO.
