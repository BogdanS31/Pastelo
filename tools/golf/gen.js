/* Golf: face golf/niveluri.js. Rulează: node tools/golf/gen.js   (și „foaie” ca să scrie /tmp/golf_toate.json, pentru privit)
   c = 80 de gropi: primele 18 desenate de mână (primele.json), 42 făcute aici, de la ușor la greu, apoi 20 speciale, desenate de mână (speciale.js). z = 126 pentru provocarea zilei și dueluri: 42 ușoare, 42 medii, 42 grele.
   Fiecare e jucată de „telefon” de zeci de ori: trebuie să se poată termina, iar p (trei stele) vine din cât îi trebuie unui jucător mijlociu.
   Gropile de pe site au deja stele și rezultate: adaugă doar la sfârșit, nu le schimba pe cele vechi. */
const fs = require("fs"), path = require("path"), M = require("../../golf/motor.js"), { C, NX, NY } = M;
const zar = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const BAZE = [
  ["#########","#a.....b#","#.......#","#.......#","#.......#","#.......#","#.......#","#.......#","#.......#","#.......#","#.......#","#.......#","#.......#","#c.....d#","#########"],
  ["#########","#a.....b#","#.......#","#.......#","#....####","#....####","#....####","#.......#","#.......#","#.......#","####....#","####....#","#.......#","#c.....d#","#########"],
  ["#########","#a..b####","#....####","#....####","#....####","#....####","#...... #","#.......#","#.......#","#.......#","#.......#","#.......#","#.......#","#c.....d#","#########"],
  ["#########","##a...b##","##.....##","##.....##","##.....##","#a.....b#","#.......#","#.......#","#.......#","#c.....d#","##.....##","##.....##","##.....##","##c...d##","#########"],
  ["#########","#a.....b#","#.......#","#.......#","#..###..#","#..###..#","#..###..#","#..###..#","#..###..#","#..###..#","#.......#","#.......#","#.......#","#c.....d#","#########"],
  ["#########","#a.....b#","#.......#","#.......#","######..#","#a......#","#.......#","#.......#","#..######","#......b#","#.......#","#.......#","#.......#","#c.....d#","#########"],
  ["#########","#a..#..b#","#...#...#","#...#...#","#...#...#","#...#...#","#...#...#","#...#...#","#...#...#","#.......#","#.......#","#.......#","#.......#","#c.....d#","#########"],
  ["#########","####a..b#","####....#","####....#","#a......#","#.......#","#.......#","#....####","#....####","#....####","#......b#","#.......#","#.......#","#c.....d#","#########"],
  ["#########","#a.....b#","#.......#","#.......#","#c.....d#","##c...d##","###...###","###...###","##a...b##","#a.....b#","#.......#","#.......#","#.......#","#c.....d#","#########"],
  ["#########","#a.....b#","#.......#","#..#.#..#","#..#.#..#","#.......#","#.......#","#.......#","#..#.#..#","#..#.#..#","#.......#","#.......#","#.......#","#c.....d#","#########"],
  ["#########","###a..b##","###....##","#a.....##","#......##","#...#..##","#...#...#","#...#...#","#...#...#","##..#...#","##......#","##.....d#","##....###","##c..d###","#########"],
  ["#########","#a.....b#","#.......#","#...#...#","#..d#c..#","#..#####.#".slice(0,8)+"#","#...#...#","#.......#","#.......#","#.......#","#...#...#","#.......#","#.......#","#c.....d#","#########"]
].map(b => b.map(l => l.replace(/ /g, ".").padEnd(9, "#").slice(0, 9)));
const OGL = { a: "b", b: "a", c: "d", d: "c", "<": ">", ">": "<" }, og = m => m.map(l => [...l].reverse().map(c => OGL[c] || c).join("")), VRT = { a: "c", c: "a", b: "d", d: "b" }, vs = m => m.slice().reverse().map(l => [...l].map(c => VRT[c] || c).join(""));
function masura(n, r, cate) {   // câte lovituri îi ia unui jucător mijlociu
  const H = M.harta(n), D = M.distante(H); let s = 0, max = 0, unu = 0; for (let i = 0; i < cate; i++) { let b = M.minge(H), k = Math.floor(r() * 4000), l = 0; while (!b.jos && l < 12) { const g = M.gandeste(H, b, k, D, r)(26), u = g.u + (r() + r() - 1) * .035, p = Math.max(.05, Math.min(1, g.p * (1 + (r() + r() - 1) * .07))), z = M.simuleaza(H, b, M.tir(u, p), k); l += z.b.uda ? 2 : 1; b = z.b; b.uda = 0; k = z.n + 300; } s += l; if (l === 1) unu++; max = Math.max(max, l); } return { m: s / cate, max, unu: unu / cate };
}
function face(sm, greu) {
  const r = zar(sm * 7919 + 17), ales = l => l[Math.floor(r() * l.length)]; let m = ales(BAZE); if (r() < .5) m = og(m); if (r() < .5) m = vs(m); const g = m.map(l => [...l]), mob = [], la = (x, y) => (g[y] && g[y][x]) || "#";
  const D0 = (x, y) => { const h = { la, H: [x * C + 20, y * C + 20], viz: [] }; return M.distante(h); }, lib = []; for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) { let ok = true; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (!/[.abcd]/.test(la(x + a, y + b))) ok = false; if (ok && la(x, y) === ".") lib.push([x, y]); }
  const T = ales(lib.filter(q => q[1] > 9)); if (!T) return null; const d = D0(...T), dl = lib.map(q => [q, d({ x: q[0] * C + 1, y: q[1] * C + 1 })]).filter(q => q[1] < 90).sort((a, b) => b[1] - a[1]), Hh = dl[Math.floor(r() * Math.min(5, dl.length))]; if (!Hh || Hh[1] < 8) return null; const H = Hh[0]; g[T[1]][T[0]] = "T"; g[H[1]][H[0]] = "H";
  const dep = (x, y, q, k) => Math.max(Math.abs(x - q[0]), Math.abs(y - q[1])) >= k, liber = (x, y) => la(x, y) === "." && dep(x, y, T, 2) && dep(x, y, H, 2);
  const pata = (c, w, h) => { for (let t = 0; t < 30; t++) { const x = 1 + Math.floor(r() * 7), y = 1 + Math.floor(r() * 13), l = []; for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) l.push([x + a, y + b]); if (l.every(q => liber(...q))) { l.forEach(q => g[q[1]][q[0]] = c); return true; } } return false; };
  const FEL = {
    s: () => pata("s", 1 + Math.floor(r() * 3), 1 + Math.floor(r() * 2)), w: () => pata("w", 1 + Math.floor(r() * 4), 1 + Math.floor(r() * 2)), p: () => pata(ales(["^", "v", "<", ">"]), 2 + Math.floor(r() * 3), 2),
    o: () => { let k = 0; const y = 2 + Math.floor(r() * 11), x = 2 + Math.floor(r() * 2); for (const X of [x, 8 - x]) if (liber(X, y)) { g[y][X] = "o"; k++; } if (r() < .4 && liber(4, y + 1)) g[y + 1][4] = "o"; return k > 0; }, r: () => { const q = ales(lib); if (!liber(...q)) return false; g[q[1]][q[0]] = "r"; return true; },
    a: () => { for (let t = 0; t < 20; t++) { const y = 2 + Math.floor(r() * 11); let x = 1; while (x < 8 && !liber(x, y)) x++; let X = x; while (liber(X + 1, y)) X++; if (X - x >= 2 && !mob.some(q => Math.abs(q.y - (y * C + 20)) < 60)) { const v = [x * C + 22, X * C + 18]; if (r() < .5) v.reverse(); mob.push({ f: "arici", x: v[0], y: y * C + 20, X: v[1], Y: y * C + 20, T: Math.round((420 + r() * 420) * (X - x) / 4 + 180) }); return true; } } return false; },
    l: () => { for (let t = 0; t < 30; t++) { const x = 2 + Math.floor(r() * 5), y = 3 + Math.floor(r() * 9), R = r() < .5 ? 1 : 2; let ok = true; for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) if (!/[.si]/.test(la(x + a, y + b))) ok = false; if (ok && dep(x, y, T, R + 1) && dep(x, y, H, R + 1) && !mob.length) { mob.push({ f: "lemn", x: x * C + 20, y: y * C + 20, L: R * 40 + 8, v: r() < .5 ? 1 : -1, u: Math.floor(r() * 960) }); return true; } } return false; },
    i: () => pata("i", 3 + Math.floor(r() * 4), 2 + Math.floor(r() * 2)),
    v: () => { const q = lib.filter(p => liber(...p)), a = ales(q); if (!a) return false; const b = q.filter(p => Math.abs(p[0] - a[0]) + Math.abs(p[1] - a[1]) > 6); if (!b.length) return false; const z = ales(b); g[a[1]][a[0]] = "P"; g[z[1]][z[0]] = "Q"; return true; }
  };
  let plan = greu === 0 ? ["s", "o", "r"] : greu === 1 ? ["s", "w", "o", "r", "p", "a", "i"] : ["w", "o", "p", "a", "l", "v", "r", "s", "i"]; const nr = [2, 3, 5][greu]; for (let i = 0, t = 0; i < nr && t < 20 && plan.length; t++) { const k = ales(plan); if (FEL[k]()) i++; if (/[av l]/.test(k) || r() < .5) plan = plan.filter(q => q !== k); }
  const n = { m: g.map(l => l.join("")) }; if (mob.length) n.mob = mob;
  { const h = M.harta(n), d1 = M.distante({ ...h, la: (x, y) => { const c = la(x, y); return c === "w" || c === "r" || c === "o" ? "#" : c; }, viz: [] }); if (d1(M.minge(h)) > 40) return null; }   // și fără vizuini se poate ajunge pe uscat
  return n;
}
const vechi = JSON.parse(fs.readFileSync(path.join(__dirname, "primele.json"), "utf8")), ban = [[], [], []], CER = [56, 56, 56], INT = [[1.2, 2.3], [2.2, 3.4], [3.1, 5.2]]; let sm = 1;
for (let g = 0; g < 3; g++) while (ban[g].length < CER[g]) { const n = face(sm++, g); if (!n) continue; const r = zar(sm * 31 + 5), a = masura(n, r, 8); if (a.m < INT[g][0] - .3 || a.m > INT[g][1] + .3 || a.max > 10) continue; const b = masura(n, r, 40); if (b.m < INT[g][0] || b.m > INT[g][1] || b.max > 11 || b.unu > .7) continue; n.p = Math.max(2, Math.round(b.m)); ban[g].push([n, b.m]); }
const cu = l => l.map(q => q[0]), c = vechi.map(n => { const b = masura(n, zar(99), 60); return { ...n, p: Math.max(2, Math.round(b.m)) }; });
ban.forEach(l => { l.nivel = l.splice(0, 14).sort((a, b) => a[1] - b[1]); }); c.push(...cu(ban[0].nivel), ...cu(ban[1].nivel), ...cu(ban[2].nivel), ...require("./speciale.js").map(n => { const b = masura(n, zar(77), 60); if (b.max > 11) console.log("greu:", n.m[2], b); return { ...n, p: Math.max(2, Math.min(6, Math.round(b.m))) }; })); const z = [].concat(...ban.map(cu));
const rand = n => { const o = { p: n.p, m: n.m.join("|") }; if (n.mob) o.mob = n.mob; return JSON.stringify(o); };
fs.writeFileSync(path.join(__dirname, "../../golf/niveluri.js"), "/* Pastelo – Golf: gropile, făcute de tools/golf/gen.js. c = 80 de niveluri, z = 126 pentru provocarea zilei și dueluri (42 ușoare, 42 medii, 42 grele). m = harta, rândurile despărțite de „|” (vezi motor.js), mob = ce se mișcă, p = lovituri pentru trei stele. */\nvar PGN = {\n  c: [\n" + c.map(rand).join(",\n") + "\n  ],\n  z: [\n" + z.map(rand).join(",\n") + "\n  ]\n};\n[PGN.c, PGN.z].forEach(function (l) { l.forEach(function (n) { n.m = n.m.split(\"|\"); }); });\nif (typeof module !== \"undefined\") module.exports = PGN;\n");
console.log(c.length, z.length, "semințe:", sm, "p:", c.map(n => n.p).join(""), z.map(n => n.p).join(""));
