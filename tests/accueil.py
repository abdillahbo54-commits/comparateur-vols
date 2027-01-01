"""Structural homepage regressions; browser checks remain separate."""
from pathlib import Path
from html.parser import HTMLParser
import json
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
    assert sum('data-ouvrir-calcul' in a for _,a in page.elements) == 2
    image = next(a for t,a in page.elements if t == 'img' and a.get('src') == '/assets/omra/medine-ciel-1920.webp')
    assert image['alt'] and image.get('width') == '1920' and image.get('height') == '1152'
    for nom in ('medine-ciel-1920', 'medine-ciel-1200', 'medine-ciel-mobile', 'medine-esplanade-900'):
        assert f'/assets/omra/{nom}.webp' in text and (root / f'assets/omra/{nom}.webp').is_file(), nom
    if lang != 'fr':
        assert 'mosquée' not in image['alt']
    # Choix du propriétaire (31 décembre 2026) : photo, un choix à la fois (hôtel, vol, visa), les étapes, puis les hôtels.
    assert text.index('id="titreAccueil"') < text.index('id="outil"') < text.index('id="titreParcours"') < text.index('id="titreHotels"') < text.index('id="titreFaq"')
    for nom in ('Hotel', 'Vol', 'Visa'):
        onglet, panneau = byid[f'onglet{nom}'][1], byid[f'panneau{nom}'][1]
        assert onglet['aria-controls'] == f'panneau{nom}' and panneau['aria-labelledby'] == f'onglet{nom}'
        assert (onglet['aria-selected'] == 'true') == ('hidden' not in panneau) == (nom == 'Hotel')
    assert text.index('id="panneauVol"') < text.index('id="recherche"') < text.index('id="panneauVisa"')
    assert f'content="https://capasfar.com/apercu-accueil-{lang}.jpg"' in text and (root / f'apercu-accueil-{lang}.jpg').is_file()
    # Les distances de l'accueil doivent rester celles de la page des hôtels proches.
    proches = (root / ('' if lang == 'fr' else lang) / 'hotels-proches-haram.html').read_text(encoding='utf-8')
    hotels = re.findall(r'<li><a href="([^"]*/hotels/hotel/[^"]+)">.*?<span class="marche"><b>([^<]+)</b><small>([^<]+)</small>', text)
    assert len(hotels) == 4, f'{rel}: {len(hotels)} hotels'
    for href, minutes, metres in hotels:
        assert href.startswith('/hotels/' if lang == 'fr' else f'/{lang}/hotels/'), href
        ligne = re.search(r'<span class="marche">([^<]+)</span><div><h3><a href="hotels/hotel/' + re.escape(href.rsplit('/', 1)[1]) + r'">[^<]*</a>[^<]*</h3><small>([^<]+?)(?: \([^()]*\))? · ', proches)
        assert ligne and (ligne[1], ligne[2]) == (minutes, metres), f'{rel}: {href} {minutes} {metres} / {ligne and ligne.groups()}'
    # Entrées de Médine : mêmes distances que les fiches des hôtels, et l'outil ouvert côté femmes.
    entrees = re.findall(r'<tr><th scope="row"><a href="([^"]+)">[^<]+</a></th><td><b>([^<]+)</b><small>([^<]+)</small></td><td[^>]*><b>([^<]+)</b><small>([^<]+)</small></td></tr>', text)
    assert len(entrees) == 3 and '/hotels/?ville=medine&amp;entree=femmes"' in text, rel
    for href, *valeurs in entrees:
        assert href.startswith('/hotels/' if lang == 'fr' else f'/{lang}/hotels/'), href
        fiche = (root / 'hotels' / 'hotel' / (href.rsplit('/', 1)[1] + '.html')).read_text(encoding='utf-8')
        fiche = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', fiche))
        h_min, h_m, f_min, f_m = (re.match(r'\d+', v)[0] for v in valeurs)
        assert re.search(rf'Entrée des femmes {f_m} m [^.]*? et {f_min} min', fiche), f'{href}: femmes {f_m} m'
        assert re.search(rf'\b{h_m} m\b', fiche) and re.search(rf'\b{h_min} min\b', fiche), f'{href}: hommes {h_m} m'
    assert 'name="enfants"' in text and 'class="hp-ages"' in text, rel
    assert any(a.get('href','').startswith('/accueil.css?v=') for _,a in page.elements)
    scripts = re.findall(r'<script\b([^>]*)>([\s\S]*?)</script>', text)
    for index, (attrs, script) in enumerate(scripts):
        if 'type="application/ld+json"' in attrs:
            schema = json.loads(script)
            if 'id="schema-identite"' in attrs:
                organization, website = schema['@graph']
                assert organization['@type'] == 'Organization' and website['@type'] == 'WebSite'
                assert website['publisher'] == {'@id': organization['@id']}
                assert website['inLanguage'] == lang and website['description']
            continue
        if script.strip():
            result = subprocess.run(['node', '-e', 'new(require("node:vm").Script)(require("node:fs").readFileSync(0,"utf8"))'], input=script, text=True, encoding='utf-8', capture_output=True)
            assert result.returncode == 0, f'{rel}, script {index}: {result.stderr}'
    assert sum('id="schema-identite"' in attrs for attrs, _ in scripts) == 1, rel

# Behaviour is covered by fiabilite-accueil.test.cjs, rather than requiring
# known-buggy historical implementations to stay byte-for-byte identical.
print('OK: FR/EN/AR homepage structure, image alt, native disclosure and script syntax.')
