"""Generate CapAsfar's localized homepages, FAQ metadata, guide links and asset versions."""

import argparse
from html import escape
from html.parser import HTMLParser
import hashlib
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parent
ASSETS = ('langues.js', 'aeroports.js', 'guide.css', 'consent.js', 'accueil.css', 'compagnies-trajets.js')
FAQ_SCRIPT = re.compile(r'<script type="application/ld\+json" id="schema-faq">\n.*?</script>\n', re.S)
ASSET_VERSION = re.compile(r'((?:src|href)="[^"\n]+\.(?:css|js))\?v=[0-9a-f]+"')
SITEMAP_LOC = re.compile(r'^(    <loc>([^<]+)</loc>)(?:\n    <lastmod>[^<]+</lastmod>)?$', re.M)
GUIDE_LINKS = re.compile(r'^    <p id="apres-le-vol">[^\n]*</p>\n', re.M)
AFTER_FLIGHT = {
    'fr': ('Après le vol', 'Vérifier les formalités de visa', 'chercher un hôtel près de la mosquée',
           'calculer le budget', ', ', ' et '),
    'en': ('After the flight', 'Check the visa requirements', 'find a hotel near the mosque',
           'calculate the budget', ', ', ' and '),
    'ar': ('بعد حجز الطيران', 'تحقّق من إجراءات التأشيرة', 'ابحث عن فندق قريب من الحرم',
           'احسب ميزانيتك', '، ', '، ثم '),
}


def visible_text(parts):
    return re.sub(r'[ \t\r\n\f]+', ' ', ''.join(parts)).strip(' ')


