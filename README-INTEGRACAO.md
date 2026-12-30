# V-OPS Assistant 0.3.1 — integração de imagem V-Drops

Esta versão adiciona recebimento temporário de PNG enviado pelo V-Drops. Na página SharePoint MV23, o usuário escolhe **Anexar imagem recebida do V-Drops**. O userscript não salva o formulário.

O PNG é mantido no armazenamento do gerenciador por até 15 minutos, com limite de 8 MB. Após confirmação do controle de anexos, o item temporário é removido. Se o anexo falhar, o arquivo temporário permanece até expirar para permitir nova tentativa.

A versão anterior 0.3.0 deve ser substituída pelo userscript 0.3.1 em todos os navegadores de teste.
