"""Maintain CapAsfar's asset versions, sitemap and Omra content metadata."""

import argparse
from html import escape
from html.parser import HTMLParser
import hashlib
import json
from pathlib import Path
from posixpath import normpath
import re
import subprocess
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parent
ASSETS = (
    'langues.js', 'aeroports.js', 'guide.css', 'consent.js', 'clics.js', 'accueil.css',
    'compagnies-trajets.js', 'design-cap.css', 'omra-budget.js', 'omra-hotels.js',
    'omra-liste.js', 'quel-visa.js', 'epure.css', 'omra-epure.css', 'omra-epure.js', 'visa-epure.css', 'guide-epure.css', 'proches-epure.css', 'texte-epure.css',
)
FAQ_SCRIPT = re.compile(r'<script type="application/ld\+json" id="schema-faq">\n.*?</script>\n', re.S)
ASSET_VERSION = re.compile(r'((?:src|href)="[^"\n]+\.(?:css|js))\?v=[0-9a-f]+"')
ASSET_REFERENCE = re.compile(r'(?<![\w:-])((?:src|href)=")([^"?#\r\n]+\.(?:css|js))(?:\?v=[0-9a-f]+)?"')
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
    if FAQ_SCRIPT.search(page):
        return FAQ_SCRIPT.sub(lambda _: script, page, count=1)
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
    if GUIDE_LINKS.search(page):
        return GUIDE_LINKS.sub(lambda _: paragraph, page, count=1)
    content, closing, footer = page.rpartition('  </section>\n</main>')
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


def generate_sitemap_lastmod(*, check=False, dry_run=False):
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
    write_update(sitemap_path, generated.encode('utf-8'), dry_run)
    return True


def write_update(path, content, dry_run):
    if not dry_run:
        path.write_bytes(content)
    prefix = 'À mettre à jour' if dry_run else 'Mis à jour'
    print(f'{prefix} : {path.relative_to(ROOT).as_posix()}')


def lf(content):
    return content.replace(b'\r\n', b'\n')


def changed_asset_versions():
    # Start at the common published revision so the command also sees asset
    # edits already committed on a local branch. A standalone clone uses HEAD.
    upstream = subprocess.run(
        ['git', 'merge-base', 'HEAD', 'origin/main'], cwd=ROOT, capture_output=True,
        encoding='utf-8',
    )
    base = upstream.stdout.strip() if upstream.returncode == 0 else 'HEAD'
    changed = git_output('diff', '--name-only', '-z', '--diff-filter=AM', base, '--', *ASSETS)
    versions = {}
    for name in changed.split('\0')[:-1]:
        path = ROOT / name
        if not path.is_file():
            continue
        original = subprocess.run(['git', 'show', f'{base}:{name}'], cwd=ROOT, capture_output=True)
        current = lf(path.read_bytes())
        if original.returncode != 0 or current != lf(original.stdout):
            versions[name] = hashlib.sha1(current).hexdigest()[:8]
    return versions


def update_asset_versions(dry_run):
    versions = changed_asset_versions()
    if not versions:
        return False
    updated = False
    for name in git_output('ls-files', '-z', '--', '*.html').split('\0')[:-1]:
        path = ROOT / name
        if not path.is_file():
            continue

        def replace(match):
            attribute, url = match.groups()
            if url.startswith('//') or ':' in url:
                return match[0]
            relative = url if url.startswith('/') else f'{path.parent.relative_to(ROOT).as_posix()}/{url}'
            target = normpath(relative).lstrip('/')
            version = versions.get(target)
            return f'{attribute}{url}?v={version}"' if version else match[0]

        original = path.read_bytes()
        page = ASSET_REFERENCE.sub(replace, original.decode('utf-8')).encode('utf-8')
        if page != original:
            write_update(path, page, dry_run)
            updated = True
    return updated


def update_omra_metadata(dry_run):
    # Content regeneration is intentional and separate from cache maintenance.
    for lang, directory in (('fr', ROOT), ('en', ROOT / 'en'), ('ar', ROOT / 'ar')):
        for path in (directory / 'omra.html', *sorted(directory.glob('vol-omra-*.html'))):
            original = path.read_bytes()
            page = lf(original).decode('utf-8')
            generated = generate_faq(page) if path.name == 'omra.html' else generate_guide_links(page, lang)
            if generated != page:
                newline = '\r\n' if b'\r\n' in original else '\n'
                write_update(path, generated.replace('\n', newline).encode('utf-8'), dry_run)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--sitemap-only', action='store_true',
                      help='Mettre à jour uniquement les dates du sitemap après avoir commité les pages.')
    mode.add_argument('--check-sitemap', action='store_true',
                      help='Vérifier les dates du sitemap sans écrire. Code 1 si elles sont obsolètes.')
    mode.add_argument('--omra-metadata-only', action='store_true',
                      help='Actualiser explicitement les FAQ et les liens des guides Omra.')
    parser.add_argument('--dry-run', action='store_true',
                        help='Lister les fichiers à modifier sans écrire.')
    args = parser.parse_args()
    if args.sitemap_only or args.check_sitemap:
        if not (ROOT / '.git').exists():
            parser.error('Le sitemap nécessite un dépôt avec l’historique Git des pages.')
        return 0 if generate_sitemap_lastmod(check=args.check_sitemap, dry_run=args.dry_run) else 1
    if args.omra_metadata_only:
        update_omra_metadata(args.dry_run)
    else:
        if not (ROOT / '.git').exists():
            parser.error('Le versionnement des ressources nécessite un dépôt Git.')
        if not update_asset_versions(args.dry_run):
            print('Aucune modification.')


if __name__ == '__main__':
    raise SystemExit(main())
