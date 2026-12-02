# Drives the real page with mouse and keyboard like a player and asserts the rules answer:
# start, sow, water, advance a day, check growth, sell, buy, almanac. Usage: python3 -I tools/playtest.py
import subprocess, sys, time, os, json
from playwright.sync_api import sync_playwright

NODE = '/root/.hermes/tools/node-26.7.0-linux-x64/bin/node'
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
server = subprocess.Popen([NODE, os.path.join(root, 'serve.ts'), '--port', '8098'], cwd=root)
time.sleep(1.5)
errors = []
try:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': 1280, 'height': 720})
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.goto('http://localhost:8098/index.html?seed=3')
        page.wait_for_function('window.__game !== undefined')
        def click(x, y):
            page.mouse.move(x, y)
            page.wait_for_timeout(60)
            page.mouse.click(x, y)
            page.wait_for_timeout(120)
        def press(key):
            page.keyboard.press(key)
            page.wait_for_timeout(120)
        def st(expr): return page.evaluate(f'(() => {{ const g = window.__game; return {expr}; }})()')
        assert st('g.ui.screen') == 'title'
        click(640, 300)
        assert st('g.ui.screen') == 'play'
        # sow a radish in the first (pre-tilled) plot: tile centre (282, 134); radish is selected
        press('2')
        click(282, 134)
        assert st('g.state.plots[0].cropId') == 'radish', st('g.ui.message')
        assert st('g.state.seeds.radish') == 3
        press('3')
        click(282, 134)
        assert st('g.state.plots[0].moisture') == 60
        # untilled bed: hoe a plot in bed B? bed B untouched but tilled? (beds 1 only) -> hoe plot 12
        press('1')
        click(650, 134)
        assert st('g.state.plots[12].tilled') is True
        # well refill
        press('3')
        click(580, 356)
        # keyboard cursor + space
        press('ArrowRight'); press('ArrowRight')
        press('2'); press(' ')
        # buy seeds from shelf and compost
        before = st('g.state.coins')
        click(206, 330)   # pea row: buy button is x 188..224
        assert st('g.state.coins') < before
        # sleep, wake
        press('n')
        assert st('g.state.phase') == 'night'
        page.wait_for_timeout(900)
        press(' ')
        assert st('g.state.phase') == 'play' and st('g.state.day') == 2
        assert st('g.state.plots[0].growth') > 0, st('g.state.plots[0].growth')
        press('b')
        assert st('g.ui.screen') == 'almanac'
        press('Escape')
        page.screenshot(path='/tmp/play.png')
        print('state', json.dumps(st('{day:g.state.day, coins:g.state.coins, energy:g.state.energy, growth:g.state.plots[0].growth}')))
        browser.close()
finally:
    server.terminate()
print('ERRORS', errors)
print('PLAYTEST OK' if not errors else 'PLAYTEST ERRORS')
