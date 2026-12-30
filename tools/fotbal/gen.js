/* Fotbal: face loviturile. Rulează pe bucăți: node tools/fotbal/gen.js <banda> <câte> <sămânța> <numele>  → /tmp/niv_<numele>.json, apoi node tools/fotbal/uneste.js
   Benzile o1–o6 și zo sunt cu obstacole (n.o: b riglă, e elastic, m suveică); rămân doar cele la care obstacolele chiar încurcă.
   Benzi: u, m = dintr-o mutare (din ce în ce mai rar iese), g = doar din două mutări, zu / zm / zg = provocarea zilei. Fiecare așezare e rezolvată prin încercări; rămâne una dintre cele care ies și dacă nu ochești perfect. */
const M=require('../../fotbal/motor.js'),fs=require('fs');let s=+process.argv[4];const z=()=>(s=(s*16807)%2147483647)/2147483647,R=(a,b)=>Math.round(a+(b-a)*z());
const FEL=[{t:1},{t:1,p:1},{t:2,p:1,c:1},{t:2,p:1,c:2},{t:2,p:1,c:2,a:2},{t:2,p:1,c:3,a:2},{t:1,p:1,o:'b'},{t:2,p:1,c:1,o:'bb'},{t:2,p:1,c:1,o:'be'},{t:2,p:1,c:1,o:'m'},{t:2,p:1,c:2,o:'mb'},{t:2,p:1,c:1,o:'me'},{t:2,p:1,c:2,o:'eb'}];
// un băț între ghem și buzunar, de-a curmezișul, fără să atingă pe nimeni
function bat(fel,g,pus,o){for(let k=0;k<50;k++){const q=.28+z()*.5,x=Math.round(g[0]+(250-g[0])*q+(z()-.5)*150),y=Math.round(g[1]*(1-q)+(z()-.5)*30),u=Math.atan2(g[1],g[0]-250)+Math.PI/2+(z()-.5)*(fel==='m'?.2:1.1),L=R(28,50),dx=Math.round(Math.cos(u)*L),dy=Math.round(Math.sin(u)*L),v=[fel,x,y,dx,dy];if(y<104)continue;let am=0;if(fel==='m'){am=R(45,85);v.push(am,0,0,z()<.5?1:-1)}
 const C=[];for(let s=-1;s<=1;s+=am?.1:2)for(let t=-1;t<=1;t+=.25)C.push([x+dx*t+am*s,y+dy*t]);if(C.every(c=>c[0]>26&&c[0]<474&&c[1]>84&&!(c[1]<100&&(c[0]<110||c[0]>390))&&pus.every(p=>Math.hypot(p[0]-c[0],p[1]-c[1])>p[2]+17)&&o.every(w=>w.C.every(d=>Math.hypot(d[0]-c[0],d[1]-c[1])>40)))){v.C=C;return v}}return null}
function fa(f){for(;;){const pus=[],loc=(r,x0,x1,y0,y1)=>{for(let k=0;k<60;k++){const x=R(x0,x1),y=R(y0,y1);if(pus.every(q=>Math.hypot(q[0]-x,q[1]-y)>q[2]+r+14)&&!((x<95&&y<95)||(x>405&&y<95))){pus.push([x,y,r]);return[x,y]}}return null};
 const n={g:loc(15,90,410,170,470)};if(!n.g)continue;n.t=[];for(let i=0;i<f.t;i++)n.t.push(loc(28,60,440,Math.min(640,n.g[1]+40),700));if(f.p)n.p=[R(215,285),R(50,72)],pus.push([...n.p,36]);if(f.c)n.c=Array.from({length:f.c},()=>loc(28,60,440,130,n.g[1]+60));if(f.a)n.a=Array.from({length:f.a},()=>loc(11,60,440,120,n.g[1]+60));
 if(f.o){n.o=[];for(const c of f.o){const v=n.g&&n.t.every(Boolean)&&(n.c||[]).every(Boolean)&&bat(c,n.g,pus,n.o);if(!v)break;n.o.push(v)}if(n.o.length<f.o.length)continue;n.o=n.o.map(v=>[...v])}
 if([n.g,...n.t,...(n.c||[]),...(n.a||[])].every(Boolean)&&!(f.p&&Math.hypot(n.g[0]-n.p[0],n.g[1]-n.p[1])<60))return n}}
