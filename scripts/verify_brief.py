"""Verify the current article, archive and single-item feed. Does not trigger a send."""
import argparse
from datetime import datetime
from email.utils import parsedate_to_datetime
from html import escape
import json
from pathlib import Path
from time import sleep
from urllib.request import build_opener, HTTPRedirectHandler
from xml.etree import ElementTree as ET

BASE = "https://knxjd2025.github.io/yourcommercialroofingexperts/"
ROOT = Path("public")


class Direct(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def verify(live=False):
    released = json.loads(Path("src/brief-issued.json").read_text())
    feed = ROOT/"roof-brief.xml"
    archive = ROOT/"the-roof-brief.html"
    if not released:
        assert not live and not feed.exists() and not archive.exists()
        print("No active issue. The public site contains no newsletter feed.")
        return
    latest = released[-1]
    target = ROOT/(latest["slug"]+".html")
    article = BASE+target.name
    channel = ET.parse(feed).find("channel")
    assert channel.findtext("link") == BASE+archive.name
    item, = channel.findall("item")
    assert item.findtext("guid") == latest["id"]
    assert parsedate_to_datetime(item.findtext("pubDate")) == datetime.fromisoformat(latest["date"])
    assert item.findtext("link") == article
    note = latest["email"]
    assert item.findtext("title") == note["subject"]
    assert item.findtext("description") == note["preheader"]
    content = item.findtext("{http://purl.org/rss/1.0/modules/content/}encoded")
    assert escape(latest["title"],quote=False).replace('"','&quot;') in content
    assert content.count(BASE + archive.name) == 1
    assert 'We earn no referral fees.' in content
    for key in ["opening", "takeaway", "question", "cta"]:
        assert escape(note[key], quote=False).replace('"','&quot;') in content
    assert content.count(article) == 1 and 'href="'+article+'"' in content
    assert 'rel="canonical" href="'+article+'"' in target.read_text()
    assert 'id="'+latest['id']+'"' in archive.read_text()
    for file in (target, archive, feed):
        data = file.read_bytes()
        assert all(word not in data for word in (b'@example.invalid', b'Private preview', b'noindex'))
        if live:
            for attempt in range(5):
                try:
                    with build_opener(Direct).open(BASE+file.name, timeout=12) as response:
                        if response.status==200 and response.read(len(data)+1)==data:
                            break
                except OSError:
                    pass
                if attempt<4:
                    sleep(15)
            else:
                raise RuntimeError("Live copy not confirmed for "+file.name)
    print("Live" if live else "Local", "article, archive and one-item feed verified. No email sent.")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live",action="store_true")
    verify(parser.parse_args().live)
