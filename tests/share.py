"""Exercise public-link sharing against the local build, with no social network calls."""
import os
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright


base = os.getenv('TEST_URL', 'http://localhost:5173/').rstrip('/') + '/'
assert urlsplit(base).hostname in ('localhost', '127.0.0.1', '::1')
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv('BROWSER_PATH', '/usr/bin/chromium'), args=['--no-sandbox']
    )
    context = browser.new_context()
    unexpected = []

    def local_only(route):
        if urlsplit(route.request.url).netloc == urlsplit(base).netloc:
            route.continue_()
        else:
            unexpected.append(route.request.url)
            route.abort()

    context.route('**/*', local_only)
    page = context.new_page()
    page.on('pageerror', lambda err: unexpected.append(str(err)))
    page.set_default_timeout(4000)
    page.add_init_script("""
        window.calls = []
        window.open = (...args) => window.calls.push(args)
        Object.defineProperty(navigator, 'clipboard', {value: {
          writeText: async text => { window.calls.push(text) }
        }})
        Object.defineProperty(navigator, 'share', {configurable:true, writable:true,
          value: sessionStorage.noShare ? undefined : async data => { window.calls.push(data) }})
        Object.defineProperty(navigator, 'canShare', {value: data => !!data.url})
    """)
    tools = page.get_by_role('region', name='Share this page')
    copy = tools.get_by_role('button', name='Copy link')
    native = tools.get_by_role('button', name='More sharing options')
    status = tools.get_by_role('status')
    manual = tools.get_by_role('textbox', name='Public link to copy')

    for width, path in [(1280, ''), (768, 'active-leak.html'),
                        (390, 'low-roofing-bid.html'), (320, 'compare-quotes.html')]:
        page.set_viewport_size({'width': width, 'height': 800})
        page.goto(base + path + '?private=do-not-share#tenant')
        expected = page.locator('link[rel="canonical"]').get_attribute('href')
        assert expected.startswith('https://') and expected.endswith('/' + path)
        if path == 'compare-quotes.html':
            page.locator('input[name=price]').first.fill('456123')
        expect(tools).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not page.evaluate('window.calls')
        copy.focus()
        page.keyboard.press('Enter')
        expect(status).to_have_text('Link copied.')
        assert page.evaluate('window.calls') == [expected]
        for name, target, key in [
            ('LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/', 'url'),
            ('Facebook', 'https://www.facebook.com/sharer/sharer.php', 'u'),
        ]:
            page.keyboard.press('Tab')
            expect(tools.get_by_role('button', name=name)).to_be_focused()
            page.keyboard.press('Space')
            url, tab, flags = page.evaluate('window.calls.at(-1)')
            assert tab == '_blank' and {'noopener','noreferrer'} <= set(flags.split(','))
            assert url.split('?')[0] == target
            assert parse_qs(urlsplit(url).query) == {key: [expected]}
        native.click()
        assert page.evaluate('window.calls[3]') == {'url': expected}
        page.emulate_media(media='print')
        expect(tools).to_be_hidden()
        page.emulate_media(media='screen')

    page.evaluate("""() => {
      navigator.share = async () => { throw new DOMException('Cancelled', 'AbortError') }
      navigator.clipboard.writeText = async () => { throw new Error('No permission') }
    }""")
    native.click()
    expect(status).to_be_empty()
    expect(manual).to_be_hidden()
    copy.click()
    expect(manual).to_be_focused()
    expect(manual).to_have_value(expected)
    assert manual.evaluate('el => el.readOnly && el.selectionStart === 0 && el.selectionEnd === el.value.length')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    # On devices without the Web Share API, expose the other three choices.
    page.evaluate("sessionStorage.noShare = '1'")
    page.reload()
    expect(tools.get_by_role('button')).to_have_count(3)
    expect(native).to_be_hidden()
    assert not unexpected, unexpected
    browser.close()
    print('Canonical sharing, keyboard, clipboard fallback, privacy, print and mobile checks passed')
