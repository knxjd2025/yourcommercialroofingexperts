"""Render the site's link cards in a local browser. Regenerate after changing the designs."""
import base64
import json
import os
from pathlib import Path
from html import escape
from playwright.sync_api import sync_playwright

PUBLIC=Path("public")
CARDS=json.loads(Path("src/social-cards.json").read_text())

def resource(name,mime):
    return "data:"+mime+";base64,"+base64.b64encode((PUBLIC/name).read_bytes()).decode()

def template(card):
    photo=card['image'].startswith('naip')
    title='<br>'.join(escape(t) for t in card['lines'])
    css="""
    @font-face{font-family:DM;src:url(FONT);font-weight:100 1000}
    *{box-sizing:border-box}
    body{margin:0;color:#102e45;background:#fcf7ef;font-family:DM,sans-serif}
    main{width:1200px;height:630px;position:relative;isolation:isolate;overflow:hidden}
    header{position:absolute;top:55px;left:62px;display:flex;align-items:center;gap:14px;font-size:26px;font-weight:850;line-height:1.03;letter-spacing:-.9px}
    .art{position:absolute;right:0;bottom:0;width:56%;height:100%;object-fit:cover;z-index:-1}
    .drawing{mask-image:linear-gradient(90deg,transparent,black 27%);object-position:53% center}
    .roof{width:47%;mask-image:linear-gradient(90deg,transparent,black 23%)}
    .photo{clip-path:polygon(27% 0,100% 0,100% 100%,8% 100%);object-position:center 83%}
    .quotes{width:55%;object-fit:contain;object-position:100% 67%;mask-image:linear-gradient(90deg,transparent 0,black 12%),linear-gradient(0deg,transparent 0,black 14%,black 70%,transparent 81%);mask-composite:intersect}
    section{position:absolute;left:65px;top:49%;transform:translateY(-41%);width:max-content}
    small{display:flex;align-items:center;gap:16px;font-size:20px;letter-spacing:2.5px;font-weight:850;color:#a1380f;text-transform:uppercase}
    small::before{content:"";display:inline-block;width:51px;height:4px;background:#ec692d}
    h1{font:normal 78px/.99 Georgia,serif;letter-spacing:-3.6px;margin:23px 0 0}
    .by{position:absolute;bottom:52px;left:65px;font-size:23px;letter-spacing:-.4px;font-weight:600}
    .credit{position:absolute;right:0;bottom:0;padding:7px 14px;color:white;background:#112e45;font:600 15px DM,sans-serif}
    """.replace('FONT',resource('sans.woff2','font/woff2'))
    cls="photo" if photo else "drawing "+card["image"]
    credit="Photo · USDA NAIP" if photo else "AI illustration · OpenAI"
    return f"""<!doctype html><html lang="en"><meta charset="utf-8"><style>{css}</style>
    <main><header><img width="65" src="{resource('mark.svg','image/svg+xml')}">Your Commercial<br>Roofing Experts</header>
    <img class="art {cls}" src="{resource(card['image']+'.webp','image/webp')}">
    <section><small>{escape(card['label'])}</small><h1>{title}</h1></section>
    <div class="by">For commercial property owners &amp; managers</div><span class="credit">{credit}</span></main></html>"""

if __name__ == '__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.getenv('BROWSER_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        page=b.new_page(viewport=dict(width=1200,height=630))
        page.route('**/*',lambda route: route.abort())
        for slug,card in CARDS.items():
            page.set_content(template(card))
            page.evaluate("document.fonts.ready")
            assert page.evaluate('Array.from(document.images).every(i=>i.naturalWidth>0)')
            box=page.locator('section').bounding_box()
            assert box['y']>120 and box['y']+box['height']<542 and box['width']<665, (slug,box)
            page.screenshot(path=PUBLIC/('share-'+slug+'.jpg'),quality=93)
            print(slug,round(box['width']))
        b.close()
