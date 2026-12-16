"""Exercise the offline report using only temporary synthetic observations."""
import csv
import json
from pathlib import Path
from shutil import copyfile
import subprocess
import sys
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]


def read(path):
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


cities = read(ROOT / "research/cities.csv")
terms = read(ROOT / "research/keywords.csv")
assert len(terms) == len({t["keyword"].casefold() for t in terms}) == 24
for term in terms:
    assert (ROOT / "public" / (term["target"] + ".html")).is_file(), term

with TemporaryDirectory() as temp:
    out = Path(temp)
    observations = out / "observations.csv"
    command = [sys.executable, ROOT / "scripts/rankings.py", "--as-of", "2026-07-31", "--output", out]
    subprocess.run(command, check=True, capture_output=True)
    targets = read(out / "ranking-targets.csv")
    assert len(targets) == len(cities) * len(terms)
    assert all(t["status"] == "missing" and not t["position"] for t in targets)
    assert all(s["goal_status"] == "unknown" for s in read(out / "rankings.csv"))
    priorities = out / "editorial-priorities.csv"
    slugs = out / "priorities.json"
    assert json.loads(slugs.read_text()) == []
    assert not read(priorities)
    assert "No current observations." in (out / "rankings.md").read_text(encoding="utf-8")

    def entry(city, term, pos, day="2026-07-31"):
        c = cities[city]
        return [day, c["city"], c["state"], terms[term]["keyword"], pos]

    def run(records):
        with observations.open("w", encoding="utf-8", newline="") as file:
            writer = csv.writer(file)
            writer.writerow(["date", "city", "state", "keyword", "position"])
            writer.writerows(records)
        return subprocess.run(command + ["--input", observations], capture_output=True, text=True)

    # The first city reaches 20 with one stale and one missing observation.
    data = [entry(0, i, 3) for i in range(20)]
    data += [entry(0, 0, 4, "2026-07-30"), entry(0, 20, 4, "2026-07-01"),
             entry(0, 21, "unranked"), entry(0, 22, 1, "2026-06-30"), entry(0, 23, "")]
    # Five misses make the goal unreachable even if every remaining term is in the top three.
    data += [entry(1, i, "unranked") for i in range(5)]
    data += [entry(2, i, 1) for i in range(19)]
    result = run(data)
    assert result.returncode == 0, result.stderr
    a, b, c = read(out / "rankings.csv")[:3]
    assert a["measured"] == "22" and a["goal_status"] == "met" and a["top3"] == "20"
    assert all(a[key] == "1" for key in ("below_top3", "unranked", "missing", "stale"))
    assert b["goal_status"] == "below" and c["goal_status"] == "unknown"
    assert "46 of" in (out / "rankings.md").read_text(encoding="utf-8")

    # Two phrases for the same city and page count as one city. Stale, superseded
    # and out-of-range ranks must never enter the editorial queue.
    data = [entry(0, 0, 10), entry(0, 2, 7), entry(1, 0, 6), entry(2, 1, 4),
            entry(3, 1, 11), entry(4, 1, 3), entry(5, 1, 4, "2026-06-30"),
            entry(6, 1, 5, "2026-07-29"), entry(6, 1, "unranked")]
    assert run(data).returncode == 0
    first, second = read(priorities)
    assert json.loads(slugs.read_text()) == [first["target"], second["target"]]
    assert first["target"] == terms[0]["target"] and first["cities"] == "2"
    assert first["observations"] == "3" and first["best_position"] == "6"
    assert first["examples"].startswith(cities[1]["city"]) and "(#7)" in first["examples"]
    assert terms[0]["keyword"] in first["action"]
    assert second["cities"] == "1" and second["best_position"] == "4"
    assert first["examples"] in (out / "rankings.md").read_text(encoding="utf-8")
    assert run([entry(0, 0, 1)]).returncode == 0 and not read(priorities)
    assert json.loads(slugs.read_text()) == []

    for invalid in ([entry(0, 0, 0)], [entry(0, 0, 1.5)], [entry(0, 1, 1, "2026-08-01")],
                    [entry(0, 1, 1), entry(0, 1, "unranked")]):
        assert run(invalid).returncode != 0

    # Isolate a missing public directory from the real site.
    for filename in ("scripts/rankings.py", "research/keywords.csv", "research/cities.csv"):
        (out / filename).parent.mkdir(exist_ok=True)
        copyfile(ROOT / filename, out / filename)
    result = subprocess.run([sys.executable, out / "scripts/rankings.py"], capture_output=True, text=True)
    assert result.returncode and "missing pages" in result.stderr and terms[0]["target"] in result.stderr
print("Ranking targets, weekly priorities, date boundaries, goals and validation passed.")
