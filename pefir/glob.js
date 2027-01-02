/* Pastelo – globul: țările pe o sferă, rotire cu degetul, zoom, nume culcate în țara lor, firul dintre două țări. Folosit de Pe fir (și de alte jocuri cu glob).
   PGLOB({ cv: pânza de deasupra (atingeri, nume, fir), cg: pânza plăcii video, host: cutia lor, H: țările din motor, st: { ales, bun, gr: [greșite], tinta }, tap: ce fac la atingere })
   Culorile vin din variabile CSS puse pe body: --mare, --mare2, --rim, --t0…--t3, --lin, --scris, --alesc, --alest, --okf, --gres, --firg, --gheata.
   Uscatul e desenat de glob3d.js (WebGL2); fără el, pete() îl desenează pe pânza obișnuită. */
window.PGLOB=function(o){
"use strict";
var cv=o.cv,cg=o.cg,host=o.host,H=o.H,st=o.st,tap=o.tap,M=window.PFM,LIN=window.matchMedia("(prefers-reduced-motion:reduce)");
var cx=cv.getContext('2d'),W=0,Hh=0,D=1,G=Math.PI/180,RMAX=3400,V={lon:15,lat:22,R:150,oy:0},LC={},zb=null;
// fiecare inel devine un șir de puncte pe sferă, cu centrul și raza lui, ca să sar repede peste ce nu se vede
function inel(a){var n=a.length/2,p=new Float32Array(n*3),ll=new Float32Array(n*2),x=0,y=0,c=[0,0,0],i,la,lo;for(i=0;i<n;i++){x+=a[2*i];y+=a[2*i+1];lo=x*.01*G;la=y*.01*G;ll[2*i]=x*.01;ll[2*i+1]=y*.01;p[3*i]=Math.cos(la)*Math.cos(lo);p[3*i+1]=Math.cos(la)*Math.sin(lo);p[3*i+2]=Math.sin(la);c[0]+=p[3*i];c[1]+=p[3*i+1];c[2]+=p[3*i+2]}
  var m=Math.hypot(c[0],c[1],c[2])||1,r=1;c=[c[0]/m,c[1]/m,c[2]/m];for(i=0;i<n;i++)r=Math.min(r,c[0]*p[3*i]+c[1]*p[3*i+1]+c[2]*p[3*i+2]);
  var g=[1e9,1e9,-1e9,-1e9];for(i=0;i<n;i++){g[0]=Math.min(g[0],ll[2*i]);g[1]=Math.min(g[1],ll[2*i+1]);g[2]=Math.max(g[2],ll[2*i]);g[3]=Math.max(g[3],ll[2*i+1])}
  return{n:n,p:p,ll:ll,c:c,raza:Math.acos(Math.max(-1,r)),g:g}}
var L=HARTA.t.map(function(t){var l={c:t[0],n:t[1]&&H[t[0]].n,lon:t[2],lat:t[3],w:t[4]*G,h:t[5]*G,v:t[6]?t[6].split(' '):[],hi:t[7].map(inel),lo:t[8].map(inel)};LC[l.c]=l;l.a=l.w*l.h;l.m=Math.max(l.w,l.h);return l});
// patru tente, astfel ca vecinii să nu aibă aceeași culoare
L.slice().sort(function(a,b){return b.a-a.a}).forEach(function(l){var f=[0,0,0,0];l.v.forEach(function(c){var o=LC[c];if(o&&o.t!=null)f[o.t]++});var st=l.c.charCodeAt(0)+l.c.charCodeAt(1);l.t=[0,1,2,3].map(function(k){return(k+st)%4}).sort(function(a,b){return f[a]-f[b]})[0]});
function baza(v){var a=v.lon*G,b=v.lat*G,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);return[cb*ca,cb*sa,sb,-sa,ca,0,-sb*ca,-sb*sa,cb]}
function sfera(lo,la){return[Math.cos(la*G)*Math.cos(lo*G),Math.cos(la*G)*Math.sin(lo*G),Math.sin(la*G)]}
// punct pe ecran: [x, y, adâncime]; adâncime > 0 înseamnă partea din față
function pune3(q,v,ox,oy){var b=baza(v);return[ox+v.R*(q[0]*b[3]+q[1]*b[4]),oy-v.R*(q[0]*b[6]+q[1]*b[7]+q[2]*b[8]),q[0]*b[0]+q[1]*b[1]+q[2]*b[2]]}
function pozitie(lo,la){return pune3(sfera(lo,la),V,W/2,Hh/2+V.oy)}
function invers(px,py){var x=(px-W/2)/V.R,y=-(py-Hh/2-V.oy)/V.R,r=x*x+y*y;if(r>.995)return null;var z=Math.sqrt(1-r),b=baza(V),X=z*b[0]+x*b[3]+y*b[6],Y=z*b[1]+x*b[4]+y*b[7],Z=z*b[2]+y*b[8];return[Math.atan2(Y,X)/G,Math.asin(Math.max(-1,Math.min(1,Z)))/G]}
// un inel pe glob; ce trece dincolo de orizont se lipește de marginea globului
function urma(k,b,R,ox,oy,mut,lin){var p=k.p,x,y,z,s,ux=0,uy=0,pas=1.3/R;for(var i=0,j=0;i<k.n;i++,j+=3){z=p[j]*b[0]+p[j+1]*b[1]+p[j+2]*b[2];x=p[j]*b[3]+p[j+1]*b[4];y=p[j]*b[6]+p[j+1]*b[7]+p[j+2]*b[8];if(z<0){s=1/(Math.hypot(x,y)||1);x*=s;y*=s}if(i&&i<k.n-1&&Math.abs(x-ux)<pas&&Math.abs(y-uy)<pas)continue;ux=x;uy=y;if(i)lin(ox+R*x,oy-R*y);else mut(ox+R*x,oy-R*y)}}
function contur(l,v,ox,oy){var b=baza(v),d='';l.forEach(function(k){if(k.c[0]*b[0]+k.c[1]*b[1]+k.c[2]*b[2]<Math.cos(Math.min(Math.PI,Math.PI/2+k.raza)))return;urma(k,b,v.R,ox,oy,function(x,y){d+='M'+x.toFixed(1)+' '+y.toFixed(1)},function(x,y){d+='L'+x.toFixed(1)+' '+y.toFixed(1)});d+='Z'});return d}
// puncte de pe cercul mare care pleacă din a în direcția g
function plec(lo,la,g,d,lat){var f=la*G,s=sfera(lo,la),n=[-Math.sin(f)*Math.cos(lo*G),-Math.sin(f)*Math.sin(lo*G),Math.cos(f)],e=[-Math.sin(lo*G),Math.cos(lo*G),0],cg=Math.cos(g),sg=Math.sin(g),cd=Math.cos(d),sd=Math.sin(d);
  var q=[0,1,2].map(function(i){return s[i]*cd+(n[i]*cg+e[i]*sg)*sd+(e[i]*cg-n[i]*sg)*(lat||0)}),m=Math.hypot(q[0],q[1],q[2]);return[q[0]/m,q[1]/m,q[2]/m]}
