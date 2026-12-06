"""Generate CapAsfar's localized homepages, FAQ metadata and asset versions."""

from html.parser import HTMLParser
import hashlib
import json
from pathlib import Path
import re
import subprocess


ROOT = Path(__file__).resolve().parent
ASSETS = ('langues.js', 'aeroports.js', 'guide.css', 'consent.js', 'accueil.css', 'compagnies-trajets.js')
FAQ_SCRIPT = re.compile(r'<script type="application/ld\+json" id="schema-faq">\n.*?</script>\n', re.S)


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


def main():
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


if __name__ == '__main__':
    main()
