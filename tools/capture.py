# Takes the real in-browser frames for screenshots/: serves game/ with serve.ts, opens each ?shot= scene
# in Chromium at 1280x720 and writes JPEGs. Usage: python3 -I tools/capture.py <outdir> [scene:name ...]
import subprocess, sys, time, os
from playwright.sync_api import sync_playwright

NODE = '/root/.hermes/tools/node-26.7.0-linux-x64/bin/node'
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = sys.argv[1]
scenes = sys.argv[2:] or ['garden:1-summer-garden', 'almanac:2-almanac', 'night:3-night-report', 'year:4-year-end']
os.makedirs(out, exist_ok=True)
server = subprocess.Popen([NODE, os.path.join(root, 'serve.ts'), '--port', '8099'], cwd=root)
time.sleep(1.5)
try:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': 1280, 'height': 720})
        page.on('console', lambda m: print('console:', m.text) if m.type in ('error', 'warning') else None)
        page.on('pageerror', lambda e: print('PAGEERROR', e))
        for scene in scenes:
            name, fname = scene.split(':')
            page.goto(f'http://localhost:8099/index.html?shot={name}&seed=7')
            page.wait_for_function('window.__shotReady === true', timeout=20000)
            page.screenshot(path=os.path.join(out, fname + '.jpg'), type='jpeg', quality=86)
            print('shot', fname)
        browser.close()
finally:
    server.terminate()
