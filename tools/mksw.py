# Generează sw.js cu lista de fișiere de păstrat pentru joc fără internet. Rulat de bump.sh.
import os, sys, json
V = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pre = ["/", "/blocuri/", "/cuvinte/", "/nuante/", "/suma10/", "/manifest.webmanifest"]
for d in ["shared", "blocuri", "cuvinte", "nuante", "suma10", "logo"]:
    for dp, dn, fn in os.walk(os.path.join(root, d)):
        for f in sorted(fn):
            if "/liste" in dp.replace(os.sep, "/"): continue   # listele de cuvinte se păstrează la prima folosire (doar limba jucătorului)
            if f.endswith((".js", ".css", ".woff2", ".png", ".svg")) and "logo-mare" not in f and not f.startswith("pastelo-logo"):
                pre.append("/" + os.path.relpath(os.path.join(dp, f), root).replace(os.sep, "/"))
tpl = open(os.path.join(root, "tools", "sw.tpl.js")).read()
open(os.path.join(root, "sw.js"), "w").write(tpl.replace("__V__", V).replace("__PRE__", json.dumps(sorted(set(pre)), indent=0)))
print("sw.js", V, len(pre), "fisiere")
