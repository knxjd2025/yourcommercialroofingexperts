"""Keyboard navigation, button readability and recovery from stale browser data."""
import os

from playwright.sync_api import expect, sync_playwright

base = os.getenv('TEST_URL', 'http://localhost:5173/').rstrip('/') + '/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH','/usr/bin/chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 375, 'height': 800})
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base)
    menu = page.locator('#menu')
    first = page.locator('nav summary')
    menu.focus()
    page.keyboard.press('Enter')
    expect(first).to_be_focused()
    page.keyboard.press('Enter')
    page.keyboard.press('Tab')
    expect(page.locator('#guides a').first).to_be_focused()
    page.keyboard.press('Escape')
    expect(first).to_be_focused()
    page.keyboard.press('Escape')
    expect(menu).to_be_focused()
    expect(menu).to_have_attribute('aria-expanded', 'false')
    menu.press('Enter')
    page.keyboard.press('Tab')
    expect(page.locator('nav > a').first).to_be_focused()
    page.set_viewport_size({'width': 1200, 'height': 800})
    expect(menu).to_have_attribute('aria-expanded', 'false')
    first.press('Enter')
    page.keyboard.press('Tab')
    expect(page.locator('#guides a').first).to_be_focused()
    page.keyboard.press('Escape')
    expect(first).to_be_focused()

    # Check the actual rendered foreground and background colors in sRGB.
    contrast = page.locator('.primary').first.evaluate(r"""el => {
      const style=getComputedStyle(el)
      function luminance(color){
        const [r,g,b]=color.match(/\d+/g).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
        return .2126*r+.7152*g+.0722*b
      }
      const [a,b]=[style.color,style.backgroundColor].map(luminance)
      return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
    }""")
    assert contrast >= 4.5, contrast
    key = 'yourcommercialroofingexperts:saved'
    for bad in ('{', '"oops"', '{}', 'null', '[null,{}]'):
        page.evaluate('([key,value])=>localStorage.setItem(key,value)', [key,bad])
        page.goto(base+'active-leak.html')
        expect(page.locator('#save')).to_have_attribute('aria-pressed','false')
        page.click('#save')
        expect(page.locator('#save')).to_have_attribute('aria-pressed','true')

    # A site on the same GitHub Pages host may own a generic saved key.
    page.evaluate("key=>{localStorage.removeItem(key);localStorage.saved='[\"active-leak\"]'}",key)
    page.reload()
    expect(page.locator('#save')).to_have_attribute('aria-pressed','true')
    page.click('#save')
    assert page.evaluate('localStorage.saved') == '["active-leak"]'
    page.reload()
    expect(page.locator('#save')).to_have_attribute('aria-pressed','false')
    page.click('[href="#search"]')
    page.fill('#body input','TPO')
    expect(page.locator('#body [role=status]')).to_contain_text('result')
    assert not errors,errors
    print(f'Navigation, storage recovery, search status and contrast ({contrast:.2f}:1) passed')
    browser.close()