var CUL={};function culori(){var c=getComputedStyle(document.body);['mare','mare2','gheata','firg','gres','scris','alesc','alest','rim','bg','t0','t1','t2','t3','lin','fir','okf','act','ink','card','actt','stins'].forEach(function(k){CUL[k]=c.getPropertyValue('--'+k).trim()});cere()}
function rbaza(){return Math.min(W,Hh)*.47}
function marime(){var r=host.getBoundingClientRect();if(!r.width)return;var nou=!W;D=Math.min(2,devicePixelRatio||1);W=r.width;Hh=r.height;cg.width=Math.round(W*D);cg.height=Math.round(Hh*D);cv.width=Math.round(W*D);cv.height=Math.round(Hh*D);
  if(nou){V.R=rbaza();V.lon=LIN.matches?15:-75;V.lat=22;if(!LIN.matches)zboara(15,22,V.R,0,1100)}strange();cere()}
function acasa(){zboara(15,22,rbaza(),0,700)}
function strange(){V.R=Math.max(rbaza()*.95,Math.min(RMAX,V.R));V.lat=Math.max(-82,Math.min(82,V.lat));V.lon=((V.lon+540)%360+360)%360-180}
// ține sub deget locul de pe glob care era acolo înainte
function tine(q,px,py){for(var i=0;q&&i<3;i++){var n=invers(px,py);if(!n)return;V.lon+=((q[0]-n[0]+540)%360+360)%360-180;V.lat+=q[1]-n[1];strange()}}
function zoom(f,px,py){var q=invers(px,py);V.R*=f;strange();tine(q,px,py);cere()}
function zboara(lo,la,R,oy,ms){var a={lon:V.lon,lat:V.lat,R:V.R,oy:V.oy},dl=((lo-V.lon+540)%360+360)%360-180,t0=performance.now();R=Math.max(rbaza()*.95,Math.min(RMAX,R));if(LIN.matches)ms=1;var id=zb={};(function p(t){if(zb!==id)return;var k=Math.min(1,Math.max(0,(t-t0)/ms)),e=1-Math.pow(1-k,3);V.R=a.R*Math.pow(R/a.R,e);V.lon=a.lon+dl*e;V.lat=a.lat+(la-a.lat)*e;V.oy=a.oy+(oy-a.oy)*e;strange();cere();if(k<1)requestAnimationFrame(p)})(t0)}
var g3=null;
var ultimul=0,lent=0,odihna=0;function finete(d){if(d===D)return;D=d;cg.width=Math.round(W*D);cg.height=Math.round(Hh*D);cv.width=Math.round(W*D);cv.height=Math.round(Hh*D)}
var cer=0;function cere(){if(!cer)cer=requestAnimationFrame(deseneaza)}
function pete(l,b,ox,oy,fin,cx){var R=V.R,ceva=false,mut=function(x,y){cx.moveTo(x,y)},lin=function(x,y){cx.lineTo(x,y)};(fin?l.hi:l.lo).forEach(function(k){var c=k.c,z=c[0]*b[0]+c[1]*b[1]+c[2]*b[2];if(z<Math.cos(Math.min(Math.PI,Math.PI/2+k.raza)))return;var x=ox+R*(c[0]*b[3]+c[1]*b[4]),y=oy-R*(c[0]*b[6]+c[1]*b[7]+c[2]*b[8]),r=R*Math.min(1,2*Math.sin(k.raza/2))+2;if(x+r<0||x-r>W||y+r<0||y-r>Hh)return;urma(k,b,R,ox,oy,mut,lin);cx.closePath();ceva=true});return ceva}
var vizute={};
// cel mai mare loc în care încape numele (pe un rând sau pe două) în conturul țării; se află o singură dată pentru fiecare
function loculNumelui(l){
  var toate=l.hi.reduce(function(n,k){return n+k.n},0)<500||!l.lo.length?l.hi:l.lo,c={lo:l.lon,la:l.lat},best=null,cuv=l.n.split(' '),var_=[[l.n]],i;
  for(i=1;i<cuv.length;i++)var_.push([cuv.slice(0,i).join(' '),cuv.slice(i).join(' ')]);
  cx.font='800 100px Nunito,sans-serif';var_=var_.map(function(r){return{r:r,w:Math.max.apply(0,r.map(function(x){return cx.measureText(x).width}))/200+.22,h:r.length*.51+.08}});
  for(var tura=0;tura<2;tura++){var b=baza({lon:c.lo,lat:c.la}),mu=null,mm=-1,g;
    var plan=toate.map(function(k){var o=[],p=k.p,x0=9,x1=-9,y0=9,y1=-9;for(var i=0;i<k.n;i++){var j=3*i,z=p[j]*b[0]+p[j+1]*b[1]+p[j+2]*b[2];if(z<.05){return null}var x=p[j]*b[3]+p[j+1]*b[4],y=p[j]*b[6]+p[j+1]*b[7]+p[j+2]*b[8];o.push(x,y);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}if((x1-x0)*(y1-y0)>mm){mm=(x1-x0)*(y1-y0);mu=o;g=[x0,y0,x1,y1]}return o}).filter(Boolean);
    if(!mu)break;var N=tura?12:16,cx0=(g[0]+g[2])/2,cy0=(g[1]+g[3])/2,lx=(g[2]-g[0])/2,ly=(g[3]-g[1])/2;if(tura){cx0=cy0=0;lx*=.14;ly*=.14}best=null;
    for(var a=0;a<=N;a++)for(var d=0;d<=N;d++){var x=cx0+lx*(2*a/N-1),y=cy0+ly*(2*d/N-1),inn=false,q=mu.length;for(i=0;i<q;i+=2){var u=(i+q-2)%q;if(mu[i+1]>y!==mu[u+1]>y&&x<(mu[u]-mu[i])*(y-mu[i+1])/(mu[u+1]-mu[i+1])+mu[i])inn=!inn}if(!inn)continue;
      var_.forEach(function(v){var s=9,lim=best?best.s:0;for(var k=0;k<plan.length&&s>lim;k++){var o=plan[k],X=(o[0]-x)/v.w,Y=(o[1]-y)/v.h;for(var i=2;i<o.length;i+=2){var X2=(o[i]-x)/v.w,Y2=(o[i+1]-y)/v.h,dx=X2-X,dy=Y2-Y,t,m=Math.max(Math.abs(X2),Math.abs(Y2));
          if(dx){t=-X/dx;if(t>0&&t<1)m=Math.min(m,Math.abs(Y+dy*t))}if(dy){t=-Y/dy;if(t>0&&t<1)m=Math.min(m,Math.abs(X+dx*t))}
          if(dx!==dy){t=(Y-X)/(dx-dy);if(t>0&&t<1)m=Math.min(m,Math.abs(X+dx*t))}if(dx!==-dy){t=-(X+Y)/(dx+dy);if(t>0&&t<1)m=Math.min(m,Math.abs(X+dx*t))}
          if(m<s){s=m;if(s<=lim)break}X=X2;Y=Y2}}
        if(s>lim)best={s:s,x:x,y:y,v:v}})}
    if(!best)break;var z=Math.sqrt(Math.max(0,1-best.x*best.x-best.y*best.y)),qx=z*b[0]+best.x*b[3]+best.y*b[6],qy=z*b[1]+best.x*b[4]+best.y*b[7],qz=z*b[2]+best.y*b[8];c={lo:Math.atan2(qy,qx)/G,la:Math.asin(qz)/G}}
  return best?{s:best.s*.94,lo:c.lo,la:c.la,r:best.v.r,w:best.v.w,h:best.v.h}:{s:0,lo:l.lon,la:l.lat,r:[],w:0,h:0}}
