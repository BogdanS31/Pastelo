# Pregătește folderul dist/ pentru Cloudflare: doar fișierele site-ului (fără PLAN, NOTE, tools, supabase).
# Copia din dist folosește adrese scurte (blocuri/ în loc de blocuri/index.html), ca să nu existe redirecționări la fiecare intrare.
import base64, hashlib, json, os, re, shutil, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from mksw import amprenta, fisier
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out = os.path.join(root, "dist")
DIRS = [".well-known", "admin", "biliard", "blocuri", "confidentialitate", "cuvinte", "dezabonare", "licente", "mozaic", "logo", "fotbal", "golf", "noua", "nuante", "og", "parking", "pefir", "picaturi", "preturi", "puzzle", "rambursari", "schite", "shared", "steaguri", "suma10", "termeni", "trio", "xo"]
FILES = ["index.html", "ads.txt", "404.html", "favicon.ico", "manifest.webmanifest", "robots.txt", "sitemap.xml", "sw.js", "version.json", "_redirects"]
shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
for d in DIRS: shutil.copytree(os.path.join(root, d), os.path.join(out, d), ignore=shutil.ignore_patterns(".*", "*.md"))
for f in FILES: shutil.copy2(os.path.join(root, f), out)
# X-PV: versiunea site-ului, pe fiecare fișier; după ea sw.js vede dacă o pagină mai veche a primit un fișier mai nou
V = json.load(open(os.path.join(root, "version.json")))["v"]; open(os.path.join(out, "_headers"), "w", encoding="utf-8").write(open(os.path.join(root, "tools", "cloudflare_headers.txt"), encoding="utf-8").read().replace("/*\n", "/*\n  X-PV: %s\n" % V, 1))
n = 0
for dp, _, fn in os.walk(out):
    if "vendor" in dp: continue
    for f in fn:
        if not f.endswith((".html", ".js", ".webmanifest")): continue
        p = os.path.join(dp, f); s = open(p, encoding="utf-8").read()
        if f == "update.js": continue   # aici „index.html” e doar comparat, nu deschis
        t = re.sub(r'''(["'])((?:\.\./|\./)?(?:blocuri|biliard|fotbal|golf|cuvinte|mozaic|noua|nuante|parking|pefir|picaturi|puzzle|schite|steaguri|suma10|trio|xo|termeni|licente|confidentialitate|rambursari|preturi|admin)/|\.\./)index\.html(?=["'?#])''', r"\1\2", s)
        t = re.sub(r'''(["'])(/?)index\.html\?''', lambda m: m[1] + (m[2] or "./") + "?", t)
        if t != s: n += 1; open(p, "w", encoding="utf-8").write(t)
# Securitate: pe site rulează doar scripturile scrise de noi. În locul lui 'unsafe-inline', regula fiecărei pagini (CSP) primește amprentele
# scripturilor ei; un cod strecurat în pagină (de exemplu într-un nume) are altă amprentă, deci browserul îl refuză.
# Consecință: în Cloudflare, „Rocket Loader” trebuie să rămână oprit (rescrie scripturile, iar paginile n-ar mai porni).
SCR = re.compile(r"<script(?![^>]*\ssrc=)([^>]*)>(.*?)</script>", re.S)
np = 0
for dp, _, fn in os.walk(out):
    for f in fn:
        if not f.endswith(".html"): continue
        p = os.path.join(dp, f); s = open(p, encoding="utf-8", newline="").read(); assert "\r" not in s, p
        am = []
        for m in SCR.finditer(s):
            if "ld+json" in m[1]: continue
            h = "'sha256-%s'" % base64.b64encode(hashlib.sha256(m[2].encode()).digest()).decode()
            if h not in am: am.append(h)
        t, k = re.subn(r"script-src 'self' 'unsafe-inline'", lambda _: " ".join(["script-src 'self'"] + am), s)
        assert k == 1 and s.index("Content-Security-Policy") < s.index("<script"), "pagină fără regulă de securitate: " + p
        open(p, "w", encoding="utf-8", newline="").write(t); np += 1
# sw.js: amprentele fișierelor așa cum ajung pe site (după scurtarea adreselor)
p = os.path.join(out, "sw.js"); s = open(p, encoding="utf-8").read(); a = s.index("var PRE = ") + 10; b = s.index("};", a) + 1
open(p, "w", encoding="utf-8").write(s[:a] + json.dumps({u: amprenta(fisier(out, u)) for u in json.loads(s[a:b])}, indent=0) + s[b:])
print("dist gata:", sum(len(f) for _, _, f in os.walk(out)), "fișiere,", n, "cu adrese scurtate,", np, "pagini cu scripturi semnate")
