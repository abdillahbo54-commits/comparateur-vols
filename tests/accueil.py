"""Structural homepage regressions; browser checks remain separate."""
from pathlib import Path
from html.parser import HTMLParser
import re
import subprocess

root = Path(__file__).resolve().parents[1]

class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.elements = []
        self.feed(text)
    def handle_starttag(self, tag, attrs):
        self.elements.append((tag, dict(attrs)))

for lang, rel in [('fr', 'index.html'), ('en', 'en/index.html'), ('ar', 'ar/index.html')]:
    text = (root / rel).read_text(encoding='utf-8')
    page = Page(text)
    byid = {a['id']:(t,a) for t,a in page.elements if 'id' in a}
    assert byid['compagnies'][0] == 'details'
    assert 'hidden' in byid['compagnies'][1] and 'open' not in byid['compagnies'][1]
    # Choix du propriétaire (4 décembre 2026) : les 17 compagnies juste avant le comparateur d'offres.
    assert text.index('id="compagniesSelection"') < text.index('id="compagnies"') < text.index('id="vraiPrix"')
    assert sum(t == 'h1' for t,_ in page.elements) == 1
    assert all(a.get('type') == 'button' for t,a in page.elements if 'data-ouvrir-calcul' in a)
    assert sum('data-ouvrir-calcul' in a for _,a in page.elements) == 3
    image = next(a for t,a in page.elements if t == 'img' and a.get('src') == '/assets/omra-guide.webp')
    assert image['alt'] and image.get('width') == '960' and image.get('height') == '640'
    if lang != 'fr':
        assert 'Préparer sa Omra' not in image['alt']
    assert any(a.get('href','').startswith('/accueil.css?v=') for _,a in page.elements)
    for index, script in enumerate(re.findall(r'<script(?:\s[^>]*)?>([\s\S]*?)</script>', text)):
        if script.strip():
            result = subprocess.run(['node', '-e', 'new(require("node:vm").Script)(require("node:fs").readFileSync(0,"utf8"))'], input=script, text=True, encoding='utf-8', capture_output=True)
            assert result.returncode == 0, f'{rel}, script {index}: {result.stderr}'

# Preserve the arithmetic, fee states, trip saving and language handoff from lot H.
original = subprocess.check_output(['git', 'show', '0621a74:index.html'], cwd=root, text=True, encoding='utf-8')
current = (root / 'index.html').read_text(encoding='utf-8')
sections = [
    ('const etatFrais = ', 'const MONTANTS = '),
    ('function retenir(){', 'function rappeler(){'),
    ('function rappeler(){', '// Les villes gardées'),
    ('function classer(){', 'function garderOffres(){'),
]
for start,end in sections:
    assert original.split(start,1)[1].split(end,1)[0] == current.split(start,1)[1].split(end,1)[0], start
print('OK: FR/EN/AR homepage structure, image alt, native disclosure, script syntax and preserved lot H calculation/storage logic.')
