V-OPS Assistant Beta 0.2.1 — Correção do People Picker
=========================================================

Substitua no repositório Beta:
- index.html
- assistant/vops-assistant.user.js
- assistant/vops-assistant.user.js.txt

CORREÇÃO
Depois de escolher a sugestão correspondente do diretório MODEC no campo
"Preposto Responsável 1", o script agora executa um ciclo de foco/saída
(focus -> blur/focusout), aguarda a atualização assíncrona do SharePoint e
registra o resultado no log de diagnóstico.

O script não seleciona a primeira sugestão automaticamente: exige correspondência
com o nome esperado. Não clica em Salvar e não envia o formulário.

VALIDAÇÃO
- Sintaxe JavaScript validada com Node.js.
- O comportamento precisa ser confirmado em um formulário de teste no Edge e Firefox.
- Se a validação continuar aparecendo, copie o log do painel no SharePoint.
