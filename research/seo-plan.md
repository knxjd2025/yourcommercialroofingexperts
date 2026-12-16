# Nationwide commercial roofing search plan

Help an owner make a decision, from the first leak report to selecting a contractor and comparing bids. Keep all introductions free. A company cannot pay for coverage, a ranking or a referral.

## Goal and starting point

**Aim for 20 distinct top-three organic searches in each of 348 U.S. cities.** Measure each city separately. A strong showing in Dallas cannot offset a gap in Charlotte. Track the first result belonging to this site for each search. Exclude ads and the map pack.

| Measure | Launch baseline on December 16, 2026 | Success criterion |
| --- | --- | --- |
| Markets | [348 cities](cities.md) in 50 states and DC | Cover every listed city. Review the population cutoff when new Census estimates arrive. |
| Topics | [24 selected phrases](keywords.csv) mapped to owner resources | At least 20 distinct phrases in positions 1–3 per city. Retain the other four for comparison. |
| Observations | 0 current observations across 8,352 targets | Report measured coverage first. Record missing and stale observations separately. |
| Technical health | 81 pages, each reachable in two clicks or fewer | No errors in build and live audits. Investigate each new warning. |
| Search traffic | A verified Search Console property has yet to be connected | Compare U.S. clicks, impressions, click-through rate and average position across consecutive 28-day periods. |

“Major city” means a Census place with at least 100,000 residents in the 2025 estimates, plus the largest eligible place in each remaining state. The [selection notes](cities.md) cover Honolulu, boundary choices and source verification. The keyword set draws on [search reports, facility bids and recurring questions](README.md). It is an initial selection. National search volume leaders and achieved rankings are unknown.

## What runs automatically

The [GitHub workflow](https://github.com/knxjd2025/yourcommercialroofingexperts/actions/workflows/weekly.yml) runs Mondays at 13:23 UTC. GitHub may delay scheduled jobs. All changes stay in Git history, including the [release record](../src/edition.json).

1. Read optional city observations, check the 24 landing-page mappings and calculate which pages have current positions 4–10 across the most cities. Give those pages first choice of an available, prewritten example. When there is no usable evidence, follow the [editorial queue](../src/releases.mjs).
2. Move the four-week maintenance calendar forward. Publish one worked example per elapsed week across the 30 guides, 20 FAQ articles and two assistance tools. Keep earlier examples online, link recent ones from the calendar and refresh searchable text. Rerunning the same week adds nothing extra. A missed week catches up at the next run.
3. Build the site. Check internal links, anchors, titles, descriptions, structured data, sitemap, image alternatives, crawler directives, asset files and click depth. Exercise mobile navigation, city lookup, quote comparison, PDF reading, keyboard access, storage recovery and email drafts in Chromium. Block publication if these checks fail.
4. Deploy passing changes. Verify the GitHub Pages build revision. Produce the city scorecard, editorial priorities and optional Search Console report. Each run keeps its reports for 90 days.
5. Every other week, starting the week of December 14, 2026, crawl the live project and check a bounded set of government and sister-site links. The first full run passed on December 16. The next weekly run is due December 21 and the next full crawl December 28. Review external link warnings separately because some hosts reject automated requests.

The first example covers warehouse dock scheduling. The 52nd is due the week of December 6, 2027. A warning appears with six supplements left. After that supply runs out, existing examples stay in place. Calendar tasks continue on a 52-week cycle, and measurement and audit jobs continue. Further unique editorial additions require replenishing the queue. The job cannot guarantee rankings, independently verify new regulations, fix every audit finding or acquire backlinks.

## First 90 days

| Window | Priorities | Evidence for the next decision |
| --- | --- | --- |
| Weeks 1–2 | Confirm ownership and renewal of the intended domain, choose one production host and verify the property. Submit the canonical sitemap and inspect the home, contractor, planner, quote and FAQ pages. Set up consistent city observations. | Record the indexed URL, Google-selected canonical and last crawl for each sample. Confirm the ranking feed matches the active host and project path. |
| Weeks 3–4 | Review owner intent first. For hiring, show verification steps and dispatch questions. For repairs, distinguish immediate response from investigation. For price searches, make assumptions and exclusions easy to find. | Check which pages appear for each topic, current coverage, pages at 4–10 and cities with no listing. Log any changed page and date. |
| Weeks 5–8 | Start with the highest-priority pages. Improve unclear opening answers, add worked examples and connect related guides. For regional questions, investigate applicable permitting offices, licensing lookups and local drainage constraints before adding location-specific guidance. | Compare the same searches in the same cities. Check the actual ranking URL against the mapped page. Merge competing pages only after confirming duplicated intent and planning redirects. |
| Weeks 9–12 | Compare two complete reporting periods. Look for higher clicks and consistent top-three coverage. Examine seasonal effects and changes in device mix. Test mobile performance on real pages and prioritize slow or unstable templates. | Retain changes that help readers. Rework weak pages using the next owner question. Document any target list change separately so historical counts remain comparable. |

The workflow handles scheduling, checks, releases and available measurements. Account, domain, editorial and relationship work in this table needs an authorized owner or editor. Repeat the review every four weeks. Each quarter, compare the phrase list with verified query demand and owner requests. Preserve prior target lists in version control.

## Local usefulness and editorial safeguards

- Keep the [city planner](https://knxjd2025.github.io/yourcommercialroofingexperts/roof-planner.html) tied to [NOAA data and station limitations](climate.md). The 12 regional pages group 348 city sections. Fragment links take owners to the right chart. They are not separate indexed city pages.
- Create a city page only when it can answer a distinct local question with reliable sources. A useful expansion could combine permitting contacts, how to verify a license for that scope, an inspection lead-time example and a dated local source. Confirm jurisdiction at the property address.
- Avoid swapped-city boilerplate, fictitious service offices, contractor schema for an educational publisher, paid links and unsupported claims about local costs. Follow Google's [people-first guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) and [spam policies](https://developers.google.com/search/docs/essentials/spam-policies).
- Keep the free introduction service separate from paid referral programs. Preserve the 72-hour response expectation and emergency guidance. Never use owners' quote documents, contact details or project addresses as search data.
- Earn citations with source-backed calculators, printable bid checklists and transparent methods. Track voluntary references from property and facility management organizations. No automated outreach is enabled.

## Measuring and operating the program

Read the [measurement specification](keywords.md) and [operator guide](../README.md). Each city can meet the goal, fall short, or lack enough evidence to decide. Unknown positions stay unknown. Google Search Console reports U.S. search activity, while a location-specific measurement source is required for city rankings.

The current production URL is [the GitHub Pages project](https://knxjd2025.github.io/yourcommercialroofingexperts/). Its project-level robots file cannot set policy for the whole host. The planned domain is yourcommercialroofingexperts.com. Confirm control before changing DNS or publishing canonical URLs on that domain. A passing technical crawl does not establish indexing.