class Questions(HTMLParser):
    """Read the disclosures in the FAQ section, including their inline link text."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.sections = 0
        self.question = None
        self.answer = []
        self.in_summary = False
        self.entries = []

    def handle_starttag(self, tag, attrs):
        if tag == 'section' and (self.sections or ('id', 'questions') in attrs):
            self.sections += 1
        elif self.sections and tag == 'details':
            self.question, self.answer = [], []
        elif self.question is not None and tag == 'summary':
            self.in_summary = True
        elif tag in ('br', 'p', 'div', 'li'):
            self.handle_data(' ')

    def handle_endtag(self, tag):
        if not self.sections:
            return
        if tag == 'section':
            self.sections -= 1
        elif tag == 'summary':
            self.in_summary = False
        elif tag == 'details' and self.question is not None:
            question = visible_text(self.question)
            answer = visible_text(self.answer)
            if not question or not answer:
                raise ValueError('A FAQ disclosure needs a question and a visible answer')
            self.entries.append({
                '@type': 'Question',
                'name': question,
                'acceptedAnswer': {'@type': 'Answer', 'text': answer},
            })
            self.question = None
        elif tag in ('p', 'div', 'li'):
            self.handle_data(' ')

    def handle_data(self, data):
        if self.question is not None:
            (self.question if self.in_summary else self.answer).append(data)


def generate_faq(page):
    questions = Questions()
    questions.feed(page)
    questions.close()
    if not questions.entries:
        raise ValueError('No disclosures found in the #questions section')
    schema = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': questions.entries}
    data = json.dumps(schema, ensure_ascii=False, indent=2).replace('<', r'\u003c')
    script = f'<script type="application/ld+json" id="schema-faq">\n{data}\n</script>\n'
    page = FAQ_SCRIPT.sub('', page)
    head, sep, body = page.partition('</head>')
    if not sep:
        raise ValueError('Missing </head> on the Umrah page')
    return head + script + sep + body


def generate_guide_links(page, lang):
    heading, visa, hotel, budget, comma, conjunction = AFTER_FLIGHT[lang]
    omra = '/omra' if lang == 'fr' else f'/{lang}/omra'
    links = [f'<a href="{omra}#{anchor}">{escape(label)}</a>'
             for anchor, label in zip(('visa', 'hotels', 'budget'), (visa, hotel, budget))]
    paragraph = f'    <p id="apres-le-vol"><strong>{escape(heading)}</strong> — {links[0]}{comma}{links[1]}{conjunction}{links[2]}.</p>\n'
    content, closing, footer = GUIDE_LINKS.sub('', page).rpartition('  </section>\n</main>')
    if not closing:
        raise ValueError('Missing final content section in the Umrah guide')
    return content + paragraph + closing + footer


def git_output(*args):
    return subprocess.run(
        ['git', *args], cwd=ROOT, check=True, capture_output=True, encoding='utf-8',
    ).stdout


def page_lastmod(path):
    """Date the last committed HTML change, ignoring asset version parameters."""
    revisions = git_output('log', '--first-parent', '--format=%H %as', '--', path)
    current = changed = None
    for entry in revisions.splitlines():
        revision, date = entry.split()
        page = ASSET_VERSION.sub(r'\g<1>"', git_output('show', f'{revision}:{path}'))
        if current is not None and page != current:
            return changed
        current, changed = page, date
    if changed is None:
        raise ValueError(f'No committed history for {path}')
    return changed


def generate_sitemap_lastmod(*, check=False):
    """Update the sitemap from committed pages, or check it without writing."""
    if not (ROOT / '.git').exists():
        return True
    sitemap_path = ROOT / 'sitemap.xml'
    sitemap = sitemap_path.read_text(encoding='utf-8')

    def add_date(match):
        path = urlsplit(match[2]).path.lstrip('/')
        filename = path + ('index.html' if not path or path.endswith('/') else '.html')
        return f'{match[1]}\n    <lastmod>{page_lastmod(filename)}</lastmod>'

    generated, count = SITEMAP_LOC.subn(add_date, sitemap)
    if not count:
        raise ValueError('No URLs found in sitemap.xml')
    if generated == sitemap:
        return True
    if check:
        print('sitemap.xml a des dates obsolètes. Lancez python versionner-capasfar.py --sitemap-only.')
        return False
    sitemap_path.write_text(generated, encoding='utf-8', newline='\n')
    print('Mis à jour : sitemap.xml')
    return True


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--sitemap-only', action='store_true',
                      help='Mettre à jour uniquement les dates du sitemap après avoir commité les pages.')
    mode.add_argument('--check-sitemap', action='store_true',
                      help='Vérifier les dates du sitemap sans écrire. Code 1 si elles sont obsolètes.')
    args = parser.parse_args()
    if args.sitemap_only or args.check_sitemap:
        if not (ROOT / '.git').exists():
            parser.error('Le sitemap nécessite un dépôt avec l’historique Git des pages.')
        return 0 if generate_sitemap_lastmod(check=args.check_sitemap) else 1

    subprocess.run(['node', str(ROOT / 'scripts/generer-accueils.cjs')], cwd=ROOT, check=True)
    versions = {
        name: hashlib.sha1((ROOT / name).read_bytes().replace(b'\r\n', b'\n')).hexdigest()[:8]
        for name in ASSETS if (ROOT / name).is_file()
    }
    pages = sorted([*ROOT.glob('*.html'), *ROOT.glob('en/*.html'), *ROOT.glob('ar/*.html')])
    referenced = set()
    incomplete = []
    for path in pages:
        original = path.read_text(encoding='utf-8')
        page = generate_faq(original) if path.name == 'omra.html' else original
        if path.name.startswith('vol-omra-'):
            lang = 'fr' if path.parent == ROOT else path.parent.name
            page = generate_guide_links(page, lang)
        for name, version in versions.items():
            pattern = rf'((?:src|href)="(?:\.\./|/)?){re.escape(name)}(?:\?v=[0-9a-f]+)?"'
            page, count = re.subn(pattern, rf'\g<1>{name}?v={version}"', page)
            if count:
                referenced.add(name)
        if page != original:
            path.write_text(page, encoding='utf-8', newline='\n')
            print('Mis à jour :', path.relative_to(ROOT).as_posix())
        if 'class="acompleter"' in page:
            incomplete.append(path.relative_to(ROOT).as_posix())

    missing = versions.keys() - referenced
    if missing:
        raise ValueError(f'Références introuvables : {sorted(missing)}')
    if incomplete:
        print('Passages à compléter avant publication :', ', '.join(incomplete))

    generate_sitemap_lastmod()


if __name__ == '__main__':
    raise SystemExit(main())
