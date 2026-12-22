#!/usr/bin/env python3
"""Detect regressions in Studio identity, social metadata and source attribution.

This is a source check, not a claim that any search engine indexes Studio.
"""
from pathlib import Path
from html.parser import HTMLParser
from collections import defaultdict
import json
import sys
from seo_release_check import CANDIDATES, REVIEW, PREVIEW, PERSON_ID, PERSON_NAME, PERSON_URL, canonical, nodes

class Document(HTMLParser):
    def __init__(self, raw):
        super().__init__(convert_charrefs=True)
        self.meta = defaultdict(list)
        self.schemas, self.links, self.text = [], set(), []
        self.title = ""
        self.in_title = self.in_schema = self.in_body = False
        self.buf = []
        self.feed(raw)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta":
            key = a.get("name") or a.get("property")
            if key:
                self.meta[key].append(a.get("content", ""))
        elif tag == "script" and a.get("type") == "application/ld+json":
            self.in_schema = True
            self.buf = []
        elif tag == "title":
            self.in_title = True
        elif tag == "body":
            self.in_body = True
        elif tag == "a" and a.get("href"):
            self.links.add(a["href"])

    def handle_data(self, data):
        if self.in_schema:
            self.buf.append(data)
        elif self.in_title:
            self.title += data
        elif self.in_body:
            self.text.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.in_schema:
            self.schemas.append(json.loads("".join(self.buf)))
            self.in_schema = False
        elif tag == "title":
            self.in_title = False
        elif tag == "body":
            self.in_body = False

def check(root):
    errors = []
    def expect(test, message):
        if not test:
            errors.append(message)

    docs = {}
    for route in CANDIDATES + REVIEW:
        try:
            doc = Document((root / route).read_text(encoding="utf-8"))
        except (OSError, ValueError) as exc:
            errors.append(f"{route}: {exc}")
            continue
        docs[route] = doc
        url = canonical(PREVIEW, route)
        m = doc.meta
        for key, value in {
            "author": PERSON_NAME, "og:site_name": PERSON_NAME, "og:locale": "en_CA",
            "og:title": doc.title.strip(), "twitter:title": doc.title.strip(),
            "og:url": url,
        }.items():
            expect(m[key] == [value], f"{route}: {key} must be exactly {value!r}")
        for key, source in (("og:description", "description"), ("twitter:description", "description"),
                            ("twitter:image", "og:image"), ("twitter:image:alt", "og:image:alt")):
            expect(len(m[source]) == 1 and bool(m[source][0].strip()) and m[key] == m[source],
                   f"{route}: {key} must match one nonempty {source}")
        expected = 2 if route == "index.html" else 1
        expect(len(doc.schemas) == expected, f"{route}: conflicting/missing primary JSON-LD")
        if not doc.schemas:
            continue
        page = doc.schemas[0]
        expect(page.get("url") == url and page.get("inLanguage") == "en-CA", f"{route}: schema URL/language mismatch")
        expect(page.get("description") in m["description"], f"{route}: schema description must match page description")
        expect(page.get("isPartOf") == {"@id": PREVIEW + "#website"}, f"{route}: schema must reference the shared WebSite")
        entity_nodes = [node for schema in doc.schemas for node in nodes(schema)
                        if node.get("@type") == "Person" and node.get("name") == PERSON_NAME]
        expect(bool(entity_nodes), f"{route}: missing named Person/author reference")
        for person in entity_nodes:
            expect(person.get("@id") == PERSON_ID and person.get("url") == PERSON_URL, f"{route}: identity mismatch")
        if page.get("@type") == "Article":
            expect(page.get("@id") == url + "#article" and page.get("mainEntityOfPage") == url,
                   f"{route}: article identifier / canonical mismatch")
            expect(page.get("author", {}).get("@id") == PERSON_ID, f"{route}: missing author ID")
        elif route != "index.html":
            expect(page.get("@id") == url + "#page", f"{route}: stable page identifier missing")

    home_same_as = []
    if "index.html" in docs and len(docs["index.html"].schemas) == 2:
        home = docs["index.html"]
        profile, site = home.schemas
        identity = profile.get("mainEntity", {})
        expect(profile.get("@type") == "ProfilePage" and identity.get("@id") == PERSON_ID,
               "Home: ProfilePage must describe Dulten Richard")
        expect(site.get("@type") == "WebSite" and site.get("@id") == PREVIEW + "#website" and
               site.get("name") == PERSON_NAME and site.get("url") == PREVIEW and
               site.get("publisher", {}).get("@id") == PERSON_ID, "Home: incorrect WebSite identity")
        expect(identity.get("alternateName") == ["Dulten"] and site.get("alternateName") == "Dulten",
               "Home: public short name missing")
        home_same_as = identity.get("sameAs", [])
        for link in home_same_as:
            expect(link in home.links, f"Home: social identity must have a corresponding visible link: {link}")
        expect(len(identity.get("sameAs", [])) >= 2, "Home: missing established social profiles")
        text = " ".join(home.text)
        for fact in ("Canadian student", "entrepreneur", "Bring Back Cadets", "2026"):
            expect(fact in text, f"Home: key visible identity detail missing: {fact}")
        expect("press.html#biography" in home.links, "Home: biography link missing")
        for identity_link in ("https://www.youtube.com/@DultenRichard", "https://dult3n.link/"):
            expect(identity_link in home_same_as and identity_link in home.links,
                   f"Home: verified public identity link missing: {identity_link}")
        for destination in ("opportunities.html#business", "speaking.html", "opportunities.html#collaboration"):
            expect(destination in home.links, f"Home: missing discovery journey: {destination}")

    if "projects.html" in docs:
        project = docs["projects.html"]
        for destination in ("perspectives.html", "https://www.youtube.com/@DultenRichard",
                            "opportunities.html#business", "opportunities.html#collaboration"):
            expect(destination in project.links, f"Projects: missing evidence or collaboration link: {destination}")
    if "opportunities.html" in docs and docs["opportunities.html"].schemas:
        opp = docs["opportunities.html"]
        expect("#collaboration" in opp.links and "projects.html#creative" in opp.links,
               "Opportunities: creative collaboration needs a visible path to real projects")
        entries = opp.schemas[0].get("mainEntity", {}).get("itemListElement", [])
        expect(any(e.get("url") == PREVIEW + "opportunities.html#collaboration" for e in entries),
               "Opportunities: collaboration anchor missing from page structure")

    if "press.html" in docs and docs["press.html"].schemas:
        press = docs["press.html"]
        citations = press.schemas[0].get("citation", [])
        expect(len(citations) >= 2, "Press: insufficient existing source links")
        for source in citations:
            url = source.get("url", "")
            expect(url in press.links, f"Press: citation must have a visible source link: {url}")
            expect(url not in home_same_as,
                   "Press: reporting must not be treated as an identity profile")

    print(f"Checked identity and AI-source readiness on {len(docs)} content pages; {len(errors)} errors")
    for error in errors:
        print("ERROR:", error, file=sys.stderr)
    return 1 if errors else 0

if __name__ == "__main__":
    sys.exit(check(Path(__file__).resolve().parents[1]))
