"""Check local navigation, metadata and DOM contracts without a browser."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import xml.etree.ElementTree as ET
import subprocess

ROOT = Path(__file__).resolve().parents[1]

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = set()
        self.refs = []
        self.elements = []
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, f'Duplicate id {attrs["id"]}: {self.path}'
            self.ids.add(attrs['id'])
        self.elements.append((tag, attrs))
        for name in ('href', 'src'):
            if name in attrs:
                self.refs.append(attrs[name])

pages = {p.resolve(): Page(p) for p in ROOT.rglob('*.html')}
for page in pages.values():
    for href in page.refs:
        url = urlsplit(href)
        if url.scheme or url.netloc or not url.path and not url.fragment:
            continue
        target = (ROOT / unquote(url.path).lstrip('/') if url.path.startswith('/') else page.path.parent / unquote(url.path)).resolve() if url.path else page.path.resolve()
        if target.is_dir():
            target /= 'index.html'
        elif not target.suffix:
            target = target.with_suffix('.html')
        assert target.is_file(), f'Broken local link {href}: {page.path}'
        if url.fragment and target in pages:
            assert unquote(url.fragment) in pages[target].ids, f'Broken fragment {href}: {page.path}'
    for tag, attrs in page.elements:
        for ref in attrs.get('aria-describedby', '').split():
            assert ref in page.ids, f'Missing description {ref}: {page.path}'

for lang in ('fr', 'en', 'ar'):
    folder = ROOT if lang == 'fr' else ROOT / lang
    omra = pages[(folder / 'omra.html').resolve()]
    assert {'contenu', 'hotels', 'etatHotels', 'erreurHotels', 'budget', 'etatBudget'} <= omra.ids
    assert next(tag for tag, attrs in omra.elements if attrs.get('id') == 'hotels') == 'form'
    guides = pages[(folder / 'guides.html').resolve()]
    assert any(tag == 'html' and attrs.get('lang') == lang for tag, attrs in guides.elements)
    assert sum(tag == 'h1' for tag, _ in guides.elements) == 1
    assert len([1 for tag, attrs in guides.elements if tag == 'link' and attrs.get('hreflang')]) == 4
    assert any(tag == 'link' and attrs.get('rel') == 'canonical' and attrs.get('href', '').endswith('/guides') for tag, attrs in guides.elements)

tree = ET.parse(ROOT / 'sitemap.xml')
urls = {node.text for node in tree.findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
assert {'https://capasfar.com/guides', 'https://capasfar.com/en/guides', 'https://capasfar.com/ar/guides'} <= urls

# Claude owns these files. Compare with the worktree's starting commit.
for name in ('index.html', 'en/index.html', 'ar/index.html', 'langues.js'):
    before = subprocess.check_output(['git', 'show', f'64f1b3b:{name}'], cwd=ROOT)
    after = (ROOT / name).read_bytes()
    assert before.replace(b'\r\n', b'\n') == after.replace(b'\r\n', b'\n'), f'Protected file changed: {name}'

print(f'OK: {len(pages)} HTML pages, local links/fragments, accessibility descriptions, FR/EN/AR guide metadata, sitemap and 4 protected files.')
