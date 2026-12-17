"""Stage one Tuesday blog article for the existing site build. No email delivery."""
from argparse import ArgumentParser
from datetime import date, datetime, time, timedelta
import base64
import gzip
import hashlib
import io
import json
import os
from pathlib import Path
import re
import subprocess
from zoneinfo import ZoneInfo

ZONE = ZoneInfo("America/New_York")
SETTINGS = Path("src/brief-settings.json")
RELEASES = Path("src/brief-issued.json")
CHECKS = {"sender", "opt_in", "suppression", "test_delivery", "unsubscribe", "rss_skip_unchanged"}
PREFIX = "ycre-weekly-"
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def shape(row):
    fields = {"slug","category","title","dek","guide","intro","sections","checklist","email"}
    require(isinstance(row, dict) and set(row) == fields, "Check issue fields")
    for k in ("slug", "guide"):
        require(SLUG.fullmatch(row[k]), "Invalid article path")
    require(Path("public", row["guide"] + ".html").is_file(), "Related guide missing")
    require(len(row["checklist"]) == 3 and 2 <= len(row["sections"]) <= 8, "Check article structure")
    require(set(row["email"]) == {"subject","preheader","opening","takeaway","question","cta"},
            "Check email fields")
    body = [*row["intro"], *row["checklist"]]
    headings = []
    for section in row["sections"]:
        require(set(section) == {"heading","paragraphs"}, "Check section fields")
        body.extend(section["paragraphs"])
        headings.append(section["heading"])
    for text in [row["title"],row["category"],row["dek"],*headings,*body,*row["email"].values()]:
        require(isinstance(text,str) and text.strip() and text.isprintable()
                and not re.search(r"[<>]|\{\{|\}\}",text), "Invalid text in issue")
    require(600 <= len(" ".join(body).split()) <= 800, "Check word count")


def pack(rows):
    require(0 < len(rows) <= 52, "Invalid number of drafts")
    for row in rows:
        shape(row)
    for field in ("slug", "title"):
        require(len({row[field] for row in rows}) == len(rows), "Duplicate issue in queue")
    blob = json.dumps(rows, ensure_ascii=False, sort_keys=True, separators=(",",":")).encode()
    data = base64.b64encode(gzip.compress(blob,mtime=0))
    require(len(data) < 48 * 1024, "Split into a smaller private queue")
    return data


def unpack(payload, expected):
    require(payload and hashlib.sha256(payload).hexdigest() == expected,
            "Private issue queue missing or does not match the reviewed version")
    with gzip.GzipFile(fileobj=io.BytesIO(base64.b64decode(payload,validate=True))) as f:
        content = f.read(512001)
    require(len(content) <= 512000, "Oversized queue")
    return json.loads(content)


def draft_payload(meta, release_id):
    require(meta['id'] == release_id and meta['draft'] is True and meta['published_at'] is None,
            "The editorial release must remain an unpublished draft")
    blocks = re.findall(r"^`{3}roof-brief\n([A-Za-z0-9+/=]+)\n`{3}$",
                        meta['body'].replace('\r\n','\n'), re.MULTILINE)
    require(len(blocks) == 1, "Expected one editorial queue block")
    return blocks[0].encode('ascii')


def fetch_queue(settings):
    repo = os.environ["GITHUB_REPOSITORY"]
    release_id = settings["draft_release"]
    require(type(release_id) is int and release_id > 0, "Invalid draft ID")
    # GitHub returns unpublished releases to writers. Never print a response or a draft.
    result = subprocess.run(["gh","api",f"repos/{repo}/releases/{release_id}"],
                            stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=45)
    require(result.returncode == 0, "Cannot read the GitHub editorial draft")
    return draft_payload(json.loads(result.stdout), release_id)


def evaluate(settings, previous, now, payload):
    """Calculate a release without changing the published manifest or the delivery state."""
    if settings["enabled"] is not True:
        return "paused", None
    checks = settings["checks"]
    require(set(checks) == CHECKS and all(x is True for x in checks.values()),
            "Kynex setup and delivery tests must be verified first")
    require(re.fullmatch(r"https://[a-zA-Z0-9.-]+/[a-zA-Z0-9/_-]+", settings["signup"]),
            "Supply the verified public HTTPS signup form URL")
    require(now.utcoffset() is not None, "Use a timezone-aware schedule")
    when = now.astimezone(ZONE)
    start = date.fromisoformat(settings["start"])
    require(start.weekday() == 1, "Start on a Tuesday")
    if when.date() < start or when.weekday() != 1 or when.hour < 8:
        return "not due", None
    index = (when.date() - start).days // 7
    number = settings["first"] + index
    key = f"{PREFIX}{number:03d}"
    require(when.time() < time(9,30), "Missed the article cutoff. No automatic backfill.")
    # Reconcile gh-pages if a previous attempt committed to main but failed to deploy.
    if previous and previous[-1]["id"] == key:
        return "already staged", None
    require(len(previous)+1 == number, "A weekly slot was missed. Reconcile the next date.")
    rows = unpack(payload, settings["queue_sha256"])
    require(index < len(rows), "No fresh issue. Replenish the editorial queue.")
    issue = rows[index]
    shape(issue)
    require(all(prior["slug"] != issue["slug"] and prior["title"] != issue["title"]
                for prior in previous), "Previously released article")
    require(not Path("public",issue["slug"]+".html").exists(), "Article path collision")
    timestamp = datetime.combine(when.date(),time(8),tzinfo=ZONE).isoformat()
    release = dict(issue,n=number,id=key,date=timestamp)
    return "new", release


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("pack", "verify", "stage"))
    args = parser.parse_args()
    if args.action == "pack":
        folder = Path("weekly/issues")
        paths = sorted(folder.glob("*.json"))
        require([int(p.stem) for p in paths] == list(range(1,len(paths)+1)), "Check issue order")
        payload = pack([json.loads(p.read_text()) for p in paths])
        dest = Path("weekly/roof-brief-queue.b64")
        dest.write_bytes(payload)
        print(f"Private queue prepared · {len(paths)} editions · {len(payload)} bytes")
        print(hashlib.sha256(payload).hexdigest())
        return
    settings = json.loads(SETTINGS.read_text())
    if args.action == "verify":
        rows = unpack(fetch_queue(settings), settings["queue_sha256"])
        require(0 < len(rows) <= 52, "Invalid queue size")
        for row in rows:
            shape(row)
        print(f"Verified {len(rows)} editions in an unpublished GitHub draft. No public writes.")
        return
    previous = json.loads(RELEASES.read_text())
    payload = fetch_queue(settings) if settings["enabled"] is True else b""
    state, release = evaluate(settings, previous, datetime.now(ZONE), payload)
    if release:
        if len(unpack(payload, settings['queue_sha256'])) - (release['n']-settings['first']) <= 4:
            print("::warning::Fewer than four future Roof Brief editions remain.")
        temp = RELEASES.with_suffix(".tmp")
        temp.write_text(json.dumps(previous+[release],indent=2,ensure_ascii=False)+"\n")
        temp.replace(RELEASES)
    print("Roof Brief · "+state)
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"],"a") as out:
            print("deploy="+("true" if state in ("new","already staged") else "false"),file=out)


if __name__ == "__main__":
    main()
