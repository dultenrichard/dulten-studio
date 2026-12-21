#!/usr/bin/env python3
"""Read-only Studio SEO audit and draft sitemap. No writes, indexing or deployment."""
import argparse
import json
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit, urljoin, unquote
from xml.etree import ElementTree as ET

PREVIEW = "https://dultenrichard.github.io/dulten-studio/"
PERSON_URL = "https://dultenrichard.github.io/dultenrichard/"
PERSON_ID = PERSON_URL + "#person"
PERSON_NAME = "Dulten Richard"
# A proposed first-wave sitemap, NOT an authorization to index these pages.
CANDIDATES = (
    "index.html", "experience.html", "projects.html", "opportunities.html",
    "perspectives.html", "press.html", "speaking.html",
    "cadet-leadership.html", "leadership-without-title.html",
    "bring-back-cadets-lessons.html", "accessible-institutions.html",
    "nothingness.html",
)
REVIEW = (
    "media-kit/index.html", "interests/art.html", "interests/body-mind.html",
    "interests/exploration.html", "interests/music.html", "interests/nature.html",
    "interests/philosophy.html", "interests/politics.html", "interests/rugby.html",
)
UTILITY = ("404.html", "legal.html", "newsletter.html", "shop.html")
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
        self.og_image_alt = []
        self.og_title = []
        self.og_description = []
        self.jsonld = []
        self.anchor_links = []
        self.redirect = False
        self.in_title = self.in_schema = False
        self.buf = []
        self.feed(raw)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self.in_title = True
        elif tag == "a" and a.get("href"):
            self.anchor_links.append(a["href"])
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
            elif prop == "og:image:alt":
                self.og_image_alt.append(value)
            elif prop == "og:title":
                self.og_title.append(value)
            elif prop == "og:description":
                self.og_description.append(value)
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
    # Directory entrypoints canonicalize to their trailing-slash URL.
    return urljoin(base, file[:-len("index.html")] if file.endswith("/index.html")
                   or file == "index.html" else file)

def normalized_base(raw):
    split = urlsplit(raw)
    if (split.scheme != "https" or not split.hostname or split.username or
            split.password or split.query or split.fragment or split.port):
        raise ValueError("base must be an HTTPS site URL without query, fragment or credentials")
    if "dulten-studio" in split.path.lower() or split.hostname.lower().startswith(("staging.", "preview.")):
        raise ValueError("preview URLs are not valid proposed production sitemap bases")
    return raw.rstrip("/") + "/"

def collect(root):
    pages = {}
    for f in sorted(root.rglob("*.html")):
        rel = f.relative_to(root)
        if any(s.startswith(".") or s == "node_modules" for s in rel.parts):
            continue
        pages[rel.as_posix()] = Page(f.read_text(encoding="utf-8"))
    return pages

def classification(file, page):
    if file in CANDIDATES:
        return "proposed-core"
    if file in REVIEW:
        return "editorial-review"
    if ALIAS_RE.fullmatch(file) or page.redirect:
        return "redirect-alias"
    if file in UTILITY:
        return "utility"
    return "unclassified-review"

def local_route_from_url(base, href, pages):
    target = urlsplit(urljoin(base, href))
    preview = urlsplit(PREVIEW)
    if target.scheme != preview.scheme or target.netloc != preview.netloc:
        return None
    if not target.path.startswith(preview.path):
        return None
    rel = unquote(target.path[len(preview.path):])
    if not rel or rel.endswith("/"):
        rel += "index.html"
    return rel if rel in pages else None

def link_graph(pages):
    inbound = defaultdict(set)
    for file, page in pages.items():
        if page.redirect:
            continue
        for href in page.anchor_links:
            dest = local_route_from_url(canonical(PREVIEW, file), href, pages)
            if dest and dest != file:
                inbound[dest].add(file)
    return inbound

def nodes(value):
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from nodes(child)
    elif isinstance(value, list):
        for child in value:
            yield from nodes(child)

