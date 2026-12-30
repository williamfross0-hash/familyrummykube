// Use the local player's view for action hints and settlement details.
function roundRewardText() {
  if (!lastRoundCoinsEarned) return '';
  const base = lastRoundCoinsEarned - lastStreakBonus;
  const scale = base >= 40000 ? 1000 : 1;
  const format = n => n.toLocaleString('en-US');
  const parts = base === 500 * scale
    ? [format(base) + ' for winning ' + GAME_MODES[gameState.mode].name]
    : [format(40 * scale) + ' for completing the hand'];
  if (base === 190 * scale) parts.push(format(150 * scale) + ' for winning');
  if (lastStreakBonus) parts.push(format(lastStreakBonus) + ' for three consecutive wins');
  return '+' + format(lastRoundCoinsEarned) + ' Family Coins · ' + parts.join(' + ') + ' · Balance ' + format(wallet.coins);
}
(() => {
  function instruction(me) {
    if (isHostDisconnected) return 'Host disconnected. Waiting to reconnect.';
    const mode = gameState.mode, seat = gameState.players.indexOf(me);
    const status = $('turn-status-text').textContent;
    if (window.FGBoardRoll?.pending(mode,gameState.family?.id)) return status;
    if (gameState.status !== 'playing') return 'Hand complete.';
    if (mode === 'hearts' && gameState.hearts.passing && !gameState.hearts.confirmed[seat]) {
      return passSelection.length === 3 ? 'Confirm your three cards to pass.' : status + ' · ' + passSelection.length + ' of 3 selected.';
    }
    if (mode === 'castle') return Array.from(document.querySelectorAll('.castle-pile-status > *'), el => el.textContent).join(' ');
    if (mode === 'cribbage' || mode === 'skipbo' || mode === 'uno') {
      const g = mode === 'skipbo' && isHost ? skipboView() : gameState[mode];
      if (seat !== g.actor) return 'Waiting for ' + gameState.players[g.actor].name + '.';
      if (mode === 'cribbage') {
        if (g.phase === 'discard') {
          const need = g.seats === 4 ? 1 : 2, n = cribSelection.ids.length;
          return (n === need ? 'Send the selected cards to the crib' : 'Choose cards for the crib') + ' · ' + n + ' of ' + need + ' selected.';
        }
        return me.rack.some(c => g.count + cribValue(c) <= 31)
          ? 'Play a card that keeps the count at 31 or less. Count ' + g.count + '.'
          : 'No card fits. Select Go.';
      }
      if (mode === 'skipbo') {
        if (!me.rack.length && document.querySelector('#card-hand-dock button:not(:disabled)')?.textContent.includes('Pass')) return 'Select Pass to end your turn.';
        if (!skipboSelected) return 'Select a stock, hand, or discard card to build. Discard a hand card to end your turn.';
        const canBuild = g.builds.some(p => !skipboSelected.value || skipboSelected.value === p.count + 1);
        const discard = skipboSelected.source === 'hand';
        if (canBuild) return 'Choose a matching build pile' + (discard ? ', or one of your discard piles to end your turn.' : '.');
        return discard ? 'Choose one of your discard piles to end your turn, or select another card.' : 'No build accepts this card. Select another card.';
      }
      if (g.phase === 'challenge') return 'Accept the Draw 4 or challenge it.';
      if (g.phase === 'color') return 'Choose the next color.';
      return g.drawn != null ? 'Play the drawn card if it fits, or choose Keep drawn card.' : 'Play a matching card or wild, or draw one.';
    }
    if (familyGames[mode]) {
      const casino = casinoModes.has(mode);
      const view = isHost ? (casino ? casinoView(seat) : fgView(seat)) : gameState.family;
      const moves = casino ? view.options : view.choices;
      if (!moves?.length) return status;
      if (mode === 'oldmaid') return 'Choose a face-down card from ' + gameState.players[view.neighbor].name + '’s hand.';
      if (mode === 'gofish') return 'Choose whom to ask and a rank from your hand.';
      if (moves.length === 1) return moves[0].label || status;
      if (casino && view.phase === 'Exchange cards') return 'Select cards to exchange, or keep your hand.';
      // Ticket opening has four actual Keep buttons; do not repeat their full labels in the live cue.
      if (mode === 'ticket' && view.phase === 'Choose destination tickets' && Array.isArray(view.offer) && view.offer.length === 3 &&
          moves.length === 4 && moves.every(m => typeof m.label === 'string' && m.label.startsWith('Keep '))) return view.phase + '.';
      if (moves.length <= 4 && moves.every(m => m.label)) return moves.map(m => m.label).join(' · ');
      return view.phase + ' · Choose an available move.';
    }
    return status;
  }
  const renderTable = renderGameTable;
  renderGameTable = function() {
    renderTable();
    const me = getPlayerById(myPlayerId);
    const tile = $('screen-game').dataset.pieceType === 'tile';
    const anchor = tile ? $('rack-area') : $('card-hand-dock').querySelector('h3') || $('card-hand-dock').firstElementChild;
    if (!anchor || !me) return;
    let note = anchor.querySelector(':scope > .action-prompt');
    if (!note) {
      note = document.createElement('span');note.className = 'action-prompt';note.setAttribute('role','status');
      if (tile) anchor.prepend(note); else anchor.append(note);
    }
    const next = instruction(me);
    if (note.textContent !== next) note.textContent = next;
  };
  document.addEventListener('click', () => {
    if (typeof gameState === 'undefined' || gameState?.mode !== 'uno') return;
    if (Array.from($('castle-table').querySelectorAll('p')).some(p => p.textContent === 'Choose the next color')) {
      const note = $('card-hand-dock').querySelector('.action-prompt');
      if (note) note.textContent = 'Choose the next color.';
    }
  });
  function subsets(cards) {
    return Array.from({length:2 ** cards.length - 1}, (_, i) => cards.filter((_, j) => (i+1) & (1 << j)));
  }
  function cribLines(hand, cut, score) {
    const all = [...hand,cut], groups = subsets(all), lines = [];
    const add = (label, cards, points) => lines.push(label + ' · ' + cards.map(castleCardName).join(' ') + ' · +' + points);
    let longest = 0, runs = [];
    for (const cards of groups) {
      if (cards.reduce((n,c) => n+cribValue(c),0) === 15) add('Fifteen', cards, 2);
      const ranks = cards.map(cribRank).sort((a,b) => a-b);
      if (cards.length === 2 && ranks[0] === ranks[1]) add('Pair', cards, 2);
      if (cards.length >= 3 && cards.length >= longest && ranks.every((r,i) => !i || r===ranks[i-1]+1)) {
        if (cards.length > longest) runs = [];
        longest = cards.length;runs.push(cards);
      }
    }
    runs.forEach(cards => add('Run', cards, longest));
    if (score.flush) add('Flush', score.flush===5 ? all : hand, score.flush);
    if (score.nobs) add('Nobs', [hand.find(c => c.rank===11 && c.suit===cut.suit), cut], 1);
    return lines;
  }
  const renderSummary = renderRoundSummary;
  renderRoundSummary = function(summary) {
    renderSummary(summary);
    if (lastRoundCoinsEarned) $('round-end-coin-reward').textContent = roundRewardText();
    if (summary.skipboId && gameState.skipbo?.lastPlay) {
      const play = gameState.skipbo.lastPlay;
      $('round-end-subtitle').textContent = 'Last stock card · ' + (play.card.value || 'Skip-Bo wild') + ' to build pile ' + (play.pile + 1) + '.';
    }
    if (summary.unoId && gameState.uno?.top) {
      const card = gameState.uno.top;
      $('round-end-subtitle').textContent += ' · Final card ' + [card.color,card.kind].filter(Boolean).join(' ');
    }
    const cut = gameState.cribbage?.cut;
    if (!summary.cribbageId || !cut) return;
    const seats = $('round-end-scores').querySelectorAll('.hearts-seat');
    summary.revealed.forEach((r,i) => {
      const details = cardElement(seats[i],'details','','result-detail');
      cardElement(details,'summary','Scoring cards · starter '+castleCardName(cut));
      const lines = cribLines(r.cards,cut,r.score);
      for (const line of lines.length ? lines : ['No scoring combinations.']) cardElement(details,'p',line);
    });
  };
  const renderBaseCasino = renderCasino;
  renderCasino = function(me) {
    renderBaseCasino(me);
    if (!me || gameState.family.phase !== 'Settled') return;
    const seat = gameState.players.indexOf(me), g = isHost ? casinoView(seat) : gameState.family;
    const panel = $('castle-table').firstElementChild;
    const detail = cardElement(panel,'section','','result-detail');
    const row = gameState.lastRoundSummary?.scores.find(p => p.id === me.id);
    if (row) cardElement(detail,'strong','Your coins · buy-in '+row.deposit+' · committed '+row.stake+' · returned '+row.returned+' · net '+(row.delta>0?'+':'')+row.delta);
    if (gameState.mode === 'blackjack') {
      for (const h of g.chairs[seat].hands) cardElement(detail,'p',bjValue(h.cards)+' against dealer '+bjValue(g.dealerHand)+' · '+h.outcome);
      return;
    }
    if (!g.showdown) { cardElement(detail,'p','Hand decided by folds.');return; }
    // Use only cards revealed at showdown. Distinct stake levels determine side-pot eligibility.
    const hands = g.chairs.map(c => {
      if (!c.reveal.length) return null;
      return subsets([...c.reveal,...g.board]).filter(cards => cards.length===5)
        .map(cards => ({cards,score:pokerFive(cards)})).sort((a,b) => pokerCompare(b.score,a.score))[0];
    });
    const shown = new Set();
    for (const level of new Set(g.chairs.map(c=>c.paid).filter(Boolean))) {
      const contributors = g.chairs.map((c,i)=>c.paid>=level?i:-1).filter(i=>i>=0);
      if (contributors.length<2) continue;
      const ranked = contributors.filter(i=>hands[i]).sort((a,b)=>pokerCompare(hands[b].score,hands[a].score));
      for (const i of ranked) {
        const hand = hands[i];
        if (shown.has(i) || pokerCompare(hand.score,hands[ranked[0]].score)!==0) continue;
        shown.add(i);
        cardElement(detail,'p',gameState.players[i].name+' · '+pokerNames[hand.score[0]]);
        const cards = cardElement(detail,'div','','result-cards');
        for (const c of hand.cards) cardElement(cards,'span',fgName(c),[1,2].includes(c.suit)?'red':'');
      }
    }
  };
})();
