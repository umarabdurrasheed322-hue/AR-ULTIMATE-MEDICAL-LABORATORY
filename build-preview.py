#!/usr/bin/env python3
"""Build ONE self-contained interactive preview page from the RUNNING production server of this project.
Public pages are the real server-rendered HTML + compiled CSS; /fx.js and /catalogue.js are the real engines.
A small script re-creates menu, forms and routing, and adds an ADMIN DEMO (browser-only data) so the price workflow can be tried.
  npm run build && npx next start -p 3100     (leave running)
  python3 scripts/build-preview.py http://localhost:3100 preview.html
"""
import re, sys, json, base64, io, pathlib, urllib.request, urllib.error
from urllib.parse import unquote
BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3100").rstrip("/"); OUT = sys.argv[2] if len(sys.argv) > 2 else "preview.html"
ROOT = pathlib.Path(__file__).resolve().parent.parent
def fetch(path):
    try:
        with urllib.request.urlopen(BASE + path) as r: return r.read().decode("utf-8")
    except urllib.error.HTTPError as e: return e.read().decode("utf-8")
from PIL import Image
im = Image.open(ROOT / "public/brand/logo.png"); im = im.resize((140, int(140 * im.height / im.width)), Image.LANCZOS); b = io.BytesIO(); im.save(b, "PNG", optimize=True)
LOGO = "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()
IMGS = {}
for f in sorted((ROOT / "public/images").glob("*.jpg")):          # photos are embedded once (WebP) and referenced by key, so pages stay small
    g = Image.open(f).convert("RGB"); bb = io.BytesIO(); g.save(bb, "WEBP", quality=84); IMGS[f.stem] = "data:image/webp;base64," + base64.b64encode(bb.getvalue()).decode()

STATIC = {"/": "home", "/about": "about", "/services": "services", "/tests": "tests", "/packages": "packages", "/promotion": "promotion", "/appointments": "appointments", "/faq": "faq", "/contact": "contact", "/privacy": "privacy"}
def route(href):
    p, _, q = href.replace("&amp;", "&").partition("?"); p = p.split("#")[0].rstrip("/") or "/"
    n = STATIC.get(p) or ("test-" + p[7:] if p.startswith("/tests/") else "service-" + p[10:] if p.startswith("/services/") else "notfound")
    c = re.search(r"category=([\w-]+)", q); t = re.search(r"(?:^|&)test=([^&]*)", q)
    return n, (c.group(1) if c else None), (unquote(t.group(1)) if t else None)
def tidy(h):
    h = re.sub(r"<!--.*?-->", "", h, flags=re.S); h = re.sub(r"<(script|noscript)\b.*?</\1>", "", h, flags=re.S)
    h = re.sub(r'(<img[^>]*?)\s+srcSet="[^"]*"', r"\1", h)
    def img(m):
        path = unquote(re.search(r"url=([^&\"]+)", m.group(0)).group(1)); stem = path.rsplit("/", 1)[-1].rsplit(".", 1)[0]
        return f'src="{LOGO}"' if "logo" in stem else f'src="" data-img="{stem}"'
    h = re.sub(r'src="/_next/image\?[^"]*"', img, h)
    def cb(m):
        n, c, t = route(m.group(2)); ex = (f' data-cat="{c}"' if c else "") + (f' data-svc="{t}"'.replace("&", "&amp;") if t else "")
        return f'<a {m.group(1)}href="#{n}"{ex}{m.group(3)}>'
    return re.sub(r'<a ([^>]*?)href="(/(?!/)[^"]*)"([^>]*)>', cb, h)
def grab(h, pat): m = re.search(pat, h, re.S); return m.group(0) if m else ""
home = fetch("/"); tests_html = fetch("/tests")
tslugs = sorted(set(re.findall(r'data-slug="([a-z0-9-]+)"', tests_html))); sslugs = sorted(set(re.findall(r'href="/services/([a-z0-9-]+)"', fetch("/services"))))
paths = {**{v: k for k, v in STATIC.items()}, "notfound": "/__missing__", **{f"test-{x}": f"/tests/{x}" for x in tslugs}, **{f"service-{x}": f"/services/{x}" for x in sslugs}}
pages = {}
for name, path in paths.items():
    h = fetch(path); pages[name] = {"t": re.search(r"<title>(.*?)</title>", h, re.S).group(1), "h": tidy(re.search(r'<main id="main">(.*?)</main>', h, re.S).group(1))}
css = "".join(fetch(href) + "\n" for href in re.findall(r'<link rel="stylesheet" href="(/_next/static/css/[^"]+)"', home))
css, n_mq = re.subn(r"@media\s*\(\s*(?:min-)?width\s*(?::|>=)\s*([\d.]+(?:rem|em|px))\s*\)", r"@container pv (min-width:\1)", css)   # breakpoints follow the preview frame
CFG = {"wa": (re.search(r"wa\.me/(\d+)", home) or [0, ""])[1]}
SHELL = (pathlib.Path(__file__).parent / "preview-shell.html").read_text(encoding="utf-8")
doc = (SHELL.replace("__CSS__", css).replace("__SKIP__", tidy(grab(home, r'<a href="#main"[^>]*>.*?</a>'))).replace("__BANNER__", tidy(grab(home, r'<div role="note"[^>]*>.*?</div>')))
       .replace("__HEADER__", tidy(grab(home, r"<header.*?</header>"))).replace("__HOME__", pages["home"]["h"]).replace("__DOCK__", tidy(grab(home, r'<aside id="dock".*?</aside>')))
       .replace("__FOOTER__", tidy(grab(home, r"<footer.*?</footer>"))).replace("__FX__", (ROOT / "public/fx.js").read_text()).replace("__CAT__", (ROOT / "public/catalogue.js").read_text())
       .replace("__IMGS__", json.dumps(IMGS)).replace("__LOGO__", LOGO).replace("__CFG__", json.dumps(CFG)).replace("__PAGES__", json.dumps(pages).replace("</", "<\\/")))
pathlib.Path(OUT).write_text(doc, encoding="utf-8")
print(f"wrote {OUT}: {len(doc)//1024} KB, {len(pages)} routes ({len(tslugs)} tests), {len(IMGS)} photos, {n_mq} breakpoint rules -> container queries")
