#!/usr/bin/env python3
"""Deixa o Beta igual ao V-Ops de produção, sem as conexões que mudam dados reais.

Uso:  python3 atualizar-beta.py <pasta do v-ops na branch site> [número do pacote Beta, padrão 1]

Copia os arquivos do app e refaz, sempre do mesmo jeito, as diferenças do Beta:
- dados do navegador separados (beta-isolamento.js) e faixa vermelha em todas as páginas (beta-faixa.js);
- sem planilha da equipe, sem Firebase/conta Google e sem envio ao formulário do Teams;
- a própria página só deixa consultar previsão do tempo, METAR e NOTAM (CSP);
- sem vídeo de abertura; equipe fictícia; cache próprio; manifest e ícones de instalação do Beta não são tocados (sem receber PDF pelo Compartilhar).
Se um trecho esperado mudar na produção, o script para com erro em vez de gerar um Beta ligado a dados reais.
Nunca copiar o resultado de volta para a produção."""
import hashlib, json, os, re, shutil, subprocess, sys

BETA = os.path.dirname(os.path.abspath(__file__))
SITES = 'https://api.met.no https://api-redemet.decea.mil.br https://api.decea.mil.br'   # só leitura: tempo, METAR e NOTAM
CSP = ("default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
       "connect-src 'self' blob: data: " + SITES + "; worker-src 'self' blob:; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'")
INICIO = '<script src="beta-isolamento.js"></script><script src="beta-faixa.js"></script>'
EQ = "const EQ={MV15:['Ahri Fox','',''],MV18:['Kaisa Void','',''],MV20:['Caitlyn Kiramman','Jayce Talis',''],MV22:['Yennefer Vengerberg','Triss Merigold','CAR'],MV23:['Shadowheart Shar','Karlach Cliffgate','CSP'],MV24:['Shadowheart Shar','Karlach Cliffgate',''],MV26:['Judy Alvarez','Panam Palmer',''],MV27:['Judy Alvarez','Lydia Skyrim',''],MV29:['Ahri Fox','',''],MV30:['Vi Piltover','Lydia Skyrim',''],MV31:['Vi Piltover','',''],MV32:['Caitlyn Kiramman','',''],MV33:['Yennefer Vengerberg','',''],BAC:['Kaisa Void','Jinx Zaun','']};"
SEM_ENVIO = 'No Beta, o envio ao formulário do Teams fica desligado.'


def troca(t, padrao, novo, n=1, nome=''):
    t, k = re.subn(padrao, lambda m: novo, t, flags=re.S)
    if k != n: sys.exit('PAREI: esperava %d trecho(s) e achei %d: %s' % (n, k, nome or padrao))
    return t


