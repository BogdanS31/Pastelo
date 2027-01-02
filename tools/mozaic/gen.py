#!/usr/bin/env python3
"""gen.py: face mozaic/desene.js. Ordine: node svg.mjs ../.. /tmp && python3 poze.py && python3 gen.py
Cele 12 desene din mici.py + desenele noastre din Schițe (24 sau 17 căsuțe) + locurile din Puzzle (36 × 36), trecute în mărgele (grila.py).
ORDINEA contează: provocarea zilei folosește primele ZM medii și ZL mari (motor.js). Desenele noi se adaugă DOAR la sfârșitul listelor de mai jos."""
import json, warnings; warnings.filterwarnings('ignore')
from grila import grila, foaie
from mici import L
MICI = 'mar inima stea soare pepene avocado manusa pui gogoasa coroana fantoma iepure'.split()
MEDII = 'para cirese inghetata ceasca ceainic morcov ghinda pizza dovleac lalea floare brad curcubeu luna urs pinguin peste crab caracatita testoasa fluture albina bufnita arici elefant girafa dino umbrela barca racheta clopot cheie cadou omzapada caciula aparat chitara masina autobuz castel far creioane carte cort planeta diamant'.split()
LOC = [0, 1, 2, 3, 7, 8, 9, 11, 13, 14, 15, 17, 20, 23]
NOI = {'ciuperca': 0, 'capsuna': 0, 'rata': 0, 'buburuza': 0, 'balena': 2, 'casa': 2, 'balon': 2}
T = []
def hx(g): return [['#%02x%02x%02x' % c if c else None for c in r] for r in g]
for d in L: T.append((d.id, NOI.get(d.id, 1), d.w, d.h, d.grid()))
for k in MICI: w, h, g = grila(f'/tmp/ras/{k}.png', 17, 8, False); T.append((k, 0, w, h, hx(g)))
for k in MEDII: w, h, g = grila(f'/tmp/ras/{k}.png', 24, 9, False); T.append((k, 1, w, h, hx(g)))
for i in LOC: w, h, g = grila(f'/tmp/ras/loc{i}.png', 36, 15, True, 7); T.append((f'loc{i}', 2, w, h, hx(g)))
def lum(c): return sum(int(c[i:i+2], 16) * k for i, k in ((1, .3), (3, .59), (5, .11)))
o = []; F = []
for k, m, w, h, g in T:
    pal = sorted({c for r in g for c in r if c}, key=lambda c: -lum(c)); d = ''.join('.' if c is None else chr(97 + pal.index(c)) for r in g for c in r)
    o.append(json.dumps(dict(k=k, m=m, w=w, h=h, pal=pal, d=d), separators=(',', ':'))); F.append((k, (w, h, [[tuple(int(c[i:i+2], 16) for i in (1, 3, 5)) if c else None for c in r] for r in g])))
open('../../mozaic/desene.js', 'w').write('/* Pastelo – Mozaic: desenele, toate făcute de noi. Fișier scris de tools/mozaic/gen.py. k cheia (numele sunt în texte.js), m mărimea (0 mic, 1 mediu, 2 mare), pal culorile, d câte o literă pe căsuță („.” = fără mărgea). */\nwindow.MZD = [\n' + ',\n'.join(o) + '\n];\n')
foaie(F, '/tmp/mz.png', 6, 12); print(len(T), [sum(1 for t in T if t[1] == m) for m in (0, 1, 2)])
