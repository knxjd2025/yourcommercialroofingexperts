from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page()
 p.set_default_timeout(2500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 for w in (1440,390,320,820,1100):
  p.set_viewport_size(dict(width=w,height=940))
  p.goto('http://localhost:5173')
  p.evaluate("document.fonts.ready")
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if w<=1050:
   p.click("#menu")
  p.click("nav summary")
  p.click("#guides a")
  p.wait_for_selector('#body .item')
  assert p.locator('#body .item').count()==8
  p.click('#body .item')
  p.check('[data-step="0"]')
  if w==1440:
   p.click('#save')
  p.reload()
  assert p.is_checked('[data-step="0"]')
  p.keyboard.press('Escape')
  p.click('.saved')
  p.wait_for_selector('#body .item')
  assert p.locator('#body .item').count()==1
  p.click('#close')
  p.click('[href="#search"]')
  p.fill('[type=search]','tpo')
  assert p.locator('#results .item').count()==1
  p.click('#close')
  for el in p.locator('.tile').all():
   el.click()
   p.wait_for_selector('#body .item')
   p.click('#close')
  print(w,'ok')
 assert not errors,errors