function deseneaza(){cer=0;if(!W)return;var ac=performance.now(),dt=ac-ultimul;ultimul=ac;if(dt<150)lent=lent*.8+dt*.2;if(!(g3&&g3.merge())&&lent>27&&dt<150&&D>1.3)finete(1.3);clearTimeout(odihna);if(D===1.3)odihna=setTimeout(function(){finete(Math.min(2,devicePixelRatio||1));lent=20;cere()},160);
  var ox=W/2,oy=Hh/2+V.oy,R=V.R,b=baza(V),fin=R>380,gr=st.gr,ales=st.ales,bun=st.bun,zn=st.zona,i;   // zn = țările continentului arătat; restul se estompează
  cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,W,Hh);var pe3=g3&&g3.merge();cx.save();
  if(pe3)g3.deseneaza(W,Hh,D,ox,oy,R,b,zn?Object.assign({},CUL,{t0:CUL.stins,t1:CUL.stins,t2:CUL.stins,t3:CUL.stins}):CUL,(zn?L.filter(function(l){return zn[l.c]}).map(function(l){return[l.c,CUL['t'+l.t],CUL.lin,1]}):[]).concat(gr.map(function(c){return[c,CUL.gres,CUL.firg,1.4]}),[[ales,CUL.alesc],[bun,CUL.okf]]).filter(function(q){return q[0]}),fin);else{
  cx.beginPath();cx.arc(ox,oy,R,0,7);
  var g=cx.createRadialGradient(ox-R*.28,oy-R*.36,R*.5,ox,oy,R);g.addColorStop(0,CUL.mare);g.addColorStop(1,CUL.mare2);cx.fillStyle=g;cx.fill();cx.clip();cx.lineJoin='round';
  // linii subțiri pe mare, ca să se simtă rotirea
  cx.beginPath();cx.strokeStyle=CUL.lin;cx.globalAlpha=.16;cx.lineWidth=1;var linie=function(f,n){var jos=true;for(var k=0;k<=n;k++){var p=pune3(f(k/n),V,ox,oy);if(p[2]<=0){jos=true;continue}if(jos)cx.moveTo(p[0],p[1]);else cx.lineTo(p[0],p[1]);jos=false}};
  for(i=-180;i<180;i+=30)linie(function(t){return sfera(i,-80+160*t)},32);for(i=-60;i<=60;i+=30)linie(function(t){return sfera(-180+360*t,i)},60);cx.stroke();cx.globalAlpha=1;
  cx.lineWidth=.7;cx.strokeStyle=CUL.lin;
  // toate țările de aceeași culoare într-un singur desen, ca să meargă lin și pe telefoane
  var P=[0,1,2,3,4,5].map(function(){return new Path2D()});
  L.forEach(function(l){pete(l,b,ox,oy,fin,P[l.c==='AQ'?4:zn&&!zn[l.c]?5:l.t])});
  P.forEach(function(q,k){cx.fillStyle=k===4?CUL.gheata:k===5?CUL.stins:CUL['t'+k];cx.fill(q)});
  for(i=0;i<6;i++)if(i!==4)cx.stroke(P[i]);
  gr.forEach(function(c){var q=new Path2D();if(pete(LC[c],b,ox,oy,fin,q)){cx.fillStyle=CUL.gres;cx.fill(q);cx.lineWidth=1.4;cx.strokeStyle=CUL.firg;cx.stroke(q)}});
  [ales,bun].forEach(function(c,i){if(!c)return;var q=new Path2D();if(!pete(LC[c],b,ox,oy,fin,q))return;cx.fillStyle=i?CUL.okf:CUL.alesc;cx.fill(q);cx.lineWidth=2.4;cx.strokeStyle=CUL.scris;cx.stroke(q)});
  }
  var viz=[];L.forEach(function(l){if(!l.n)return;var p=pozitie(l.lon,l.lat);if(p[2]<.12||p[0]<-40||p[0]>W+40||p[1]<-20||p[1]>Hh+20)return;viz.push([l,p])});
  // țările mici primesc un cerculeț, altfel nu se văd
  viz.forEach(function(q){var l=q[0],p=q[1],s=l.c===ales||l.c===bun;if(l.m*R<7&&(R>230||s)){cx.beginPath();cx.arc(p[0],p[1],s?9:5,0,7);cx.fillStyle=s?(l.c===bun?CUL.okf:CUL.alesc):zn&&!zn[l.c]?CUL.stins:CUL['t'+l.t];cx.fill();cx.lineWidth=s?2.4:1;cx.strokeStyle=s?CUL.scris:CUL.lin;cx.stroke()}});
  cx.restore();if(!pe3){cx.beginPath();cx.arc(ox,oy,R,0,7);cx.lineWidth=1.5;cx.strokeStyle=CUL.rim;cx.stroke()}
  // numele stau culcate pe glob, numai dacă încap cu totul în țara lor
  cx.textAlign='center';cx.textBaseline='middle';var calc=5;vizute={};
  viz.forEach(function(q){var l=q[0],e=l.et;if(l.c===bun||l.m*R<22||zn&&!zn[l.c])return;if(!e){if(calc--<=0){cere();return}e=l.et=loculNumelui(l)}
    var f=Math.min(15,e.s*R);if(f<8.5)return;var p=pozitie(e.lo,e.la);if(p[2]<.42||p[0]<-60||p[0]>W+60||p[1]<-20||p[1]>Hh+20)return;
    var a=e.lo*G,t=e.la*G,ex=-Math.sin(a),ey=Math.cos(a),nx=-Math.sin(t)*Math.cos(a),ny=-Math.sin(t)*Math.sin(a),nz=Math.cos(t);
    cx.setTransform(D*(ex*b[3]+ey*b[4]),-D*(ex*b[6]+ey*b[7]),-D*(nx*b[3]+ny*b[4]),D*(nx*b[6]+ny*b[7]+nz*b[8]),D*p[0],D*p[1]);
    cx.font='800 '+f.toFixed(1)+'px Nunito,sans-serif';cx.fillStyle=l.c===ales?CUL.alest:CUL.scris;e.r.forEach(function(x,k){cx.fillText(x,0,(k-(e.r.length-1)/2)*f*1.02)});vizute[l.c]=[e.w*f/R,e.h*f/R]});
  cx.setTransform(D,0,0,D,0,0);
  gr.forEach(function(c){fir(c,st.tinta)})}
