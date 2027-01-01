"""Check local navigation, metadata and DOM contracts without a browser."""
from pathlib import Path
from html import unescape
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


def text_content(fragment):
    with_block_spacing = re.sub(r'</?(?:p|br|div|li)\b[^>]*>', ' ', fragment)
    plain = unescape(re.sub(r'<[^>]*>', '', with_block_spacing))
    return re.sub(r'[ \t\r\n\f]+', ' ', plain).strip(' ')


def check_faq(path):
    html = path.read_text(encoding='utf-8')
    scripts = re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', html, re.S)
    blocks = [json.loads(script) for script in scripts]
    faqs = [block for block in blocks if block.get('@type') == 'FAQPage']
    assert len(faqs) == 1, f'Expected one FAQPage: {path}'
    section = re.search(r'<section\b[^>]*\bid="questions"[^>]*>(.*?)</section>', html, re.S)
    assert section, f'Missing visible FAQ: {path}'
    shown = []
    for details in re.findall(r'<details\b[^>]*>(.*?)</details>', section[1], re.S):
        summary = re.search(r'<summary\b[^>]*>(.*?)</summary>', details, re.S)
        assert summary, f'Disclosure without a question: {path}'
        shown.append((text_content(summary[1]), text_content(details[summary.end():])))
    marked_up = [(question['name'], question['acceptedAnswer']['text']) for question in faqs[0]['mainEntity']]
    assert shown and shown == marked_up, f'FAQ differs from its visible questions or answers: {path}'
    print(f'OK: {path.relative_to(ROOT).as_posix()} FAQPage matches {len(shown)} visible questions and answers.')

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

pages = {
    p.resolve(): Page(p)
    for p in ROOT.rglob('*.html')
    if p.relative_to(ROOT).parts[0] != 'dist-pages'
}
# Chaque page déclare la langue de son dossier, et sa propre adresse canonique reste dans ce dossier
# (régression du 29/12/2026 : 228 pages hôtels EN/AR exportées comme si elles étaient en français).
for path in pages:
    relative = path.relative_to(ROOT.resolve()).as_posix()
    lang = relative.split('/')[0] if relative.startswith(('en/', 'ar/')) else 'fr'
    source = path.read_text(encoding='utf-8')
    tag = re.search(r'<html[^>]*>', source)[0]
    assert f'lang="{lang}"' in tag, f'{relative}: wrong lang in {tag}'
    assert ('dir="rtl"' in tag) == (lang == 'ar'), f'{relative}: wrong direction in {tag}'
    canonical = re.search(r'rel="canonical" href="https://capasfar\.com/([^"]*)', source)
    if canonical and lang != 'fr':
        assert canonical[1].startswith(f'{lang}/'), f'{relative}: canonical points to another language'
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
    assert {'contenu', 'visa', 'hotels', 'etatHotels', 'erreurHotels', 'budget', 'etatBudget'} <= omra.ids
    assert next(tag for tag, attrs in omra.elements if attrs.get('id') == 'hotels') == 'form'
    check_faq(omra.path)
    guides = pages[(folder / 'guides.html').resolve()]
    assert any(tag == 'html' and attrs.get('lang') == lang for tag, attrs in guides.elements)
    assert sum(tag == 'h1' for tag, _ in guides.elements) == 1
    assert len([1 for tag, attrs in guides.elements if tag == 'link' and attrs.get('hreflang')]) == 4
    assert any(tag == 'link' and attrs.get('rel') == 'canonical' and attrs.get('href', '').endswith('/guides') for tag, attrs in guides.elements)
    omra_url = '/omra' if lang == 'fr' else f'/{lang}/omra'
    expected_links = [f'{omra_url}#{anchor}' for anchor in ('visa', 'hotels', 'budget')]
    omra_guides = sorted(folder.glob('vol-omra-*.html'))
    assert omra_guides, f'Missing Umrah flight guides: {lang}'
    for guide in omra_guides:
        html = guide.read_text(encoding='utf-8')
        paragraph = re.search(r'<p id="apres-le-vol">(.*?)</p>', html, re.S)
        assert paragraph, f'Missing After the flight paragraph: {guide}'
        links = re.findall(r'<a\b[^>]*\bhref="([^"]+)"', paragraph[1])
        assert links == expected_links, f'Unexpected Umrah tool links: {guide}: {links}'
    print(f'OK: {lang.upper()} {len(omra_guides)} Umrah flight guides link to visa, hotels and budget.')

# Lot 1 de l'audit du 30/12/2026 : lien « Hôtels » dans chaque menu, partenaires cités dans les textes légaux,
# titres distincts et image de partage dans l'outil hôtels, sans les copies « (tabs) » d'Expo.
for lang in ('fr', 'en', 'ar'):
    folder = ROOT if lang == 'fr' else ROOT / lang
    outil = '/hotels/' if lang == 'fr' else f'/{lang}/hotels/'
    menus = 0
    for page in folder.glob('*.html'):
        for menu in re.findall(r'<nav class="navigation-(?:outils|accueil)".*?</nav>', page.read_text(encoding='utf-8'), re.S):
            menus += 1
            assert f'href="{outil}"' in menu, f'Menu without the hotel tool: {page}'
    assert menus == 18, f'Unexpected number of main menus ({lang}): {menus}'
    legal = ('mentions-legales', 'a-propos', 'confidentialite') if lang == 'fr' else ('legal-notice', 'about', 'privacy')
    for name in legal:
        texte = (folder / f'{name}.html').read_text(encoding='utf-8')
        assert 'Booking.com' in texte and 'Expedia' in texte, f'Missing hotel partner: {lang}/{name}'
    hotels = folder / 'hotels'
    assert not (hotels / '(tabs)').exists(), f'Expo duplicate pages: {hotels}'
    titres = [re.search(r'<title[^>]*>(.*?)</title>', (hotels / f).read_text(encoding='utf-8'), re.S)[1]
              for f in ('index.html', 'methode.html', 'preparer.html')]
    assert len(set(titres)) == 3, f'Duplicate hotel tool titles: {lang}'
    image = f'apercu-outil-hotels-{lang}.jpg'
    assert (ROOT / image).is_file(), f'Missing share image: {image}'
    for page in hotels.rglob('*.html'):
        html = page.read_text(encoding='utf-8')
        if 'name="robots"' not in html:
            assert html.count(f'property="og:image" content="https://capasfar.com/{image}"') == 1, f'Share image: {page}'
    print(f'OK: {lang.upper()} hotel link in {menus} menus, legal partners, hotel tool titles and share image.')

