"""Exercise the local-only commercial quote comparison in system Chromium."""

import os
from urllib.parse import unquote, urlsplit

from playwright.sync_api import expect, sync_playwright

base = os.getenv("TEST_URL", "http://localhost:5173/").rstrip("/") + "/"
origin = urlsplit(base)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH','/usr/bin/chromium'), args=["--no-sandbox"])
    context = browser.new_context(service_workers="block")
    errors = []
    document_requests = []

    def local_only(route):
        request = route.request
        url = urlsplit(request.url)
        if (url.scheme, url.netloc) != (origin.scheme, origin.netloc) or request.method != "GET":
            errors.append((request.method, request.url))
            route.abort()
        else:
            document_requests.append(request.url)
            route.continue_()

    context.route("**/*", local_only)
    context.on("response", lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
    page = context.new_page()
    page.set_default_timeout(5000)
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(base + "compare-quotes.html")
    form = page.locator("#quote-form")
    result = page.locator("#opinion")
    title = result.locator("h2")
    totals = result.locator(".totals strong")
    gap = result.locator(".gap")
    issues = result.locator(".issues")
    a, b = [form.locator("#bid" + key) for key in "AB"]

    def submit():
        form.locator('[type="submit"]').click()
        expect(result).to_be_visible()

    def reset():
        form.locator('[type="reset"]').click()
        expect(result).to_be_hidden()
        assert form.evaluate("""form => Array.from(form.querySelectorAll("input, textarea, select"))
            .every(field => field.type === "checkbox" ? !field.checked : !field.value)""")

    def email_link():
        link = page.locator('#second-opinion a[href^="mailto:"]').first
        expect(link).to_be_visible()
        href = link.get_attribute("href")
        assert urlsplit(href).path == "info@kynexpro.com", href
        return href

    def layout(width):
        page.set_viewport_size({"width": width, "height": 880})
        page.evaluate("document.fonts.ready")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width

    expect(result).to_be_hidden()
    initial_email = email_link()
    form.locator('[type="submit"]').click()
    assert form.locator("input:invalid").count() == 2
    expect(result).to_be_hidden()

    page.locator("#example").click()
    expect(title).to_contain_text("Clarify")
    expect(totals).to_have_text(["$127,500.00", "$125,000.00"])
    expect(result.locator(".totals")).to_contain_text("$8.50 per sq ft")
    expect(gap).to_contain_text("Quote B is lower by $2,500.00")
    expect(gap).to_contain_text("2.0%")
    expect(gap).to_contain_text("reverses")
    expect(issues).to_contain_text("HVAC")
    for width in (1440, 820, 390, 320):
        layout(width)
    layout(1280)

    # When separately priced work has been reconciled, test the same
    # adjustment with A and B swapped. Bid order must not change the advice.
    def confirm_terms():
        page.check("#match")
        page.check("#priced")
        submit()

    confirm_terms()
    expect(title).to_contain_text("Quote B has the price advantage")
    for bid, price, extras, equipment in [(a,'125000','0','Included'),(b,'120000','7500','Extra')]:
        bid.locator('[name="price"]').fill(price)
        bid.locator('[name="extras"]').fill(extras)
        bid.locator('[name="equipment"]').select_option(equipment)
    confirm_terms()
    expect(title).to_contain_text("Quote A has the price advantage")
    expect(gap).to_contain_text("Quote A is lower by $2,500.00")
    for bid in (a,b):
        bid.locator('[name="drains"]').select_option("Excluded / unpriced")
    confirm_terms()
    expect(title).to_contain_text("Clarify")
    expect(issues).to_contain_text("drains")
    reset()
    page.locator("#example").click()

    # Identical scope can show a cost advantage, a reversal, or a tie.
    a.locator('[name="equipment"]').select_option("Included")
    a.locator('[name="extras"]').fill("0")
    page.check("#match")
    page.check("#priced")
    expect(result).to_be_hidden()
    submit()
    expect(title).to_contain_text("Quote A has the price advantage")
    expect(gap).to_contain_text("4.2%")
    expect(issues).to_be_empty()
    b.locator('[name="price"]').fill("119999.99")
    submit()
    expect(title).to_contain_text("Quote B has the price advantage")
    expect(gap).to_contain_text("$0.01")
    expect(gap).to_contain_text("less than 0.1%")
    b.locator('[name="price"]').fill("120000")
    submit()
    expect(title).to_contain_text("tied")
    expect(gap).to_contain_text("equal")
    expect(issues).to_be_empty()

    a.locator('[name="area"]').fill("")
    b.locator('[name="system"]').select_option("EPDM")
    a.locator('[name="permit"]').select_option("Extra")
    submit()
    expect(title).to_contain_text("Clarify")
    expect(issues).to_contain_text("Roof area")
    expect(issues).to_contain_text("EPDM")
    expect(issues).to_contain_text("without an amount")
    assert "per sq ft" not in result.locator(".totals > div").first.inner_text()
    reset()

    # Build a searchable PDF in memory. The input file never leaves this process.
    pdf_page = browser.new_page()
    pdf_page.set_content("<p>PrivateOakCenter</p><p>Contract sum $136,740.50</p><p>16,000 sq ft</p>")
    pdf = pdf_page.pdf()
    pdf_page.close()
    a.locator("summary").click()
    a.locator('input[type="file"]').set_input_files({
        "name": "private-oak.pdf", "mimeType": "application/pdf", "buffer": pdf
    })
    expect(a.locator('[name="price"]')).to_have_value("136740.5", timeout=15000)
    expect(a.locator('[name="area"]')).to_have_value("16000")
    b.locator("summary").click()
    paste = b.locator("textarea")
    paste.fill("Total $12.50 / SF. 500 sq ft allowance")
    b.locator(".extract").click()
    expect(b.locator('[name="price"]')).to_have_value("")
    expect(b.locator('[name="area"]')).to_have_value("")
    for text in ["Total $813.09 — repair allowance", "Allowances total $50,000"]:
        paste.fill(text)
        b.locator(".extract").click()
        expect(b.locator('[name="price"]')).to_have_value("")
    paste.fill("Grand total $140,000. Alternate total $132,000. Roof 16,000 sf")
    b.locator(".extract").click()
    expect(b.locator('[name="price"]')).to_have_value("")
    expect(b.locator('[name="area"]')).to_have_value("16000")
    paste.fill("Grand total $140,000 for 16,000 square feet")
    b.locator(".extract").click()
    submit()
    expect(totals).to_have_text(["$136,740.50", "$140,000.00"])
    expect(title).to_contain_text("Clarify")
    expect(issues).to_contain_text("unclear")
    result.locator('a[href="#second-opinion"]').click()
    expect(page).to_have_url(base + "compare-quotes.html#second-opinion")
    assert email_link() == initial_email
    for value in ["PrivateOakCenter", "private-oak.pdf", "136740", "140000", "16000"]:
        assert value not in unquote(initial_email).replace(",", "")
        assert all(value not in unquote(req).replace(",", "") for req in document_requests)
    reset()
    assert not errors, errors
    print("Quote comparison, layout, PDF, privacy, email and reset passed")
    browser.close()
