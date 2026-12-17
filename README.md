# Your Commercial Roofing Experts

Run from the repository root with Node 22+ and Python 3.10+. No build dependencies are required.

```sh
node src/build.mjs
python3 tests/site.py
python3 -m http.server 5173 --directory public
```

With the server running, use Python Playwright and system Chromium for `python3 tests/browser.py` and `python3 tests/comparison.py`. TEST_URL can point to another server with a trailing slash.

Edit guides in src/guides.mjs, blog posts in src/blog-*.mjs, and templates in src/. Preserve IDs for saved links. CSS, browser JavaScript, vendor code and media live in public. Commit generated pages and the search index alongside sources. Pages publishes the public tree on gh-pages. When switching to a verified custom domain, set SITE_URL to its full HTTPS origin ending in / before rebuilding. Submit sitemap.xml to Search Console for the active property. GitHub Pages project paths do not control host-level robots.txt.

[Research](research/README.md) documents the selection of the 20 owner questions and limitations of search reports. The build checks paragraph word counts. Update the publication dates if adding new posts.

## Comparison and introductions

Quote reading is local. PDF.js 6.5.438 from the official pdfjs-dist npm package is vendored under public/vendor with its Apache 2.0 license. Only its minified main and worker modules are used, and they load only on PDF selection. Test both files together on updates. The reader suggests numbers, while visitors confirm scope manually. No visitor documents, pricing or contractor details should be committed, uploaded or included in generated emails.

The contact links open a draft to the designated public inbox. They do not submit a form, schedule a visit or create a CRM record. Verify receipt and replies with an authorized test before moving to automated intake.

Assign an owner to each request. Respond within 72 hours, including when there is no eligible match. Verify service area, scope, legal identity, applicable state and local requirements, insurance and commercial experience. Record the authority, lookup date, scope and expiration. For a second opinion avoid existing bidders, explain any potential financial interest and disclose site visit fees before scheduling. Get permission before sharing information. Do not route these requests to compensated programs.

## Weekly publishing and search audits

