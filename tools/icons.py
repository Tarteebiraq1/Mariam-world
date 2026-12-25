"""يصوّر أيقونات اللعبة: شغّل سيرفر على 8123 وبعدها python3 tools/icons.py"""
import base64, io, os
from PIL import Image
from playwright.sync_api import sync_playwright
D = os.path.join(os.path.dirname(__file__), '../assets/ui')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page()
    pg.on('pageerror', lambda e: print('E', str(e)[:500])); pg.goto('http://localhost:8123/tools/icons.html'); pg.wait_for_function('window.out', timeout=90000); o = pg.evaluate('window.out'); app = pg.evaluate('window.app'); b.close()
for k, v in o.items(): open(f'{D}/{k}.webp', 'wb').write(base64.b64decode(v.split(',')[1]))
im = Image.open(io.BytesIO(base64.b64decode(app.split(',')[1]))).convert('RGB')
for n in (180, 192, 512): im.resize((n, n), Image.LANCZOS).save(os.path.join(D, f'../../icons/icon-{n}.png'))
print(len(o), 'icons')
