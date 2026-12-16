"""Use an optional, direct HTTPS CSV feed. Keep the URL and raw export out of artifacts."""
from datetime import date
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from urllib.request import build_opener, HTTPRedirectHandler
from urllib.parse import urlsplit

import rankings

LIMIT = 16 * 1024 * 1024


class Direct(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def snapshot(url, folder):
    if not url:
        local = Path("research/observations.csv")
        return local if local.is_file() else None
    parsed = urlsplit(url)
    if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.fragment:
        raise ValueError
    with build_opener(Direct).open(url, timeout=30) as response:
        csv = response.read(LIMIT + 1)
        if response.status != 200 or not csv or len(csv) > LIMIT:
            raise ValueError
    path = Path(folder) / "observations.csv"
    path.write_bytes(csv)
    return path


def main():
    dest = Path(".reports")
    args = SimpleNamespace(input=None, output=dest, as_of=date.today(), max_age_days=30)
    failure = dest / "feed-failure.md"
    failure.unlink(missing_ok=True)
    url = os.environ.get("RANK_FEED_URL", "").strip()
    with TemporaryDirectory() as folder:
        try:
            args.input = snapshot(url, folder)
            rankings.report(args)
        except Exception:
            # Never log URLs, provider messages, source headers or raw values.
            if not url and not args.input:
                raise
            args.input = None
            rankings.report(args)
            note = "Rank import failed. Check feed access and CSV format. Using editorial order."
            failure.write_text(note + "\n")
            print("::error::" + note)
    if "No current observations." in (dest / "rankings.md").read_text():
        print("::notice::No current city positions. The top-three goal remains unmeasured.")


if __name__ == "__main__":
    main()
