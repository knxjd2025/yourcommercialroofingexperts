# Your Commercial Roofing Experts

Run from the repository root with Node 22+ and Python 3. No build dependencies are required.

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