# Adresses courtes données dans les vidéos et sur les réseaux : ne jamais les supprimer ni casser leur arrivée.
COURTES = {
    'comparateur': '/?calcul=1', 'dates': '/omra#quand', 'esim': '/omra#internet', 'femmes': '/hotels/?entree=femmes',
    'groupe': '/omra', 'proches': '/hotels-proches-haram', 'ramadan': '/omra#quand', 'rawdah': '/omra#nusuk',
    'train': '/omra#train', 'transfert': '/omra#aeroport', 'volsomra': '/omra#vol', 'zamzam': '/omra#retour', 'visa': '/quel-visa', 'prixhotel': '/omra#hotels',
}
for name, target in COURTES.items():
    html = (ROOT / f'{name}.html').read_text(encoding='utf-8')
    assert f"location.replace('{target}')" in html and f'url={target}"' in html, f'Short address changed: /{name}'
    url = urlsplit(target)
    page = ROOT / ('index.html' if url.path == '/' else 'hotels/index.html' if url.path == '/hotels/' else url.path[1:] + '.html')
    assert page.is_file(), f'Broken short address: /{name}'
    if url.fragment:
        assert url.fragment in pages[page.resolve()].ids, f'Missing arrival #{url.fragment} for /{name}'
for name in ('go', 'omra', 'hotels-proches-haram'):
    assert (ROOT / f'{name}.html').is_file(), f'Missing shared page: /{name}'
print(f'OK: {len(COURTES)} short video addresses and their arrival points.')

# Partage (Facebook, WhatsApp) : image Omra dans la langue de la page, et une image pour chaque adresse courte.
for lang in ('fr', 'en', 'ar'):
    folder = ROOT if lang == 'fr' else ROOT / lang
    for page in [folder / 'omra.html', *folder.glob('vol-omra-*.html')]:
        assert f'property="og:image" content="https://capasfar.com/apercu-accueil-{lang}.jpg"' in page.read_text(encoding='utf-8'), f'Share image: {page}'
for name in (*COURTES, 'go'):
    html = (ROOT / f'{name}.html').read_text(encoding='utf-8')
    image = re.findall(r'property="og:image" content="https://capasfar\.com/([^"]+)"', html)
    assert len(image) == 1 and (ROOT / image[0]).is_file(), f'Share image of /{name}: {image}'
    assert f'property="og:url" content="https://capasfar.com/{name}"' in html, f'Share address of /{name}'
print('OK: share images of the Umrah pages and of the short video addresses.')

# Page des 26 hôtels proches : un lien de prix par hôtel, partenaire et signalé, avant les explications ; même hôtel dans les 3 langues.
prix = {}
for lang in ('fr', 'en', 'ar'):
    html = ((ROOT if lang == 'fr' else ROOT / lang) / 'hotels-proches-haram.html').read_text(encoding='utf-8')
    rangs = re.findall(r'<li><span class="marche">[^<]+</span><div><h3><a href="hotels/hotel/([^"]+)">.*?<a class="voir-prix" href="([^"]+)"([^>]*)>', html)
    assert len(rangs) == 26 == html.count('class="voir-prix"'), f'Price links: {lang} {len(rangs)}'
    for hotel, url, attrs in rangs:
        assert url.startswith(f'https://www.jdoqocy.com/click-101950986-15734710?sid=proches-{lang}-{hotel}&amp;url=https%3A%2F%2Fwww.booking.com%2F'), url
        assert 'rel="sponsored noopener noreferrer"' in attrs and 'target="_blank"' in attrs, hotel
    assert html.index('class="note-prix"') < html.index('class="voir-prix"'), f'Partner notice must come first: {lang}'
    prix[lang] = [(hotel, url.replace(f'sid=proches-{lang}-', 'sid=proches-')) for hotel, url, _ in rangs]  # même lien, étiquette de langue à part
assert prix['fr'] == prix['en'] == prix['ar'], 'Price links differ between languages'
print('OK: 26 nearby hotels with a disclosed Booking.com price link in FR/EN/AR.')

tree = ET.parse(ROOT / 'sitemap.xml')
urls = {node.text for node in tree.findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
assert {'https://capasfar.com/guides', 'https://capasfar.com/en/guides', 'https://capasfar.com/ar/guides'} <= urls

# File ownership was checked separately on the Codex diff. Do not compare
# the integrated tree to lot G: legitimate lot H changes must remain valid.
print(f'OK: {len(pages)} HTML pages, local links/fragments, accessibility descriptions, FR/EN/AR guide metadata and sitemap.')
