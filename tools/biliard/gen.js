/* Face biliard/niveluri.js: 100 de „Lovituri” (primele 40 sunt din v312; nu le schimba, au stelele oamenilor) și 84 de provocări ale zilei. Fiecare masă are o rezolvare găsită cu fizica jocului: câte o lovitură
   de bilă, care merge și dacă ochești puțin strâmb. Dacă se schimbă fizica din motor.js, rulează din nou: node tools/biliard/gen.js (câteva secunde) */
const M = require('../../biliard/motor.js'), fs = require('fs'), path = require('path'); let S = 1; const R = () => (S = S * 48271 % 2147483647) / 2147483647, bune = n => n !== 8;
function rez(l, k, ord) {
  const u = ord && Math.min(...l.filter(b => !b.jos && b.n && b.n !== 8).map(b => b.n)); if (!k) return true; for (const s of M.directe(l, ord ? n => n === u : bune).slice(0, 3)) for (const y of [0, -.6, .6]) for (const f of [1, 1.25]) { const h = { ...s, p: Math.min(1, s.p * f), y, x: 0 }, q = M.simuleaza(l, h), ok = z => z.r.buz.length === 1 && z.r.buz[0] === s.n; if (!ok(q)) continue; const m = k > 2 ? .0035 : .005; if (![-m, m].every(d => ok(M.simuleaza(l, { ...h, u: h.u + d })))) continue; if (rez(q.l, k - 1, ord)) return true; } return false;
}
function masa(k, neagra, sem, usor, greu, ord) {
  S = sem; for (let t = 0; t < 40000; t++) {
    const l = [M.bila(0, Math.round(60 + R() * 380), Math.round(560 + R() * 380))], id = [1, 2, 3, 4, 5, 6, 7]; for (let i = 6; i > 0; i--) { const j = Math.floor(R() * (i + 1)), q = id[i]; id[i] = id[j]; id[j] = q; } id.length = k; if (neagra) id.push(8);
    for (const e of id) { let x, y, z = 0; do { x = Math.round(40 + R() * 420); y = Math.round(60 + R() * (usor ? 600 : 880)); z++; } while (!M.liber(l, x, y) && z < 60); l.push(M.bila(e, x, y)); }
    if (l.some((a, j) => l.some((b, m) => m > j && Math.hypot(a.x - b.x, a.y - b.y) < 44))) continue; const g = M.directe(l, bune); if (!g.length || usor && g[0].g < .75 || greu && g[0].g > 1.1) continue; if (neagra && !l.slice(1, -1).some(b => Math.hypot(l[l.length - 1].x - b.x, l[l.length - 1].y - b.y) < 150)) continue;
    if (rez(l, k, ord)) return { b: l.map(b => [b.n, b.x, b.y]), k, ...(ord ? { o: 1 } : {}) };
  } throw Error('nu găsesc ' + k);
}
// n = cu bila neagră, o = în ordinea numerelor
const NIV = [1, 1, 1, 2, 2, '1n', 2, '2n', 3, 3, '1n', 2, '2n', 3, 3, '2n', 3, '3n', 4, 4, '2n', 3, '3n', 4, '3n', 4, '4n', 5, 4, 5, '3n', 4, '4n', 5, '4n', 5, '5n', 6, '5n', 6,
  4, '3n', 5, '4n', 4, '5n', 5, '4n', 6, '5n', 5, '4n', 6, '5n', '4n', 6, '5n', 7, '6n', 7,
  '2o', '2o', '3o', '2on', '3o', '3o', '3on', '4o', '3on', '4o', '4o', '3on', '4o', '4on', '5o', '4on', '5o', '4on', '5o', '5on',
  '3on', '4o', '4on', '5o', '4on', '5o', '5on', '4on', '5o', '5on', '6o', '4on', '5on', '6o', '5on', '6o', '5on', '6o', '6on', '7o'], ZI = [2, 3, 3, 4, 4, 5, 6];
const c = NIV.map((q, i) => masa(parseInt(q), /n/.test(q), 4000 + i * 991, i < 3, i > 8, /o/.test(q))), z = ZI.flatMap((k, w) => Array.from({ length: 12 }, (_, i) => masa(k, false, 90000 + w * 5000 + i * 331, false, w > 2))), sc = l => '[\n' + l.map(n => JSON.stringify(n)).join(',\n') + ']';
fs.writeFileSync(path.join(__dirname, '../../biliard/niveluri.js'), `/* Făcut de tools/biliard/gen.js; nu se scrie cu mâna. b = bilele [număr, x, y] (0 = alba, 8 = neagra, care trebuie să rămână pe masă), k = câte sunt de băgat, o = în ordinea numerelor. c = nivelurile, z = provocările zilei, câte 12 pentru fiecare zi a săptămânii, de luni până duminică */\nvar PBN = { c: ${sc(c)},\nz: ${sc(z)} };\nif (typeof module !== 'undefined' && module.exports) module.exports = PBN;\n`); console.log(c.length, z.length);
