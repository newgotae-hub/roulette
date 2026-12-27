"""Create and independently decode the three public demonstration QR codes per locale.
Use python scripts/activity-qr.py [--check]. No free-form input is accepted.
"""
import argparse
import json
from pathlib import Path
import runpy

HERE = Path(__file__).resolve().parent
OUTPUT = HERE / 'activity-qr.json'
QR = runpy.run_path(str(HERE / 'public-qr.py'))
DEMOS = {'quiz': ('/team-generator/', '#quiz-32'),
         'talk': ('/presentation-order/', '#class-30'),
         'draw': ('/luckydraw/', '#prizes-50')}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    check = parser.parse_args().check
    groups = QR['targets']()
    data = json.loads(OUTPUT.read_text(encoding='ascii')) if check else {}
    if check and set(data) != set(groups):
        raise ValueError('Run python scripts/activity-qr.py')
    count = 0
    for lang, published in groups.items():
        urls = {key: published[route] + suffix for key, (route, suffix) in DEMOS.items()}
        if not check:
            data[lang] = {key: QR['generate'](url) for key, url in urls.items()}
        if set(data[lang]) != set(DEMOS):
            raise ValueError('Unexpected preset for ' + lang)
        for key, url in urls.items():
            QR['verify'](data[lang][key], url)
            count += 1
    if not check:
        OUTPUT.write_bytes((json.dumps(data, indent=2, sort_keys=True) + '\n').encode('ascii'))
    print(f'{count} public sample QR codes decoded in {len(groups)} languages.')


if __name__ == '__main__':
    main()
