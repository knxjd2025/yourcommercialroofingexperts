# Measuring organic search visibility

[24 buyer phrases](keywords.csv) cover company selection, service calls, project planning and quote comparison. Each row names an intended page by slug and explains its link to the [search reports and facility notices](README.md) or [contractor FAQ sample](faq.md). These are editorial targets. Only phrases identified as exact in the file are claimed as recorded queries. No national search volume or ranking is implied.

Run `python3 scripts/rankings.py` from the repository root. It writes the [city](cities.md) and keyword matrix to `.reports/ranking-targets.csv`, per-city counts to `.reports/rankings.csv` and a readable table to `.reports/rankings.md`. No network or account is needed. Each run replaces these outputs. Keep observations separately.

For a measured report run `python3 scripts/rankings.py --input observations.csv`. Supply an authorized CSV export with header `date,city,state,keyword,position`. Use YYYY-MM-DD, the listed city and two-letter state, and the base phrase unchanged. Set the location in the measurement tool using the city or coordinates. Keep the search engine, device, country, language and search depth consistent. Count the site's first organic listing, excluding ads and map results. On shared hosting check the project path as well as the host. City-specific positions require location-specific observations. Search Console average positions do not supply this measure.

Use a positive integer for a measured position or `unranked` for a completed check without a listing through the measured depth. Leave unchecked values blank. The latest nonblank observation wins. Conflicting values for the same target and date are rejected. The default report date is today, with observations older than 30 days classified as stale. Set `--as-of YYYY-MM-DD`, `--max-age-days N` or `--output directory` to override defaults. Exclude future observations.

Coverage counts current numeric and explicitly unranked observations. A city meets the goal with 20 distinct current top-three phrases. Five or more confirmed misses put it below goal. Other incomplete cases remain unknown. For verification run `python3 tests/rankings.py` using temporary data.

## Weekly prioritization

The report also writes `editorial-priorities.csv` and `priorities.json`. Only measured, current organic positions 4–10 enter the queue. Group by intended landing page and count distinct cities before using best position and observation count to break ties. The first eligible page with an unused example receives the next release. A ranking observation applies to the site, so verify which URL appeared before making broader edits.

The scheduled job can import a direct HTTPS CSV export via the optional `RANK_FEED_URL` secret. See [setup and public reporting limits](../README.md). It has no built-in rank provider. A missing feed leaves the baseline unknown and a malformed feed reports a failure. Keep the same geography, engine, device, language and depth across repeat runs. Rebaseline after a host change.
