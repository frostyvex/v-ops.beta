"""V-OPS Beta no navegador: não vê nem altera dados da produção, não alcança planilha, Firebase nem o formulário do Teams,
mostra a faixa de teste em todas as telas e páginas, funciona offline e recusa links e textos maliciosos.
Dados fictícios. Uso: python3 tests/isolamento.test.py [porta]"""
import sys,subprocess,time,json,os,tempfile
from playwright.sync_api import sync_playwright
APP=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT=sys.argv[1] if len(sys.argv)>1 else '8941'
T=tempfile.mkdtemp(); os.symlink(APP,T+'/v-ops.beta'); os.mkdir(T+'/v-ops'); open(T+'/v-ops/index.html','w').write('<title>produção simulada</title>')
srv=subprocess.Popen([sys.executable,'-m','http.server',PORT],cwd=T,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
B=f'http://localhost:{PORT}/v-ops.beta/'; P=f'http://localhost:{PORT}/v-ops/'
X="""x"><i data-furo></i>'+(window.__furo=1)+'"""
res=[]
def ok(n,c,d=''): res.append(bool(c)); print(('OK   ' if c else 'FALHA'),n,'' if c else d)
VOO={'m':{'date':'31/12/2099','etd':'07:30','unit':'MV23','atend':'501','cia':'Omni','prefix':'PR-OHI','nmod':'S92-A'},'ida':[{'n':'Ahri Fox','e':'MODEC','c':'Diver','d':X}],'ret':[{'n':'Eren Yeager','e':'MODEC','c':'','d':'08809'}],'man':{'ci':'07:00','troca':'01x01','ns':{'on':False,'sel':[],'tx':''},'rt':{'on':False,'tx':''},'ml':{'on':False,'tx':''},'fr':{'on':False,'tx':''}},'cars':[],'te':["Vi D'Zaun",X,''],'tr':1,'fin':0,'ok':True,'tab':'ck','pouso':'10:10'}
try:
  with sync_playwright() as pw:
    b=pw.chromium.launch(); cx=b.new_context(viewport={'width':390,'height':844}); fora=[]; faltas=[]; errs=[]
    cx.route('**/*',lambda r:r.continue_() if '//localhost' in r.request.url or r.request.url.startswith(('data:','blob:')) else (fora.append(r.request.url),r.abort()))
    pg=cx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('response',lambda r:faltas.append(r.url) if r.status==404 and 'favicon.ico' not in r.url else None)
    RAW="()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).filter(k=>!k.startsWith('beta:')).sort().map(k=>[k,localStorage[k]])))"
    pg.goto(P); pg.evaluate("v=>{localStorage.setItem('loc6_prod1',v);localStorage.setItem('loc6i',JSON.stringify([{id:'prod1',t:'VOO DA PRODUCAO',d:'2099-12-31',a:'9',h:'07:30',f:0,z:0}]));localStorage.setItem('loc6_key','chave-ficticia');localStorage.setItem('loc6_pm',JSON.stringify({'jinx':{n:'Jinx Psiquiatra',e:'MODEC',u:1}}))}",json.dumps(VOO))
    antes=pg.evaluate(RAW)
    pg.goto(B); pg.wait_for_timeout(2500)
    ok('Beta abre vazio, sem ver voos, cadastro ou chave da produção',pg.evaluate("typeof IX==='function'&&IX().length===0&&localStorage.getItem('loc6_key')===null&&Object.keys(LS('loc6_pm')).length===0&&localStorage.length===Object.keys(localStorage).filter(k=>k.startsWith('beta:')).length"))
    ok('nenhum arquivo do app dá 404',not faltas,faltas)
    ok('entra direto, sem vídeo de abertura',pg.evaluate("!document.querySelector('video,#vops-splash')&&!performance.getEntriesByType('resource').some(r=>/splash|\\.mp4/.test(r.name))"))
    pg.evaluate("localStorage.setItem('vops_preposto_nome','Geralt de Rívia');localStorage.setItem('vops_vinculo_v1',JSON.stringify({emp:'locatrans',nome:'Locatrans',equipes:['modec','sbm'],em:0}))")
    pg.goto(B+'?k=chave-ficticia-de-fora'); pg.wait_for_timeout(1500)
    ok('mesmo com chave da planilha, nada sai para ela',pg.evaluate("(async()=>{localStorage.setItem('loc6_q',JSON.stringify([{n:'Jinx Psiquiatra'}]));await syncNow();return SYNC_URL===''&&JSON.parse(localStorage.getItem('loc6_q')).length===1})()") and not [u for u in fora if 'google' in u],fora)
    pg.evaluate("['loc6_q','loc6_key'].forEach(k=>localStorage.removeItem(k))")
    ok('sem conta Google e sem tela de login',pg.evaluate("!document.documentElement.dataset.vopsGate&&VOPSCloud.state().uid==null&&!/Entrar com Google/.test((nav('cfg'),document.body.innerText))"))
    FX="(()=>{const e=document.querySelector('#beta-faixa');if(!e)return false;const r=e.getBoundingClientRect(),c=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.height>=44&&r.width>=innerWidth*.7&&(c===e||e.contains(c))&&/AMBIENTE DE TESTE/.test(e.textContent)})()"
    for tl in ['inicio','dash','novo','voos','prox','unid','manual','cfg']:
        pg.evaluate("t=>{nav(t);scrollTo(0,9999)}",tl); pg.wait_for_timeout(150); ok('faixa de teste na tela '+tl,pg.evaluate(FX))
    for h in ['pm','key',"a'b",'pmd']:
        pg.goto(B+'?z='+str(len(res))+'#'+h); pg.wait_for_timeout(200); ok('link #'+h+' ignorado',pg.evaluate("ID")=='')
    pg.evaluate("v=>{const hoje=isoOf(new Date());localStorage.setItem('loc6_t1abc',v);localStorage.setItem('loc6i',JSON.stringify([{id:'t1abc',t:'MV23',d:hoje,a:'501',h:'07:30',f:0,z:0}]))}",json.dumps(VOO))
    pg.goto(B+'?z=v#t1abc'); pg.wait_for_timeout(800); ok('voo do Beta abre',pg.evaluate("ID==='t1abc'&&!!S.m"))
    for tb in ['ck','md','st','cm','lo']:
        pg.evaluate("t=>{try{tab(t)}catch(e){}}",tb); pg.wait_for_timeout(80)
        ok('sem código injetado na aba '+tb,pg.evaluate("!window.__furo&&!document.querySelector('i[data-furo]')"))
    ok('final do documento continua aparecendo',pg.evaluate("docMask('08809')")=='***.***.088-09')
    ok('faixa de teste com voo aberto',pg.evaluate(FX))
    pg.evaluate("abrirVDrops()"); pg.wait_for_timeout(200); ok('V-Drops abre com o voo',pg.locator('#v-drops-modal').count()==1 and '501' in pg.locator('#v-drops-modal').inner_text())
    pg.evaluate("(()=>{let n=document.getElementById('vops-assistant-bridge-v1');if(!n){n=document.createElement('div');n.id='vops-assistant-bridge-v1';document.documentElement.appendChild(n)}n.removeAttribute('data-vops-request');n.setAttribute('data-vops-userscript-ready',JSON.stringify({version:'9.9.9'}))})()")
    ok('envio ao formulário do Teams desligado, mesmo com Assistant instalado',pg.evaluate("(async()=>{let m='';try{await VDrops.sendImage(await new Promise(r=>{const c=document.createElement('canvas');c.width=c.height=4;c.toBlob(r)}),'x.png')}catch(e){m=e.message}const b=document.querySelector('#vd-send');if(b)b.click();await new Promise(r=>setTimeout(r,300));return /desligado/.test(m)&&!document.getElementById('vops-assistant-bridge-v1').hasAttribute('data-vops-request')})()"))
    pg.evaluate("document.querySelector('#v-drops-modal')&&document.querySelector('#v-drops-modal').remove()")
    ok('leitor de PDF carrega',pg.evaluate("PDFX.load().then(l=>!!l.getDocument)"))
    ok('backup com id de configuração é recusado',pg.evaluate("v=>{const a=VOPSCloud.core,o=a.buildBackup(),bom=a.validateBackup(o).ok;o.voos={pm:JSON.parse(v)};return bom&&a.validateBackup(o).ok===false}",json.dumps(VOO)))
    for u in ['https://script.google.com/macros/s/x/exec','https://firestore.googleapis.com/v1/x','https://identitytoolkit.googleapis.com/v1/x']:
        antesf=len(fora); ok('conexão barrada pela página: '+u.split('/')[2],pg.evaluate("u=>fetch(u,{method:'POST',body:'x'}).then(()=>false,()=>true)",u) and len(fora)==antesf)
    ok('Firebase não carrega nem à força',pg.evaluate("import('https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js').then(()=>false,()=>true)") and not [u for u in fora if 'gstatic' in u])
    pg.evaluate("localStorage.clear()"); ok('limpar tudo no Beta zera só o Beta',pg.evaluate("localStorage.length")==0)
    pg.goto(P); ok('dados da produção idênticos no fim',pg.evaluate(RAW)==antes)
    ok('o Beta só guarda arquivos no cache dele',pg.evaluate("caches.keys().then(k=>k.length===1&&k[0].startsWith('vops-beta-'))"))
    for f in sorted(x for x in os.listdir(APP) if x.endswith('.html') and x!='index.html'):
        p2=cx.new_page(); p2.goto(B+f); p2.wait_for_timeout(300); ok('faixa de teste em '+f,p2.evaluate(FX)); p2.close()
    pg.goto(B); pg.wait_for_timeout(800); cx.set_offline(True); srv.terminate(); srv.wait(); pg.reload(); pg.wait_for_timeout(600)
    ok('Beta abre sem internet',pg.evaluate("typeof IX==='function'&&!!window.VDrops"))
    ok('para fora, só consulta de tempo',not [u for u in fora if u.split('/')[2]!='api.met.no'],fora); ok('sem erro de JavaScript',not errs,errs[:3])
    b.close()
finally: srv.poll() is None and srv.terminate()
print(sum(res),'de',len(res)); sys.exit(0 if all(res) else 1)