def main():
    prod = os.path.abspath(sys.argv[1]); num = sys.argv[2] if len(sys.argv) > 2 else '1'
    le = lambda f: open(os.path.join(prod, f), encoding='utf-8', newline='').read()
    def grava(f, t):
        os.makedirs(os.path.dirname(os.path.join(BETA, f)) or BETA, exist_ok=True)
        open(os.path.join(BETA, f), 'w', encoding='utf-8', newline='').write(t)
    V = re.search(r"VOPS_VERSAO='([\d.]+)'", le('versao.js')).group(1); VB = V + '-beta.' + num
    sw = le('sw.js'); L = re.search(r'const ARQUIVOS = \[(.*?)\];', sw, re.S).group(1)
    arqs = [x[2:] for x in re.findall(r"'(\./[^']+)'", L)]
    # O que o app usa vem da própria lista offline da produção.
    fora = {'index.html', 'versao.js', 'firebase-config.js', 'manifest.webmanifest', 'assistant/vops-assistant.user.js', 'splash-poster.jpg', 'splash-bg.jpg'}
    for f in arqs:
        if f in fora or f.endswith('.png'): continue
        os.makedirs(os.path.dirname(os.path.join(BETA, f)) or BETA, exist_ok=True); shutil.copyfile(os.path.join(prod, f), os.path.join(BETA, f))
    shutil.copytree(os.path.join(prod, 'manual'), os.path.join(BETA, 'manual'), dirs_exist_ok=True)

    h = le('index.html')
    h = troca(h, r'<html lang="pt-BR"><head><meta charset="utf-8">', '<html lang="pt-BR"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' + CSP + '">' + INICIO)
    h = troca(h, r'<link rel="preload" as="image" href="splash-poster\.jpg"><link rel="preload" as="video" href="splash\.mp4" type="video/mp4">', '')
    h = troca(h, r'/\* ── Tela de abertura V-OPS .*?@media \(prefers-reduced-motion:reduce\)\{#vops-splash\{transition:none\}\}\r?\n', '')
    h = troca(h, r'<noscript><style>#vops-splash\{display:none\}</style></noscript>', '')
    h = troca(h, r'<div id="vops-splash".*?</video></div>\r?\n<script>\(function\(\)\{var s=document\.getElementById\("vops-splash"\).*?setTimeout\(hide,8000\)\}\)\(\);</script>\r?\n', '')
    h = troca(h, r"const SYNC_URL='[^']*';[^\n]*", "const SYNC_URL='';   /* Beta: sempre vazio. O endereço da planilha da equipe só existe na produção. */")
    h = troca(h, r'const EQ=\{MV15:[^\n]*', EQ)
    h = troca(h, r'apple-mobile-web-app-title" content="V-OPS"', 'apple-mobile-web-app-title" content="V-OPS Beta"')
    h = troca(h, r'<title>V-OPS · ', '<title>V-OPS BETA · ')
    h = troca(h, r"' — V-OPS':'V-OPS'", "' — V-OPS BETA':'V-OPS BETA'")
    h = troca(h, r"const ttl='V-OPS · ", "const ttl='V-OPS BETA · ")
    h = troca(h, r"'vops-compartilhado'", "'vops-beta-compartilhado'", 3)
    h = troca(h, r'<p class="hero-ver">', '<p class="hero-ver"><b class="beta-aviso">AMBIENTE BETA · DADOS LOCAIS · NÃO USAR EM OPERAÇÃO REAL</b><br>')
    h = troca(h, r'<div id="vops-sync" class="vsync"', '<span class="beta-selo">BETA</span><div id="vops-sync" class="vsync"')
    h = h.replace(V, VB); grava('index.html', h)

    c = le('vops-cloud.js')
    c = troca(c, r'    st\.booted = true;\r?\n', "    st.booted = true;\n    if (root.VOPS_BETA_LOCAL === true) {   /* Beta: sem conta e sem nuvem, só este aparelho. */\n      st.localOnly = true;\n      hideGate();\n      telaEmpresas('avaliar');\n      setStatus('local', 'Ambiente Beta: sem conta Google e sem nuvem.');\n      paintAll();\n      return;\n    }\n")
    c = troca(c, r"'<button class=\"p\" onclick=\"VOPSCloud\.showGate\(\)\">Entrar com Google</button>'", "''"); grava('vops-cloud.js', c)

    d = le('v-drops.js')
    d = troca(d, r' function assistantInfo\(\)\{', " function assistantInfo(){if(root.VOPS_BETA_LOCAL===true)return null;")
    d = troca(d, r' async function assistantCard\(el\)\{\r?\n', " async function assistantCard(el){\n  if(root.VOPS_BETA_LOCAL===true){el.innerHTML='<b>" + SEM_ENVIO + "</b> Dá para conferir os campos, mas nada é transferido.';return}\n")
    d = troca(d, r' async function assertAssistantReady\(node\)\{\r?\n', " async function assertAssistantReady(node){\n  if(root.VOPS_BETA_LOCAL===true)throw Error('" + SEM_ENVIO + "');\n"); grava('v-drops.js', d)
    b = le('vops-dashboard.js'); grava('vops-dashboard.js', troca(b, r"showNotification\('V-OPS · '", "showNotification('V-OPS BETA · '"))

    # Sem scripts do navegador no Beta: nada de pedir para instalar ou atualizar Assistant e botão da Petrobras.
    e = le('vops-pendencias.js'); e = troca(e, r'ver\(AST, US\), ver\(PTB, US\)', "'', ''")
    grava('vops-pendencias.js', troca(e, r'  function montar\(e\) \{\r?\n', "  function montar(e) {\n    if (root && root.VOPS_BETA_LOCAL === true) return [];\n"))
    sw = sw.replace(V, VB)
    sw = troca(sw, r'Service worker de produção', 'Service worker do Beta')
    sw = troca(sw, r"'vops-prod-' \+ VERSAO; // [^\n]*", "'vops-beta-' + VERSAO; // separado do cache da produção")
    sw = troca(sw, r"startsWith\('vops-prod-'\)", "startsWith('vops-beta-v-ops-')")
    sw = troca(sw, r"'vops-compartilhado'", "'vops-beta-compartilhado'")
    sw = troca(sw, r" '\./splash-poster\.jpg', '\./splash-bg\.jpg',", '')
    sw = troca(sw, r" '\./assistant/vops-assistant\.user\.js',", '')
    sw = troca(sw, r"'\./index\.html', ", "'./index.html', './beta-isolamento.js', './beta-faixa.js', ")
    sw = troca(sw, r"  if \(/\\\.mp4\$/i\.test[^\n]*\n", ''); grava('sw.js', sw)
    grava('versao.js', "self.VOPS_VERSAO='" + VB + "';\n")
    # Manifest e ícones ficam os do Beta: a instalação dele funciona no Samsung Internet e a da produção, em 2027-01-01, não.

    # Faixa e isolamento também nas páginas avulsas do Beta.
    for f in sorted(os.listdir(BETA)):
        if not f.endswith('.html') or f == 'index.html': continue
        t = open(os.path.join(BETA, f), encoding='utf-8', newline='').read()
        if 'beta-faixa.js' in t: continue
        t = t.replace('<script src="beta-isolamento.js"></script>', '')
        grava(f, troca(t, r'(?i)<meta charset="?utf-8"?\s*/?>', '<meta charset="utf-8">' + INICIO, nome='charset em ' + f))

    # Conferência final: nada de produção pode ter sobrado.
    for f in arqs + ['sw.js']:
        p = os.path.join(BETA, f)
        if not re.search(r'\.(js|html)$', f) or f.startswith('assistant/'): continue
        t = open(p, encoding='utf-8').read()
        for ruim in [r'AIza[\w-]{20,}', r'macros/s/AKfy', r'vops-prod-', r'splash\.mp4']:
            if re.search(ruim, t): sys.exit('PAREI: sobrou "%s" em %s' % (ruim, f))
    p = json.load(open(os.path.join(BETA, 'PACOTE-VERSION.json'), encoding='utf-8')); p['app_version'] = VB
    p['vdrops_version'] = re.search(r"root\.VDrops=\{version:'([\d.]+)'", d).group(1); p['fills_form'] = False
    grava('PACOTE-VERSION.json', json.dumps(p, ensure_ascii=False, indent=2) + '\n')
    manifesto(VB, p['vdrops_version']); print('Beta', VB, 'gerado')


def manifesto(VB, vd):
    f = os.path.join(BETA, 'MANIFEST-VERIFICACAO.json'); m = json.load(open(f, encoding='utf-8'))
    L = subprocess.run(['git', 'ls-files', '-co', '--exclude-standard'], cwd=BETA, capture_output=True, text=True, check=True).stdout.split('\n')
    L = sorted({x for x in L if x and x != 'MANIFEST-VERIFICACAO.json' and not x.startswith('.github/') and os.path.isfile(os.path.join(BETA, x))})
    ler = lambda x: open(os.path.join(BETA, x), 'rb').read()
    m.update(app_version=VB, vdrops_version=vd, file_count=len(L), files=[{'path': x, 'size_bytes': len(ler(x)), 'sha256': hashlib.sha256(ler(x)).hexdigest()} for x in L])
    open(f, 'w', encoding='utf-8').write(json.dumps(m, ensure_ascii=False, indent=2) + '\n')


main()
