# din desene → grile: căutăm încadrarea la care desenul se citește cel mai bine și grila se rezolvă fără ghicit
import json,sys
from playwright.sync_api import sync_playwright
D='/home/claude/gh-pastelo/schite/'
JS=r'''async (SZ)=>{
 const K=4,O=20,W=(100+2*O)*K, out={};
 const ras=async(s)=>{const im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="${-O} ${-O} ${100+2*O} ${100+2*O}">${s}</svg>`);await im.decode();const c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);return x.getImageData(0,0,W,W).data};
 for(const d of PTD){
  const g=d.g.split('|'),B=await ras(d.b),H=g[0]?await ras(g[0]):null,U=g[1]?await ras(g[1]):null;
  const m=new Uint8Array(W*W),I=new Int32Array((W+1)*(W+1));let x0=W,x1=0,y0=W,y1=0,tot=0;
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const i=y*W+x;let v=B[i*4+3]>127?1:0;if(v){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(H&&H[i*4+3]>127&&!(U&&U[i*4+3]>127))v=0;m[i]=v;tot+=v;I[(y+1)*(W+1)+x+1]=I[y*(W+1)+x+1]+I[(y+1)*(W+1)+x]-I[y*(W+1)+x]+v}
  const sum=(a,b,c,e)=>{a=Math.max(0,Math.min(W,a));c=Math.max(0,Math.min(W,c));b=Math.max(0,Math.min(W,b));e=Math.max(0,Math.min(W,e));return I[e*(W+1)+c]-I[b*(W+1)+c]-I[e*(W+1)+a]+I[b*(W+1)+a]};
  const L=Math.max(x1-x0,y1-y0)+1;out[d.k]={};
  for(const n of SZ){let best=[];
   for(let q=0;q<9;q++){const cs=Math.round(L*(1.06-q*.02)/n*2)/2,w=cs*n;
    const cx=(x0+x1+1)/2-w/2,cy=(y0+y1+1)/2-w/2;
    for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){const X=Math.round(cx+a*cs*.1),Y=Math.round(cy+b*cs*.1),v=[];let er=0,af=0;
     for(let r=0;r<n;r++)for(let c=0;c<n;c++){const X0=Math.round(X+c*cs),Y0=Math.round(Y+r*cs),X1=Math.round(X+(c+1)*cs),Y1=Math.round(Y+(r+1)*cs),p=sum(X0,Y0,X1,Y1)/((X1-X0)*(Y1-Y0));v.push(p>=.5?1:0);er+=Math.min(p,1-p)}
     af=(tot-sum(X,Y,Math.round(X+w),Math.round(Y+w)))/(cs*cs);
     // rânduri/coloane goale pe margine
     let gol=0;for(let r=0;r<n;r++){let s1=0,s2=0;for(let c=0;c<n;c++){s1+=v[r*n+c];s2+=v[c*n+r]}gol+=!s1;gol+=!s2}
     best.push([er/n+af*.35/n*3+gol*.12+(Math.abs(a)+Math.abs(b))*.012,v,X,Y,w])}}
   best.sort((p,q)=>p[0]-q[0]);let ok=null,k=0;for(const x of best){if(k++>2600)break;const s=PAT.solve(PAT.clues(x[1],n),n);if(s&&s.gata){ok=[x,s.ture];break}}
   if(!ok){out[d.k][n]=null;continue}
   const [e,v,X,Y,w]=ok[0],cs=w/n,col=[],pal={};
   for(let i=0;i<n*n;i++){if(!v[i]){col.push(null);continue}const r=Math.floor(i/n),c=i%n,h={};for(let y=Math.round(Y+r*cs)+1;y<Y+(r+1)*cs-1;y+=2)for(let x=Math.round(X+c*cs)+1;x<X+(c+1)*cs-1;x+=2){if(x<0||y<0||x>=W||y>=W)continue;const j=(y*W+x);if(!m[j]||B[j*4+3]<250)continue;const kk='#'+[0,1,2].map(z=>B[j*4+z].toString(16).padStart(2,'0')).join('');h[kk]=(h[kk]||0)+1}
     const t=Object.entries(h).sort((a,b)=>b[1]-a[1])[0];col.push(t?t[0]:'#c5b9f6')}
   out[d.k][n]={v:v.join(''),c:col,e:+e.toFixed(3),k,t:ok[1],vb:[X/K-O,Y/K-O,w/K].map(z=>+z.toFixed(2))};
  }}
 return out}'''
if __name__=='__main__':
    SZ=[int(x) for x in sys.argv[1].split(',')]
    with sync_playwright() as p:
        b=p.chromium.launch(); g=b.new_page(viewport={'width':1500,'height':900}); g.set_default_timeout(0); g.set_content('<body></body>')
        g.add_script_tag(path=D+'motor.js'); g.add_script_tag(path=D+'desene.js'); r=g.evaluate(JS,SZ); json.dump(r,open(sys.argv[2],'w')); b.close()
    for n in SZ: print(n,'fără soluție:',[k for k in r if not r[k][str(n)]],'ture medii',sum(r[k][str(n)]['t'] for k in r if r[k][str(n)])/74)
