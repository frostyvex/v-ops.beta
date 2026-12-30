V-OPS Assistant Beta 0.2.5 — Conferência final antes de salvar
================================================================

ARQUIVOS PARA SUBSTITUIR NO REPOSITÓRIO v-ops.beta
1. index.html
2. assistant/vops-assistant.user.js
3. assistant/vops-assistant.user.js.txt

NOVIDADE
Foi adicionado o botão "Conferir formulário antes de salvar" no painel do
SharePoint. Ele verifica:
- Os 18 campos obrigatórios definidos para a lista MODEC MV23.
- Se os controles foram localizados.
- Se os campos estão vazios ou ainda em opções padrão.
- Se o SharePoint mantém mensagens de validação/aria-invalid.
- Se o campo Desembarque diz "Anexado" mas não há imagem detectável em Attachments.
- Se Voo Transferido? (opcional) está sem seleção, como aviso.

O resultado mostra "pronto para revisar" ou lista os campos que precisam de
correção. A conferência não salva, não envia e não clica no botão Save.

IMPORTANTE
A verificação é uma checagem no navegador. O próprio SharePoint continua sendo
a validação final ao salvar. Mesmo com todos os itens aprovados, revise os dados
e os anexos antes de clicar manualmente em Save.

PUBLICAÇÃO
Substitua os três arquivos nos caminhos indicados, faça Commit changes, aguarde
o GitHub Pages publicar e atualize o userscript no Tampermonkey.

TESTE
Primeiro Edge no PC; depois Firefox no S24+.
Preencha, anexe o print, clique em "Conferir formulário antes de salvar".
Se houver pendência, copie o log de diagnóstico e envie.


Novidade 0.2.5: o log inclui identificação estimada do tipo de dispositivo e sistema operacional. O modelo exato só aparece quando o navegador o disponibiliza; Firefox pode ocultá-lo.

NOVIDADE 0.2.5
O botão Ocultar agora recolhe o painel sem removê-lo da página. Um botão
compacto Reexibir permanece disponível no canto inferior direito, tanto no
computador quanto no celular. Clicar nele restaura o painel completo.
