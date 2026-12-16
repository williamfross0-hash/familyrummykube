// Shared Family Games accessibility layer. No game state, rules, wallet or transport writes.
(() => {
  const screen = document.getElementById('screen-game');
  if (!screen) return;
  const $id = id => document.getElementById(id);
  const labels = {
    'btn-sort-runs':['Sort runs','Arrange by color, then number (7, 8, 9).'],
    'btn-sort-groups':['Sort groups','Arrange by number, then color (7, 7, 7).'],
    'btn-reset-turn':['Undo turn','Return all uncommitted moves to the start of this turn.'],
    'btn-draw-tile':['+ Draw Tile','Draw a tile using the current game rules.'],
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
    // Preserve the original unread badge and its event listeners.
    for (const node of chat.childNodes) {
      if (node.nodeType===Node.TEXT_NODE) { node.textContent='Chat ';break; }
    }
    chat.setAttribute('aria-label','Family chat and game log');
  }
  const rack=$id('player-rack');
  const board=$id('board-sets-container');
  const add=$id('new-set-dropzone');
  if (rack) rack.setAttribute('aria-label','Your tile rack');
  if (board) board.setAttribute('aria-label','Sets on the table');
  if (add) {
    add.textContent='+ New Set';
    add.title='Select a tile in your rack, then choose New Set. You can also drag a tile here.';
  }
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
      const color=['black','blue','red','orange'].find(c=>tile.querySelector('.tile-'+c)||tile.classList.contains('tile-'+c));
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
  const original=renderGameTable;
  renderGameTable=function(...args) {
    const focused=document.activeElement;
    const key=focused?.matches('.rummy-tile[role="button"]') ? focused.dataset.piece : null;
    const rackFocus=key && rack?.contains(focused);
    const result=original.apply(this,args);
    exposeTiles();
    markActions();
    for (const seat of screen.querySelectorAll('#table-seats .table-seat')) {
      if(seat.classList.contains('active')) seat.setAttribute('aria-current','true');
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