Read the [national search plan](research/seo-plan.md), [phrase map](research/keywords.csv) and [city scorecard rules](research/keywords.md). The [workflow](https://github.com/knxjd2025/yourcommercialroofingexperts/actions/workflows/weekly.yml) runs on main every Monday at 13:23 UTC. Every other week also checks the live site. Use **Run workflow** on main with the audit option selected for an extra full check. This can publish any due changes. Updates to weekly.yml, scripts/weekly.sh and scripts/audit.py also run the workflow. Disable it from the same Actions screen to pause publishing.

Run the checks locally with Node 24, Python 3.12, Playwright for Python and Chromium. Set BROWSER_PATH if Chromium is installed outside /usr/bin/chromium. The build command advances src/edition.json to the current UTC Monday and regenerates public. For a read-only local crawl, use only the audit command.

```sh
bash scripts/weekly.sh build
bash scripts/weekly.sh browser
python3 scripts/audit.py
python3 scripts/audit.py --live https://knxjd2025.github.io/yourcommercialroofingexperts/
```

The workflow commits tested public files and src/edition.json to main, then publishes the public tree to gh-pages. It stops for a newer main revision or unrecognized independent production edits. Reconcile changes in main, rebuild and rerun. If a published revision needs correction, restore the affected sources using a new commit, regenerate public and run the workflow on main. Keep the release history intact. GitHub can disable scheduled workflows on inactive public repositories. Check the most recent run after long pauses.

Run summaries and 90-day artifacts include local results, release inventory, ranking targets, editorial priorities, Search Console status and the live report when due. A red check after deployment can mean a failed measurement import, an API error or a live audit problem. Check the failing step before changing the website. External link warnings warrant checking the link in a browser. The audit covers selected sources only.

### Optional measurement connections

This is a public repository. Treat summaries and artifacts as public. Set secrets in Settings → Secrets and variables → Actions. Keep raw keys, customer data, private analytics and restricted provider exports out of the repository. Enable reports only for data approved for public reporting.

- **City rankings** — RANK_FEED_URL can hold a direct read-only HTTPS CSV export of [location-specific organic observations](research/keywords.md) up to 16 MiB. Use a trusted provider URL that returns the file without a redirect. The workflow never prints the URL or archives the raw file. The report includes individual city positions. Without a feed it can use research/observations.csv if intentionally committed. For private analysis run `python3 scripts/rankings.py --input /path/to/private.csv` locally instead. A failed import falls back to editorial order and marks the report step failed.
- **Google Search Console** — Enable its API and grant a service account read access to the verified URL-prefix property. Store the service account JSON in SEARCH_CONSOLE_KEY. The default property is the current GitHub Pages project. The optional GSC_PROPERTY variable overrides it. The report compares finalized U.S. web data for the last two 28-day windows ending three Pacific calendar days ago. It requests aggregates and page metrics. It does not export raw queries.
- **Production domain** — After verifying domain ownership and HTTPS, coordinate DNS, host configuration, redirects, the default base in src/build.mjs, BASE in scripts/audit.py, the site variable in scripts/weekly.sh and the Search Console property. Preserve the paths of existing guides. Rebuild, check live canonical URLs, verify redirects, submit the new sitemap and update the rank provider together. Setting SITE_URL locally alone does not move production.

## The Roof Brief

The [Tuesday workflow](https://github.com/knxjd2025/yourcommercialroofingexperts/actions/workflows/roof-brief.yml) checks the site and reads the unpublished editorial draft. Keep the GitHub release **in draft**. Publishing that release would expose future issues. It holds only editorial copy. The only files used by the site builder are the released editions in src/brief-issued.json and public settings in src/brief-settings.json. Never put subscriber data, personal links or credentials in a draft release, repository, logs or job artifacts.

Keep enabled false until the dedicated Kynex location passes the sender, confirmed subscription, exclusions, test delivery, unsubscribe and unchanged RSS tests. Record the verified public signup URL and six results in src/brief-settings.json. The separate Kynex campaign owns the only email schedule. GitHub has no mail transport. Pause both systems separately during an incident, keeping unsubscribe processing in place.

The blog targets 8 a.m. Tuesday in America/New_York. GitHub checks both UTC offsets with a local time guard. Runs can start late. The first stage must start before 9:30 a.m. Eastern. There is no backfill. If a date was missed, review the release history and move the start of the remaining queue to a future Tuesday. The Kynex campaign should check for one new item at 10 a.m. Eastern, with the current date, correct link and unseen GUID. Avoid resend on unchanged or missing feeds, no eligible contacts or unclear delivery.

To replenish, run python3 -B scripts/brief.py pack locally with reviewed numbered JSON files in the ignored weekly/issues directory. Use a new draft release, enclosing the single line from weekly/roof-brief-queue.b64 in a fenced code block labeled roof-brief. Update the draft ID, hash, first issue number and Tuesday start date together. Verify with scripts/brief.py verify using the authenticated GitHub CLI and GITHUB_REPOSITORY set to the repository name with owner. Run python3 -B tests/brief_release.py for a synthetic rehearsal. Use scripts/verify_brief.py --live after publishing to compare the live article, archive and feed with their build.

## Sharing

The share controls use the page's HTTPS canonical address. Typing into the tools, selecting files, searching or arriving with tracking parameters leaves the shared link unchanged. A reader must choose a network or use the device share dialog to continue. No social scripts or pixels run on page load.

Use `python3 -B tests/share.py` with the local server above to exercise the controls without contacting a social service. To change the dedicated Open Graph previews, edit src/social-cards.json, run `python3 -B scripts/share_cards.py` with Playwright and Chromium, then `node src/build.mjs` and `python3 scripts/audit.py`. Review and commit the 1200 × 630 JPEGs with the site. The artwork comes from the site's existing OpenAI illustrations and public-domain USDA NAIP photography. See public/image-credits.html for the source links.