// toate loviturile fine
function una(l,pas){let tot=0,ok=0,b=null,bv=-1;l.forEach((n,i)=>{if(n.e!==0)return;const g=l[0],u0=Math.atan2(g.y-n.y,g.x-n.x);const rez=[];const N=pas;
 for(let k=-N;k<=N;k++)for(let p=0;p<4;p++){const u=u0+k/N*(p<0?0:Math.PI*.95),q=M.simuleaza(l,M.tir(i,u,[.4,.6,.8,1][p])).g===0;tot++;rez.push(q);if(q)ok++}
 // cea mai sigură: vecini care intră
 for(let k=2;k<=2*N-2;k++)for(let p=0;p<4;p++){const at=(a,c)=>rez[a*4+c]?1:0;if(!at(k,p))continue;let v=at(k-1,p)*2+at(k+1,p)*2+at(k-2,p)+at(k+2,p)+(p?at(k,p-1):0)+(p<3?at(k,p+1):0);if(v>bv){bv=v;b=[i,+(u0+(k-N)/N*Math.PI*.95).toFixed(4),[.4,.6,.8,1][p]]}}});return{r:ok/tot,b,bv}}
// benzi: fel, par, r minim, r maxim
const B={u1:[0,1,.03,.12],u2:[1,1,.025,.07],m1:[2,1,.013,.035],m2:[3,1,.009,.02],m3:[4,1,.007,.016],m4:[5,1,.004,.011],g1:[1,2],g2:[2,2],g3:[3,2],g4:[4,2],g5:[5,2],o1:[6,1,.01,.07],o2:[7,1,.006,.05],o3:[8,1,.005,.045],o4:[9,1,.004,.04],o5:[10,1,.003,.03],o6:[11,1,.003,.025],p1:[7,2],p2:[9,2],p3:[12,2],p4:[10,2],zo:[8,1,.005,.045],zu:[1,1,.018,.09],zm:[3,1,.012,.03],zg:[3,2]}[process.argv[2]];
const [f,par,a,b]=B,out=[];while(out.length<+process.argv[3]){const F=process.argv[2]==='zo'?FEL[7+out.length%5]:process.argv[2]==='zm'?FEL[2+out.length%3]:process.argv[2]==='zg'?FEL[1+out.length%4]:process.argv[2]==='zu'?FEL[out.length%3===0?2:1]:FEL[f];const n=fa(F),l=M.masa(n);if(par===1){const v=una(l,30).r;if(v<a*.6||v>b*1.6)continue}const u=una(l,F.o?(par===1?64:80):par===1?110:100);
 if(F.o){const f0=una(M.masa({...n,o:[]}),par===1?36:40);if(par===1?u.r>f0.r*.9:f0.r===0&&z()<.6)continue}
 if(par===1){if(u.r<a||u.r>b||!u.b||u.bv<2)continue;if(M.simuleaza(l,M.tir(...u.b)).g!==0)continue;out.push({...n,k:1,s:[u.b]});continue}
 if(u.r>0)continue;const c=M.incercari(l,0,2).map(t=>({t,q:M.simuleaza(l,M.tir(...t))})).filter(x=>x.q.g<0);let best=null;for(const x of c){let k=0,w=null;for(const t of M.incercari(x.q.l,0,2))if(M.simuleaza(x.q.l,M.tir(...t)).g===0){k++;if(!w)w=t}x.k=k;x.w=w;if(!best||k>best.k)best=x}
 const bune=c.filter(x=>x.k>0).length/c.length;if(!best||!best.w||bune>.5||bune<.06)continue;const o={...n,k:2,s:[best.t,best.w].map(t=>[t[0],+t[1].toFixed(4),t[2]])},q=M.simuleaza(l,M.tir(...o.s[0]));if(q.g===-1&&M.simuleaza(q.l,M.tir(...o.s[1])).g===0)out.push(o)}
fs.writeFileSync('/tmp/niv_'+process.argv[5]+'.json',JSON.stringify(out));
