"""把图片版讲义渲染成 PNG（1080×1440）。
用法：python3 tools/render_cards.py            全部
      python3 tools/render_cards.py 3          只渲染第 3 天
图片存到 math/handouts/weekN/dayD-K.png；同时检查每张卡片的内容有没有溢出。"""
import sys, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
url = (ROOT / 'math' / 'cards.html').as_uri() + ('?day=' + sys.argv[1] if len(sys.argv) > 1 else '')
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={'width': 1200, 'height': 1500})
    page.goto(url)
    page.evaluate('document.fonts.ready')
    for el in page.locator('.card').all():
        name = el.get_attribute('data-name')
        day = int(name.split('-')[0][3:])
        week = page.evaluate('d => { const C = window.CAICP; for (const w of C.weeks) if (w.days.includes(d)) return w.n; return 1; }', day)
        out = ROOT / 'math' / 'handouts' / ('week%d' % week)
        out.mkdir(parents=True, exist_ok=True)
        over = el.evaluate('e => { const b = e.querySelector(".body"); return b.scrollHeight - b.clientHeight; }')
        if over > 2:
            bad += 1; print('内容溢出', name, over, 'px')
        el.screenshot(path=str(out / (name + '.png')))
        print('已生成', name)
    b.close()
sys.exit(1 if bad else 0)
