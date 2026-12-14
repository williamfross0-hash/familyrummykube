"""Run with Playwright Chromium installed and FAMILY_GAMES_ACCESS_CODE set."""
import os
import uuid
from playwright.sync_api import sync_playwright

url = os.getenv('FAMILY_GAMES_URL', 'https://williamfross0-hash.github.io/familyrummykube/')

def setup(browser, seat):
    page = browser.new_page()
    page.set_default_timeout(90000)
    page.goto(url, wait_until='domcontentloaded')
    page.fill('#code', os.environ['FAMILY_GAMES_ACCESS_CODE'])
    page.click('form button')
    page.locator('input[type=email]').fill('qa-edition-'+uuid.uuid4().hex+'@example.invalid')
    page.get_by_role('button', name='Open my profile').click()
    page.wait_for_function("typeof roomRecovery !== 'undefined' && tableGames.has('clue')")
    page.fill('#input-player-name', 'QA '+str(seat))
    return page

def join(page, code):
    page.fill('#input-room-code', code)
    page.click('#btn-join-room')
    page.wait_for_function('gameState?.players.length>1')

with sync_playwright() as w:
 b=w.chromium.launch();h,g,v=[setup(b,i) for i in range(3)]
 h.select_option('#select-game-mode','clue');h.click('#btn-create-online')
 h.wait_for_function('gameState?.code && isHost')
 code=h.evaluate('gameState.code');join(g,code);join(v,code);h.wait_for_function('gameState.players.length===3');h.click('#btn-start-game')
 for p in [h,g,v]:p.wait_for_selector('.classic-panel')
 print('joined',g.evaluate('[hostConn.open,hostConn.relayed]'),flush=True)
 def private_check(p):
  assert p.evaluate("Array.isArray(gameState.family.evidence)&&!('hands' in gameState.family)&&!('solution' in gameState.family)&&!('notes' in gameState.family.table)")
  return p.evaluate('gameState.family.evidence')
 cards=private_check(g);assert set(cards).isdisjoint(private_check(v))
 h.evaluate("""()=>{const a={type:'familyMove',round:gameState.family.id,turn:gameState.family.turn,choice:0};applyMoveAction(myPlayerId,a);const turn=gameState.family.turn;applyMoveAction(myPlayerId,a);if(turn!==gameState.family.turn)throw Error('duplicate accepted')}""")
 for i in range(2):h.locator('.classic-actions button').click()
 g.wait_for_function('gameState.turnIndex===1')
 snapshot=g.evaluate('[myPlayerId,gameState.family.turn,gameState.family.id]')
 g.reload(wait_until='domcontentloaded')
 g.wait_for_function("typeof roomRecovery !== 'undefined' && !!document.querySelector('#input-player-name')")
 join(g,code)
 g.wait_for_selector('.classic-actions button')
 assert private_check(g)==cards and snapshot==g.evaluate('[myPlayerId,gameState.family.turn,gameState.family.id]')
 print('private views, duplicate and reconnect passed',flush=True)
 v.wait_for_function('gameState.turnIndex===1');h.close()
 g.wait_for_function('isHost && !isHostDisconnected',timeout=110000)
 g.wait_for_selector('.classic-actions button')
 answer=g.evaluate('gameState.family.solution.slice()')
 for label in ['Make accusation',*answer]:
  g.locator('.classic-actions select').select_option(label=label)
  g.locator('.classic-actions button').click()
  if label=='Make accusation':
   v.wait_for_function('n=>gameState.family.turn>n',arg=snapshot[1])
   assert private_check(v)
 v.wait_for_function("gameState.status==='round_end'")
 assert v.evaluate('gameState.lastRoundSummary.winnerId') == g.evaluate('myPlayerId')
 print('Host loss, promotion, resumed move and final winner passed')
