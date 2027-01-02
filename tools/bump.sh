#!/bin/bash
# folosire: bump.sh 36  → setează versiunea în version.json și în cele 3 pagini
# + pune ?v=N la toate fișierele locale .js/.css (shared/ și duel.js), ca browserele (mai ales cel din Telegram) să nu folosească fișiere vechi din memorie
cd "$(dirname "$0")/.."
V=$1
printf '{"v":"%s"}\n' "$V" > version.json
sed -i -E "s/(update\.js(\?v=[0-9]+)?\" data-v=\")[0-9]+/\1$V/" index.html biliard/index.html blocuri/index.html cuvinte/index.html fotbal/index.html golf/index.html mozaic/index.html noua/index.html nuante/index.html parking/index.html parking/barci/index.html pefir/index.html picaturi/index.html puzzle/index.html schite/index.html steaguri/index.html suma10/index.html trio/index.html xo/index.html
sed -i -E "s#((src|href)=\"(\.\./)*(shared/|puzzle/|pefir/)?[a-z0-9]+\.(js|css))(\?v=[0-9]+)?\"#\1?v=$V\"#g" index.html biliard/index.html blocuri/index.html cuvinte/index.html fotbal/index.html golf/index.html mozaic/index.html noua/index.html nuante/index.html parking/index.html parking/barci/index.html pefir/index.html picaturi/index.html puzzle/index.html schite/index.html steaguri/index.html suma10/index.html trio/index.html xo/index.html
grep -o 'update.js?v=[0-9]*" data-v="[0-9]*"' index.html biliard/index.html blocuri/index.html cuvinte/index.html fotbal/index.html golf/index.html mozaic/index.html noua/index.html nuante/index.html parking/index.html parking/barci/index.html pefir/index.html picaturi/index.html puzzle/index.html schite/index.html steaguri/index.html suma10/index.html trio/index.html xo/index.html
python3 tools/mksw.py "$V"
sed -i -E "s#(src=\"(\.\./)+shared/lang\.js)(\?v=[0-9]+)?\"#\1?v=$V\"#" termeni/index.html confidentialitate/index.html licente/index.html preturi/index.html rambursari/index.html termeni/2026-12-22/index.html
