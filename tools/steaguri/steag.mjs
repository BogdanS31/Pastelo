// face steaguri/liste/steaguri.js; cere npm i flag-icons svgo sharp. Ordinea și greutățile primelor 163 nu se schimbă (vezi ZN în steaguri/motor.js)
import fs from 'fs';import {optimize} from 'svgo';import sharp from 'sharp';
globalThis.window={};await import('../../pefir/harta.js');const T=window.HARTA.t;
const C={EU:'GB IE IS NO SE FI DK EE LV LT FR DE NL BE AT CH IT ES PT GR AL MK ME RS BA HR SI MT PL CZ SK HU RO MD BG UA BY',CZ:'TR RU KZ GE AM AZ',AS:'UZ TM KG TJ MN LB JO IQ IR SA YE OM AE QA KW IN PK BD LK NP BT CN JP KP KR TH VN LA KH MM MY SG ID PH BN TL',OC:'AU NZ PG FJ SB VU',AF:'EG LY TN DZ MA SD ML NE NG GH CI SN GM GN GW SL LR BF BJ TG MR ET KE TZ UG RW BI SO DJ ER SS MG MU MZ MW ZM CD CG GA CM CF GQ AO ZA NA BW ZW LS SZ',NA:'US CA MX',CA:'GT BZ HN SV NI CR PA CU JM HT DO BS TT',SA:'CO VE GY SR EC PE BO BR AR CL UY PY',ME:'CY'};
const u='IT FR DE GB ES GR PT SE NO CH PL RO MD UA TR RU US CA MX BR AR JP CN IN KR AU EG ZA JM CU BE NL'.split(' '),d='IE IS FI DK AT CZ HU BG HR SK RS BY LT LV EE AL MT GE AM KZ AZ SA IR IQ LB JO PK NP TH VN ID MY PH SG NZ MA TN DZ LY KE NG GH ET SN CL PE CO UY VE EC BO CR PA CY'.split(' ');
const O=[];let mari=[];for(const k in C)for(const c of C[k].split(' ')){if(!T.find(t=>t[0]===c)){console.log('lipsă',c);continue}
 let s=fs.readFileSync(`node_modules/flag-icons/flags/4x3/${c.toLowerCase()}.svg`,'utf8');s=optimize(s,{multipass:true,floatPrecision:1,plugins:[{name:'preset-default'},'removeXMLNS'].slice(0,1)}).data;
 if(s.length>5000){const w=await sharp(fs.readFileSync(`node_modules/flag-icons/flags/4x3/${c.toLowerCase()}.svg`),{density:150}).resize(400,300).webp({quality:82}).toBuffer();mari.push(c+Math.round(w.length/1024));s='data:image/webp;base64,'+w.toString('base64')}
 O.push([c,u.includes(c)?1:d.includes(c)?2:3,k,s])}
fs.writeFileSync('../../steaguri/liste/steaguri.js','/* Steagurile: desene din flag-icons (licență MIT, (c) Panayiotis Lipiridis). [cod, greutate 1–3, zonă, desen] */\nwindow.STEAGURI='+JSON.stringify(O)+';\n');
console.log(O.length,[1,2,3].map(n=>O.filter(o=>o[1]===n).length),mari.join(' '),fs.statSync('../../steaguri/liste/steaguri.js').size);
