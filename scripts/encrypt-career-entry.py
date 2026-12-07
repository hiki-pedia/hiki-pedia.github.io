#!/usr/bin/env python3
"""Encrypt a rendered unpublished entry without publishing its plain HTML.

Build to a temporary destination with `jekyll build --unpublished`, then:
STATICRYPT_PASSWORD=... python3 scripts/encrypt-career-entry.py /tmp/build/career-log/career-log-01/index.html
Requires Node/npm; StatiCrypt is version-pinned. Never deploy the --unpublished build.
"""
import os
from pathlib import Path
import subprocess
import sys
import tempfile

if len(sys.argv) != 2 or not os.environ.get('STATICRYPT_PASSWORD'):
    raise SystemExit('Set STATICRYPT_PASSWORD and pass the rendered entry HTML path.')
with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    source = root / 'entry.html'
    html = Path(sys.argv[1]).read_text().replace('http://localhost:4000', 'https://hiki-pedia.github.io')
    source.write_text(html.replace('</head>', '<meta name="robots" content="noindex,nofollow"></head>'))
    subprocess.run(['npx', '--yes', '--package=staticrypt@3.5.4', 'staticrypt', str(source), '-d', str(root / 'encrypted'), '--config', 'false', '--short', '--remember', 'false', '--template-title', 'Career Log · 첫 번째 취업 기록', '--template-instructions', '개인적인 취업 준비 기록입니다. 비밀번호를 입력해 주세요.', '--template-button', '기록 읽기', '--template-placeholder', '비밀번호', '--template-error', '비밀번호가 맞지 않습니다.', '--template-color-primary', '#347d85', '--template-color-secondary', '#f3f7f6'], check=True)
    encrypted = (root / 'encrypted/entry.html').read_text().replace('</head>', '<meta name="robots" content="noindex,nofollow"></head>')
    target = Path(__file__).resolve().parent.parent / '_pages/career-entry.html'
    target.write_text('---\nlayout: null\ntitle: "첫 번째 취업 기록"\npermalink: /career-log/career-log-01/\nsearch: false\nsitemap: false\n---\n{% raw %}\n' + encrypted + '\n{% endraw %}\n')