def audit(pages, root):
    errors, warnings = [], []
    titles, descriptions = {}, {}
    inbound = link_graph(pages)
    for file in CANDIDATES:
        if file not in pages:
            errors.append(f"{file}: proposed core page missing")
    for file in REVIEW:
        if file not in pages:
            warnings.append(f"{file}: known editorial-review route missing")
    for file, p in pages.items():
        if not {"noindex", "nofollow"}.issubset(p.robots):
            errors.append(f"{file}: missing preview noindex,nofollow")
        if {"index", "follow", "all"}.intersection(p.robots):
            errors.append(f"{file}: conflicting robots directive")
        kind = classification(file, p)
        if kind == "unclassified-review":
            warnings.append(f"{file}: unclassified route (keep excluded from draft sitemap until review)")
        if ALIAS_RE.fullmatch(file) and not p.redirect:
            warnings.append(f"{file}: previously known alias is no longer a refresh redirect; review migration")
        if p.redirect and kind in ("proposed-core", "editorial-review"):
            errors.append(f"{file}: content candidate is a redirect")

        expected = canonical(PREVIEW, file)
        entity_mismatch = False
        for i, js in enumerate(p.jsonld, 1):
            try:
                data = json.loads(js)
            except json.JSONDecodeError as e:
                errors.append(f"{file}: invalid JSON-LD block {i}: {e}")
                continue
            for node in nodes(data):
                types = node.get("@type", [])
                if isinstance(types, str):
                    types = [types]
                elif not isinstance(types, list):
                    types = []
                if "Person" in types and node.get("name") == PERSON_NAME:
                    if node.get("@id") != PERSON_ID or node.get("url", PERSON_URL) != PERSON_URL:
                        entity_mismatch = True
                if any(t in types for t in ("WebPage", "ProfilePage", "CollectionPage")) and node is data:
                    if node.get("url", expected) != expected:
                        warnings.append(f"{file}: page-level JSON-LD URL differs from canonical")
                if "Article" in types and node is data:
                    main = node.get("mainEntityOfPage")
                    if isinstance(main, dict):
                        main = main.get("@id", main.get("url"))
                    if main != expected:
                        warnings.append(f"{file}: Article mainEntityOfPage differs from canonical")
        if entity_mismatch:
            warnings.append(f"{file}: named author/about Person does not use the shared public Person ID/URL")

        if p.redirect:
            continue

        # Existing core release checks remain mandatory. New checks on the wider
        # preview surface are advisory; staged metadata issues do not block CI.
        critical = errors if kind == "proposed-core" else warnings
        if p.canonical != [expected]:
            critical.append(f"{file}: expected exactly one preview canonical {expected}")
        if p.og_url != [expected]:
            critical.append(f"{file}: expected one matching og:url")
        title = p.title.strip().lower()
        if not title:
            critical.append(f"{file}: missing title")
        elif title in titles:
            critical.append(f"{file}: duplicates title on {titles[title]}")
        else:
            titles[title] = file
        if len(p.desc) != 1 or not p.desc[0].strip():
            critical.append(f"{file}: expected one nonempty description")
        else:
            description = p.desc[0].strip().lower()
            if description in descriptions:
                warnings.append(f"{file}: duplicates description on {descriptions[description]}")
            else:
                descriptions[description] = file
        if not p.jsonld and file != "404.html":
            warnings.append(f"{file}: JSON-LD missing")
        if len(p.og_title) != 1 or not p.og_title[0].strip():
            warnings.append(f"{file}: expected one nonempty social title")
        if len(p.og_description) != 1 or not p.og_description[0].strip():
            warnings.append(f"{file}: expected one nonempty social description")
        if not p.og_image:
            if kind in ("proposed-core", "editorial-review"):
                warnings.append(f"{file}: social image missing")
        else:
            if any(not value.startswith(PREVIEW) for value in p.og_image):
                warnings.append(f"{file}: social image is not hosted on the preview base")
            if not any(alt.strip() for alt in p.og_image_alt):
                warnings.append(f"{file}: social image alt missing")
        if kind in ("proposed-core", "editorial-review") and file != "index.html" and not inbound[file]:
            warnings.append(f"{file}: no inbound internal HTML anchor link found")
    if (root / "sitemap.xml").exists():
        errors.append("sitemap.xml exists in Studio: no public preview sitemap is permitted")
    robots = root / "robots.txt"
    if robots.exists():
        for line in robots.read_text(encoding="utf-8").splitlines():
            if line.strip().lower().startswith("sitemap:"):
                errors.append("Studio robots.txt contains a Sitemap declaration")
    return errors, warnings, inbound

def draft_sitemap(base):
    namespace = "http://www.sitemaps.org/schemas/sitemap/0.9"
    ET.register_namespace("", namespace)
    urlset = ET.Element(f"{{{namespace}}}urlset")
    for file in CANDIDATES:
        entry = ET.SubElement(urlset, f"{{{namespace}}}url")
        ET.SubElement(entry, f"{{{namespace}}}loc").text = canonical(base, file)
    # No fake update dates or priority / change-frequency signals.
    ET.indent(urlset, space="  ")
    return ET.tostring(urlset, encoding="unicode", xml_declaration=True)

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1],
                    help="Studio checkout root (defaults to repository root)")
    mode = ap.add_mutually_exclusive_group()
    mode.add_argument("--draft-sitemap", metavar="PRODUCTION_BASE",
                      help="Print proposed future sitemap to stdout; never writes or deploys")
    mode.add_argument("--route-report", action="store_true",
                      help="Print route classification and count of distinct linking HTML pages")
    args = ap.parse_args()
    pages = collect(args.root)
    errors, warnings, inbound = audit(pages, args.root)
    for warning in warnings:
        print("WARNING:", warning, file=sys.stderr)
    for error in errors:
        print("ERROR:", error, file=sys.stderr)
    print(f"Audited {len(pages)} HTML pages; {len(CANDIDATES)} proposed public pages; "
          f"{len(errors)} errors, {len(warnings)} warnings", file=sys.stderr)
    if args.route_report:
        print("route\tclassification\tinbound_html_pages")
        for file, page in pages.items():
            print(file, classification(file, page), len(inbound[file]), sep="\t")
    if errors:
        return 1
    if args.draft_sitemap:
        try:
            base = normalized_base(args.draft_sitemap)
        except ValueError as e:
            print("ERROR:", e, file=sys.stderr)
            return 1
        print(draft_sitemap(base))
    return 0

if __name__ == "__main__":
    sys.exit(main())
