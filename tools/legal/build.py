# Folosit o dată (v202) ca să pună cele 6 traduceri în termeni/, confidentialitate/ și licente/. Nu se rulează din nou peste paginile deja traduse.
import re,json,html
R='/home/claude/gh-pastelo/'
exec(open('/tmp/leg/priv.py').read())
LANGS=['ru','es','pt','fr','de','it']
def inl(t,l):
    t=html.escape(t,quote=False)
    t=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',t); t=t.replace('@M',M)
    t=re.sub(r'\[P:(.+?)\]',r'<a href="../confidentialitate/">\1</a>',t); return re.sub(r'\[L:(.+?)\]',r'<a href="../licente/">\1</a>',t)
def terms(l):
    L=open(f'/tmp/leg/{l}.txt').read().strip().split('\n'); title,upd,toc=L[0].split('|'); secs=[]
    for x in L[1:]:
        if x.startswith('## '): secs.append([x[3:],[]])
        else: secs[-1][1].append(x)
    o=f'<div data-l="{l}" hidden>\n  <p class="upd">{upd}</p>\n  <div class="card"><h2>{toc}</h2><ol class="toc">'+''.join(f'<li><a href="#{l}{i+1}">{html.escape(s[0],quote=False)}</a></li>' for i,s in enumerate(secs))+'</ol></div>\n'
    for i,(t,b) in enumerate(secs):
        h='';m=None
        for x in b:
            k='ul' if x.startswith('- ') else 'ol' if x.startswith('1. ') else None
            if k!=m:
                if m:h+=f'</{m}>'
                if k:h+=f'<{k}>'
                m=k
            h+=f'<li>{inl(x[2:] if k=="ul" else x[3:],l)}</li>' if k else f'<p>{inl(x,l)}</p>'
        if m:h+=f'</{m}>'
        o+=f'  <div class="card" id="{l}{i+1}"><h2><span class="n">{i+1}.</span>{html.escape(t,quote=False)}</h2>{h}</div>\n'
    return title,o+'</div>\n'
def priv(l):
    t,u,secs=P[l]; o=f'<div data-l="{l}" hidden>\n  <p class="upd">{u}</p>\n'
    for a,b in secs: o+=f'  <div class="card"><h2>{a}</h2>'+''.join('<ul>'+''.join(f'<li>{y}</li>' for y in x)+'</ul>' if isinstance(x,list) else f'<p>{x}</p>' for x in b)+'</div>\n'
    return t,o+'</div>\n'
SEL='<select class="lang" id="lng" aria-label="Language">'+''.join(f'<option value="{c}">{n}</option>' for c,n in [('ro','Română'),('en','English'),('ru','Русский'),('es','Español'),('pt','Português'),('fr','Français'),('de','Deutsch'),('it','Italiano')])+'</select>'
def page(p,fn,ro,en,edits):
    s=open(R+p).read()
    for a,b in edits:
        assert a in s,(p,a[:60]); s=s.replace(a,b)
    T={'ro':ro,'en':en}; blk=''
    for l in LANGS: t,b=fn(l); T[l]=t; blk+='\n'+b
    s=re.sub(r'<h1 data-l="ro">(.*?)</h1><h1 data-l="en" hidden>.*?</h1>',r'<h1>\1</h1>',s)
    i=s.rindex('</div>\n<script>'); s=s[:i]+blk.lstrip('\n')+s[i:]
    s=re.sub(r'<div class="lang">.*?</div>',SEL,s)
    s=re.sub(r'  \.lang \{.*?\n  \.lang button \{.*?\n  \.lang button\.on \{.*?\n','  .lang { margin-left:auto; appearance:none; -webkit-appearance:none; border:0; border-radius:12px; background:var(--card); color:var(--ink); font:800 14px "Nunito",sans-serif; padding:9px 14px; cursor:pointer; max-width:44%; text-align:center; }\n',s,flags=re.S)
    a=s.index('  if (/[?&]lang=en/.test'); b=s.index('  set(k);',a)
    s=s[:a]+'  var T = '+json.dumps(T,ensure_ascii=False)+', q = /[?&]lang=([a-z]{2})/.exec(location.search); if (q && T[q[1]]) k = q[1]; if (!T[k]) k = "en";\n  var sel = document.getElementById("lng");\n  function set(l) {\n    document.documentElement.lang = l; document.title = "Pastelo · " + T[l]; sel.value = l; var h = document.querySelector("header h1"); if (h) h.textContent = T[l];\n    document.querySelectorAll("[data-l]").forEach(function (e) { e.hidden = e.dataset.l !== l; });\n  }\n  sel.onchange = function () { set(sel.value); };\n'+s[b:]
    open(R+p,'w').write(s)
