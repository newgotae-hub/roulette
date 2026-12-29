"""Build QR matrices for the site's public tools, guides and built-in wheel choices.

Use --presets to build or verify the separate wheel QR files after generating pages.

Run python scripts/public-qr.py after sitemap generation (requires qrcode 8.2,
OpenCV and numpy for offline verification). No roster, results or query strings.
The static site needs no Python service or external QR provider.
"""
import argparse
import base64
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

import cv2
import numpy as np
import qrcode

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'assets' / 'public-qr'
ORIGIN = 'https://randomly-pick.com'
EXCLUDE = {'/terms/', '/privacy/', '/contact/', '/about/'}
DECODER = cv2.QRCodeDetector()
cv2.setNumThreads(1)


def read_urls(name):
    tree = ET.parse(ROOT / name)
    return [loc.text for loc in tree.findall('./{*}url/{*}loc')]


def targets():
    routes = set()
    for url in read_urls('sitemap-main.xml'):
        assert url.startswith(ORIGIN + '/')
        path = url[len(ORIGIN):]
        assert re.fullmatch(r'/(?:[a-z0-9-]+/)*', path), path
        if path not in EXCLUDE:
            routes.add(path)
    groups = {'ko': {p: ORIGIN + p for p in sorted(routes)}}
    for url in read_urls('sitemap-locales.xml'):
        assert url.startswith(ORIGIN + '/')
        lang, sep, suffix = url[len(ORIGIN) + 1:].partition('/')
        assert sep and lang != 'ko' and re.fullmatch(r'[a-z]{2}(?:-[a-z]{2})?', lang), url
        if '/' + suffix in routes:
            groups.setdefault(lang, {})['/' + suffix] = url
    assert len(groups) == 18 and all(set(g) == routes for g in groups.values())
    return groups


def decode(square):
    # Independent reader, with a four-module white margin on every side.
    bw = np.pad(255 * (1 - square.astype(np.uint8)), 4, constant_values=255)
    image = np.repeat(np.repeat(bw, 8, axis=0), 8, axis=1)
    return DECODER.detectAndDecode(image)[0]


def generate(url):
    for mask in [None, 2, 5, 1, 7, 0, 4, 3, 6]:
        qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M,
                           box_size=1, border=0, mask_pattern=mask)
        qr.add_data(url.encode('ascii'), optimize=0)
        qr.make(fit=True)
        m = np.array(qr.get_matrix(), dtype=np.uint8)
        if decode(m) == url:
            return base64.b64encode(bytes([len(m)]) + np.packbits(m).tobytes()).decode('ascii')
    raise ValueError('Reader rejected all masks for ' + url)


def verify(encoded, url):
    raw = base64.b64decode(encoded, validate=True)
    n = raw[0]
    assert 21 <= n <= 61 and n % 4 == 1 and len(raw) == 1 + (n*n+7)//8
    cells = np.unpackbits(np.frombuffer(raw[1:], dtype=np.uint8))[:n*n].reshape((n, n))
    if decode(cells) != url:
        raise ValueError('Unexpected target for ' + url)


def preset_targets(groups):
    """Only built-in wheel groups may add a numeric fragment to a public URL."""
    slugs = json.loads((ROOT / 'scripts' / 'wheel-routes.json').read_text(encoding='utf8'))
    result = {}
    for lang, urls in groups.items():
        presets = result[lang] = {}
        for slug in slugs:
            route = '/' + slug + '/'
            url = urls[route]
            doc = ROOT / url[len(ORIGIN):].strip('/') / 'index.html'
            block = re.search(r'<script type="application/json" id="wc-data">(.*?)</script>',
                              doc.read_text(encoding='utf8'), re.S)
            data = json.loads(block[1])
            wheel = data['wheel']
            assert data['lang'] == lang and wheel['slug'] == slug
            assert 2 <= len(wheel['sets']) <= 7
            for index in range(1, len(wheel['sets'])):
                fragment = '#set-' + str(index)
                presets[route + fragment] = url + fragment
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--presets', action='store_true')
    options = parser.parse_args()
    output = OUTPUT / 'presets' if options.presets else OUTPUT
    groups = preset_targets(targets()) if options.presets else targets()
    if not options.check:
        output.mkdir(exist_ok=True, parents=True)
    count = 0
    total_bytes = 0
    for lang, urls in sorted(groups.items()):
        path = output / (lang + '.json')
        if options.check:
            codes = json.loads(path.read_text(encoding='ascii'))
            assert set(codes) == set(urls)
        else:
            codes = {route: generate(url) for route, url in sorted(urls.items())}
        for route, url in urls.items():
            verify(codes[route], url)
            count += 1
        if not options.check:
            text = json.dumps(codes, indent=2, sort_keys=True) + '\n'
            path.write_bytes(text.encode('ascii'))
        total_bytes += path.stat().st_size
    print(f'{count} public QR destinations decoded. {total_bytes} bytes over 18 languages.')


if __name__ == '__main__':
    main()
