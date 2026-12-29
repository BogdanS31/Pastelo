import fs from 'fs';import polylabel from 'polylabel';import * as tc from 'topojson-client';import * as ts from 'topojson-server';import * as sm from 'topojson-simplify';import {geoPath,geoArea,geoCentroid,geoContains,geoEqualEarth} from 'd3-geo';import iso from 'i18n-iso-countries';
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));let F=tc.feature(w,w.objects.countries).features;
// Crimeea: harta sursă o pune la Rusia; o mutăm la Ucraina, cum o recunoaște ONU
const ru=F.find(f=>f.id==='643'),ua=F.find(f=>f.id==='804'),P=f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
const cr=P(ru).filter(c=>geoContains({type:'Polygon',coordinates:c},[34.3,45.2]));console.log('crimeea',cr.length,cr.map(c=>geoArea({type:'Polygon',coordinates:c})));
if(cr.length){ru.geometry={type:'MultiPolygon',coordinates:P(ru).filter(c=>!cr.includes(c))};ua.geometry={type:'MultiPolygon',coordinates:[...P(ua),...cr]}}
for(const [a,b] of [['Somaliland','706'],['N. Cyprus','196']]){const x=F.find(f=>f.properties.name===a),y=F.find(f=>f.id===b);if(x&&y){y.geometry={type:'MultiPolygon',coordinates:[...P(y),...P(x)]};F=F.filter(f=>f!==x)}}
F=F.filter(f=>!/Indian Ocean Ter|Siachen/.test(f.properties.name));
let T=ts.topology({c:{type:'FeatureCollection',features:F}},1e5);
for(const q of ['804','706','196']){const u=T.objects.c.geometries.find(x=>x.id===q);const m=tc.mergeArcs(T,[u]);u.type=m.type;u.arcs=m.arcs}
T.objects.c.geometries.forEach((g,i)=>g.properties={...g.properties,i});
const ORIG=T.objects.c.geometries.map(g=>tc.feature(T,g));
T=sm.presimplify(T,sm.sphericalTriangleArea);const nb=tc.neighbors(T.objects.c.geometries);
const nivel=(q,min)=>{const t0=sm.simplify(T,q);let t=sm.filter(t0,sm.filterWeight(t0,min,sm.sphericalRingArea));const r=[];t.objects.c.geometries.forEach(g=>{if(g.type)r[g.properties.i]=tc.feature(t,g)});t0.objects.c.geometries.forEach(g=>{if(g.id==='010')r[g.properties.i]=tc.feature(t0,g)});return r};
const HI=nivel(+process.argv[2]||6e-8,2e-7),LO=nivel(+process.argv[3]||1.2e-6,4e-6);
const NUME={US:'Statele Unite',GB:'Marea Britanie',MD:'Moldova',CI:'Coasta de Fildeș',CD:'R. D. Congo',CG:'Congo',MK:'Macedonia de Nord',MM:'Myanmar',HK:'Hong Kong',MO:'Macao',PS:'Palestina',CF:'Rep. Centrafricană',DO:'Rep. Dominicană',BA:'Bosnia și Herțegovina',AE:'Emiratele Arabe Unite'};
const dn=new Intl.DisplayNames(['ro'],{type:'region'}),fara={'Kosovo':'XK'};

// inel: diferențe întregi, în sutimi de grad; laturile lungi primesc puncte la mijloc, ca să se curbeze pe glob
let np=0;const desfa=r=>{let d=0;return r.map((p,i)=>{if(i){const j=p[0]-r[i-1][0];if(j>180)d-=360;else if(j<-180)d+=360}return[p[0]+d,p[1]]})};
const inel=r=>{r=desfa(r);const o=[];r.forEach((p,i)=>{if(i){const q=r[i-1],n=Math.ceil(Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]))/4);for(let k=1;k<n;k++)o.push([q[0]+(p[0]-q[0])*k/n,q[1]+(p[1]-q[1])*k/n])}o.push(p)});let u=[0,0],s=[];o.forEach(p=>{const x=Math.round(p[0]*100),y=Math.round(p[1]*100);if(s.length&&x===u[0]&&y===u[1])return;s.push(x-u[0],y-u[1]);u=[x,y];np++});return s};
const inele=f=>f&&f.geometry?P(f).flatMap(p=>p.map(inel)).filter(r=>r.length>7):[];
const O=[],id=ORIG.map(f=>f.id?iso.numericToAlpha2(f.id):fara[f.properties.name]||'');
ORIG.forEach((f,i)=>{const k=id[i];if(!k){console.log('fără cod',f.properties.name);return}let m=null,ma=0;for(const c of P(f)){const a=geoArea({type:'Polygon',coordinates:c});if(a>ma){ma=a;m=c}}
 m=m.map(desfa);const la=m[0].reduce((s,p)=>s+p[1],0)/m[0].length,co=Math.cos(la*Math.PI/180),c=polylabel(m.map(r=>r.map(p=>[p[0]*co,p[1]])),.02);
 const xs=m[0].map(p=>p[0]),ys=m[0].map(p=>p[1]);
 O.push([k,k==='AQ'?'':(NUME[k]||dn.of(k)),+(((c[0]/co+540)%360)-180).toFixed(2),+c[1].toFixed(2),+((Math.max(...xs)-Math.min(...xs))*co).toFixed(2),+(Math.max(...ys)-Math.min(...ys)).toFixed(2),nb[i].map(j=>id[j]).filter(Boolean).join(' '),inele(HI[i]),inele(LO[i])])});
fs.writeFileSync('dist/harta.js','/* Harta lumii: contururi din Natural Earth (domeniu public), simplificate de noi.\n   [cod, nume, longitudine, latitudine, lățime°, înălțime°, vecini, inele fine, inele simple]; inelele sunt diferențe în sutimi de grad. */\nwindow.HARTA='+JSON.stringify({t:O})+';\n');
const nr=j=>O.reduce((s,o)=>s+o[j].reduce((a,r)=>a+r.length/2,0),0);console.log('țări',O.length,'puncte fine',nr(7),'simple',nr(8),'octeți',fs.statSync('dist/harta.js').size);