page('termeni/index.html',terms,'Termeni și condiții','Terms of use',[
 ('Ultima actualizare: 21 decembrie 2026 · În vigoare de la: 21 decembrie 2026','Ultima actualizare: 22 decembrie 2026 · În vigoare de la: 22 decembrie 2026'),('Termenii sunt disponibili în română și engleză. În caz','Termenii sunt disponibili în mai multe limbi; traducerile sunt oferite pentru comoditate. În caz'),
 ('Last updated: 21 December 2026 · Effective: 21 December 2026','Last updated: 22 December 2026 · Effective: 22 December 2026'),
 ('the Terms are available in Romanian and English. In case of inconsistency','the Terms are available in several languages; translations are provided for convenience. In case of inconsistency')])
page('confidentialitate/index.html',priv,'Confidențialitate','Privacy',[
 ('Actualizat: 21 decembrie 2026','Actualizat: 22 decembrie 2026'),('Updated: 21 December 2026','Updated: 22 December 2026'),
 ('  <div class="card"><h2>Cu cont</h2>','  <div class="card"><h2>Clasamentul zilei</h2>\n    <p>Când termini provocarea zilei, rezultatul se trimite pe server împreună cu numărul contului sau al dispozitivului tău, ca să te putem compara cu ceilalți. Numele ales în joc și rezultatul sunt vizibile celorlalți jucători în clasamentul zilei. Rezultatele se șterg după aproximativ 60 de zile.</p></div>\n  <div class="card"><h2>Cu cont</h2>'),
 ('Progresul, setările și scorurile se păstrează doar','Progresul și setările se păstrează doar'),('Progress, settings and scores stay only','Progress and settings stay only'),
 ('  <div class="card"><h2>With an account</h2>','  <div class="card"><h2>Daily leaderboard</h2>\n    <p>When you finish the daily challenge, the result is sent to the server together with your account or device number, so we can compare you with other players. The name you chose in the game and your result are visible to others on the daily leaderboard. Results are deleted after about 60 days.</p></div>\n  <div class="card"><h2>With an account</h2>')])
# licențe
s=open(R+'licente/index.html').read()
s=s.replace('  </div>\n\n  <div class="card"><h2>supabase-js</h2>','    <p>• wordfreq, Robyn Speer (<a href="https://github.com/rspeer/wordfreq">github.com/rspeer/wordfreq</a>), CC BY-SA 4.0 (ru, es, pt, fr, de, it).</p>\n    <p>• Hunspell: dictionary-ru (BSD-3-Clause), dictionary-es (GPL 3.0 / LGPL 3.0 / MPL 1.1), dictionary-pt (LGPL 3.0 / MPL 2.0), dictionary-fr (MPL 2.0), dictionary-de (GPL 2.0 / 3.0), dictionary-it (GPL 3.0), <a href="https://github.com/wooorm/dictionaries">github.com/wooorm/dictionaries</a>.</p>\n  </div>\n\n  <div class="card"><h2>supabase-js</h2>',1)
LT={'en':["Licenses","The games, code, graphics (icons, figurines, themes, paintings, animations), sounds and music are made for Pastelo.","License text","Word lists (Words)","The words were selected and ordered by frequency using:"],
'ru':["Лицензии","Игры, код, графика (иконки, фигурки, темы, картины, анимации), звуки и музыка созданы для Pastelo.","Текст лицензии","Списки слов (Слова)","Слова отобраны и упорядочены по частоте с помощью:"],
'es':["Licencias","Los juegos, el código, los gráficos (iconos, figuras, temas, cuadros, animaciones), los sonidos y la música están creados para Pastelo.","Texto de la licencia","Listas de palabras (Palabras)","Las palabras se eligieron y ordenaron por frecuencia con:"],
'pt':["Licenças","Os jogos, o código, os gráficos (ícones, figuras, temas, quadros, animações), os sons e a música foram criados para o Pastelo.","Texto da licença","Listas de palavras (Palavras)","As palavras foram escolhidas e ordenadas por frequência com:"],
'fr':["Licences","Les jeux, le code, les graphismes (icônes, figurines, thèmes, tableaux, animations), les sons et la musique sont créés pour Pastelo.","Texte de la licence","Listes de mots (Mots)","Les mots ont été choisis et classés par fréquence avec :"],
'de':["Lizenzen","Spiele, Code, Grafiken (Symbole, Figuren, Themen, Bilder, Animationen), Töne und Musik wurden für Pastelo erstellt.","Lizenztext","Wortlisten (Wörter)","Die Wörter wurden nach Häufigkeit ausgewählt und geordnet mit:"],
'it':["Licenze","I giochi, il codice, la grafica (icone, figurine, temi, quadri, animazioni), i suoni e la musica sono creati per Pastelo.","Testo della licenza","Liste di parole (Parole)","Le parole sono state scelte e ordinate per frequenza con:"]}
a=s.index('  if (k !== "ro") {'); b=s.index('  fetch("../shared/fonts',a)
s=s[:a]+'  var LT = '+json.dumps(LT,ensure_ascii=False)+';\n  if (k !== "ro") {\n    if (!LT[k]) k = "en"; document.documentElement.lang = k; document.title = "Pastelo · " + LT[k][0];\n    ["t", "own", "sh", "wT", "wP"].forEach(function (id, i) { document.getElementById(id).textContent = LT[k][i]; });\n  }\n'+s[b:]
open(R+'licente/index.html','w').write(s)
