// Forma fiecărei țări pentru timbru, desenată în proiecția ei, ca să nu iasă turtită
import fs from 'fs';import * as tc from 'topojson-client';import * as sm from 'topojson-simplify';import {geoPath,geoArea,geoCentroid,geoDistance,geoAzimuthalEqualArea,geoContains} from 'd3-geo';import iso from 'i18n-iso-countries';
globalThis.window={};await import('./dist/date.js');const pr=(f)=>{let w=sm.presimplify(JSON.parse(fs.readFileSync(f)));return tc.feature(w,w.objects.countries).features};
const A=pr('node_modules/world-atlas/countries-50m.json'),B=pr('node_modules/world-atlas/countries-10m.json');
const R={ID:9,NZ:2,JP:2,US:.35,NO:.45,MT:9,CL:.5,DK:2,GR:2,PT:.6,ES:.75,EE:1.5,MY:3};const O={};
const P=f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
for(const [c] of window.TARI){const n=iso.alpha2ToNumeric(c),f=(c==='MT'?B:A).find(x=>x.id===n);let p=P(f);if(c==='UA')p=[...p,...P(A.find(x=>x.id==='643')).filter(q=>geoContains({type:'Polygon',coordinates:q},[34.3,45.2]))];
 p=p.map(q=>({q,a:geoArea({type:'Polygon',coordinates:q}),z:geoCentroid({type:'Polygon',coordinates:q})})).sort((a,b)=>b.a-a.a);const m=p[0],raza=Math.max(...m.q[0].map(k=>geoDistance(k,m.z)))*2;
 p=p.filter(k=>k===m||(geoDistance(k.z,m.z)<raza*(R[c]||.8)&&k.a>m.a*.0008));const g={type:'MultiPolygon',coordinates:p.map(k=>k.q)},z=geoCentroid(g);
 const j=geoAzimuthalEqualArea().rotate([-z[0],-z[1]]).precision(.05).fitExtent([[0,0],[880,840]],g);
 // subțiere simplă: sar peste punctele la mai puțin de 5 unități
 let d='';for(const k of p)for(const r of k.q){let u=null,o=[];r.forEach((x,i)=>{const y=j(x);if(!u||Math.hypot(y[0]-u[0],y[1]-u[1])>6||i===r.length-1){o.push(y.map(Math.round));u=y}});if(o.length>3)d+='M'+o.map(x=>x.join(',')).join(' ')+'z'}
 O[c]=d}
let harta=fs.readFileSync('dist/date.js','utf8');fs.writeFileSync('dist/forme.js','/* Forma țărilor pentru timbre, din Natural Earth (domeniu public), într-un cadru de 880 × 840. */\nwindow.FORME='+JSON.stringify(O)+';\n');console.log(fs.statSync('dist/forme.js').size);
