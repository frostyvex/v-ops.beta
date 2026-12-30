V-OPS Assistant Beta 0.1.9 — Diagnóstico de execução
====================================================

Substitua no repositório:
- index.html -> raiz
- assistant/vops-assistant.user.js -> pasta assistant
- assistant/vops-assistant.user.js.txt -> pasta assistant

Esta versão acrescenta um sinal de diagnóstico no DOM:
- Se o userscript executar, a página identifica o marcador data-vops-userscript-ready.
- Se o marcador não aparecer, o problema é anterior à comunicação (injeção, permissão, @match ou execução).
- Se o marcador aparecer mas o ping não responder, o problema está na ponte de mensagens.

Após o commit:
1. Aguarde o GitHub Pages publicar.
2. Atualize o script no Tampermonkey usando o botão de instalação da página.
3. Recarregue o Beta e clique em "Verificar assistente".

Safari permanece fora desta rodada. Esta versão não preenche nem salva formulários.