// fiecare răspuns greșit lasă pe glob un fir subțire, șerpuit, spre țara căutată. Drumul lui e măsurat pe suprafață,
// deci se rotește, se mărește și se turtește la margine odată cu țările
function firPe(a,r,lg,v,ox,oy,cat,t0){var l=[],n=44,q=null;t0=t0||0;for(var i=0;i<=n;i++){var t=t0+(cat-t0)*i/n;q=[lg*t,Math.sin(t*Math.PI*3)*lg*.055*Math.sin(Math.PI*Math.min(1,t*1.02))];l.push(pune3(plec(a.lo,a.la,r.g,q[0],q[1]),v,ox,oy))}return{l:l,q:q}}
function cerc(a,r,q,raza,v,ox,oy){var l=[];for(var i=0;i<24;i++){var u=i/12*Math.PI;l.push(pune3(plec(a.lo,a.la,r.g,q[0]+Math.cos(u)*raza,q[1]+Math.sin(u)*raza),v,ox,oy))}return l}
var cusut={c:null,t:0};
function fir(c,tinta){if(!tinta||c===tinta)return;var e=LC[c].et,z=vizute[c],a=e&&e.s?{lo:e.lo,la:e.la,v:[]}:H[c];H._a=a;var r=M.spre('_a',tinta),R=V.R,ox=W/2,oy=Hh/2+V.oy,cat=1;
  if(cusut.c===c&&!LIN.matches){var t=Math.max(0,Math.min(1,(performance.now()-cusut.t-100)/560));cat=1-Math.pow(1-t,3);if(t<1)cere();else cusut.c=null}
  delete H._a;var lg=Math.min(r.d*.8,.42),d0=z?Math.min(lg*.6,Math.min(z[0]/Math.max(.01,Math.abs(Math.sin(r.g))),z[1]/Math.max(.01,Math.abs(Math.cos(r.g))))+5/R):0;cat=d0/lg+(1-d0/lg)*cat;var f=firPe(a,r,lg,V,ox,oy,cat,d0/lg),st=firPe(a,r,lg,V,ox,oy,d0/lg,d0/lg).q,mare=Math.min(1.5,Math.max(1,R/420)),jos=true;
  cx.strokeStyle=cx.fillStyle=CUL.firg;cx.lineWidth=1.7*mare;cx.lineCap='round';cx.lineJoin='round';cx.beginPath();f.l.forEach(function(p){if(p[2]<.01){jos=true;return}if(jos)cx.moveTo(p[0],p[1]);else cx.lineTo(p[0],p[1]);jos=false});cx.stroke();
  var forma=function(q,raza){var l=cerc(a,r,q,raza,V,ox,oy);if(l.some(function(p){return p[2]<.01}))return false;cx.beginPath();l.forEach(function(p,k){if(k)cx.lineTo(p[0],p[1]);else cx.moveTo(p[0],p[1])});cx.closePath();return true};
  if(forma(st,3*mare/R)){cx.fillStyle=CUL.gheata;cx.fill();cx.stroke()}
  if(cat>.02&&forma(f.q,4.4*mare/R)){cx.fillStyle=CUL.firg;cx.fill()}}
