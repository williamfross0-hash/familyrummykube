"""Measure cold practice launches. Set FAMILY_GAMES_ACCESS_CODE before running."""
import os
import statistics
import time
from playwright.sync_api import sync_playwright

base = os.getenv('FAMILY_GAMES_URL','https://williamfross0-hash.github.io/familyrummykube/')
samples = []
with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    for attempt in range(3):
        page = browser.new_page(viewport={'width':390,'height':844})
        page.set_default_timeout(120000)
        requests = []
        page.on('request',lambda request: requests.append(request.url))
        begin = time.monotonic()
        page.goto(base+'?practice',wait_until='domcontentloaded')
        page.fill('#code',os.environ['FAMILY_GAMES_ACCESS_CODE'])
        page.click('form button')
        page.wait_for_function("typeof roomRecovery !== 'undefined' && tableGames.has('catan')")
        menu = time.monotonic()
        assert not any('/edition-rules/' in u for u in requests)
        page.fill('#input-player-name','QA')
        page.select_option('#select-game-mode','catan')
        page.click('#btn-create-offline')
        page.click('#btn-start-game')
        page.wait_for_selector('.classic-panel')
        samples.append((menu-begin,time.monotonic()-menu))
        assert {u.split('/edition-rules/')[1].split('?')[0] for u in requests if '/edition-rules/' in u} == {'catan.js'}
        page.context.close()
for label,values in zip(['Cold menu','Menu to Catan'],zip(*samples)):
    print(label, 'median',round(statistics.median(values),2),'seconds',values)
