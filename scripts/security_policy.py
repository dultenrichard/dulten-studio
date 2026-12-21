#!/usr/bin/env python3
"""Apply or verify Studio's static-document security baseline (explicit opt-in)."""
import argparse
from pathlib import Path
from html.parser import HTMLParser

CSP = ("default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
       "style-src-elem 'self'; style-src-attr 'unsafe-inline'; img-src 'self'; "
       "font-src 'self'; media-src 'self'; connect-src 'none'; object-src 'none'; "
       "frame-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'")
REFERRER = 'no-referrer'
META = (f'<meta http-equiv="Content-Security-Policy" content="{CSP}">'
        f'<meta name="referrer" content="{REFERRER}">')

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.head = False
        self.charset = []
        self.csp = []
        self.referrer = []
        self.loads = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'head':
            self.head = True
        elif tag == 'body':
            self.head = False
        if not self.head:
            return
        pos = self.getpos()
        raw = self.get_starttag_text()
        if tag == 'meta':
            if 'charset' in a:
                self.charset.append((pos, raw))
            if (a.get('http-equiv') or '').lower() == 'content-security-policy':
                self.csp.append((pos, a.get('content')))
            if ((a.get('name') or '').lower() == 'referrer' or
                    (a.get('http-equiv') or '').lower() == 'referrer-policy'):
                self.referrer.append((pos, a.get('content')))
        if tag in {'script', 'link', 'style', 'base'}:
            self.loads.append(pos)

    def handle_endtag(self, tag):
        if tag == 'head':
            self.head = False


def inspect(text):
    page = Page()
    page.feed(text)
    page.close()
    if len(page.charset) != 1:
        raise ValueError('expected a single charset declaration in head')
    charset_pos, charset_raw = page.charset[0]
    if page.loads and min(page.loads) <= charset_pos:
        raise ValueError('move charset earlier than head resources')
    if page.csp or page.referrer:
        if (len(page.csp) == len(page.referrer) == 1 and
                page.csp[0][1] == CSP and page.referrer[0][1] == REFERRER and
                (not page.loads or max(page.csp[0][0], page.referrer[0][0]) < min(page.loads))):
            return text, False
        raise ValueError('existing security policy differs, is duplicated, or is too late; review manually')
    lines = text.splitlines(keepends=True)
    line, col = charset_pos
    end = sum(map(len, lines[:line - 1])) + col + len(charset_raw)
    if len(text[:end].encode('utf-8')) > 1024:
        raise ValueError('charset must fit within first 1024 bytes')
    return text[:end] + '\n' + META + '\n' + text[end:], True


def self_test():
    raw = '<!doctype html><html><head><meta charset="utf-8"><script src="site.js"></script></head><body></body></html>'
    patched, changed = inspect(raw)
    assert changed and META in patched and patched.index(META) < patched.index('<script')
    assert inspect(patched) == (patched, False)
    try:
        inspect(raw.replace('<script', '<meta name="referrer" content="unsafe-url"><script'))
    except ValueError:
        pass
    else:
        raise AssertionError('must reject competing policy')
    print('Security policy self-test passed.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1], help='Studio checkout root')
    parser.add_argument('--apply', action='store_true', help='insert baseline only into pages lacking policy (no edits by default)')
    parser.add_argument('--self-test', action='store_true')
    parser.add_argument('--print-meta', action='store_true', help='print the policy tags without modifying files')
    args = parser.parse_args()
    if args.print_meta:
        print(META)
        return
    if args.self_test:
        self_test()
        return
    pages = sorted(f for f in args.root.rglob('*.html') if not any(part in {'.git', 'node_modules', 'test-results', 'playwright-report', '_site'} for part in f.relative_to(args.root).parts))
    if not pages:
        raise SystemExit('No HTML pages found; aborting.')
    updates, errors = [], []
    for f in pages:
        try:
            patched, changed = inspect(f.read_text(encoding='utf-8'))
            if changed:
                updates.append((f, patched))
        except (OSError, UnicodeError, ValueError) as e:
            errors.append(f'{f.relative_to(args.root)}: {e}')
    if errors:
        raise SystemExit('\n'.join(errors) + '\nNo files changed.')
    if args.apply:
        for f, patched in updates:
            f.write_text(patched, encoding='utf-8')
        print(f'Applied baseline to {len(updates)} of {len(pages)} HTML files.')
    elif updates:
        raise SystemExit(f'{len(updates)} of {len(pages)} HTML files need policy; run with --apply after approval.')
    else:
        print(f'Security baseline verified in all {len(pages)} HTML files.')

if __name__ == '__main__':
    main()