function inauntru(k,x,y){var a=k.ll,r=false,g=k.g;if(x<g[0]||x>g[2]||y<g[1]||y>g[3])return false;for(var i=0,j=k.n-1;i<k.n;j=i++){var yi=a[2*i+1],yj=a[2*j+1];if(yi>y!==yj>y&&x<(a[2*j]-a[2*i])*(y-yi)/(yj-yi)+a[2*i])r=!r}return r}
function laPunct(px,py){var q=invers(px,py),r=null,m=null,dm,d;if(!q)return null;
  L.forEach(function(l){if(!l.n||r)return;var n=false;l.hi.forEach(function(k){if(inauntru(k,q[0],q[1])||inauntru(k,q[0]+360,q[1])||inauntru(k,q[0]-360,q[1]))n=!n});if(n)r=l.c});
  // cerculețele țărilor foarte mici; peste uscat cer o atingere mai exactă
  dm=r?8:15;if(V.R>230)L.forEach(function(l){if(l.n&&l.m*V.R<7){var p=pozitie(l.lon,l.lat);d=Math.hypot(p[0]-px,p[1]-py);if(p[2]>0&&d<dm){dm=d;m=l.c}}});if(m)return m;if(r)return r;
  dm=16;L.forEach(function(l){if(!l.n||l.m*V.R>60)return;var p=pozitie(l.lon,l.lat);if(p[2]<=0)return;d=Math.max(0,Math.hypot(p[0]-px,p[1]-py)-l.m*V.R/3);if(d<dm){dm=d;m=l.c}});return m}
