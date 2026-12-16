"""Read-only SEO audit. From the checkout root, run python3 scripts/audit.py [--live URL]."""

import argparse
from collections import Counter, defaultdict, deque
from html.parser import HTMLParser
import json
import os
import sys
from pathlib import Path
import re
import time
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urljoin, urlsplit
from urllib.request import build_opener, HTTPRedirectHandler, Request
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree as ET

ROOT = Path("public")
BASE = "https://knxjd2025.github.io/yourcommercialroofingexperts/"
# An explicit host list prevents links in downloaded HTML from directing the
# audit to private services. The two dialog routes are handled by app.js.
SOURCES = {"www.energy.gov", "www.epa.gov", "www.osha.gov", "www.ready.gov",
           "www.sba.gov", "www.weather.gov", "www.usa.gov", "sam.gov", "www.ncei.noaa.gov",
           "localcommercialroofing.org", "www.localcommercialroofing.org",
           "theroofingmanual.com", "www.theroofingmanual.com",
           "the-roofers-edge.com", "www.the-roofers-edge.com"}
ON_DEMAND = ("search-index.js", "vendor/pdf.min.mjs", "vendor/pdf.worker.min.mjs")
DIALOGS = {"search", "saved"}
MAX_REQUESTS = 620  # City and state pages, guides and shared assets.
MAX_EXTERNAL = 40
MAX_SIZE = 6 * 1024 * 1024


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


class Page(HTMLParser):
    def __init__(self, content):
        super().__init__()
        self.meta = {}
        self.language = ""
        self.ids = set()
        self.duplicates = set()
        self.canonicals = []
        self.links = []
        self.text = defaultdict(list)
        self.capture = None
        self.missing_alt = 0
        self.headings = []
        self.feed(content)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = {key: val or "" for key, val in attrs}
        if tag == "html":
            self.language = a.get("lang", "")
        if tag == "meta":
            key = a.get("name", a.get("property", "")).lower()
            self.meta.setdefault(key, []).append(a.get("content", "").strip())
        if "id" in a:
            if a["id"] in self.ids:
                self.duplicates.add(a["id"])
            self.ids.add(a["id"])
        if tag == "title" or re.fullmatch("h[1-6]", tag) or (
                tag == "script" and a.get("type") == "application/ld+json"):
            if tag.startswith("h"):
                self.headings.append(int(tag[1]))
            self.capture = tag
            self.text[tag].append("")
        if tag == "img" and "alt" not in a:
            self.missing_alt += 1
        if tag == "link" and "canonical" in a.get("rel", "").split():
            self.canonicals.append(a.get("href"))
        elif tag in {"a", "link", "use"} and "href" in a:
            self.links.append((tag, a["href"]))
        if "src" in a:
            self.links.append((tag, a["src"]))

    def handle_data(self, data):
        if self.capture:
            self.text[self.capture][-1] += data

    def handle_endtag(self, tag):
        if self.capture == tag:
            self.capture = None


def fetch(url, external=False, redirects=0):
    # URLs come only from the local file manifest or from the source allowlist.
    time.sleep(0.25)
    req = Request(url, method="GET",
                  headers={"User-Agent": "RoofGuideLinkAudit/1.0"})
    try:
        with build_opener(NoRedirect()).open(req, timeout=8) as response:
            if response.status != 200:
                raise ValueError(f"HTTP {response.status}")
            # A number of public agencies do not implement HEAD consistently.
            data = response.read(512 if external else MAX_SIZE + 1)
            if external and not data:
                raise ValueError("empty response")
            if len(data) > MAX_SIZE:
                raise ValueError("response over size limit")
            headers = ",".join(response.headers.get_all("X-Robots-Tag", []))
            return data, headers, response.headers.get_content_type()
    except HTTPError as exc:
        if external and redirects < 3 and exc.code in (301, 302, 303, 307, 308):
            target = urlsplit(urljoin(url, exc.headers.get("Location", "")))
            if target.scheme == "https" and target.netloc in SOURCES and not target.query:
                exc.close()
                return fetch(target._replace(fragment="").geturl(), True, redirects+1)
        raise ValueError(f"HTTP {exc.code}") from exc
    except (OSError, URLError) as exc:
        raise ValueError("connection unavailable") from exc


def schema_images(value):
    if isinstance(value, list):
        for child in value:
            yield from schema_images(child)
    elif isinstance(value, dict):
        yield value.get("contentUrl") or value.get("url")
    else:
        yield value


