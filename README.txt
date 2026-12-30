V-OPS ASSISTANT BETA 0.1.2

ARQUIVO A SUBSTITUIR NO GITHUB:
assistant/vops-assistant.user.js

O QUE FOI CORRIGIDO:
- O script agora reconhece o formulário moderno do SharePoint:
  /teams/TT-Jacarepagu-MV23/Lists/Status de Voos/NewForm.aspx
- Mantém compatibilidade com o formulário clássico:
  /teams/TT-Jacarepagu-MV23/_layouts/15/listform.aspx
- Verifica o caminho e, quando disponível, o ListId ou parâmetro id da lista MV23.
- Continua operando somente com dados DEMO e não preenche, salva ou envia campos.

COMO ATUALIZAR:
1. No GitHub, abra a pasta assistant do repositório v-ops.beta.
2. Abra vops-assistant.user.js e substitua o conteúdo pelo arquivo deste pacote.
3. Faça Commit changes.
4. No Edge, abra o endereço publicado do script:
   https://frostyvex.github.io/v-ops.beta/assistant/vops-assistant.user.js
5. No Tampermonkey, confirme a atualização do V-OPS Assistant para a versão 0.1.2.
6. Volte ao V-OPS Beta, envie novamente o pacote fictício (ele expira em 15 minutos).
7. Abra o formulário Novo item da lista MV23.

IMPORTANTE:
O pacote contém apenas o userscript e sua cópia TXT. O index.html da página Beta não precisa ser alterado para esta correção.
