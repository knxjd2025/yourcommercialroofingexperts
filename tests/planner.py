"""Verify the full station-to-city join and exercise filtering, deep links and week dates."""
import csv
from datetime import date, timedelta
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base = os.getenv('TEST_URL', 'http://localhost:5173/').rstrip('/') + '/'
rows = list(csv.DictReader(Path('research/cities.csv').open()))
stations = json.loads(Path('research/climate.json').read_text())
assert len(rows) == len(stations) == 348
assert len({p['state'] for p in rows}) == 51
for place in rows:
    station = stations[place['city']+','+place['state']]
    assert len(station['monthly']) == 12 and min(station['monthly']) >= 0
    assert (station['miles'] is None and place['city']=='San Francisco') or 0 <= station['miles'] <= 25
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('BROWSER_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    p = b.new_page(viewport={'width':375,'height':830})
    p.set_default_timeout(5000)
    errors = []
    p.on('pageerror', lambda exc:errors.append(str(exc)))
    p.goto(base+'roof-planner.html')
    assert not p.evaluate("performance.getEntriesByType('resource').some(r=>r.name.endsWith('search-index.js'))")
    assert p.locator('[data-place]').count() == len(rows)
    p.fill('#place','zzzzz')
    expect(p.locator('#matches')).to_contain_text('No matching')
    for city in ['Charlotte, NC','San Francisco, CA','St. Louis, MO','Honolulu, HI']:
        p.fill('#place',city)
        p.get_by_role('link',name=city,exact=True).click()
        card=p.locator('.station:target')
        expect(card.locator('h3')).to_have_text(city)
        card.locator('summary').click()
        expect(card.locator('li')).to_have_count(12)
        monthly=stations[city.replace(', ', ',')]['monthly']
        expected=max(sum((monthly*2)[i:i+3]) for i in range(12))
        expect(card.locator('p').first).to_contain_text(f'{expected:.2f} inches')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.goto(base+'roof-planner.html')
    # Use the site-wide search, including a request with a location modifier.
    p.click('[href="#search"]')
    search=p.locator('#body input')
    cities=p.locator('#results a[href*="#city-"]')
    expect(cities).to_have_count(0)
    search.fill('roof inspection')
    expect(cities).to_have_count(0)
    expect(p.locator('#results a[href="inspection.html"]')).to_be_visible()
    search.fill('Portland')
    expect(cities).to_have_count(2)
    for term,anchor in [('Portland Maine','portland-me'),('Portland, OR','portland-or'),
                        ('North Las Vegas, NV','north-las-vegas-nv'),
                        ('St Louis MO','st-louis-mo'),('Charlotte NC','charlotte-nc')]:
        search.fill(term)
        expect(cities).to_have_count(1)
        assert cities.get_attribute('href').endswith('.html#city-'+anchor)
    search.fill('commercial roof inspection Charlotte')
    p.locator('#results a').first.click()
    expect(p.locator('.station:target h3')).to_have_text('Charlotte, NC')
    p.goto(base+'maintenance-calendar.html')
    initial=date.fromisoformat(json.loads(Path('src/edition.json').read_text())['monday'])
    assert initial.weekday()==0
    assert p.locator('time').evaluate_all("els=>els.map(el=>el.dateTime)")==[
        (initial+timedelta(weeks=i)).isoformat() for i in range(4)]
    assert not errors,errors
    print('Planner, 348 station matches, links, monthly figures, search loading and calendar passed')
