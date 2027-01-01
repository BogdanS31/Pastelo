/* Pastelo – Biliard: telefonul contra unui om închipuit, ca să se vadă cât de des câștigă. node tools/biliard/robot.js 150 '{"sg":0.042,"prost":0.3,"cate":3,"mana":0.2}' '{"sd":0.015}' (sg… ca în GRAD din joc.js, poz: 0 = nu se gândește înainte; sd = cât de strâmb ochește omul) */
const M=require('../../biliard/motor.js');const rnd=Math.random,g3=()=>rnd()+rnd()+rnd()-1.5;
// robot: cfg {sg, prost, cate, alege, rau}   om: {sd, pw}
function bune(P){const g=P.S.grup[P.S.rand];if(!g)return n=>n&&n!==8;const r=M.raman(P.l,g);return n=>r?M.tip(n)===g:n===8}
function robot(P,c){const b=bune(P);if(P.mana&&P.S.spart){const p=(c.mana&&rnd()<c.mana)?liberR(P):M.locAlb(P.l,b,rnd);Object.assign(P.l[0],M.bila(0,p.x,p.y))}const S=P.S,ram=M.ale(P);
 if(!S.spart)return M.tir(Math.atan2(262-P.l[0].y,250-P.l[0].x)+(rnd()-.5)*.02,.95+rnd()*.05,0,0);
 const nota=(z,r)=>{const o=M.arbitru(S,z,r,ram);return o.castiga===S.rand?1000:o.castiga===1-S.rand?-1000:o.fault?-200:(o.iar?100+(c.poz===0?0:Math.min(40,(M.directe(z,b)[0]||{g:0}).g*30)):-Math.min(30,(M.directe(z,e=>!b(e)&&e!==8)[0]||{g:0}).g*20*(c.poz===0?0:1)))};
 const gd=M.gandeste(P.l,b,nota,rnd,c.cate);let h;while(!(h=gd()));return M.tir(h.u+g3()*c.sg,h.p,0,rnd()<c.prost?0:h.y||0)}
function liberR(P){for(;;){const x=20+rnd()*460,y=20+rnd()*960;if(M.liber(P.l,x,y,0))return{x,y}}}
function om(P,c){const b=bune(P);if(!P.S.spart)return M.tir(Math.atan2(262-P.l[0].y,250-P.l[0].x)+(rnd()-.5)*.03,.8+rnd()*.2,0,0);if(P.mana){const p=M.locAlb(P.l,b,rnd);Object.assign(P.l[0],M.bila(0,p.x,p.y))}
 const d=M.directe(P.l,b);let u,p;if(d.length){const s=d[Math.min(d.length-1,Math.floor(rnd()*rnd()*3))];u=s.u;p=Math.min(1,s.p*(.85+rnd()*.5))}else{const t=P.l.filter(e=>!e.jos&&b(e.n)),e=t[Math.floor(rnd()*t.length)]||P.l[1];u=Math.atan2(e.y-P.l[0].y,e.x-P.l[0].x);p=.3+rnd()*.3}return M.tir(u+g3()*2*c.sd,p,0,0)}
function joc(cr,co,st){const P=M.partida(rnd,rnd()<.5?0:1);let n=0;while(P.fin===null&&n++<250){const j=P.S.rand,s=j?robot(P,cr):om(P,co),k=M.ale(P),sp=P.S.spart;const q=M.simuleaza(P.l,s);P.l=q.l;P.mana=false;const o=M.dupa(P,q.r,k);if(sp){st.lov[j]++;if(o.iar||o.castiga===j)st.bag[j]++;if(o.fault)st.fau[j]++}}if(P.fin!==null)st.w[P.fin]++;st.n+=n}
module.exports={joc};
if(require.main===module){const [,,nr,cr,co]=process.argv,st={lov:[0,0],bag:[0,0],fau:[0,0],w:[0,0],n:0};for(let i=0;i<+nr;i++)joc(JSON.parse(cr),JSON.parse(co),st);console.log(cr,co,'telefon castiga',Math.round(100*st.w[1]/(st.w[0]+st.w[1]))+'%','baga om/tel',(st.bag[0]/st.lov[0]).toFixed(2),(st.bag[1]/st.lov[1]).toFixed(2),'fault',(st.fau[0]/st.lov[0]).toFixed(2),(st.fau[1]/st.lov[1]).toFixed(2),'lovituri/partida',(st.n/nr).toFixed(0))}
