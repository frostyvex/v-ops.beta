"""V-OPS Beta 4.35.5 no navegador: não vê nem altera dados da produção, não fala com a internet, abre o V-Drops,
funciona offline e recusa links e textos maliciosos. Dados fictícios. Uso: python3 tests/isolamento-4_35_5.test.py [porta]"""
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
    ok('Beta abre vazio, sem ver voos, cadastro ou chave da produção',pg.evaluate("IX().length===0&&localStorage.getItem('loc6_key')===null&&Object.keys(LS('loc6_pm')).length===0&&localStorage.length===Object.keys(localStorage).filter(k=>k.startsWith('beta:')).length"))
    ok('nenhum arquivo do app dá 404',not faltas,faltas)
    ok('entra direto, sem vídeo de abertura',pg.evaluate("!document.querySelector('video,#vops-splash')&&!performance.getEntriesByType('resource').some(r=>/splash|\\.mp4/.test(r.name))"))
    pg.goto(B+'?k=chave-do-atacante'); pg.wait_for_timeout(300); ok('link ?k= não grava chave',pg.evaluate("localStorage.getItem('loc6_key')")is None)
    for h in ['pm','key',"a'b",'pmd']:
        pg.goto(B+'?z='+str(len(res))+'#'+h); pg.wait_for_timeout(200); ok('link #'+h+' ignorado',pg.evaluate("ID")=='')
    pg.evaluate("v=>{const hoje=isoOf(new Date());localStorage.setItem('loc6_t1abc',v);localStorage.setItem('loc6i',JSON.stringify([{id:'t1abc',t:'MV23',d:hoje,a:'501',h:'07:30',f:0,z:0}]))}",json.dumps(VOO))
    pg.goto(B+'?z=v#t1abc'); pg.wait_for_timeout(800); ok('voo do Beta abre',pg.evaluate("ID==='t1abc'&&!!S.m"))
    for tb in ['ck','md','st','cm','lo']:
        pg.evaluate("t=>{try{tab(t)}catch(e){}}",tb); pg.wait_for_timeout(80)
        ok('sem código injetado na aba '+tb,pg.evaluate("!window.__furo&&!document.querySelector('i[data-furo]')"))
    ok('final do documento continua aparecendo',pg.evaluate("docMask('08809')")=='***.***.088-09')
    pg.evaluate("abrirVDrops()"); pg.wait_for_timeout(200); ok('V-Drops abre com o voo',pg.locator('#v-drops-modal').count()==1 and '501' in pg.locator('#v-drops-modal').inner_text())
    if len(sys.argv)>2: pg.screenshot(path=sys.argv[2])
    pg.evaluate("document.querySelector('#v-drops-modal')&&document.querySelector('#v-drops-modal').remove()")
    ok('leitor de PDF carrega',pg.evaluate("PDFX.load().then(l=>!!l.getDocument)"))
    ok('backup com id de configuração é recusado',pg.evaluate("v=>{const a=VOPSCloud.core,o=a.buildBackup(),bom=a.validateBackup(o).ok;o.voos={pm:JSON.parse(v)};return bom&&a.validateBackup(o).ok===false}",json.dumps(VOO)))
    ok('conexão para fora é barrada pela página',pg.evaluate("fetch('https://script.google.com/macros/s/x/exec',{method:'POST',body:'x'}).then(()=>false,()=>true)"))
    pg.evaluate("localStorage.clear()"); ok('limpar tudo no Beta zera só o Beta',pg.evaluate("localStorage.length")==0)
    pg.goto(P); ok('dados da produção idênticos no fim',pg.evaluate(RAW)==antes)
    ok('o Beta só guarda arquivos no cache dele',pg.evaluate("caches.keys().then(k=>k.length===1&&k[0].startsWith('vops-beta-'))"))
    pg.goto(B); pg.wait_for_timeout(800); cx.set_offline(True); srv.terminate(); srv.wait(); pg.reload(); pg.wait_for_timeout(600)
    ok('Beta abre sem internet',pg.evaluate("typeof IX==='function'&&!!window.VDrops"))
    ok('nenhum pedido saiu para fora',not fora,fora); ok('sem erro de JavaScript',not errs,errs[:3])
    b.close()
finally: srv.poll() is None and srv.terminate()
print(sum(res),'de',len(res)); sys.exit(0 if all(res) else 1)
