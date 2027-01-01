# shared/vehicule.png: toate vehiculele din Parking, unul sub altul (14 × 132 px), pentru iconița de pe prima pagină (.pkV). Site-ul pornit la localhost:8872. La un vehicul nou: adaugă-l în ORD și schimbă 14 în index.html.
import asyncio
from playwright.async_api import async_playwright
ORD=[0,'barca','tir',3,2,1,'duba',4,10,6,7,9,8,5]   # numerele din garaj, plus duba, tirul cu remorcă și barca
JS="""async ORD=>{const Z=132,c=document.createElement('canvas');c.width=Z;c.height=Z*ORD.length;const g=c.getContext('2d');const s=document.createElement('script');s.src='barci/desen.js';document.head.appendChild(s);await new Promise(r=>s.onload=r);if(PKD.vezi)PKD.vezi();
ORD.forEach((v,i)=>{g.save();g.beginPath();g.rect(0,i*Z,Z,Z);g.clip();g.translate(Z/2,i*Z+Z/2);g.rotate(-Math.PI/2);
if(v==='barca'){g.scale(17.5,17.5);g.translate(.15,0);BD.barca(g,{...BD.LUM,um:'rgba(60,50,90,.16)'},'motor',6,2.4,0,0,1)}
else if(v==='tir'){const k=.84;g.scale(k,k);PKD.masina(g,{tip:'tir',x:39,y:0,a:0,c:0,v:0,k:0},[0,1],{eu:1,veh:0})}
else if(v==='duba'){g.scale(1.02,1.02);PKD.masina(g,{tip:'duba',x:0,y:0,a:0,v:0,k:0},[0,1],{eu:1})}
else{g.scale(1.22,1.22);PKD.masina(g,{tip:'mica',x:0,y:0,a:0,v:0,k:0},[0,1],{eu:1,veh:v})}g.restore()});return c.toDataURL('image/png')}"""
async def main():
  import base64
  async with async_playwright() as p:
    b=await p.chromium.launch(); g=await b.new_page(service_workers='block'); await g.goto('http://localhost:8872/parking/'); await g.wait_for_timeout(1000); d=await g.evaluate(JS,ORD); open('shared/vehicule.png','wb').write(base64.b64decode(d.split(',')[1])); await b.close()
asyncio.run(main())
