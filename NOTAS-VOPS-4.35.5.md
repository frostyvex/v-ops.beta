# V-OPS Beta 4.35.5

- Dados separados: `beta-isolamento.js` põe o prefixo `beta:` em tudo que o Beta guarda no navegador. O Beta não vê nem altera voos, cadastro ou chave da produção. Precisa ser o primeiro script de toda página nova do Beta.
- Planilha da equipe desligada (`SYNC_URL` vazio) e conexões para outros sites barradas pela própria página (CSP `connect-src`).
- `?k=` não é mais aceito, e `#` só aceita id de voo.
- Documento do passageiro, nome do analista e backup não viram código na tela. CPF completo nunca é guardado.
- Repostos os arquivos que davam 404: `v-drops.js` 0.1.3 e `vops-cloud.js` do pacote Beta original (este com as correções do backup), `versao.js`, `sw.js` (refeito, com cache só do Beta) e a abertura. O leitor de PDF usa `pdf.min.mjs` da raiz.
- Assistant Beta 0.3.4: "Limpar dados recebidos" apaga pacote e imagem; o aviso diferencia dados do V-OPS de dados fictícios. A cópia antiga (0.3.2) da raiz foi removida.

O prefixo evita mistura acidental, mas não é barreira contra código malicioso: isso só com o Beta em outro domínio.

Teste: `python3 tests/isolamento-4_35_5.test.py`
