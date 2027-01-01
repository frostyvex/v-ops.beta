# V-OPS Beta 4.69.0-beta.1

- O Beta agora é o V-OPS 4.69.0 da produção, gerado por `atualizar-beta.py`.
- Faixa vermelha fixa em todas as telas e páginas: "AMBIENTE DE TESTE · V-OPS BETA" (`beta-faixa.js`).
- Desligados: planilha da equipe, conta Google e nuvem (Firebase), envio ao formulário do Teams. A própria página bloqueia esses endereços (CSP); só saem consultas de tempo, METAR e NOTAM.
- Por isso não aparecem aqui: telas do administrador (Contas, Uso, Empresas), Offvoos automático e sincronização entre aparelhos. Colar a página do Offvoos funciona.
- Manifest e ícones de instalação continuam os do Beta: sem receber PDF pelo Compartilhar.
- Os testes do app ficam no repositório da produção; aqui fica só `tests/isolamento.test.py`.
