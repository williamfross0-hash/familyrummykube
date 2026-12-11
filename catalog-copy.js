// The selector gives the goal. Help retains the detailed rules for each mode.
(() => {
  const short={
    poker:'Bet, trade cards, and build the best hand.',holdem:'Use shared cards to win the pot.',
    blackjack:'Beat the dealer without going over 21.',bridge:'Bid a contract and win tricks with your partner.',
    pinochle:'Score with melds and tricks in partnerships.',gofish:'Ask for ranks and collect sets of four.',
    war:'Flip higher cards to win the deck.',oldmaid:'Make pairs and avoid the unmatched queen.',
    slapjack:'Slap jacks to collect the pile.',crazyeights:'Match rank or suit. Eights are wild.',
    canasta:'Build seven-card melds with your partner.',euchre:'Choose trump and win tricks with your partner.',
    president:'Play higher sets to empty your hand.',ohhell:'Bid exactly how many tricks you’ll win.',
    rummy500:'Build melds and race to 500 points.',durak:'Beat attacking cards and empty your hand.',
    golf:'Keep your six-card grid low.',yaniv:'Shed high cards and call Yaniv.',
    skipbo:'Build piles in order to clear your stock.',uno:'Match colors or symbols to empty your hand.',
    cribbage:'Peg points and count hands to reach 121.',gin:'Build sets and runs, then knock or go gin.',
    spades:'Bid and win tricks with your partner.',hearts:'Avoid hearts and the queen of spades.',
    castle:'Shed your hand, then clear your castle.',classic:'Clear your rack with groups and runs.',
    twist:'Build groups and runs with special jokers.',tournament:'Open with 40 points and beat the timer.',
    megawrap:'Build runs that wrap from 13 to 1.',thirtyone:'Get close to 31 in one suit.',
    germanwhist:'Win draws, then take seven scoring tricks.',kingscorners:'Shed cards in descending, alternating colors.',
    mexicantrain:'Match dominoes along open trains.',sequence:'Play cards to build lines of five chips.',
    solitaire:'Build four suits from ace to king.',sushigo:'Pick dishes and pass your hand.',
    sleepingqueens:'Wake queens and protect your collection.'
  };
  document.querySelector('[data-tab="howto"]').textContent='Tile basics';
  document.querySelector('[data-tab="modes"]').textContent='Tile variants';
  const controls=$('help-panel-controls');
  const online=controls.children[1];
  online.querySelector('h4').textContent='Online rooms';
  const roomTips=[
    'Share the invite link or six-character room code. Each game has its own seat limit. In the four Rummy Kube tile modes, large tables get extra tiles so everyone starts with 14.',
    'Join Voice in the lobby, at the table, or in Chat. Mute turns off your microphone. The speaker button in Chat silences incoming voices. Leave Voice ends your voice connection.',
    'If you disconnect, rejoin the same room using your profile and player name. When available, the host can choose → Bot to take over a disconnected seat.'
  ];
  online.querySelectorAll('p').forEach((p,i)=>{p.textContent=roomTips[i];});
  const chat=document.createElement('h4');chat.textContent='Room and private chat';controls.append(chat);
  const tileModes=['classic','twist','tournament','megawrap'];
  const modeDetails=Array.from($('help-panel-modes').children);
  tileModes.forEach((id,i)=>{
    const tab=document.querySelector('[data-tab="modes"]').cloneNode(false);
    tab.dataset.tab=id;tab.textContent=GAME_MODES[id].name;
    document.querySelector('[data-tab="modes"]').before(tab);
    const shared=$('help-panel-howto').cloneNode(true);shared.id='help-panel-'+id;shared.classList.add('hidden');
    shared.prepend(modeDetails[i].cloneNode(true));
    cardElement(shared,'p','Start with 14 tiles. Empty your rack to win. Each opponent loses the value left on their rack, and the winner gains those points. If play stalls, the lowest rack penalty wins.');$('help-panel-modes').after(shared);
  });
  window.addEventListener('DOMContentLoaded',()=>{
    for(const [id,copy] of Object.entries(short)) GAME_MODES[id].desc=copy;
    for(const [id,mode] of Object.entries(GAME_MODES)){
      const panel=$('help-panel-'+id);
      if(!panel)continue;
      const intro=document.createElement('p');intro.textContent=mode.desc;
      const title=panel.querySelector('h3');
      if(title)title.after(intro);else panel.prepend(intro);
    }
    const select=$('select-game-mode');
    for(const option of select.options){
      const panel=$('help-panel-'+option.value);
      const seats=option.text.match(/(\d+(?:–\d+| or \d+)?) players?/i)?.[1] || (tileModes.includes(option.value)?'2–8':'');
      if(panel && seats){
        const count=document.createElement('p');
        count.textContent=seats+(seats==='1'?' player':' players');
        const title=panel.querySelector('h3,h4');
        if(title)title.after(count);else panel.prepend(count);
      }
    }
    $('mode-desc-home').textContent=GAME_MODES[select.value].desc;
    for(const id of ['btn-show-rules-home','btn-show-rules-lobby','btn-show-rules-game']){
      $(id).addEventListener('click',()=>{
        const mode=gameState?.mode||select.value;
        if(tileModes.includes(mode)) document.querySelector('[data-tab="'+mode+'"]').click();
      });
    }
  });
})();