class Audit:
    def __init__(self, live):
        self.live = live
        self.errors = defaultdict(set)
        self.warnings = defaultdict(set)
        self.documents = {}
        self.files = {p.name for p in ROOT.iterdir() if p.is_file() and not p.is_symlink()}
        self.pages = {f for f in self.files if f.endswith(".html") and f != "404.html"}
        self.ids = {}
        self.graph = defaultdict(set)
        self.external = set()
        self.checked = 0
        self.requests = 0
        self.fragments = 0
        self.seen = defaultdict(dict)
        self.depth = {}

    def read(self, name):
        if name in self.documents:
            return self.documents[name]
        data = b""
        try:
            expected = (ROOT / name).read_bytes()
            data = expected
            if self.live:
                if self.requests >= MAX_REQUESTS:
                    raise ValueError("request limit exceeded")
                self.requests += 1
                url = BASE if name == "index.html" else BASE + name
                data, headers, mime = fetch(url)
                if data != expected:
                    # Distinguish deployment propagation from persistent mismatches.
                    self.requests += 1
                    data, headers, mime = fetch(url + "?audit=" + str(int(time.time())))
                if name.endswith((".js", ".mjs")) and mime not in ("text/javascript", "application/javascript"):
                    self.errors["Non-JavaScript content type"].add(name)
                if name in self.pages and re.search(r"\b(noindex|none)\b", headers, re.I):
                    self.errors["X-Robots-Tag excludes page"].add(name)
                if data != expected:
                    self.warnings["Published bytes differ from local file"].add(name)
            if not data:
                self.errors["Empty file"].add(name)
        except (OSError, ValueError) as exc:
            self.errors[str(exc) if isinstance(exc, ValueError) else "Unreadable file"].add(name)
            data = b""
        self.documents[name] = data
        return data

    def check_link(self, source, tag, href):
        if not href:
            self.errors["Empty URL"].add(source)
            return
        try:
            url = urlsplit(urljoin(BASE + source, href))
        except ValueError:
            self.errors["Malformed link"].add(source)
            return
        if tag == "image" and (not href.startswith(BASE)
                               or not url.path.lower().endswith((".jpg", ".png", ".webp", ".jpeg", ".avif"))):
            self.errors["Invalid metadata image URL"].add(source)
            return
        if url.scheme in {"mailto", "tel", "data"}:
            return
        if url.netloc != urlsplit(BASE).netloc:
            if url.scheme == "https" and url.netloc in SOURCES and not url.query:
                self.external.add(url._replace(fragment="").geturl())
            elif tag == "image":
                self.errors["Unexpected off-site metadata image"].add(source)
            return
        if not url.path.startswith(urlsplit(BASE).path) or url.scheme != "https":
            self.errors["Internal link outside project"].add(source)
            return
        name = unquote(url.path[len(urlsplit(BASE).path):]) or "index.html"
        if name not in self.files:
            self.errors["Missing internal destination"].add(f"{source} → {name}")
            return
        if tag == "a" and name in self.pages and name != source:
            self.graph[source].add(name)
        if name not in self.pages:
            data = self.read(name)
            if name.endswith(".svg") and name not in self.ids:
                try:
                    self.ids[name] = {e.get("id") for e in ET.fromstring(data).iter()}
                except ET.ParseError:
                    self.errors["Invalid SVG"].add(name)
        if url.fragment and not (href.startswith("#") and url.fragment in DIALOGS):
            self.fragments += 1
            if unquote(url.fragment) not in self.ids.get(name, set()):
                self.errors["Unknown fragment"].add(f"{source} → {name}#{url.fragment}")

    def check_page(self, name, page, robot):
        url = BASE if name == "index.html" else BASE + name
        for field, entries, limit in (("title", page.text["title"], 65),
                                      ("description", page.meta.get("description", []), 165),
                                      ("h1", page.text["h1"], None)):
            if len(entries) != 1 or not entries[0].strip():
                self.errors[f"Expected one nonempty {field}"].add(name)
                continue
            value = " ".join(entries[0].split())
            if limit and len(value) > limit:
                self.warnings[f"{field.capitalize()} over {limit} characters"].add(name)
            previous = self.seen[field].setdefault(value.casefold(), name)
            if previous != name:
                target = self.warnings if field == "h1" else self.errors
                target[f"Duplicate {field}"].update([previous, name])
        if page.duplicates:
            self.errors["Duplicate element IDs"].add(name)
        if page.missing_alt:
            self.errors["Missing alt attribute"].add(name)
        if page.language.lower() not in {"en", "en-us"}:
            self.errors["Missing or unexpected page language"].add(name)
        if any(b > a + 1 for a, b in zip([0] + page.headings, page.headings)):
            self.warnings["Skipped heading level"].add(name)
        if page.canonicals != [url]:
            self.errors["Incorrect or duplicate canonical"].add(name)
        for key in ["robots", "googlebot", "bingbot"]:
            for value in page.meta.get(key, []):
                if re.search(r"\b(noindex|none|nofollow)\b", value, re.I):
                    self.errors["Restrictive meta robots"].add(name)
        if not robot.can_fetch("Googlebot", url):
            self.errors["Disallowed in project robots.txt"].add(name)
        if page.meta.get("og:url") != [url]:
            self.errors["Incorrect Open Graph URL"].add(name)
        for key in ("og:title", "og:type", "og:description", "og:image"):
            if not any(page.meta.get(key, [])):
                self.errors[f"Missing {key}"].add(name)
        for image in page.meta.get("og:image", []):
            self.check_link(name, "image", image)
        try:
            scripts = [json.loads(body) for body in page.text["script"]]
            data = scripts[0]
            primary = data["@graph"][0]
            if primary["url"] != url or not primary["@type"] or not data["@context"]:
                raise ValueError
            if primary["@type"] in ("Article", "BlogPosting") and not primary.get("image"):
                self.errors["Missing article schema image"].add(name)
            for item in data["@graph"]:
                for image in schema_images(item.get("image", [])):
                    self.check_link(name, "image", image)
        except (ValueError, TypeError, KeyError, IndexError, AttributeError):
            self.errors["Missing or invalid JSON-LD or schema URL"].add(name)
        for tag, href in page.links:
            self.check_link(name, tag, href)

    def run(self):
        if "index.html" not in self.pages:
            self.errors["Missing homepage"].add("index.html")
        for name in ON_DEMAND:
            self.read(name)
        xml = self.read("sitemap.xml")
        if not xml:
            return
        try:
            sm = ET.fromstring(xml)
        except ET.ParseError:
            self.errors["Invalid XML"].add("sitemap.xml")
            return
        entries = [el.text or "" for el in sm.findall("./{*}url/{*}loc")]
        expected = {BASE if name == "index.html" else BASE + name for name in self.pages}
        if set(entries) != expected or len(entries) != len(expected):
            self.errors["Sitemap differs from local page set or contains duplicates"].add("sitemap.xml")
        robots = self.read("robots.txt").decode(errors="replace")
        robot = RobotFileParser()
        robot.parse(robots.splitlines())
        if BASE + "sitemap.xml" not in (robot.site_maps() or []):
            self.errors["Missing sitemap declaration"].add("robots.txt")
        parsed = {}
        for name in sorted(self.pages):
            page = Page(self.read(name).decode(errors="replace"))
            self.ids[name] = page.ids
            parsed[name] = page
        for name, page in parsed.items():
            self.check_page(name, page, robot)
        for name in sorted(self.files):
            if name.endswith(".css"):
                css = self.read(name).decode(errors="replace")
                for href in re.findall(r'url\(([^)]+)\)', css):
                    self.check_link(name, "css", href.strip(" \"'"))
        self.depth = {"index.html": 0}
        queue = deque(self.depth)
        while queue:
            name = queue.popleft()
            for dest in self.graph[name]:
                if dest not in self.depth:
                    self.depth[dest] = self.depth[name] + 1
                    queue.append(dest)
        inbound = set().union(*self.graph.values())
        for name in self.pages:
            if name not in self.depth:
                self.errors["Unreachable from homepage"].add(name)
            elif self.depth[name] > 3:
                self.warnings["More than three clicks from home"].add(name)
            if name != "index.html" and name not in inbound:
                self.errors["Orphan page"].add(name)
        if self.live:
            for url in sorted(self.external)[:MAX_EXTERNAL]:
                self.checked += 1
                try:
                    fetch(url, external=True)
                except ValueError as exc:
                    self.warnings[f"External source unconfirmed ({exc})"].add(url)

    def report(self):
        print("# Commercial roofing SEO audit\n")
        print(f"**{'FAIL' if self.errors else 'PASS'}** · {'Live' if self.live else 'Local'} · {BASE}\n")
        counts = Counter(self.depth.values())
        depth = ", ".join(f"{k} clicks ({v})" for k, v in sorted(counts.items()))
        print(f"- {len(self.pages)} expected pages, {len(self.depth)} reachable from home.")
        print(f"- {sum(map(len,self.graph.values()))} directed page links, {self.fragments} checked fragments.")
        print(f"- Crawl depth by page count: {depth or 'unavailable'}.")
        print(f"- {len(self.seen['title'])} unique titles and {len(self.seen['description'])} unique descriptions.")
        print("- Checks use project robots.txt only. Host-wide rules and JavaScript dialogs are outside scope.")
        if self.live:
            print(f"- {self.requests} project requests, {self.checked}/{len(self.external)} eligible external link checks.")
        for heading, issues in (("Errors", self.errors), ("Warnings", self.warnings)):
            print(f"\n## {heading} ({sum(map(len,issues.values()))})\n")
            for reason, affected in sorted(issues.items()):
                sample = ", ".join(sorted(affected)[:4])
                print(f"- {reason} ({len(affected)}) — {sample}{' …' if len(affected)>4 else ''}")
                if os.getenv("GITHUB_ACTIONS") == "true":
                    level = "error" if heading == "Errors" else "warning"
                    details = (reason + " · " + sample).replace("%", "%25").replace("\n", "%0A").replace("\r", "%0D")
                    print(f"::{level}::{details}", file=sys.stderr)
            if not issues:
                print("None.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live", metavar="URL", help=f"Fetch the published project at {BASE}")
    args = parser.parse_args()
    if args.live is not None and args.live.rstrip("/") != BASE.rstrip("/"):
        parser.error("Only the published GitHub Pages project is allowed.")
    audit = Audit(args.live is not None)
    audit.run()
    audit.report()
    if os.getenv("GITHUB_ACTIONS") == "true" and audit.live:
        print(f"::notice::Live audit checked {audit.requests} requests on the site and "
              f"{audit.checked} source links. {len(audit.depth)} pages reachable. "
              f"{len(audit.errors)} error groups, {len(audit.warnings)} warning groups.", file=sys.stderr)
    raise SystemExit(1 if audit.errors else 0)
