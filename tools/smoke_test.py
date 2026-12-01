"""冒烟测试：用无头浏览器把每一天从头点到尾（随机作答），确认没有脚本报错。
用法：python3 tools/smoke_test.py [截图输出目录]"""
import sys, pathlib, random
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'math' / 'index.html').as_uri()
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
errors = []

def shot(page, name):
    if OUT:
        OUT.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(OUT / (name + '.png')), full_page=True)

def answer(page, tag=None):
    """答完当前这一组题，返回题数"""
    n = 0
    seen = set()
    while page.locator('.quiz').count():
        if page.locator('#submit').count():
            if page.locator('.opt[data-opt]').count():
                opts = page.locator('.opt[data-opt]')
                k = opts.count()
                multi = '☐' in opts.first.inner_text() or '☑' in opts.first.inner_text()
                for i in (random.sample(range(k), random.randint(1, 3)) if multi else [random.randrange(k)]):
                    opts.nth(i).click()
                kind = 'multi' if multi else 'choice'
            elif page.locator('[data-judge]').count():
                page.locator('[data-judge]').nth(random.randrange(2)).click(); kind = 'judge'
            elif page.locator('.keypad').count():
                for ch in random.choice(['12', '7', '−5', '2.5', '40']):
                    page.locator('.keypad button', has_text=ch).first.click()
                kind = 'number'
            else:
                hits = page.locator('.nl-hit')
                hits.nth(random.randrange(hits.count())).click(force=True); kind = 'numberline'
            if tag and kind not in seen:
                seen.add(kind); shot(page, tag + '-' + kind + '-a')
            page.locator('#submit').click()
            if tag and (kind + 'fb') not in seen:
                seen.add(kind + 'fb'); shot(page, tag + '-' + kind + '-b')
            n += 1
        page.locator('#next').click()
    return n

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={'width': 1280, 'height': 800})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(URL)
    shot(page, 'home-empty')
    days = page.locator('.day').count()
    for d in range(1, days + 1):
        page.locator('.day[data-day="%d"]' % d).click()
        kind = page.locator('.steps').count()
        if kind:  # 普通的一天：回放 → 新知 → 练习 → 错题
            if page.locator('#skip').count(): page.locator('#skip').click()
            else:
                c = answer(page); print('第', d, '天 回放', c, '题'); page.locator('#done').click()
            shot(page, 'day%d-teach' % d)
            while page.locator('[data-show]').count(): page.locator('[data-show]').first.click()
            if d in (2, 3):
                box = page.locator('#dsvg svg').bounding_box()
                page.mouse.click(box['x'] + box['width'] * 0.2, box['y'] + box['height'] * 0.6)
                page.locator('[data-pt="B"]').click()
                page.mouse.click(box['x'] + box['width'] * 0.7, box['y'] + box['height'] * 0.6)
            if d == 5: page.locator('[data-extra]').click()
            shot(page, 'day%d-teach-open' % d)
            page.locator('#toPractice').click()
            c = answer(page, 'day%d' % d if d in (1, 2, 3) else None); print('第', d, '天 练习', c, '题'); page.locator('#done').click()
            if page.locator('#fin').count():
                if d == 1: shot(page, 'day1-redo-empty')
                page.locator('#fin').click()
            else:
                c = answer(page); print('第', d, '天 错题', c, '题'); page.locator('#done').click()
        elif page.locator('#start').count():  # 周测
            page.locator('#start').click()
            c = answer(page, 'test'); print('第', d, '天 周测', c, '题'); shot(page, 'test-result'); page.locator('#done').click()
        else:  # 机动日
            c = answer(page); print('第', d, '天 第一段', c, '题')
            if page.locator('#done').count(): page.locator('#done').click()
            c = answer(page); print('第', d, '天 第二段', c, '题')
            if page.locator('#done').count(): page.locator('#done').click()
        page.locator('[data-go="home"]').first.click()
    shot(page, 'home-after')
    for v in ('wrong', 'summary', 'backup'):
        page.locator('.tool[data-go="%s"]' % v).click(); shot(page, v)
        if v == 'wrong':
            assert page.locator('.wcard').count() > 0, '错题本是空的'
            page.locator('[data-open]').first.click()
            assert page.locator('.oq').count() > 0, '看不到原题'
            for i in range(min(4, page.locator('[data-open]').count())): 
                if i: page.locator('[data-open]').nth(i).click()
            shot(page, 'wrong-open')
            page.locator('.wact [data-run]').first.click()
            c = answer(page); print('单类重做', c, '题'); page.locator('#done').click()
            page.locator('[data-run="all"]').click()
            c = answer(page, 'early'); print('全部提前练', c, '题'); page.locator('#done').click()
        if v == 'backup':
            page.locator('#exp').click()
            txt = page.locator('#imp').input_value()
            page.locator('#impb').click()
            assert '导入成功' in page.locator('#impmsg').inner_text(), '导入失败'
            print('备份长度', len(txt))
        page.locator('[data-go="home"]').first.click()
    # 模拟过了一天：到期错题应当出现
    page.goto(URL + '?today=2099-01-01')
    page.locator('.tool[data-go="wrong"]').click(); shot(page, 'wrong-due')
    if page.locator('[data-run="due"]').count():
        page.locator('[data-run="due"]').click(); c = answer(page); print('到期错题重做', c, '题'); shot(page, 'wrong-result')
    b.close()

print('脚本报错：', errors if errors else '无')
sys.exit(1 if errors else 0)
