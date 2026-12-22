# Verifică greutatea nivelurilor din Aventură: un robot simplu joacă fiecare nivel de 6 ori; arată după câte mutări câștigă (X = pierde).
# Folosire, din folderul proiectului, cu un server local pe portul 8766 (python3 -m http.server 8766):
#   python3 -I tools/advsim.py 2027-02-02T12:00:00Z 28    (data simulată, primul nivel de verificat)
# Un nivel bun: robotul câștigă de cel puțin 1-2 ori din 6; primele 5 niveluri, aproape mereu.
import asyncio,sys,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
PRE="localStorage.setItem('pst_lang','\"ro\"');localStorage.setItem('pst_nu_help','true');localStorage.setItem('pst_tutDone','true');localStorage.setItem('pst_lbAsked','true');localStorage.setItem('pst_lbName','\"B\"');localStorage.setItem('pst_games','5');localStorage.setItem('pst_seen_target','true');localStorage.setItem('pst_seen_mix','true');"
s=open(os.path.join(R,'blocuri/index.html')).read()
s=s.replace('s=qt("day",1,rnd)','s=opt.adv?qt("adv",opt.adv,rnd,Ye,.15):qt("day",1,rnd)').replace('W[0]*n.g+val(n.st.grid)','W[0]*n.g+val(n.st.grid)+(opt.adv?opt.gw*le[opt.adv-1].g.reduce((q,w,i)=>q+Math.min(1,n.st.prog[i]/w.n),0):0)')
s=s.replace('return {score:s.score,moves:s.moves,','return {win:s.mode==="adv"&&mr(s),prog:s.prog,score:s.score,moves:s.moves,')
s=s.replace('while(s.moves<maxM){','while(s.moves<maxM&&!(s.mode==="adv"&&mr(s))){')
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(); pg.on("pageerror",lambda x:print("ERR",x)); await pg.add_init_script(PRE)
    if len(sys.argv)>1: await pg.clock.set_fixed_time(sys.argv[1])
    async def h(r): await r.fulfill(body=s,content_type="text/html")
    await pg.route("**/blocuri/index.html",h); await pg.route("**supabase.co/**",lambda r:r.abort())
    await pg.goto("http://localhost:8766/blocuri/index.html")
    n=await pg.evaluate("__ADV.levels.length"); print(n)
    a=int(sys.argv[2]) if len(sys.argv)>2 else 1
    for l in range(a,n+1):
      r=await pg.evaluate("l=>{let o=[];for(let i=0;i<6;i++){let r=__pbot('t'+i,{adv:l,gw:400,beam:4,max:160});o.push(r.win?r.moves:'X')}return [JSON.stringify(__ADV.levels[l-1].g.map(x=>x.t+(x.c??'')+':'+x.n)),o.join(' ')]}",l); print(l,*r)
    await b.close()
asyncio.run(m())
