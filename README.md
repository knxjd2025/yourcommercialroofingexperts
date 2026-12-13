# Your Commercial Roofing Experts

Edit src/guides.mjs, src/build.mjs, src/features.mjs and src/hero.html. Keep article IDs stable for saved links. CSS, client JavaScript and media live in public. Commit the generated pages and search index alongside their sources.

Run from the repository root with Node 22+ and Python 3. No build dependencies are required.

```sh
node src/build.mjs
python3 tests/site.py
python3 -m http.server 5173 --directory public
```

In another terminal run `python3 tests/browser.py` with Python Playwright and system Chromium. TEST_URL can point to another server with a trailing slash. Pages publishes the public tree on gh-pages. If switching to a verified custom domain, set SITE_URL to its full HTTPS origin ending in / before rebuilding. Submit sitemap.xml through Search Console for the active property. GitHub Pages project paths do not control the host-level robots.txt.

## Contractor introductions

Intake stays closed by default. Configure an agency sub-account, an authorized two-way mailbox and a hosted HighLevel form. Set GHL_FORM_URL to its public https://api.leadconnectorhq.com/widget/form/ URL when building after verification. Preserve both production variables on subsequent builds. Never commit private contacts, webhook URLs, credentials or form responses.

Recommended hosted form fields include name, email, commercial building type, city, state, ZIP, work category and a brief description. Include a required unchecked consent for responding and sharing the request with a suitable contractor, a privacy notice, spam protection, and an emergency warning. Collect no tenant records or marketing consent through this operational form.

Assign a human owner immediately. Acknowledge receipt with the 72-hour response window and free service disclosure. Flag unhandled requests after 48 hours and escalate before 72 hours. Verify service area, scope, legal identity, applicable state and local requirements, insurance and commercial experience before any introduction. Record the authority, lookup date, scope and expiration. If no eligible match exists, respond within the window. Never auto-forward unverified requests.

Before opening, test with consenting internal recipients. Confirm one inbound request, correct assignment, outbound delivery, a reply in the same conversation and successful no-match handling. Check the sending domain authentication and reply address. Never replace existing mail records without confirming the mailbox provider.
