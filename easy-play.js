// Shared Family Games accessibility layer. No game state, rules, wallet or transport writes.
(() => {
  const screen = document.getElementById('screen-game');
  if (!screen) return;
  const $id = id => document.getElementById(id);
  const labels = {
    'btn-sort-runs':['Sort runs','Arrange by color, then number (7, 8, 9).'],
    'btn-sort-groups':['Sort groups','Arrange by number, then color (7, 7, 7).'],
    'btn-reset-turn':['Undo turn','Return all uncommitted moves to the start of this turn.'],
    'btn-end-turn':['End Turn ✓','Confirm your move and finish your turn.'],
    'btn-show-rules-game':['Help','Open the rules and how to play.'],
    'btn-leave-game':['Leave','Leave the current table.']
  };
  for (const [id,[label,description]] of Object.entries(labels)) {
    const button=$id(id);
    if (!button) continue;
    button.textContent=label;
    button.title=description;
    button.setAttribute('aria-label',label);
  }
  const chat=$id('btn-toggle-chat');
  if (chat) {
    // Add the label only if the original markup contains just an icon.
    // Keep the unread badge and its event listeners.
    if(!/\bchat\b/i.test(chat.textContent)){
      const icon=Array.from(chat.childNodes).find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.includes('💬'));
      if(icon)icon.textContent='💬 Chat ';
    }
    chat.setAttribute('aria-label','Family chat and game log');
  }
  const rack=$id('player-rack');
  const board=$id('board-sets-container');
  if (rack) rack.setAttribute('aria-label','Your tile rack');
  if (board) board.setAttribute('aria-label','Sets on the table');
  const status=$id('turn-status-text');
  status?.setAttribute('role','status');
  status?.setAttribute('aria-live','polite');
  const timer=$id('game-timer-pill');
  timer?.setAttribute('aria-label','Time remaining in the current turn');

  function exposeTiles() {
    if (screen.dataset.pieceType !== 'tile') return;
    const tiles = [...(rack?.querySelectorAll('.rummy-tile')||[]),...(board?.querySelectorAll('.rummy-tile')||[])];
    for (const tile of tiles) {
      // The actual renderer decides whether a tile can be manipulated.
      if (!tile.draggable) {
        tile.removeAttribute('tabindex');
        tile.removeAttribute('role');
        tile.removeAttribute('aria-pressed');
        continue;
      }
      tile.tabIndex=0;
      tile.setAttribute('role','button');
      tile.setAttribute('aria-pressed',String(tile.classList.contains('selected')));
      const color=tile.dataset.tileInk||['black','blue','red','orange'].find(c=>tile.querySelector('.tile-'+c)||tile.classList.contains('tile-'+c));
      const value=tile.firstElementChild?.textContent?.trim();
      tile.setAttribute('aria-label',tile.title || [color,value,'tile'].filter(Boolean).join(' '));
    }
  }
  // Route keyboard activation through the exact same click handler as touch/mouse.
  screen.addEventListener('keydown',event=>{
    if (!['Enter',' '].includes(event.key)||event.repeat) return;
    const tile=event.target.closest('.rummy-tile[role="button"][draggable="true"]');
    if (!tile || !screen.contains(tile)) return;
    event.preventDefault();
    tile.click();
  });
  function markActions() {
    // Only recognize explicit text commands; keep all board cells and pieces untouched.
    for (const button of screen.querySelectorAll('#castle-table button,#card-hand-dock button')) {
      if (button.matches('.castle-card,.uno-card,.skipbo-card,.special-face,.num-card,.domino-piece,.word-tile,.candy-card,.memory-piece')) continue;
      const label=button.textContent.trim().replace(/\s+/g,' ');
      if (/^(?:draw(?: (?:a |one )?(?:card|tile|from (?:stock|deck|discard)))?|roll(?: (?:dice|again))?|spin(?: (?:the )?spinner)?|end turn|pass|confirm(?: (?:move|selection|pass))?|play selected|discard selected|go)(?:[.!✓]?)$/i.test(label)) {
        button.dataset.easyAction='true';
      } else if (button.dataset.easyAction) delete button.dataset.easyAction;
    }
  }

  // Render only public, already-disclosed Canasta melds as playing cards.
  // Existing stock/discard nodes (and their event handlers) are moved, not
  // recreated. No hand, rules, score, or multiplayer state is modified.
  function renderCanastaMelds() {
    if (screen.dataset.pieceType !== 'canasta') return;
    const panel=screen.querySelector('#castle-table .castle-panel');
    const stock=panel?.querySelector(':scope > .castle-pile-pair');
    if (!stock || panel.querySelector(':scope > .canasta-table-layout')) return;
    const rows=[...panel.querySelectorAll(':scope > p.live-play')].map(row=>{
      const team=row.textContent.match(/^(Blue|Gold)\s*·\s*/)?.[1];
      const cards=[...row.querySelectorAll(':scope > .deal-token')].map(token=>token.textContent.trim());
      return {row,team,cards,complete:/·\s*Canasta\s*$/i.test(row.textContent)};
    }).filter(meld=>meld.team&&meld.cards.length&&meld.cards.every(card=>/^(?:10|[2-9AJQK])[♣♦♥♠]$|^Joker$/i.test(card)));
    const create=(parent,tag,cls,text)=>{
      const node=document.createElement(tag);
      if(cls)node.className=cls;
      if(text)node.textContent=text;
      parent.append(node);
      return node;
    };
    const layout=document.createElement('section');
    layout.className='canasta-table-layout';
    layout.setAttribute('aria-label','Public Canasta table');
    stock.before(layout);
    const station=create(layout,'div','canasta-deck-station');
    station.append(stock);
    const discard=[...panel.querySelectorAll(':scope > .labeled-hand')].find(node=>node.querySelector('strong')?.textContent.trim()==='Discard');
    if(discard)station.append(discard);
    const groups={};
    for(const team of ['Blue','Gold']){
      const region=create(layout,'section','canasta-team canasta-team-'+team.toLowerCase());
      region.setAttribute('aria-label',team+' team melds');
      create(region,'h4','canasta-team-name',team);
      groups[team]=create(region,'div','canasta-meld-groups');
    }
    for(const meld of rows){
      const pile=create(groups[meld.team],'div','canasta-meld-group');
      pile.setAttribute('role','group');
      pile.setAttribute('aria-label',meld.team+' meld: '+meld.cards.join(', ')+(meld.complete?', Canasta':''));
      const fan=create(pile,'div','canasta-meld-fan');
      for(const label of meld.cards){
        const joker=/^Joker$/i.test(label), rank=joker?'JOKER':label.slice(0,-1), suit=joker?'':label.slice(-1);
        const face=create(fan,'span','canasta-meld-card'+(/[♥♦]/.test(suit)?' red':'')+(joker?' joker':''));
        face.setAttribute('role','img');
        face.setAttribute('aria-label',label);
        const corner=create(face,'span','canasta-card-corner',rank);
        create(corner,'span','',suit);
        create(face,'span','canasta-card-center',joker?'★':suit);
        const bottom=create(face,'span','canasta-card-corner canasta-card-bottom',rank);
        create(bottom,'span','',suit);
      }
      if(meld.complete)create(pile,'strong','canasta-complete','Canasta');
      meld.row.remove();
    }
  }
  const original=renderGameTable;
  renderGameTable=function(...args) {
    const focused=document.activeElement;
    const key=focused?.matches('.rummy-tile[role="button"]') ? focused.dataset.piece : null;
    const rackFocus=key && rack?.contains(focused);
    const result=original.apply(this,args);
    exposeTiles();
    renderCanastaMelds();
    // Plain Joker faces have no suit/rank corner artwork. Use a fitted label
    // without resizing the card or touching its click/drag behavior.
    for (const card of screen.querySelectorAll('#castle-table .castle-card, #card-hand-dock .castle-card')) {
      if (!card.children.length && /^Joker$/i.test(card.textContent.trim())) {
        card.dataset.jokerFace='true';
        if (!card.hasAttribute('aria-label'))card.setAttribute('aria-label','Joker');
      }
    }
    markActions();
    for (const seat of screen.querySelectorAll('#table-seats .table-seat')) {
      if(seat.classList.contains('active')) seat.setAttribute('aria-current','true');
      else seat.removeAttribute('aria-current');
    }
    // The shared trick-taking/meld renderer already prefixes the name of
    // the active seat with ▸. Mirror that rendered turn marker instead of
    // guessing from the local hand (Bridge may be playing from dummy).
    // Specialty games with simultaneous selections never publish a Turn
    // label; do not single out an arbitrary player in those phases.
    for (const seat of screen.querySelectorAll('#castle-table .hearts-seat, #castle-table .special-seat')) {
      const active = seat.matches('.hearts-seat')
        ? (seat.querySelector('strong')?.textContent.trimStart().startsWith('▸') ?? false)
        : [...seat.querySelectorAll(':scope > small')].some(label=>label.textContent.trimEnd().endsWith(' · Turn'));
      if (active) seat.setAttribute('aria-current','true');
      else seat.removeAttribute('aria-current');
    }
    if (key && !focused.isConnected) {
      const region=rackFocus ? rack : board;
      const replacement=Array.from(region?.querySelectorAll('.rummy-tile[role="button"]')||[]).find(tile=>tile.dataset.piece===key);
      replacement?.focus({preventScroll:true});
    }
    // Reuse the existing turn instructions rather than inferring turns from
    // turnIndex (some games have simultaneous or separate-table actions).
    for (const note of screen.querySelectorAll('.action-prompt')) {
      note.setAttribute('aria-live','polite');
      note.setAttribute('aria-atomic','true');
    }
    // Match the base game's validation and click handlers; never enable a
    // disabled button or rewrite the game-specific prompt.
    return result;
  };
  exposeTiles();
})();
