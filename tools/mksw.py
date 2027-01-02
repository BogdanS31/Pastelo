# Generează sw.js cu lista de fișiere de păstrat pentru joc fără internet. Rulat de bump.sh.
import os, sys, json, hashlib
def amprenta(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()[:16]
def fisier(root, u): return os.path.join(root, u[1:], "index.html") if u.endswith("/") else os.path.join(root, u[1:])
# pictogramele pentru ecranul telefonului și pentru tab le ia sistemul singur: nu le mai ținem în memoria jocului
LOGO = ("pastelo-icon.svg", "pastelo-mark.svg", "pastelo-icon-192.png", "pastelo-badge-96.png")
def main():
    V = sys.argv[1]
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    pre = ["/", "/biliard/", "/blocuri/", "/cuvinte/", "/fotbal/", "/golf/", "/mozaic/", "/noua/", "/nuante/", "/parking/", "/parking/barci/", "/pefir/", "/picaturi/", "/puzzle/", "/schite/", "/steaguri/", "/suma10/", "/trio/", "/xo/", "/og/hub.jpg", "/manifest.webmanifest"]
    lst = []
    for d in ["shared", "biliard", "blocuri", "cuvinte", "fotbal", "golf", "mozaic", "noua", "nuante", "parking", "pefir", "picaturi", "puzzle", "schite", "steaguri", "suma10", "trio", "xo", "logo"]:
        for dp, dn, fn in os.walk(os.path.join(root, d)):
            for f in sorted(fn):
                if "/liste" in dp.replace(os.sep, "/"): lst.append("/" + os.path.relpath(os.path.join(dp, f), root).replace(os.sep, "/")); continue   # listele de cuvinte se păstrează la prima folosire (doar limba jucătorului)
                if f.endswith((".js", ".css", ".woff2", ".png", ".svg")) and (d != "logo" or f in LOGO):
                    pre.append("/" + os.path.relpath(os.path.join(dp, f), root).replace(os.sep, "/"))
    tpl = open(os.path.join(root, "tools", "sw.tpl.js")).read()
    open(os.path.join(root, "sw.js"), "w").write(tpl.replace("__V__", V).replace("__LST__", json.dumps({u: amprenta(fisier(root, u)) for u in sorted(lst)}, indent=0)).replace("__PRE__", json.dumps({u: amprenta(fisier(root, u)) for u in sorted(set(pre))}, indent=0)))
    print("sw.js", V, len(pre), "fisiere")
if __name__ == "__main__": main()
