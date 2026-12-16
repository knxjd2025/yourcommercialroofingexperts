"""Build city/keyword targets and summarize supplied organic rank observations offline."""

import argparse
import csv
import json
from collections import defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GOAL = 20
TOP = 3
EDITS = {
    "Find local help": "Give an example call to verify service area and dispatch fees.",
    "Find a specialist": "Explain what a comparable installation should demonstrate.",
    "Arrange service": "List the facts to give dispatch and when to expect a callback.",
    "Plan spending": "Show an itemized example separating fixed charges from allowances.",
    "Check credentials": "Show how to verify the contractor with the issuing authority.",
    "Compare proposals": "Demonstrate how an excluded cost can change the lower bid.",
    "Shortlist contractors": "Add a reference question that tests local service coverage.",
}


def read_rows(path, required):
    with path.open(encoding="utf-8-sig", newline="") as source:
        reader = csv.DictReader(source)
        fields = reader.fieldnames or []
        if set(required) - set(fields) or len(fields) != len(set(fields)):
            raise ValueError(f"{path} needs unique headers including {', '.join(required)}")
        for row in reader:
            if None in row or None in row.values():
                raise ValueError(f"{path}:{reader.line_num} has the wrong number of columns")
            yield reader.line_num, {k: row[k].strip() for k in required}


def catalog(filename, fields, keys):
    records = {}
    path = ROOT / "research" / filename
    for number, row in read_rows(path, fields):
        key = tuple(row[k].casefold() for k in keys)
        if key in records or not all(row.values()):
            raise ValueError(f"{path}:{number} duplicate key or empty field")
        records[key] = row
    if not records:
        raise ValueError(f"{path} contains no targets")
    return records


def latest_observations(path, cities, terms, as_of):
    latest = {}
    seen = {}
    if not path:
        return latest
    for number, row in read_rows(path, ["date", "city", "state", "keyword", "position"]):
        location = f"{path}:{number}"
        city = row["city"].casefold(), row["state"].casefold()
        term = (row["keyword"].casefold(),)
        if city not in cities or term not in terms:
            raise ValueError(f"{location} unknown city/state or keyword")
        try:
            day = date.fromisoformat(row["date"])
        except ValueError:
            raise ValueError(f"{location} expected date YYYY-MM-DD") from None
        if day.isoformat() != row["date"] or day > as_of:
            raise ValueError(f"{location} expected date YYYY-MM-DD on or before {as_of}")
        position = row["position"].casefold()
        if not position:
            continue  # An empty result is no observation, even after an earlier measurement.
        if position != "unranked":
            if not position.isdecimal() or int(position) < 1:
                raise ValueError(f"{location} expected positive integer, unranked or blank")
            position = int(position)
        key = city, term
        if seen.setdefault((key, day), position) != position:
            raise ValueError(f"{location} conflicting measurements on {day} for the same target")
        if key not in latest or day > latest[key][0]:
            latest[key] = day, position
    return latest