var pt={},mis=0,p0=null,vit=null;
function trage(dx,dy){V.lon-=dx/V.R/G/Math.max(.35,Math.cos(V.lat*G));V.lat+=dy/V.R/G;strange();cere()}
cv.addEventListener('pointerdown',function(e){zb=null;try{cv.setPointerCapture(e.pointerId)}catch(_){}pt[e.pointerId]=[e.offsetX,e.offsetY];if(Object.keys(pt).length===1){mis=0;p0=[e.offsetX,e.offsetY];vit=[0,0,performance.now()]}else mis=99});
cv.addEventListener('pointermove',function(e){var a=pt[e.pointerId];if(!a)return;var k=Object.keys(pt),n=[e.offsetX,e.offsetY];
  if(k.length===1){mis=Math.max(mis,Math.hypot(n[0]-p0[0],n[1]-p0[1]));if(mis>7){var t=performance.now(),dt=Math.max(1,t-vit[2]);vit=[vit[0]*.6+(n[0]-a[0])/dt*.4,vit[1]*.6+(n[1]-a[1])/dt*.4,t];trage(n[0]-a[0],n[1]-a[1])}else return}
  else{var b=pt[k[0]==e.pointerId?k[1]:k[0]],d0=Math.hypot(a[0]-b[0],a[1]-b[1]),d1=Math.hypot(n[0]-b[0],n[1]-b[1]);trage((n[0]-a[0])/2,(n[1]-a[1])/2);if(d0>8)zoom(d1/d0,(n[0]+b[0])/2,(n[1]+b[1])/2)}
  pt[e.pointerId]=n});
