"""Exercise cache and sitemap maintenance in an isolated Git checkout."""

import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest


SCRIPT = Path(__file__).resolve().parents[1] / 'versionner-capasfar.py'


class Maintenance(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.html = (
            b'<style>body{margin:0}</style>\r\n'
            b'<link rel="stylesheet" href="/design-cap.css?v=065d0bae">\r\n'
            b'<script src="/consent.js?v=8b1a0f19"></script>\r\n'
            b'<script src="omra-hotels.js?v=2feecbb5"></script>\r\n'
        )
        self.asset = b'const sites = ["Booking.com", "Expedia"];\n'
        self.sitemap = b'''<urlset>
  <url>
    <loc>https://capasfar.com/omra</loc>
    <lastmod>2000-01-01</lastmod>
  </url>
</urlset>
'''
        shutil.copyfile(SCRIPT, self.root / SCRIPT.name)
        (self.root / 'omra.html').write_bytes(self.html)
        (self.root / 'contact.html').write_bytes(self.html.split(b'<script src="omra-hotels.js')[0])
        (self.root / 'sitemap.xml').write_bytes(self.sitemap)
        (self.root / 'omra-hotels.js').write_bytes(self.asset)
        (self.root / 'consent.js').write_bytes(b'const consent = true;\n')
        (self.root / 'design-cap.css').write_bytes(b'body { color: black; }\n')
        self.git('init', '-q')
        self.git('config', 'core.autocrlf', 'false')
        self.git('config', 'core.safecrlf', 'false')
        self.git('config', 'user.name', 'CapAsfar Test')
        self.git('config', 'user.email', 'test@example.invalid')
        self.git('add', '.')
        self.git('commit', '-qm', 'Version publiée')
        self.git('update-ref', 'refs/remotes/origin/main', 'HEAD')

    def git(self, *args):
        return subprocess.run(['git', *args], cwd=self.root, check=True, capture_output=True)

    def versionner(self, *args):
        return subprocess.run(
            [sys.executable, '-X', 'utf8', SCRIPT.name, *args], cwd=self.root,
            capture_output=True, encoding='utf-8', env={**os.environ, 'PYTHONIOENCODING': 'utf-8'},
        )

    def test_clean_checkout_and_line_endings_only_are_noops(self):
        for _ in range(2):
            result = self.versionner()
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(self.git('status', '--porcelain').stdout, b'')
        (self.root / 'omra-hotels.js').write_bytes(self.asset.replace(b'\n', b'\r\n'))
        result = self.versionner('--dry-run')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertNotIn('omra.html', result.stdout)
        self.assertEqual((self.root / 'omra.html').read_bytes(), self.html)

    def test_only_changed_asset_refs_without_reformatting_and_second_run_is_noop(self):
        asset = b'// Changement du fichier\n' + self.asset
        (self.root / 'omra-hotels.js').write_bytes(asset.replace(b'\n', b'\r\n'))
        preview = self.versionner('--dry-run')
        self.assertEqual(preview.returncode, 0, preview.stderr)
        self.assertEqual(len(preview.stdout.splitlines()), 1)
        self.assertTrue(preview.stdout.rstrip().endswith('omra.html'))
        self.assertEqual((self.root / 'omra.html').read_bytes(), self.html)
        # A modification already committed locally is still ahead of origin/main.
        self.git('add', 'omra-hotels.js')
        self.git('commit', '-qm', 'Modifier la ressource')
        result = self.versionner()
        self.assertEqual(result.returncode, 0, result.stderr)
        version = hashlib.sha1(asset).hexdigest()[:8].encode()
        self.assertEqual((self.root / 'omra.html').read_bytes(), self.html.replace(b'2feecbb5', version))
        self.assertEqual(self.git('diff', '--name-only').stdout.strip(), b'omra.html')
        self.assertEqual((self.root / 'sitemap.xml').read_bytes(), self.sitemap)
        after = self.git('diff', '--binary').stdout
        again = self.versionner()
        self.assertEqual(again.returncode, 0, again.stderr)
        self.assertEqual(again.stdout.strip(), 'Aucune modification.')
        self.assertEqual(self.git('diff', '--binary').stdout, after)

    def test_sitemap_preview_and_check_do_not_write(self):
        result = self.versionner('--sitemap-only', '--dry-run')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertTrue(result.stdout.rstrip().endswith('sitemap.xml'))
        self.assertEqual(self.versionner('--check-sitemap').returncode, 1)
        self.assertEqual((self.root / 'sitemap.xml').read_bytes(), self.sitemap)
        result = self.versionner('--sitemap-only')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(self.versionner('--check-sitemap').returncode, 0)
        self.assertEqual((self.root / 'omra.html').read_bytes(), self.html)


if __name__ == '__main__':
    unittest.main()