def write_csv(path, rows, fields=None):
    with path.open("w", encoding="utf-8", newline="") as out:
        writer = csv.DictWriter(out, fieldnames=fields or rows[0], lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def editorial_queue(targets):
    """Group current positions 4–10 by intended page, counting each city only once."""
    pages = defaultdict(list)
    for row in targets:
        if row["status"] == "below_top3" and row["position"] <= 10:
            pages[row["target"]].append(row)

    queue = []
    for slug, rows in pages.items():
        cities = {}
        for row in sorted(rows, key=lambda r: r["position"]):
            cities.setdefault((row["city"], row["state"]), row)
        examples = list(cities.values())[:3]
        lead = examples[0]
        queue.append({
            "target": slug, "cities": len(cities), "observations": len(rows),
            "best_position": lead["position"],
            "examples": " / ".join(f"{r['city']}, {r['state']} · {r['keyword']} (#{r['position']})"
                                   for r in examples),
            "action": f"Review the opening answer for “{lead['keyword']}”. " + EDITS.get(
                lead["intent"], f"Add a worked example for readers who need to {lead['intent'].lower()}."),
        })
    return sorted(queue, key=lambda r: (-r["cities"], r["best_position"], -r["observations"], r["target"]))


def report(args):
    cities = catalog("cities.csv", ["city", "state", "population", "latitude", "longitude"], ["city", "state"])
    terms = catalog("keywords.csv", ["keyword", "target", "intent", "why"], ["keyword"])
    pages = {p.stem for p in (ROOT / "public").glob("*.html") if p.is_file()}
    missing = sorted({t["target"] for t in terms.values()} - pages)
    if missing:
        raise ValueError("keywords.csv references missing pages in public/: " + ", ".join(missing))
    latest = latest_observations(args.input, cities, terms, args.as_of)
    targets, summaries = [], []
    for city_key, city in cities.items():
        counts = dict(top3=0, below_top3=0, unranked=0, stale=0, missing=0)
        for term_key, term in terms.items():
            day, position = latest.get((city_key, term_key), (None, ""))
            if not day:
                status = "missing"
            elif (args.as_of - day).days > args.max_age_days:
                status = "stale"
            elif position == "unranked":
                status = "unranked"
            else:
                status = "top3" if position <= TOP else "below_top3"
            counts[status] += 1
            targets.append({**city, **term, "date": day or "", "position": position, "status": status})

        measured = len(terms) - counts["stale"] - counts["missing"]
        if counts["top3"] >= GOAL:
            goal_status = "met"
        elif counts["top3"] + len(terms) - measured < GOAL:
            goal_status = "below"
        else:
            goal_status = "unknown"
        summaries.append({
            **city, "targets": len(terms), "measured": measured,
            "coverage_pct": round(100 * measured / len(terms), 2),
            **counts, "goal": GOAL, "goal_status": goal_status
        })

    measured = sum(s["measured"] for s in summaries)
    total = len(targets)
    goal_counts = {state: sum(s["goal_status"] == state for s in summaries)
                   for state in ("met", "below", "unknown")}
    queue = editorial_queue(targets)
    lines = [
        f"# Organic search positions on {args.as_of}",
        "",
        f"The goal is at least {GOAL} different phrases in positions 1–{TOP} per city.",
        f"{len(cities):,} cities × {len(terms)} phrases = {total:,} targets.",
        f"Current measurements cover {measured:,} of {total:,} targets ({measured/total:.1%}).",
        f"{goal_counts['met']} cities met the goal, {goal_counts['below']} fell short and "
        f"{goal_counts['unknown']} have insufficient data.",
        "",
        f"Positions older than {args.max_age_days} days are stale. Missing and stale targets "
        "remain unknown. Unranked means the site was checked and absent at the tracked depth.",
        "Only supplied organic positions count. No search volume is estimated.",
        "",
        "## Weekly editorial priorities",
        "",
    ]
    if queue:
        lines.extend([
            "Ranked by distinct cities with current positions 4–10, then best position. "
            "Examples show the closest phrase to the top three in up to three cities. "
            "Verify the actual ranking URL before editing the mapped page. Recheck the same queries next week.",
            "",
            "| Target page | Cities | City and phrase pairs | Examples | Suggested edit |",
            "| --- | ---: | ---: | --- | --- |",
        ])
        for r in queue:
            lines.append(f"| {r['target']}.html | {r['cities']} | {r['observations']} "
                         f"| {r['examples']} | {r['action']} |")
    elif measured:
        lines.append("No current observations in positions 4–10. Unmeasured targets remain unknown.")
    else:
        lines.append("No current observations. Import city rankings before choosing pages to revise.")
    lines.extend([
        "",
        "## City results",
        "",
        "| City | Measured | Top 3 | Lower | Unranked | Stale | Missing | Goal |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |",
    ])
    for s in summaries:
        lines.append(
            f"| {s['city']}, {s['state']} | {s['measured']}/{s['targets']} | {s['top3']} "
            f"| {s['below_top3']} | {s['unranked']} | {s['stale']} | {s['missing']} | {s['goal_status']} |"
        )

    args.output.mkdir(parents=True, exist_ok=True)
    write_csv(args.output / "ranking-targets.csv", targets)
    write_csv(args.output / "rankings.csv", summaries)
    write_csv(args.output / "editorial-priorities.csv", queue,
              ["target", "cities", "observations", "best_position", "examples", "action"])
    (args.output / "priorities.json").write_text(
        json.dumps([r["target"] for r in queue], indent=2) + "\n", encoding="utf-8")
    (args.output / "rankings.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines[3:6]))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, help="CSV of measured date, city, state, keyword, position")
    parser.add_argument("--output", type=Path, default=ROOT / ".reports")
    parser.add_argument("--as-of", type=date.fromisoformat, default=date.today())
    parser.add_argument("--max-age-days", type=int, default=30)
    args = parser.parse_args()
    if args.max_age_days < 0:
        parser.error("--max-age-days must be nonnegative")
    try:
        report(args)
    except (OSError, ValueError, csv.Error) as exc:
        parser.error(str(exc))
