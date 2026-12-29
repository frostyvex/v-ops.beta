# V-OPS Beta — primeiro teste (0.1.1)

Este repositório contém uma página de laboratório mínima para testar a comunicação entre o V-OPS e um userscript no navegador. Não é ainda o site V-OPS completo.

## Arquivos a colocar na raiz do repositório

Extraia o ZIP e envie o conteúdo da pasta `V-OPS_Beta_Starter_0.1` para a raiz do repositório GitHub (não envie a pasta externa como uma subpasta). A estrutura final deve ser:

```text
/
├── index.html
├── assistant-beta.html
├── .nojekyll
├── README.md
└── assistant/
    ├── vops-assistant.user.js
    ├── vops-assistant.user.js.txt
    └── README.md
```

## Publicar pelo GitHub Pages

1. Abra o repositório Beta no GitHub.
2. Clique em **Add file → Upload files**.
3. Arraste os arquivos e a pasta `assistant` para a raiz do repositório.
4. Clique em **Commit changes**.
5. Abra **Settings → Pages**.
6. Em **Build and deployment**, escolha **Deploy from a branch**.
7. Selecione a branch `main` e a pasta `/(root)`, depois clique em **Save**.
8. Abra o site pelo botão **Visit site**. A página inicial é `index.html`.

Se o GitHub Pages já estiver configurado, basta enviar os arquivos e aguardar a publicação.

## Primeiro teste recomendado — Android

1. No Tab S9+ ou S24+, abra o site Beta no Firefox para Android.
2. Instale o Tampermonkey pela extensão oficial: https://addons.mozilla.org/pt-BR/firefox/addon/tampermonkey/
3. Volte ao site Beta e toque em **Instalar V-OPS Assistant**. Confirme a instalação no Tampermonkey.
4. Volte à página Beta e toque em **Verificar assistente**. O resultado esperado é `Assistente ativo`.
5. Toque em **Enviar pacote fictício**. O esperado é `Pacote DEMO armazenado`.
6. Toque em **Abrir SharePoint MV23**. Entre com a conta corporativa normalmente, se solicitado.
7. A página SharePoint deverá mostrar um painel V-OPS Assistant com o aviso **DADOS FICTÍCIOS — NÃO PREENCHER — NÃO ENVIAR** e os campos de demonstração.
8. Use **Limpar teste** no V-OPS ou **Limpar dados de teste** no painel do SharePoint.

Use o mesmo navegador e o mesmo perfil nos dois sites. A comunicação não atravessa navegadores diferentes.

## Computador

- Chrome: Tampermonkey pela Chrome Web Store.
- Opera GX: Tampermonkey pela loja oficial do Opera.
- Firefox: Tampermonkey pelos complementos oficiais.

Depois repita os passos 3 a 8.

## iPhone / Safari

Não faz parte do teste 0.1.1. O comportamento e a API de armazenamento do gerenciador no iOS precisam ser validados separadamente antes de declarar compatibilidade.

## Segurança e escopo

- Somente lista SharePoint MV23 é reconhecida nesta versão.
- Só aceita pacote com `mode: DEMO` e `schema: vops-assistant-demo/1`.
- Dados de exemplo expiram em 15 minutos.
- Não lê conversas, não acessa credenciais, não preenche campos e não envia formulário.
- O painel no SharePoint apenas exibe os dados fictícios.

## Se o botão de instalação abrir o código em vez do Tampermonkey

No Tampermonkey, abra o Dashboard, escolha **+ / Create a new script**, copie o conteúdo de `assistant/vops-assistant.user.js.txt`, cole no editor e salve. Depois volte à página Beta e toque em **Verificar assistente**. Esta é uma alternativa de recuperação; o fluxo preferido é tocar no link `.user.js` hospedado no GitHub Pages.
