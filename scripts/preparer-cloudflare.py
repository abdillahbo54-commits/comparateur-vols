"""Cloudflare Pages build command. Publish dist-pages/ from the repository root."""

from pathlib import Path, PurePosixPath
import shutil
import subprocess


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'dist-pages'
PUBLIC_DIRECTORIES = {'ar', 'assets', 'en', 'hotels'}
PUBLIC_SUFFIXES = {
    '.html', '.css', '.js', '.svg', '.png', '.webp', '.jpg', '.jpeg', '.gif',
    '.ico', '.avif', '.woff', '.woff2', '.ttf',
}
PUBLIC_ROOT_FILES = {'_headers', '_redirects', 'robots.txt', 'llms.txt', 'sitemap.xml'}
REQUIRED = PUBLIC_ROOT_FILES | {'index.html', '404.html', 'ar/index.html', 'en/index.html'}


def is_public(path):
    if any(part.startswith('.') for part in path.parts):
        return False
    if len(path.parts) == 1:
        return path.name in PUBLIC_ROOT_FILES or path.suffix in PUBLIC_SUFFIXES
    return path.parts[0] in PUBLIC_DIRECTORIES and path.suffix in PUBLIC_SUFFIXES


def main():
    # Only Git-tracked public files go into the static output. Pages Functions
    # are discovered separately by Cloudflare from the repository root.
    tracked = subprocess.check_output(
        ['git', 'ls-files', '-z'], cwd=ROOT, encoding='utf-8',
    ).split('\0')[:-1]
    public = [name for name in tracked if is_public(PurePosixPath(name))]
    missing = REQUIRED.difference(public)
    if missing:
        raise ValueError(f'Fichiers publics requis absents : {", ".join(sorted(missing))}')
    if OUTPUT.resolve() != OUTPUT or OUTPUT.is_symlink():
        raise ValueError(f'Dossier de sortie inattendu : {OUTPUT}')
    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    OUTPUT.mkdir()
    for name in public:
        source = ROOT / name
        if source.resolve() != source:
            raise ValueError(f'Lien inattendu dans les fichiers publics : {name}')
        destination = OUTPUT / name
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, destination)
    print(f'{len(public)} fichiers publics copiés dans {OUTPUT.name}/.')


if __name__ == '__main__':
    main()
