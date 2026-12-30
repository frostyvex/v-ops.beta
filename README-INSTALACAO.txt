V-OPS Assistant Beta 0.2.0 — Painel de diagnóstico
=====================================================

ARQUIVOS PARA SUBSTITUIR NO REPOSITÓRIO v-ops.beta

1. index.html                              -> raiz do repositório
2. assistant/vops-assistant.user.js        -> pasta assistant
3. assistant/vops-assistant.user.js.txt    -> pasta assistant

NOVIDADES DA 0.2.0
- Log visível na página Beta e no painel sobre o SharePoint.
- Registra início do userscript, versão, navegador e comunicação.
- Registra leitura/armazenamento do pacote DEMO.
- Registra campos preenchidos, listas selecionadas e itens que exigem revisão.
- Registra seleção, recorte, transferência e falha de anexos.
- Captura erros JavaScript e rejeições não tratadas.
- Botão "Copiar log" para enviar o relatório ao suporte.

PRIVACIDADE DO LOG
- Não registra valores digitados nos campos do voo.
- Registra rótulos de campos, etapas, quantidades e mensagens técnicas de erro.
- Não registra cookies, tokens ou credenciais.

PUBLICAÇÃO
1. Substitua os três arquivos mantendo exatamente os caminhos acima.
2. Faça Commit changes no GitHub.
3. Aguarde a publicação do GitHub Pages.
4. Abra o Beta e atualize a instalação do userscript no Tampermonkey.
5. Recarregue o Beta/SharePoint.

TESTE
- Primeiro Edge no PC.
- Depois Firefox no S24+.
- Em caso de erro, clique em "Copiar log" e envie o conteúdo.

SEGURANÇA
- O assistente não clica em Salvar.
- O assistente não submete o formulário.
- Os dados DEMO continuam fictícios e expiram em 15 minutos.
