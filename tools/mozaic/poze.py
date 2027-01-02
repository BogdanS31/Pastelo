import json,asyncio
from playwright.async_api import async_playwright as P
async def main():
  d=json.load(open('/tmp/svg.json'))
  async with P() as p:
    b=await p.chromium.launch(); g=await b.new_page()
    await g.set_content('<canvas></canvas>')
    import base64,os; os.makedirs('/tmp/ras',exist_ok=True)
    for q,N in (('T',1040),('L',1080)):
      for o in d[q]:
        u=await g.evaluate('''async([s,N])=>{const i=new Image();i.src="data:image/svg+xml,"+encodeURIComponent(s.replace("<svg ",`<svg width="${N}" height="${N}" `));await i.decode();const c=document.createElement('canvas');c.width=c.height=N;c.getContext('2d').drawImage(i,0,0,N,N);return c.toDataURL()}''',[o['s'],N])
        open(f"/tmp/ras/{o['k']}.png",'wb').write(base64.b64decode(u.split(',')[1]))
    await b.close()
asyncio.run(main())
