V-OPS ASSISTANT BETA 0.1.5 — PACOTE DE TESTE

ARQUIVOS PARA SUBSTITUIR NO REPOSITÓRIO v-ops.beta
1) index.html  -> raiz do repositório
2) assistant/vops-assistant.user.js -> pasta assistant
3) assistant/vops-assistant.user.js.txt -> pasta assistant (cópia de segurança)

A versão 0.1.5 mantém o preenchimento assistido dos 19 campos do formulário MV23 e adapta a captura/anexo de print para computador e celular.

FLUXO DE PRINT NO CELULAR
1) Na tela do formulário SharePoint, faça uma captura de tela usando os botões físicos do aparelho.
2) Volte ao navegador e abra o painel V-OPS Assistant.
3) Toque em “Selecionar print do aparelho/computador e recortar”.
4) Escolha a captura em Fotos/Galeria/Arquivos.
5) Arraste com o dedo sobre a área do desembarque e toque em “Anexar área selecionada”.
6) O script tenta encaminhar o PNG recortado ao controle Attachments do SharePoint.

FLUXO DE PRINT NO COMPUTADOR
- Use “Capturar tela do computador” quando o navegador oferecer captura de tela, ou escolha um print salvo no computador.
- O recorte pode ser feito com mouse ou toque.

COMPATIBILIDADE PLANEJADA/ALVO
- Windows/macOS/Linux: Edge, Chrome, Firefox e Opera GX com Tampermonkey.
- Android: Microsoft Edge com Tampermonkey ou Firefox com Tampermonkey.
- iPhone/iPad: Safari com Tampermonkey para iOS.
- Chrome Android e Samsung Internet: ainda não validados para este complemento; não presumir compatibilidade.

SEGURANÇA E LIMITES
- O script trabalha somente na lista MV23 configurada neste protótipo.
- O preenchimento só começa quando o usuário toca no botão do assistente.
- O print só é escolhido/capturado e recortado após ação explícita do usuário.
- O assistente não clica em Salvar e não envia o formulário.
- A transferência ao controle Attachments pode depender de como o SharePoint e o navegador renderizam o seletor de arquivos. O painel informa se o navegador não confirmar a seleção; confira se o nome do arquivo aparece no formulário. A confirmação visual no campo Attachments é obrigatória antes de continuar.
- Se o SharePoint ainda não disponibilizar o controle de anexos, toque em “Add attachments”, feche/cancele o seletor nativo e depois toque em “Tentar anexar print preparado”. Se a transferência direta continuar bloqueada, use “Baixar PNG para anexar manualmente” e escolha o arquivo baixado em Add attachments.
- No celular, a captura de tela do sistema operacional precisa ser feita pelo usuário. Navegadores móveis não oferecem uma forma universal de capturar silenciosamente a tela de outros apps.

Depois de substituir os três arquivos, faça Commit changes e teste primeiro no Edge do computador. Em seguida, valide separadamente Edge/Firefox no Android e Safari no iPhone. A sintaxe foi verificada; a integração real de anexos ainda precisa de teste em cada navegador e no SharePoint MODEC.
