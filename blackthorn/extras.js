/* Personal expedition aids and optional aftermath; core story state remains in play.js. */
(() => {
  const routeKey = 'lantern.blackthorn.route-map.1', epilogueKey = 'lantern.blackthorn.epilogue.1', runKey = 'lantern.blackthorn.prototype.2';
  const rooms = ['Flooded nave', 'Vestry', 'Drowned choir', 'Blind choir stair', 'Belfry well', 'Ossuary alcove', 'Village gate'];
  const graph = {
    'Flooded nave':['Vestry','Drowned choir'], Vestry:['Flooded nave'], 'Drowned choir':['Flooded nave','Blind choir stair','Belfry well'],
    'Blind choir stair':['Drowned choir'], 'Belfry well':['Drowned choir','Ossuary alcove','Village gate'], 'Ossuary alcove':['Belfry well'], 'Village gate':['Belfry well']
  };
  const pins = {clue:'Clue', danger:'Danger', return:'Come back'};
  let pinKind = 'clue', mapDialog, epilogueDialog;
  const read = (key, fallback={}) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  const routeState = () => read(routeKey, {visited:[],pins:{}});
  const currentRun = () => read(runKey, {});
  const carry = () => { try { return window.name.startsWith('lantern-carry:') ? JSON.parse(window.name.slice(14)) : {}; } catch { return {}; } };
  const saveCarry = data => { try { window.name = 'lantern-carry:' + JSON.stringify(data); } catch {} };
  const css = document.createElement('style'); css.textContent = `
    .expedition-dialog{max-width:min(94vw,620px);max-height:92dvh}.route-pin-modes,.route-map-grid{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}.route-pin-modes [aria-pressed=true]{border-color:#f1cc84;box-shadow:0 0 0 1px #f1cc84}.route-room{min-width:min(100%,155px);flex:1 1 155px;text-align:left}.route-room em{display:block;color:#b8c0b3;font:inherit;font-size:.78rem;margin-top:3px}.route-guide{display:flex;gap:7px;align-items:center;margin:6px 0;color:#d8d7c8}.epilogue-scene{padding:12px;margin:12px 0;border:1px solid #745d3c;border-radius:6px;background:linear-gradient(135deg,#281e17,#181f1a)}
  `; document.head.append(css);
  function recordVisit() {
    const name = document.getElementById('location')?.textContent?.trim();
    if (!rooms.includes(name)) return;
    const state = routeState();
    if (!state.visited.includes(name)) { state.visited.push(name); write(routeKey, state); }
  }
  function nextRoom(from, target) {
    const queue = [[from,[]]], seen = new Set([from]);
    for (let i=0; i<queue.length; i++) {
      const [room,path] = queue[i]; if (room===target) return path[0];
      for (const neighbor of graph[room] || []) if (!seen.has(neighbor)) { seen.add(neighbor); queue.push([neighbor,[...path,neighbor]]); }
    }
    return null;
  }
  function guideTo(room) {
    const here = document.getElementById('location')?.textContent?.trim(), next = nextRoom(here, room);
    const option = [...document.querySelectorAll('#travel button')].find(button => button.textContent.trim()===next && !button.disabled);
    if (option) { option.click(); document.getElementById('announcement').textContent = 'Following your come-back pin toward '+room+'.'; }
    else document.getElementById('announcement').textContent = 'The next way toward '+room+' is not open from here yet.';
  }
  function paintRouteMap() {
    if (!mapDialog) return;
    const state = routeState();
    mapDialog._modes.replaceChildren();
    for (const kind of Object.keys(pins)) {
      const button = document.createElement('button'); button.type='button'; button.textContent=pins[kind]; button.setAttribute('aria-pressed',String(pinKind===kind)); button.onclick=()=>{pinKind=kind;paintRouteMap()}; mapDialog._modes.append(button);
    }
    mapDialog._grid.replaceChildren();
    for (const room of rooms) {
      if (!state.visited.includes(room)) continue;
      const button = document.createElement('button'), mark = state.pins[room]; button.type='button'; button.className='route-room'; button.textContent=room;
      const note = document.createElement('em'); note.textContent=mark ? pins[mark]+' pin · tap to change' : 'Tap to mark'; button.append(note);
      button.onclick=()=>{const next=routeState();next.pins[room]=pinKind;write(routeKey,next);paintRouteMap()}; mapDialog._grid.append(button);
    }
    mapDialog._guides.replaceChildren();
    for (const [room, mark] of Object.entries(state.pins)) if (mark==='return' && state.visited.includes(room)) {
      const line=document.createElement('div'), button=document.createElement('button'); line.className='route-guide'; line.textContent='Come back · '+room; button.type='button'; button.textContent='Guide me'; button.onclick=()=>guideTo(room); line.append(button); mapDialog._guides.append(line);
    }
    if (!mapDialog._grid.children.length) mapDialog._grid.textContent='Travel to a room first; visited rooms appear here.';
    if (!mapDialog._guides.children.length) mapDialog._guides.textContent='Mark a visited room “Come back” to save a return trail.';
  }
  function openRouteMap() {
    if (!mapDialog) {
      mapDialog=document.createElement('dialog'); mapDialog.className='expedition-dialog'; const title=document.createElement('h2'), body=document.createElement('p'), modes=document.createElement('div'), grid=document.createElement('div'), guides=document.createElement('div'), clear=document.createElement('button'), close=document.createElement('button');
      title.textContent='Personal route map'; body.textContent='Choose a pin, then tap a room you have visited. Pins are saved only in your Blackthorn expedition; they do not alter the timed route.'; modes.className='route-pin-modes'; grid.className='route-map-grid';
      clear.type='button'; clear.textContent='Clear pins'; clear.onclick=()=>{const state=routeState();state.pins={};write(routeKey,state);paintRouteMap()}; close.textContent='Close';close.onclick=()=>mapDialog.close(); mapDialog.append(title,body,modes,grid,guides,clear,close);mapDialog._modes=modes;mapDialog._grid=grid;mapDialog._guides=guides;document.body.append(mapDialog);
    }
    paintRouteMap(); if (!mapDialog.open) mapDialog.showModal();
  }
  function resultText(choice) {
    return choice==='aloud'
      ? 'At dusk, Agnes reads the steward’s order in the square. The council hears each household named and strikes the levy from the parish ledger. The next week, the village hangs seven candle plates at the chapel door, including the Reed mark.'
      : 'At each Reed doorstep, you place a copied order and listen before anyone speaks. The households decide together how to answer it. At the next assembly they bring the order themselves; the council restores the name and funds the lower-road warning bell.';
  }
  function showEpilogue() {
    const saved=read(epilogueKey,{});
    if (!epilogueDialog) { epilogueDialog=document.createElement('dialog');epilogueDialog.className='expedition-dialog';document.body.append(epilogueDialog); }
    epilogueDialog.replaceChildren(); const title=document.createElement('h2'), body=document.createElement('p'), scene=document.createElement('p'), close=document.createElement('button'); title.textContent='After Blackthorn';scene.className='epilogue-scene';close.textContent='Close';close.onclick=()=>epilogueDialog.close();
    if (saved.choice) { body.textContent='Your choice reached the village after the bell went quiet.'; scene.textContent=resultText(saved.choice); }
    else { body.textContent='The sealed steward’s order can be made public, or given first to the households it harmed. Both paths restore the Reed name, but they ask different things of the village.'; for (const [choice,label] of [['aloud','Read the steward’s order aloud'],['private','Give the order privately to the affected households']]) { const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=()=>{write(epilogueKey,{choice});showEpilogue()};epilogueDialog.append(button); } }
    epilogueDialog.prepend(title,body,scene);epilogueDialog.append(close);if(!epilogueDialog.open)epilogueDialog.showModal();
  }
  function visitArchivist() {
    const next={...carry(),rubbing:true};saveCarry(next);location.assign('https://lantern-chronicles-family-games.precision-co-1669.chatgpt.site/#rubbing=blackthorn');
  }
  function decorate() {
    recordVisit(); const run=currentRun(), actions=document.querySelector('.mast-actions'), choices=document.getElementById('choices');
    if (actions && !document.getElementById('route-map-open')) { const button=document.createElement('button');button.id='route-map-open';button.className='minor';button.textContent='Route map';button.onclick=openRouteMap;actions.append(button); }
    if (actions && run.flags?.rubbing && !document.getElementById('archivist-open')) { const button=document.createElement('button');button.id='archivist-open';button.className='minor';button.textContent='Archivist';button.onclick=visitArchivist;actions.append(button); }
    if (run.flags?.remembered && actions && !document.getElementById('after-blackthorn')) { const button=document.createElement('button');button.id='after-blackthorn';button.className='minor';button.textContent='Afterward';button.onclick=showEpilogue;actions.append(button); }
    if (run.flags?.remembered && choices && !choices.querySelector('[data-epilogue-choice]')) { const button=document.createElement('button');button.type='button';button.dataset.epilogueChoice='true';button.textContent=read(epilogueKey,{}).choice?'Read the village aftermath':'Decide how to deliver the steward’s order';button.onclick=showEpilogue;choices.append(button); }
  }
  new MutationObserver(decorate).observe(document.body,{childList:true,subtree:true,characterData:true});
    if (location.hash==='#archivist') document.getElementById('announcement').textContent='The archivist is waiting in another Lantern tale. Find the forked reed rubbing at the knight’s wrist, then use Archivist in the masthead.';
  document.addEventListener('DOMContentLoaded',decorate); setTimeout(decorate,0);
})();