function sus(e){if(!pt[e.pointerId])return;delete pt[e.pointerId];if(Object.keys(pt).length)return;
  if(e.type==='pointerup'&&mis<=7){var c=laPunct(e.offsetX,e.offsetY);tap(c);return}
  if(mis<90&&performance.now()-vit[2]<60&&!LIN.matches){var id=zb={},t0=performance.now();(function p(t){if(zb!==id)return;var d=Math.min(40,Math.max(0,t-t0));t0=t;trage(vit[0]*d,vit[1]*d);var f=Math.pow(.9955,d);vit[0]*=f;vit[1]*=f;if(Math.hypot(vit[0],vit[1])>.02)requestAnimationFrame(p)})(t0)}}
cv.addEventListener('pointerup',sus);cv.addEventListener('pointercancel',sus);
cv.addEventListener('wheel',function(e){e.preventDefault();zb=null;zoom(Math.exp(-e.deltaY*.0022),e.offsetX,e.offsetY)},{passive:false});
function plus(){zboara(V.lon,V.lat,V.R*2,V.oy,240)}
function minus(){zboara(V.lon,V.lat,V.R/2,V.oy,240)}
new ResizeObserver(marime).observe(host);matchMedia('(prefers-color-scheme:dark)').addEventListener('change',culori);new MutationObserver(culori).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
if(document.fonts)document.fonts.load('800 12px Nunito').then(function(){L.forEach(function(l){l.et=null});cere()},function(){});
g3=window.GLOB3D?GLOB3D(cg,L,inauntru):null;if(g3)g3.gata(cere);culori();
return{V:V,L:L,LC:LC,zboara:zboara,acasa:acasa,rbaza:rbaza,cere:cere,marime:marime,poz:pozitie,la:laPunct,plus:plus,minus:minus,firNou:function(c){cusut={c:c,t:performance.now()}},gata:function(){return !!g3&&g3.merge()},culori:culori,latime:function(){return W},inaltime:function(){return Hh},des:deseneaza};
};
