#!/usr/bin/env python3
"""Offline regression check for Studio's intentionally tracker-free preview.

The check is deliberately conservative. It examines published HTML, inline JS
and directly referenced local scripts, never contacts a network, and does not
certify privacy or replace browser network inspection. Run from a Studio clone:
  python3 scripts/analytics_preview_guard.py
  python3 scripts/analytics_preview_guard.py --self-test
"""
from argparse import ArgumentParser
from html.parser import HTMLParser
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import unquote, urlsplit
import re

BLOCKED = re.compile(
    r"google-analytics\.com|googletagmanager\.com|analytics\.google\.com|"
    r"cloudflareinsights\.com|plausible\.io|umami\.is|"
    r"clarity\.ms|hotjar\.com|mixpanel\.com|segment\.(?:com|io)|"
    r"connect\.facebook\.net|facebook\.com/tr|matomo\.cloud",
    re.I,
)
NETWORK_JS = re.compile(
    r"\b(?:gtag|fbq|ga|plausible|clarity|fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\s*\("
    r"|\bumami\s*(?:\?\.|\.)|\bdataLayer\b",
    re.I,
)
NOOP = re.compile(r"\bconst\s+track\s*=\s*\(\)\s*=>\s*\{\s*\}\s*;")
EXCLUDED = {".git", "node_modules"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.sources = []
        self.automatic_resources = []
        self.inline_scripts = []
        self.collect_script = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "script":
            # Non-executable JSON-LD is not telemetry.
            kind = (a.get("type") or "").strip().lower()
            self.collect_script = not a.get("src") and kind in {
                "", "module", "text/javascript", "application/javascript"
            }
            if a.get("src"):
                self.sources.append(a["src"])
        if tag in {"iframe", "img", "source", "embed", "object", "audio", "video"}:
            self.automatic_resources.extend(
                a.get(k) or "" for k in ("src", "srcset", "data", "poster")
            )
        if tag == "link":
            rel = (a.get("rel") or "").lower().split()
            if set(rel) & {
                "preconnect", "dns-prefetch", "preload", "prefetch",
                "modulepreload", "stylesheet", "icon"
            }:
                self.automatic_resources.append(a.get("href") or "")

    def handle_data(self, data):
        if self.collect_script:
            self.inline_scripts.append(data)

    def handle_endtag(self, tag):
        if tag == "script":
            self.collect_script = False


def check(root):
    root = root.resolve()
    issues = []
    scripts = set()
    pages = [
        p for p in sorted(root.rglob("*.html"))
        if not (set(p.relative_to(root).parts) & EXCLUDED)
    ]
    if not pages:
        return ["No published HTML found; check the source directory."]

    for path in pages:
        rel = path.relative_to(root)
        parser = Page()
        parser.feed(path.read_text(encoding="utf-8"))
        for source in parser.sources:
            url = urlsplit(source)
            if url.scheme or url.netloc:
                issues.append(f"{rel}: external script: {source}")
                continue
            clean = unquote(url.path)
            if clean.startswith("/dulten-studio/"):
                dest = root / clean.removeprefix("/dulten-studio/")
            elif clean.startswith("/"):
                dest = root / clean.lstrip("/")
            else:
                dest = path.parent / clean
            dest = dest.resolve()
            if root not in dest.parents or not dest.is_file():
                issues.append(f"{rel}: unresolved or outside-root script: {source}")
            else:
                scripts.add(dest)
        for resource in parser.automatic_resources:
            if BLOCKED.search(resource):
                issues.append(f"{rel}: known analytics resource: {resource}")
        for body in parser.inline_scripts:
            if BLOCKED.search(body) or NETWORK_JS.search(body):
                issues.append(f"{rel}: inline network/analytics signature requires review")

    for path in sorted(scripts):
        rel = path.relative_to(root)
        source = path.read_text(encoding="utf-8")
        if BLOCKED.search(source) or NETWORK_JS.search(source):
            issues.append(f"{rel}: network/analytics signature requires review")
        if path.name == "site.js" and not NOOP.search(source):
            issues.append(f"{rel}: Studio's explicit no-op track hook is missing")
    return issues


def self_test():
    with TemporaryDirectory() as d:
        root = Path(d)
        page = root / "index.html"
        site = root / "site.js"
        clean = '<script src="site.js"></script><a href="https://plausible.io">Read more</a>'
        page.write_text(clean, encoding="utf-8")
        site.write_text('const track = () => {}; localStorage.getItem("appearance");', encoding="utf-8")
        assert check(root) == [], "normal link/local preference should pass"
        page.write_text(clean + '<script src="https://plausible.io/script.js"></script>', encoding="utf-8")
        assert any("external script" in line for line in check(root))
        page.write_text(clean + '<img src="https://google-analytics.com/pixel">', encoding="utf-8")
        assert any("known analytics resource" in line for line in check(root))
        page.write_text(clean + '<script>navigator.sendBeacon("/collect")</script>', encoding="utf-8")
        assert any("inline network" in line for line in check(root))
        page.write_text(clean, encoding="utf-8")
        site.write_text("const track = () => fetch('/collect');", encoding="utf-8")
        assert any("no-op" in line for line in check(root))
        assert any("network/analytics" in line for line in check(root))
        print("Analytics preview guard: 5 fixture scenarios passed.")


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return 0
    issues = check(args.root)
    if issues:
        print("\n".join(issues))
        return 1
    print("Analytics preview guard passed (static source only).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
