#!/usr/bin/env python3
"""Read-only SEO audit and proposed production sitemap; never changes files."""
import argparse
import json
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit, urljoin
from xml.etree import ElementTree as ET

PREVIEW = "https://dultenrichard.github.io/dulten-studio/"
# Editorial allowlist, not a generic scan for anything indexable.
CANDIDATES = (
    "index.html", "experience.html", "projects.html", "opportunities.html",
    "perspectives.html", "press.html", "speaking.html",
    "cadet-leadership.html", "leadership-without-title.html",
    "bring-back-cadets-lessons.html", "accessible-institutions.html",
    "nothingness.html",
)
# These permanently remain excluded or require separately approved content.
ALIAS_RE = re.compile(r"^(20(?:19|2[0-6])\.html|editorial\.html|media\.html|collection/index\.html)$")

class Page(HTMLParser):
    def __init__(self, raw):
        super().__init__(convert_charrefs=True)
        self.title = ""
        self.desc = []
        self.robots = []
        self.canonical = []
        self.og_url = []
        self.og_image = []
        self.jsonld = []
        self.redirect = False
        self.in_title = self.in_schema = False
        self.buf = []
        self.feed(raw)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self.in_title = True
        elif tag == "meta":
            name, prop = (a.get("name") or "").lower(), (a.get("property") or "").lower()
            value = a.get("content") or ""
            if name == "description":
                self.desc.append(value)
            elif name == "robots":
                self.robots.extend(re.split(r"[,\s]+", value.strip().lower()))
            if prop == "og:url":
                self.og_url.append(value)
            elif prop == "og:image":
                self.og_image.append(value)
            if (a.get("http-equiv") or "").lower() == "refresh":
                self.redirect = True
        elif tag == "link" and "canonical" in (a.get("rel") or "").lower().split():
            self.canonical.append(a.get("href") or "")
        elif tag == "script" and (a.get("type") or "").lower() == "application/ld+json":
            self.in_schema, self.buf = True, []

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.in_schema:
            self.buf.append(data)

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        elif tag == "script" and self.in_schema:
            self.jsonld.append("".join(self.buf))
            self.in_schema = False

def canonical(base, file):
    return urljoin(base, "" if file == "index.html" else file)

def normalized_base(raw):
    split = urlsplit(raw)
    if (split.scheme != "https" or not split.hostname or split.username or
            split.password or split.query or split.fragment or split.port):
        raise ValueError("base must be an HTTPS site URL without query, fragment or credentials")
    base = raw.rstrip("/") + "/"
    if "dulten-studio" in split.path.lower() or split.hostname.lower().startswith(("staging.", "preview.")):
        raise ValueError("preview URLs are not valid proposed production sitemap bases")
    return base

def collect(root):
    pages = {}
    for f in sorted(root.rglob("*.html")):
        rel = f.relative_to(root)
        if any(s.startswith(".") or s == "node_modules" for s in rel.parts):
            continue
        pages[rel.as_posix()] = Page(f.read_text(encoding="utf-8"))
    return pages

def audit(pages, root):
    errors, warnings = [], []
    for file, p in pages.items():
        if "noindex" not in p.robots:
            errors.append(f"{file}: missing preview noindex")
        for i, js in enumerate(p.jsonld, 1):
            try:
                json.loads(js)
            except json.JSONDecodeError as e:
                errors.append(f"{file}: invalid JSON-LD block {i}: {e}")
        if ALIAS_RE.fullmatch(file) and not p.redirect:
            warnings.append(f"{file}: previously known alias is no longer a refresh redirect; review release mapping")
    titles, descriptions = set(), set()
    for file in CANDIDATES:
        p = pages.get(file)
        if p is None:
            errors.append(f"{file}: approved sitemap candidate missing")
            continue
        if p.redirect:
            errors.append(f"{file}: sitemap candidate is a redirect")
        expected = canonical(PREVIEW, file)
        if p.canonical != [expected]:
            errors.append(f"{file}: expected exactly one preview canonical {expected}")
        if p.og_url != [expected]:
            errors.append(f"{file}: expected one matching og:url")
        if not p.title.strip():
            errors.append(f"{file}: missing title")
        elif p.title.strip().lower() in titles:
            errors.append(f"{file}: duplicate title")
        else:
            titles.add(p.title.strip().lower())
        if len(p.desc) != 1 or not p.desc[0].strip():
            errors.append(f"{file}: expected one nonempty description")
        elif p.desc[0].strip().lower() in descriptions:
            warnings.append(f"{file}: duplicate description; write a page-specific description before release")
        else:
            descriptions.add(p.desc[0].strip().lower())
        if not p.og_image:
            warnings.append(f"{file}: social image missing")
        elif any(not value.startswith(PREVIEW) for value in p.og_image):
            warnings.append(f"{file}: social image is not hosted on the preview base")
        if not p.jsonld:
            warnings.append(f"{file}: JSON-LD missing")
    if (root / "sitemap.xml").exists():
        errors.append("sitemap.xml exists in Studio: no public preview sitemap is permitted")
    robots = root / "robots.txt"
    if robots.exists():
        for line in robots.read_text(encoding="utf-8").splitlines():
            if line.strip().lower().startswith("sitemap:"):
                errors.append("Studio robots.txt contains a Sitemap declaration")
    return errors, warnings

def draft_sitemap(pages, base):
    namespace = "http://www.sitemaps.org/schemas/sitemap/0.9"
    ET.register_namespace("", namespace)
    urlset = ET.Element(f"{{{namespace}}}urlset")
    for file in CANDIDATES:
        # audit() above must have confirmed that the source is a canonical HTML page.
        entry = ET.SubElement(urlset, f"{{{namespace}}}url")
        ET.SubElement(entry, f"{{{namespace}}}loc").text = canonical(base, file)
    # No fake update dates or priority / change-frequency signals.
    ET.indent(urlset, space="  ")
    return ET.tostring(urlset, encoding="unicode", xml_declaration=True)

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1],
                    help="Studio checkout root (defaults to repository root)")
    ap.add_argument("--draft-sitemap", metavar="PRODUCTION_BASE",
                    help="Print proposed future sitemap to stdout; never writes or deploys")
    args = ap.parse_args()
    pages = collect(args.root)
    errors, warnings = audit(pages, args.root)
    for warning in warnings:
        print("WARNING:", warning, file=sys.stderr)
    for error in errors:
        print("ERROR:", error, file=sys.stderr)
    print(f"Audited {len(pages)} HTML pages; {len(CANDIDATES)} proposed public pages; "
          f"{len(errors)} errors, {len(warnings)} warnings", file=sys.stderr)
    if errors:
        return 1
    if args.draft_sitemap:
        try:
            base = normalized_base(args.draft_sitemap)
        except ValueError as e:
            print("ERROR:", e, file=sys.stderr)
            return 1
        print(draft_sitemap(pages, base))
    return 0

if __name__ == "__main__":
    sys.exit(main())
