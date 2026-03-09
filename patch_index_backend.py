from pathlib import Path

path = Path("/var/www/oktub.ru/html/index.html")
html = path.read_text(encoding="utf-8")

bundle = '\n<script src="js/api.js"></script>\n<script src="js/backend-bridge.js"></script>\n'

if 'js/backend-bridge.js' not in html:
    if '</body>' in html:
        html = html.replace('</body>', bundle + '</body>')
    else:
        html += bundle

path.write_text(html, encoding="utf-8")
print("index.html patched")
