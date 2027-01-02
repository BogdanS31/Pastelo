// svg.mjs <repo> <dosar> : desenele noastre din Schițe și locurile din Puzzle, ca fișiere SVG; vine apoi gen.py
import fs from 'fs'; import vm from 'vm';
const [R, O] = process.argv.slice(2), w = {}; w.window = w; vm.createContext(w);
for (const f of ['schite/desene.js', 'puzzle/desene.js', 'noua/texte.js', 'schite/texte.js']) vm.runInContext(fs.readFileSync(R + '/' + f, 'utf8'), w);
const T = w.PTD.map(d => ({ k: d.k, s: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112">${(d.b + d.t).replace(/<[^>]*stroke="#fff"[^>]*opacity="[^"]*"[^>]*\/>/g, '')}</svg>` }));
const CUT = JSON.parse(fs.readFileSync(R + '/noua/joc.js', 'utf8').match(/CUT = (\[[^\]]+\])/)[1]);
const L = CUT.map((c, i) => ({ k: 'loc' + i, s: w.PZD.pic('t' + (i + 1)).svg.replace('width="900" height="1200" viewBox="0 0 300 400"', `viewBox="0 ${c} 300 300"`) }));
fs.writeFileSync(O + '/svg.json', JSON.stringify({ T, L }));
console.log(T.length, L.length, w.SDTX?.ro?.pics);
