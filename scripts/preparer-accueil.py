"""Generate and version the three homepages in this checkout only."""
from pathlib import Path
import hashlib
import re
import subprocess

root = Path(__file__).resolve().parents[1]
subprocess.run(['node', str(root / 'scripts/generer-accueils.cjs')], cwd=root, check=True)
assets = ('compagnies-trajets.js', 'accueil.css', 'langues.js', 'aeroports.js', 'consent.js')
versions = {name: hashlib.sha1((root / name).read_bytes().replace(b'\r\n', b'\n')).hexdigest()[:8] for name in assets}
for relative in ('index.html', 'en/index.html', 'ar/index.html'):
    p = root / relative
    text = p.read_text(encoding='utf-8')
    for name, version in versions.items():
        text = re.sub(r'((?:href|src)="(?:\.\./|/)?)' + re.escape(name) + r'(?:\?v=[0-9a-f]+)?"', lambda m: m[1] + name + '?v=' + version + '"', text)
    p.write_text(text, encoding='utf-8', newline='\n')
print('Homepages generated and shared assets versioned in this checkout.')
