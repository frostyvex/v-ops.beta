V-OPS Assistant Beta 0.2.6 — Guia de instalação adaptativo
============================================================

ESTRUTURA PARA PUBLICAR NO REPOSITÓRIO v-ops.beta
1. index.html
2. assistant/vops-assistant.user.js
3. assistant/vops-assistant.user.js.txt

VERSÕES
- Página de instalação/diagnóstico: 0.2.6
- Userscript: 0.2.5 (inalterado; é a versão validada em Edge PC e Firefox Android)

NOVIDADES DA PÁGINA 0.2.6
- Detecta e mostra navegador, tipo de dispositivo, sistema operacional, plataforma e pontos de toque.
- Gera instruções específicas por ambiente.
- Em iPhone/iPad com Safari, recomenda Userscripts (gratuito) em vez de Tampermonkey.
- Explica a configuração inicial da pasta, ativação da extensão e permissão por site.
- Explica que abrir o arquivo .user.js em uma aba com texto/código é esperado no Safari; a instalação é confirmada pelo menu da extensão Userscripts.
- Abre o arquivo .user.js em uma nova aba no fluxo Safari, mantendo a página de instruções disponível na aba anterior.
- O log copiado passa a registrar navegador, dispositivo, sistema operacional, plataforma e pontos de toque.

USUÁRIOS DE IPHONE / IPAD (SAFARI)
1. Instalar Userscripts pela App Store: https://apps.apple.com/br/app/userscripts/id1463298887
2. Abrir o aplicativo. Se ainda não houver uma pasta definida, tocar em “Set Userscripts Directory” e selecionar uma pasta no app Arquivos. Se a pasta já estiver configurada, prosseguir.
3. Ativar em Ajustes > Apps > Safari > Extensões > Userscripts > Permitir Extensão.
4. Voltar à página V-OPS Beta no Safari e tocar em “Abrir script de instalação em nova aba”.
5. A aba pode exibir o código-fonte. Isso é esperado; não é necessário copiar ou editar o texto.
6. Na aba do código, abrir o Menu da Página do Safari > Gerenciar Extensões > Userscripts. Tocar no aviso/opção para instalar o userscript.
7. Voltar à aba Beta, atualizar a página e tocar em “Verificar assistente”.
8. Ao abrir o SharePoint MODEC, permitir Userscripts para modec.sharepoint.com se o Safari solicitar. Se o menu do Userscripts mostrar “Enable Injection”, deixe essa opção ligada.

IMPORTANTE SOBRE COMPATIBILIDADE
- O código atual já usa a API moderna GM.getValue, GM.setValue e GM.deleteValue como alternativa às funções GM_* antigas; a documentação do Userscripts descreve essas APIs e GM.info.
- A página de instalação foi preparada para orientar o fluxo, mas a execução real no iPhone 13 ainda precisa ser validada no dispositivo.
- Safari no iOS é o caminho previsto. Chrome/Firefox/Edge para iOS não são apresentados como ambientes validados.
- O usuário não deve colar o script em campo de texto, editar o código nem usar a cópia .txt para a instalação normal.

AMBIENTES JÁ TESTADOS PELO USUÁRIO
- Microsoft Edge no PC Windows: aprovado com userscript 0.2.5.
- Firefox no Android (Galaxy S24+): aprovado com userscript 0.2.5.
- Safari no iPhone 13: ainda pendente.

SEGURANÇA / OPERAÇÃO
- O userscript não clica em Save nem envia o formulário.
- O pacote DEMO contém apenas valores fictícios e expira em 15 minutos.
- Nenhuma credencial é solicitada ou armazenada.

PUBLICAÇÃO
Substitua os três arquivos nos caminhos indicados, faça Commit changes e aguarde o GitHub Pages publicar. Como o userscript permanece na versão 0.2.5, não é necessário reinstalá-lo nos dispositivos que já o utilizam; a página nova atualiza as instruções e a detecção do ambiente.
