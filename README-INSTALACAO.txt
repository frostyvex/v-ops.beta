V-OPS Assistant Beta 0.2.2 — Correção do campo Preposto
=========================================================

Substitua no repositório Beta:
- index.html
- assistant/vops-assistant.user.js
- assistant/vops-assistant.user.js.txt

ALTERAÇÃO
Na versão 0.2.1, o fluxo encerrava a função quando não encontrava uma sugestão
correspondente no diretório MODEC. Por isso o ciclo focus/blur não era executado.

Na 0.2.2:
1. Tenta selecionar uma sugestão correspondente, quando disponível.
2. Mesmo sem sugestão detectada, executa click/focus/blur no campo.
3. Aguarda a atualização de validação do SharePoint.
4. Confere se o texto permaneceu e se o aviso de obrigatório foi removido.
5. Registra no log qual caminho foi usado e o estado da validação.

IMPORTANTE
O assistente não clica em Salvar e não envia o formulário. O sucesso do campo
só é registrado se o texto permanecer e a validação não indicar erro.

TESTE
- Edge PC primeiro, depois Firefox Android.
- Use um formulário de teste.
- Verifique se a mensagem "You can't leave this blank" desaparece sem toque manual.
- Se não desaparecer, copie o log e envie para análise.
