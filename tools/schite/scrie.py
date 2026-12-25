# alege ce desene merg la fiecare mărime și scrie grile.js
import json,sys
r=json.load(open(sys.argv[1]))
MIC='briosa vulpe capsuna ghinda iepure inghetata dino balon casa lampa soare diamant cort stea brad pizza clopot curcubeu caciula elefant lalea mar rata peste manusa coroana far cadou umbrela ceainic'.split()
FARA={8:'cirese avocado carte plic castel chitara umbrela fluture melc ciuperca creioane frunza'.split(),10:'cirese carte frunza inima'.split(),12:'inima'.split(),15:'frunza'.split()}
AL='abcdefghijklmnopqrstuvwxyz'
o={}
for n in (5,8,10,12,15):
    o[n]={}
    for k,v in r.items():
        x=v[str(n)]
        if not x or (n==5 and k not in MIC) or k in FARA.get(n,[]): continue
        pal=[]; t=''
        for c in x['c']:
            if not c: t+='.'; continue
            if c not in pal: pal.append(c)
            t+=AL[pal.index(c)]
        o[n][k]=[t,' '.join(p[1:] for p in pal),x['vb'],x['t']]
    print(n,len(o[n]),max(x[3] for x in o[n].values()))
f='/* Pastelo „Schițe” – grilele, scoase din desenele noastre (gen.py + scrie.py). Pe mărimi: desen → [căsuțe, culori, încadrarea desenului, ture]. */\nwindow.GRL = {\n'+',\n'.join('  %d: {\n'%n+',\n'.join('    %s: ["%s", "%s", %s, %d]'%(k,v[0],v[1],json.dumps(v[2]),v[3]) for k,v in o[n].items())+'\n  }' for n in o)+'\n};\n'
open('/home/claude/gh-pastelo/schite/grile.js','w').write(f); print(len(f))
tot=set(k for n in o for k in o[n]); print('niciodată:',[k for k in r if k not in tot])
