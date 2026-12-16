import os
from playwright.sync_api import sync_playwright

base = os.getenv('TEST_URL', 'http://localhost:5173/')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH','/usr/bin/chromium'), args=['--no-sandbox'])
    page = browser.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)

    def check_layout():
        page.evaluate('document.fonts.ready')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), page.url

    for width in (1440,390,320,820,1160):
        page.set_viewport_size(dict(width=width,height=940))
        page.goto(base)
        check_layout()
        if width <= 1150:
            page.click('#menu')
        page.click('nav summary')
        page.click('#guides a')
        page.wait_for_selector('.grid .item')
        assert page.locator('.grid .item').count() >= 30
        check_layout()
        page.click('.grid .item')
        page.check('[data-step="0"]')
        if width == 1440:
            page.click('#save')
        page.reload()
        assert page.is_checked('[data-step="0"]')
        check_layout()
        page.click('.saved')
        page.wait_for_selector('#body .item')
        assert page.locator('#body .item').count() == 1
        page.keyboard.press('Escape')
        page.click('[href="#search"]')
        page.fill('[type=search]','TPO PVC')
        page.click('#results .item')
        page.wait_for_selector('article')
        page.click('aside a[href="find-a-contractor.html"]')
        page.wait_for_selector('.options')
        assert page.locator('.prose a[href="https://localcommercialroofing.org/"]').count()==1
        assert '72 hours' in page.locator('.options').inner_text().lower()
        check_layout()
        print(width, 'ok')
    page.goto(base+'#active-leak')
    page.wait_for_selector('[data-slug="active-leak"]')
    assert not errors,errors
    page.goto(base+'compare-bids.html')
    check_layout()
    page.fill('#area','500')
    first=page.locator('fieldset').first
    for i,n in enumerate(['12000','6','100']):
        first.locator('input').nth(i).fill(n)
    assert first.locator('output').inner_text()=='$15,100.00'
    first.locator('input').first.fill('-1')
    assert first.locator('output').inner_text()=='Incomplete'
    assert not errors, errors
    page.goto(base+'blog.html')
    assert page.locator('.faq-line').count()==20
    page.locator('.faq-line').first.click()
    page.wait_for_selector('article.post')
    page.click('#save')
    page.click('.saved')
    page.wait_for_selector('#body .item')
    assert page.locator('#body .item').count()==2
    page.keyboard.press('Escape')
    page.click('[href="#search"]')
    page.fill('[type=search]', 'commercial roofers near me')
    page.wait_for_selector('#results [href="commercial-roofers-near-me.html"]')
    page.keyboard.press('Escape')
    page.goto(base+'find-a-contractor.html')
    for panel in ('introduction','second-opinion'):
        assert page.locator('#'+panel+' a[href^="mailto:info@kynexpro.com?"]').count()==1
    assert not errors,errors
    print('Blog, search, saving and request links passed')
