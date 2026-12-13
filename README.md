# Your Commercial Roofing Experts

Serve the static site from the repository root.

```sh
python3 -m http.server 5173 --directory public
```

No build step or environment variables are required. For Vercel use the Other preset and serve the public directory. The site includes locally hosted DM Sans and Lucide assets with licenses.

Edit the topics and articles in public/app.js. Keep article IDs stable because bookmarks and links use them. Bookmarks use local storage and checklist progress lasts for the browser tab session.

With the server running, run `python3 tests/browser.py` in the cloud environment. This optional test uses Python Playwright and system Chromium.
