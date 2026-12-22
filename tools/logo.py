# Logoul Pastelo „P zâmbăreț” (ales 23 dec 2026): generează toate fișierele din logo/ și favicon.ico. Rulare: python3 -I tools/logo.py
import asyncio, os, io
from playwright.async_api import async_playwright
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out = os.path.join(root, "logo")
BG, SH, PAPER, INK = "#b9a5e6", "#9a84cf", "#fffaf4", "#3d3550"
P = '<path fill-rule="evenodd" d="M150 116a40 40 0 0 1 40-40h96c76 0 128 50 128 122s-52 122-128 122h-52v66a42 42 0 0 1-84 0z" fill="%s"/>'
def face(cx, cy, k, cheek=True, w=8.5, e=11):
    g = f'<circle cx="{cx-30*k:.1f}" cy="{cy:.1f}" r="{e*k:.1f}" fill="{INK}"/><circle cx="{cx+30*k:.1f}" cy="{cy:.1f}" r="{e*k:.1f}" fill="{INK}"/>'
    if cheek: g += f'<circle cx="{cx-26.5*k:.1f}" cy="{cy-4*k:.1f}" r="{3.6*k:.1f}" fill="#fff"/><circle cx="{cx+33.5*k:.1f}" cy="{cy-4*k:.1f}" r="{3.6*k:.1f}" fill="#fff"/>'
    g += f'<path d="M{cx-17*k:.1f} {cy+20*k:.1f}Q{cx:.1f} {cy+38*k:.1f} {cx+17*k:.1f} {cy+20*k:.1f}" fill="none" stroke="{INK}" stroke-width="{w*k:.1f}" stroke-linecap="round"/>'
    if cheek: g += ''.join(f'<ellipse cx="{cx+s*50*k:.1f}" cy="{cy+22*k:.1f}" rx="{12*k:.1f}" ry="{7.5*k:.1f}" fill="#ff8fa3" opacity=".6"/>' for s in (-1, 1))
    return g
letter = '<g transform="translate(0 14)">' + P % SH + '</g>' + P % PAPER
def body(scale=1.0, small=False):   # litera centrată în 512×512
    f = face(284, 186, 1.55, False, 11, 13) if small else face(286, 184, 1.25)
    return f'<g transform="translate(256 256) scale({scale}) translate(-282 -259)">{letter}{f}</g>'
def svg(b): return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">' + b + '</svg>'
box = lambda r: f'<rect width="512" height="512" rx="{r}" fill="{BG}"/>'
icon, small, full, mask = svg(box(118) + body(1.0)), svg(box(112) + body(1.16, True)), svg(box(0) + body(.98)), svg(box(0) + body(.8))
badge = svg('<g transform="translate(256 256) scale(1.24) translate(-282 -252)"><mask id="m"><rect width="600" height="600" x="-50" y="-50" fill="#fff"/><circle cx="238" cy="186" r="21"/><circle cx="330" cy="186" r="21"/><path d="M256 218Q284 246 312 218" fill="none" stroke="#000" stroke-width="18" stroke-linecap="round"/></mask><g mask="url(#m)">' + P % "#fff" + '</g></g>')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); g = await b.new_page(viewport={"width": 1024, "height": 1024})
        async def png(s, vw=1024, vh=1024):
            await g.set_viewport_size({"width": vw, "height": vh})
            await g.set_content('<body style="margin:0">' + s.replace("<svg ", f'<svg width="{vw}" height="{vh}" style="display:block" ', 1))
            return Image.open(io.BytesIO(await g.screenshot(omit_background=True))).convert("RGBA")
        def save(im, n, s, rgb=False): (im.convert("RGB") if rgb else im).resize((s, s), Image.LANCZOS).save(os.path.join(out, n))
        a, sm, fu, ma, ba = [await png(x) for x in (icon, small, full, mask, badge)]
        for s in (120, 180, 192, 512): save(a, f"pastelo-icon-{s}.png", s)
        for s in (32, 48): save(sm, f"pastelo-icon-{s}.png", s)
        for s in (96, 192): save(sm, f"pastelo-favicon-{s}.png", s)
        save(fu, "pastelo-apple-180.png", 180, True); save(ma, "pastelo-maskable-192.png", 192, True); save(ma, "pastelo-maskable-512.png", 512, True); save(ba, "pastelo-badge-96.png", 96)
        sm.resize((48, 48), Image.LANCZOS).save(os.path.join(root, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])
        open(os.path.join(out, "pastelo-icon.svg"), "w").write(icon); open(os.path.join(out, "pastelo-mark.svg"), "w").write(icon)
        # logoul cu nume: pictograma nouă + literele de dinainte
        f = os.path.join(out, "pastelo-logo.svg"); s = open(f).read()
        if "data-mark" in s:
            t = s[:s.index("<g data-mark")] + mark() + s[s.index("<!--/mark-->") + 12:]; open(f, "w").write(t)
            for n, w, h in (("pastelo-logo.png", 1277, 300), ("pastelo-logo-mare.png", 2554, 600)): (await png(t, w, h)).save(os.path.join(out, n))
        await b.close()
def mark(): return MARK % (box(118) + body(1.0))
MARK = '<g data-mark="1" transform="translate(30 30) scale(.47)">%s</g><!--/mark-->'
if __name__ == "__main__": asyncio.run(main())
