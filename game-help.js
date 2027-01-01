// These opening instructions follow the rules used at this table. The detailed
// scoring rules and illustrated examples from each game remain available below.
const familyTurnGuides = {
  craps:['Bring Family Coins to the table or sit out. Pick a bet and confirm the amount in multiples of 1,000.','The shooter rolls for everyone. Pass wins on 7 or 11, loses on 2, 3 or 12 and otherwise sets a point.','Once a point is set, Pass needs it again before 7. Don’t Pass needs 7 first. Optional odds pay according to the point.'],
  go:['Black goes first. Tap an empty intersection to place a stone.','Surround a connected group on every open side to capture it. Keep at least one open side for your own group.','Play out any disputed stones. Pass when you are finished. Two straight passes score stones and surrounded empty points. White starts scoring with 6.5 extra points.'],
  candyland:['Pick a candy pawn. Tap Draw card when your name is shown.','Move to the next matching color, or the second match for a double. Picture cards go straight to the named landmark.','Arrows give shortcuts. Sticky licorice costs one turn. Reach Candy Castle first to win.'],
  scrabble:['Choose the first square and direction. Type the whole word, including letters already on the board.','Cover the center on the first move. After that, connect to existing tiles. Every word formed must be in the ENABLE word list.','Use premium squares to score more. You may pass or select rack tiles to exchange. Open Full rules for scoring and the endgame.'],
  yahtzee:['Roll five dice. Tap the ones to keep, then roll the rest. You have up to three rolls.','Choose a score in an empty box. It stays there, even if it is zero.','Fill all thirteen boxes. Highest total wins. Open Full rules for bonuses and extra Yahtzees.'],
  chess:['Select your piece and then its destination. White starts.','Keep your king safe. If you promote a pawn, choose the new piece.','Checkmate the other king to win. Open Full rules for special moves and draws.'],
  checkers:['Select a marked piece and its diagonal destination.','Take a jump whenever possible. Continue a multiple jump with the same piece.','Reach the far edge to become a king. Leave your opponent without a legal move to win.'],
  battleship:['Use Show my fleet to see your ships. Return to Target sea to shoot.','Tap an untried square. A cross marks a hit. A dot marks a miss.','Sink the five opposing ships before your own fleet is sunk.'],
  connectfour:['Choose any column with room. Your disc drops to the bottom or lands on the disc beneath it.','Take turns. Connect four of your discs across, down, or diagonally.','A full board without four in a row is a draw.'],
  reversi:['Tap a marked square to trap opposing discs between two of yours.','Trapped discs flip in every straight line you complete. If a player has no move, their turn passes.','When neither side can play, the player with more discs wins. Equal counts are a draw.'],
  chutes:['Choose an available animal and wait for everyone to pick.','Tap Spin. Move forward 1–6 squares. Land on a ladder to climb or on a chute to slide down. Follow the arrow to your new square.','Reach 100 first to win 500,000 Family Coins. If your spin goes past 100, stay put. A ladder ending on 100 also wins.'],
  life:['Claim a vehicle. Choose Work for a free start or College for a higher salary after paying tuition.','Spin and follow the road. Collect each payday you pass. Stop at Home, Wedding, and Family to choose what happens next.','Everyone plays until retirement. The highest final savings wins. The shop has fifteen optional Life sets. Everyone sees every vehicle in their own chosen style.'],
  monopoly:['Pick an available piece. The first player to claim it keeps it for the match.','Roll two dice and move around the board. Buy a vacant deed or auction it. Collect rent, build on complete colors, and mortgage deeds when you need cash.','Win 500,000 Family Coins by staying solvent after everyone else goes bankrupt, or by having the highest net worth after 40 turns each. Shop → Monopoly sets changes the board, cards, dice and pieces on your own screen.'],
  bergen: ['Make the two ends of the domino chain show the same number.', 'Place a tile on a matching end. If neither end fits, draw until you can play or only two tiles remain. Then pass.', 'Matching ends earns points during play. With two players race to 15. With three or four race to 10.'],
  blackjack: ['Beat the dealer’s total without going over 21.', 'Bet at least 1,000 coins. Choose Hit for another card or Stand to keep your total. Aces count as 1 or 11. Jacks, queens and kings count as 10.', 'Over 21 loses immediately. Otherwise you win if the dealer goes over 21 or finishes below you.'],
  blockdominoes: ['Be the first to use all your dominoes.', 'Match the number on one half of your tile to an open end. If it fits both ends, choose one. If nothing fits, pass.', 'An empty rack ends the hand. If everyone passes, compare the dots left in each rack. Fewer is better.'],
  bridge: ['Work with the player opposite you. Bid how many tricks your team can take, then try to take them.', 'A trick is one card from each player. A bid of 2 hearts promises eight tricks with hearts as trump. Bid higher or pass. After bidding, follow the first suit played whenever you can.', 'The highest trump takes the trick. If nobody plays trump, the highest card in the first suit takes it. The player who plays the contract also chooses cards from their partner’s exposed hand. Highest team score after four deals wins.'],
  canasta: ['With your partner, collect seven cards of one rank, such as seven queens. This is a canasta.', 'Draw a card, lay down matching cards or add to your team’s groups, then discard. To take the discard pile, you must immediately use its top card in a group.', 'Your team needs a canasta before either partner can empty their hand. Cards left in hand cost points. Play to 5,000.'],
  castle: ['Get rid of your hand, then your face-up cards, then your face-down cards.', 'Before play, swap cards if you want and choose Ready. Play a card at least as high as the top discard, or play several of the same rank. If you cannot play, take the pile.', 'A 2 resets the pile. A 10 clears it and gives you another turn. After the draw pile and your hand are empty, use your castle cards. First to clear everything wins.'],
  chickenfoot: ['Finish ten hands with the fewest dots left in your rack.', 'Match a tile to an open end. Fill all four branches of the starting double first. After any new double, fill its three branches before playing elsewhere.', 'If stuck, draw once. Play the tile if it fits or pass. Each dot left counts against you. Double blank costs 50.'],
  concentration: ['Find more matching picture pairs than anyone else.', 'Choose two covered spaces, one at a time. Remember both pictures. If they match, choose Collect pair and take another turn.', 'If they differ, let everyone see them, then choose Cover cards. Each pair scores one point. Most points after all twelve pairs wins.'],
  crazyeights: ['Be first to empty your hand.', 'Match the top card’s suit or rank. For example, on a six of hearts you can play any heart or any six. An eight lets you choose the next suit.', 'If you cannot play, draw one. Play it if it fits. Otherwise the next player goes.'],
  cribbage: ['Move your pegs to 121 before your opponent or the other team.', 'First choose cards for the crib, the dealer’s extra hand. Then take turns playing one card at a time. Keep the running total at 31 or less. When none of your cards fits, choose Go.', 'Making 15 or 31 scores two. Pairs and runs also score. After play, hands are counted with the shared starter card, then the dealer counts the crib.'],
  drawdominoes: ['Empty your rack and score the dots left in the other racks.', 'Play the highlighted opening tile. After that, match a number on your tile to either open end. Choose Left or Right if both fit.', 'If stuck, draw until you can play. Pass only when the draw pile is empty. First to 100 wins.'],
  durak: ['Get rid of your cards before you become the last player holding any.', 'When attacking, play a card. When defending, cover it with a higher card of the same suit or a trump against a different suit. If you cannot or do not want to cover it, take the cards.', 'The attacker can add cards whose ranks are already on the table. Once the draw pile runs out, an empty hand is safe.'],
  euchre: ['With your partner, take at least three of the five tricks when your team chooses trump.', 'Choose the turned suit as trump or pass. Once play starts, follow the first suit if you can. The jack of trump is highest. The other jack of the same color also counts as trump and ranks second.', 'A trick is one card per player. The strongest trump wins it, or the highest card of the first suit if no trump was played. First team to 10 points wins.'],
  gin: ['Arrange your hand into matching ranks or consecutive cards of one suit. Keep the value of leftover cards low.', 'Draw one card and select one to discard. Check the points left outside your groups. With 10 or fewer, you can knock to end the hand. With zero, you can go gin.', 'Knocking can backfire if the defender finishes with the same or fewer leftover points. Play to 100 head-to-head or 125 in partnerships.'],
  fivesandthrees: ['Make the exposed domino ends add to a multiple of three or five.', 'Match a tile to either open end. Count both halves of an exposed double. Draw if you cannot play, then pass if the pile is empty and you still cannot play.', 'A total of 9 earns 3 points. A total of 10 earns 2. A total of 15 earns 5 plus 3, or 8 points. First to 61 wins.'],
  germanwhist: ['Build a strong hand while the draw pile lasts. Then win at least seven of the last thirteen tricks.', 'Each of you plays one card. Follow the first suit if you can. The first face-up draw card sets trump. A trump beats another suit.', 'Early trick winners take the visible draw card and lead next. The other player draws unseen. Once the draw pile is empty, every trick counts.'],
  gofish: ['Collect sets of all four cards of the same rank.', 'Choose a rank you hold and ask one player for it. If they have any, they give you all of that rank and you go again. Otherwise draw a card.', 'Drawing the requested rank also gives you another turn. The game sets completed groups aside. Most groups wins.'],
  golf: ['Finish nine hands with the lowest total in your six-card grid.', 'Turn up two cards to start. Draw a card and use it to replace any grid card. If you drew from the stock, you can discard it instead and reveal one hidden card.', 'Two equal ranks in the same column score zero together. Kings score zero and twos score minus two. When someone reveals all six cards, everyone scores.'],
  hearts: ['Take as few penalty cards as possible. Each heart costs 1 and the queen of spades costs 13.', 'When prompted, choose three cards to pass. The two of clubs leads the first trick. Play the same suit as the first card if you can. The highest card of that suit takes the trick and leads next.', 'If you take all 26 penalty points, your opponents get them instead. Once someone reaches 100, the lowest score wins unless there is a tie for lowest.'],
  idoubtit: ['Be first to play your last card and get through the challenges.', 'Look at the required rank. Choose one card from your hand to play face down. You claim it has that rank even if it does not. Opponents take turns choosing Believe or I doubt it!', 'If challenged, reveal the card. If you bluffed, you take the whole pile. If you told the truth, the challenger takes it. Claims move from ace through king and start again.'],
  kingscorners: ['Empty your hand by building piles from high to low in alternating colors.', 'For example, put a red seven on a black eight. Choose a card or a whole pile, then a highlighted destination. Only a king can start an empty corner.', 'Make as many plays as you want. Draw one to end your turn. If the stock runs out and everyone is stuck, fewest cards wins.'],
  knockoutwhist: ['Win at least one trick each deal to stay in the game.', 'Each player plays one card. Follow the first suit if possible. The highest trump wins, or the highest card of the first suit if nobody plays trump. The winner leads next.', 'Start with seven cards. Each new deal has one fewer card and a new trump suit. Players who won no tricks sit out. Last player left wins.'],
  mexicantrain: ['Match dominoes on trains and finish with the fewest dots left over.', 'Match the open end of your train, the shared train or another player’s marked train. A double must be covered before anyone plays elsewhere.', 'If stuck, draw once. If you still cannot play, your train opens to others. Play on your own train to close it. Lowest total after the double-blank round wins.'],
  muggins: ['Score by making the open ends of the domino chain add to a multiple of five.', 'Match one half of a tile to an open end. Count the exposed ends after placement. An exposed double counts both halves. For example, ends worth 6 and 4 score 10.', 'Draw if stuck. Emptying your rack also scores the remaining dots rounded to the nearest five. First to 100 wins.'],
  ninetynine: ['Keep the shared total at 99 or less and protect your three lives.', 'Play one card and draw a replacement. Most cards add their value. An ace adds 1, a jack or queen adds 10, a four holds the total, a ten subtracts 10, and a king sets it to 99.', 'If every card would take you over 99, lose one life and reset the total to zero. Last player with a life wins.'],
  ohhell: ['Predict exactly how many tricks you will take this hand.', 'Bid a number, then play one card per trick. Follow the first suit if possible. The highest trump wins, or the highest card of the first suit if nobody plays trump.', 'Each trick earns one point. Hitting your bid exactly earns ten more. For example, bid two and take two to score twelve. Highest total wins.'],
  oldmaid: ['Get rid of your cards in pairs and avoid the unmatched queen.', 'Choose a face-down card from the next player who has cards. If it makes a pair of equal ranks in your hand, the game puts the pair aside.', 'You are safe when your hand is empty. The player left holding the last queen loses.'],
  spades: ['With your partner opposite, take at least as many tricks as your combined bid.', 'Bid how many tricks you expect. Play one card per trick and follow the first suit if possible. Spades beat all other suits. Bid Nil only if you think you can avoid every trick.', 'Make your team bid to score ten times the bid. Missing it costs that amount. Extra tricks accumulate as bags. Ten bags cost 100 points. Highest score wins once a team reaches 500.'],
  pinochle: ['With your partner, score for card combinations and captured tricks.', 'Bid how many points your team expects. The highest bidder chooses trump. Their partner sends four cards, then the bidder sends four back. Card combinations in hand are called melds.', 'During play, follow suit and beat the winning card whenever the rules allow. Captured aces, tens and kings score points. Missing the bid costs your team the bid. Play to 150.'],
  poker: ['Win the coins in the middle with the strongest five-card hand, or by getting everyone else to fold.', 'Everyone puts in 1,000 coins and receives five cards. Bet or stay in if you want to play. Choose up to five cards to replace, or keep them all. Then play the last betting round.', 'Check passes without betting when nothing is owed. Call matches a bet. Raise increases it. Fold gives up this hand. Players still in at the end compare hands.'],
  president: ['Go out as early as possible by playing higher cards than the last player.', 'If someone plays a pair, beat it with a higher pair. Beat a single with a higher single. Twos are highest. If you pass, wait until the pile clears.', 'The last successful player usually starts the next pile. The earlier you finish each deal, the more points you earn. Play three deals.'],
  ratatatcat: ['Keep the total of your four face-down cards low.', 'Look at your two outside cards, then hide them. Draw a card. Replace one of your four, or discard the card you drew from the deck. A card taken from the discard pile must be kept.', 'Use power cards to peek, swap or draw again. Knock when you think your total is low. Everyone else gets one more turn. Lowest total after three hands wins.'],
  rummy500: ['Put cards on the table in groups and runs to score 500 points.', 'Draw a card. Lay down three or four cards of one rank, or at least three consecutive cards of one suit. You may add to groups already on the table. Discard one to finish.', 'If you take a buried discard, use that card immediately. Cards you put down score for you. Cards left in your hand count against you.'],
  sequence: ['Place five of your chips in a straight line across, down or diagonally.', 'Choose a card, then a highlighted matching square. A club or diamond jack can place a chip on any empty square. A heart or spade jack can remove an opponent’s unprotected chip.', 'The four corners are free. With three players, one line wins. With two players or two teams, make two lines.'],
  sevens: ['Empty your hand by building four rows, one for each suit.', 'The seven of diamonds starts. Play another seven to start its row, or extend either end of an existing row by one rank. For example, a row showing 6 through 8 accepts a 5 or 9 of that suit.', 'Aces are low. Pass only if no card fits. The first player to play their last card wins.'],
  skipbo: ['Empty your personal stock pile. Its top card is the one to watch.', 'Draw up to five cards. Play onto the shared piles in order from 1 through 12. Use cards from your hand, the top of your stock, or the top of one of your discard piles. A Skip-Bo card stands for the next number.', 'Keep building while you can. Put one hand card on a personal discard pile to end your turn. Playing the last stock card wins immediately.'],
  slapjack: ['Win the deck by spotting jacks.', 'On your turn, flip the top card into the middle. When a jack appears, choose Slap as quickly as you can. Any player can slap a jack.', 'The first valid slap received by the host wins the pile. Slapping another player’s card when it is not a jack costs you a card.'],
  sleepingqueens: ['Wake queens with kings and keep them in front of you.', 'Play a king to wake a queen, a knight to steal one, or a potion to put one back to sleep. A dragon stops a knight. A wand stops a potion. You can also trade cards and refill your hand.', 'With two or three players, collect five queens or 50 points. With four or five players, collect four queens or 40 points. If all queens wake first, most points wins.'],
  solitaire: ['Move all the cards into four suit piles, each running from ace to king.', 'In the seven columns, place a card on one that is one rank higher and the opposite color. For example, put a black six on a red seven. Select the first card of an ordered run to move it together.', 'Only a king or a run starting with a king can fill an empty column. Draw one stock card at a time and recycle the used pile when the stock empties.'],
  sushigo: ['Collect dishes that score well together over three rounds.', 'Pick one card secretly. When everyone has picked, reveal the cards and pass the remaining hands left. Keep picking until the hands are empty.', 'For example, two tempura score five points. An unused wasabi triples the next nigiri you take. Keep puddings for the final count. Highest total wins.'],
  takefive: ['Avoid picking up rows. Each bullhead on a card you collect costs a point.', 'Everyone secretly picks a number. Cards are placed from lowest to highest. Yours goes on the row whose last number is closest below yours. If yours is below every row, choose a row to take.', 'If your card would be sixth in a row, take the first five. Your card starts the new row. When someone reaches 66 or more at the end of a hand, lowest score wins.'],
  holdem: ['Make the best five-card poker hand using your two private cards and the five shared cards.', 'Bet before any shared cards appear. Three shared cards come out together, then a fourth, then a fifth. There is a betting round at each stage.', 'Check if nothing is owed, call to match a bet, raise to increase it, or fold to leave the hand. Win the pot with the best hand still in, or when everyone else folds.'],
  thirtyone: ['Get as close to 31 as possible using cards of one suit in your three-card hand.', 'Draw from the stock or take the discard, then throw away one card. Aces are 11 and face cards are 10. Count each suit separately and use your best suit.', 'A score of 31 wins immediately. Instead of drawing, you can knock to give everyone else one final turn. Highest score wins.'],
  uno: ['Play all your cards to score points from the cards other players are holding.', 'Match the discard’s color, number or action. A Wild lets you choose a color. If you draw, only the card just drawn can be played that turn.', 'Choose UNO before playing the card that leaves you with one. Skip, Reverse and draw cards change what the next player can do. The first player to 500 points wins.'],
  war: ['Collect the deck by flipping higher cards than your opponent.', 'Both players choose Flip. The higher card takes both. Aces are high. If the cards tie, put cards face down for a war, then flip again.', 'The winner of the war takes the whole pile. A player who cannot continue loses. If both run out on a tie, they share the finish.'],
  yaniv: ['Keep the points in your hand low. An ace is 1 and face cards are 10.', 'Discard one card, cards of equal rank, or three or more consecutive cards of one suit. Then draw one from the stock or the previous discard group.', 'With five points or fewer at the start of your turn, you can call Yaniv. You score zero if yours is strictly lowest. A tie or lower opposing hand costs you a 30-point penalty on top of your cards. Lowest total wins when someone passes 100.']
};

for (const [id, opening, special] of [
  ['classic',30,'A regular joker can fill a missing tile.'],
  ['twist',30,'A double joker fills two consecutive numbers in a run or two missing colors in a group. A color-change joker switches the color of a run. A mirror joker lets the tiles on one side reflect the other.'],
  ['tournament',40,'You have 60 seconds per turn. If no legal play remains at timeout, draw three penalty tiles. Each joker left on your rack costs 50 points.'],
  ['megawrap',30,'A run can continue from 13 back to 1. For example, 12, 13, 1 and 2 in the same color form a run.']
]) familyTurnGuides[id]=[
  'Empty your rack. Make groups of three or four equal numbers in different colors, or runs of at least three consecutive numbers in one color.',
  'For your first play, use only your own tiles and put down at least '+opening+' points in valid sets. After that you may add tiles or rearrange sets. End Turn counts legal sets in place and returns unfinished tiles from your rack. If a rearrangement breaks a previously played set, its original table tiles are restored. The first-play minimum still applies. If nothing legal remains, draw as usual.',
  'Drag a tile from its rack slot as it arrives, or tap several tiles, then long-click a selected tile to move them together, even if they are a draft. Long-click a tile in a set to move that set. Arrange your own rack at any time, including while someone else plays. A tile drawn at the end of your turn fills the leftmost space big enough for it. Drop between tiles to reorder the rack or insert into a group. Drop compatible tiles close together to link them, even before a run or group is complete. Short-click a linked tile to move it on its own. Drop it back in a compatible spot to relink it. A second long press in place deselects the group. Drop on open table space to start a group there. Drag an unselected table tile to move its whole group. After opening, you can hold table tiles on your rack until you return them to a legal set.',
  special+' Choose End Turn after a valid play. Legal runs and groups stay where you put them and count toward the turn. If you play no tiles, End Turn draws one and passes. An empty pool means you pass without drawing.',
  'At timeout, completed legal independent sets stay. Unfinished moves return or are restored. The opening points still apply. If no legal play remains, '+(id==='tournament'?'draw three tiles.':'draw one tile, or three for an unfinished or insufficient meld.'),
  'When nobody can play and the pool is empty, the lowest rack value wins. Each opponent loses only the difference from the winner’s rack value.'
];

window.addEventListener('DOMContentLoaded', () => {
  const guide=$('help-panel-guide');
  // Keep the PDF out of startup and normal rule lookups.
  const guideObserver=new MutationObserver(()=>{
    if(guide.classList.contains('hidden'))return;
    guideObserver.disconnect();
    if(navigator.pdfViewerEnabled===false)return;
    const frame=document.createElement('iframe');
    frame.title='Illustrated Player Guide PDF';
    frame.style.cssText='width:100%;height:55vh;border:0;border-radius:.6rem';
    frame.src=$('guide-open').href+'#view=FitH';
    guide.append(frame);
  });
  guideObserver.observe(guide,{attributes:true,attributeFilter:['class']});
  const options=Array.from($('select-game-mode').options);
  const modal=$('modal-rules'), reader=$('help-panel-howto').parentElement;
  reader.classList.add('help-reader');
  reader.tabIndex=0;
  reader.setAttribute('aria-label','Instructions');
  for(const option of options){
    const steps=familyTurnGuides[option.value];
    if(!steps)continue;
    const panel=$('help-panel-'+option.value);
    const details=document.createElement('details');
    const summary=document.createElement('summary');
    summary.textContent='Full rules, scoring and special cases';
    details.append(summary,...panel.childNodes);
    // Single-paragraph rule sheets are easier to scan in short groups.
    const seen=new Set();
    for(const paragraph of details.querySelectorAll(':scope > p')){
      const copy=paragraph.textContent.trim();
      if(seen.has(copy)){paragraph.remove();continue;}
      seen.add(copy);
      if(paragraph.children.length || copy.length<430)continue;
      const sentences=copy.split(/(?<=[.!?])\s+(?=[A-Z0-9])/);
      if(sentences.length<4)continue;
      const blocks=[];
      for(let i=0;i<sentences.length;i+=2){
        const block=document.createElement('p');
        block.textContent=sentences.slice(i,i+2).join(' ');
        blocks.push(block);
      }
      paragraph.replaceWith(...blocks);
    }
    if(['poker','holdem'].includes(option.value)){
      cardElement(details,'h4','Poker hands from strongest to weakest');
      cardElement(details,'p','Straight flush, four of a kind, full house, flush, straight, three of a kind, two pairs, one pair, high card. A flush is five of one suit. A straight is five ranks in a row. A full house is three of one rank and two of another.');
    }
    const title=document.createElement('h3');
    title.textContent=option.text;
    const list=document.createElement('ol');
    for(const step of steps){
      const item=document.createElement('li');
      item.textContent=step;
      list.append(item);
    }
    panel.append(title,list,details);
  }
  function mascotHelp(parent) {
    for(const [heading,copy] of [
  ["Peek at the table", "Choose Peek and a phrase during play. One randomly chosen equipped mascot flies to the recipient’s selected mascot, wherever it has been placed, and performs the selected action. The speech bubble appears for two seconds after the action finishes."],
  ["For You!!!", "After the five-second flight, your mascot hands the recipient a tropical drink with a paper umbrella."],
  ["HUG", "After the five-second flight, your mascot delivers a bouquet of roses."],
  ["Peek choices", "Nice play! · So close! · 👏 Applause · Good game! · I’m thrilled! · What a relief! · Oh no! · Winner (Plot twist! in older rooms) · I’m on the edge of my seat! · You got me laughing! · That made my day! · For You!!! · HUG"],
  ["Which mascot visits?", "Each Peek or Poke randomly selects equipped sender and recipient mascots. Your own mascots are independently draggable; drag them anywhere on your screen, or double-click to return one to its seat. Your opponent’s own placements are used for the mirrored visit. Moving a mascot never changes your profile or game state."],
  ["Send a Poke", "Select an animation and human opponent, then press Poke. A randomly selected mascot travels to the recipient’s own chosen mascot location and performs the action. Pokes and Peeks are unavailable with bots alone. Free Smiley is used if you have no purchased mascots equipped."],
  ["Boop · Booped by", "Fly beside the recipient and bump them into a playful spin."],
  ["Beep · Beeped by", "Fly beside the recipient, then launch a playful burst that jostles their mascot."],
  ["Squish · Squished by", "Approach from above, squash the recipient mascot, and scatter flower petals."],
  ["Bubble · Bubbled away by", "Approach from above and lift the recipient in a shimmering bubble."],
  ["Twirl · Spun silly by", "Fly beside the recipient and spin together to a playful burst of musical notes."],
  ["Ta-da · Upstaged by", "Fly beside the recipient and perform a magical flourish with colorful confetti."],
  ["UFO · Beamed up by", "Approach from above and beam the recipient upward before restoring them."],
  ["Photo Bomb · Photobombed by", "Fly beside the recipient, strike a pose and take a playful photo."],
  ["Popcorn · Outpopped by", "Approach from above, spring the recipient upward and scatter popcorn."],
  ["Gem Grenade · Bedazzled by", "Approach beside the recipient, toss a gem grenade in an arc, and scatter sparkling gems."],
  ["Lightning Bolt · Zapped by", "Approach beside the recipient, cast a lightning bolt, and send sparks flying."],
  ["Yo-yo · Taken for a spin by", "Approach from above, spin and bounce with a playful splash."],
  ["Rocket Launcher", "Launch a cartoon rocket across the table. The choice is available when all selected human recipients support it."],
  ["What both screens show", "Before the visit begins, only the chosen sender mascot vanishes in a puff of smoke at its original spot. The sender sees a mirrored visit that uses the recipient mascot’s position and the same entry edge. Other equipped mascots stay where they were. When the visit ends, the sender mascot returns to its original spot."],
  ["Timing and motion", "After the smoke, the travel and action length depend on the effect. The caption appears after the action. The reduced-motion setting keeps the visit readable with still poses."],
  ["Incoming mascots", "Press Mascots to cycle through three settings. Green All allows Peeks, Pokes and mascot comments. Yellow Visits allows Peeks and Pokes only. Red Blocked stops all incoming mascot activity. Another press returns to Green. The setting is saved. You can still send Peeks and Pokes and use player chat. Compact layouts may stay send-only."],
  ["Winner medals", "Open Scrapbook to replay an earned medal. In the seven-second winner scene the medal rises first. Confetti, petals or balloons in their themed scenes start at 0.65 seconds and clear before the scene closes."],
  [
    "Seat mascots",
    "Everyone starts with free Smiley. Adopt a mascot for 200,000 Family Coins to replace it. Unequip all purchased mascots to restore Smiley. Choose Equip or Unequip to equip up to four at the same size as Smiley. Drag each own mascot anywhere on your screen; other players see them in your status box. Only you see your encouragement popups. In green All mode, the free Smiley speaks about every 90–150 seconds, regardless of equipped mascots."
  ],
  [
    "Achievement cheers",
    "Reach one card in UNO, play at least three tiles from your rack in one move, or win a non-casino round. A tile win with an empty rack gets its own cheer. You can also complete a six-tile Qwirkle, connect a private destination ticket in Ticket to Ride, or score a completed city worth at least 10 points in Carcassonne. A win takes priority."
  ],
  [
    "What you’ll see",
    "Timed encouragement and achievements always use Smiley with a responsive speech bubble, regardless of equipped mascots. Each achievement cycles through 16 appropriate lines. With motion paused, you still see the words."
  ]
]) {
      cardElement(parent,'h4',heading);
      cardElement(parent,'p',copy);
    }
  }
  mascotHelp($('about-mascot-help'));
  const commonTopics = {
    howto: ['Tile basics', 'Start with 14 tiles. A group is three or four tiles with the same number, each a different color. A run is at least three numbers in order, all one color. For example, a blue 4, 5 and 6 make a run. Yellow is one of the four tile colors.'],
    modes: ['Choose a tile game', 'Start with Classic to learn groups and runs. Choose Twist for special jokers, Tournament Pro for a timed turn, or Mega Wrap to build runs that go from 13 back to 1. Choose each game in Rules topic for its opening score and examples.'],
    controls: ['Playing together', 'To play online, host a room and share its invite link or room code. Join Voice to talk. For a written message, open Chat and check who will receive it before sending.']
  };
  for (const [id,[heading,copy]] of Object.entries(commonTopics)) {
    const intro=document.createElement('section');
    cardElement(intro,'h3',heading);
    cardElement(intro,'p',copy);
    if(id==='controls') {
      cardElement(intro,'h4','Whose turn is it?');
      cardElement(intro,'p',"The active player’s name lights up on each player’s table, including when a bot takes its turn. Games and phases with no single active player, such as Jigsaw Puzzles, have no turn highlight.");
      cardElement(intro,'h4','Drag cards and pieces');
      cardElement(intro,'p','Drag a movable piece to a legal destination. For a group move, click each item, hold a highlighted item for half a second, then drag. Release a stationary hold to clear the selection. A completed chess move, checker jump, domino placement, discard or trick cannot be taken back. In Qwirkle, select rack tiles in order, choose the horizontal or vertical direction, and drop onto the first square; return the last tile or several consecutive recent draft tiles before Finish turn. In Pinochle, stage up to four selected cards, drag selected cards back, then Send four cards. In five-card draw, stage replacement cards in the private draft, return any before Draw selected cards. In Yahtzee, drop selected dice on Hold selected or Release selected. In Sleeping Queens, trade an equal pair or a valid sum. In Sushi Go!, two dishes require chopsticks already on your plate. In Golf, drag the drawn card onto the slot to replace. For Sequence and Kings in the Corners, drop a card on its matching space or pile. For Azul, move one factory color group to a pattern line or floor; for Ticket to Ride, drop the exact payment group onto the route. In Clue, Labyrinth, Sorry and Catan, drag a piece or supply token to the marked legal board destination. Click or tap controls remain available for keyboard and touch alternatives.');
      cardElement(intro,'h4','Arrange Rummy Kube tiles');
      cardElement(intro,'p','You can select and move your own rack tiles at any time. Tabletop moves are available on your turn. Tap tiles one at a time, then long-press a selected tile to move the selection together. Long-press a tile in a run or group to move the full set. Drawn tiles fill the leftmost available space. Drop on open felt to place the tiles there, including clear space next to the seats. Drop on open space anywhere along your rack to keep a gap or place a tile at the far end. Drop between tiles on the rack or in a group to insert there. After opening, you can temporarily set original tabletop tiles on your rack. End Turn counts legal sets in place and returns unfinished tiles from your rack. If a rearrangement breaks a previously played set, its original table tiles are restored. The first-play minimum still applies. If nothing legal remains, draw as usual. Drop compatible tiles close together to link them, even before a run or group is complete. Short-click a linked tile to move it on its own. Drop it back in a compatible spot to relink it. A second long press in place deselects the group. Tiles you placed stay put. New draws and returned draft tiles fill the leftmost available gaps.');
      cardElement(intro,'h4','What the tile panel says');
      cardElement(intro,'p',"A short click selects a single tile. Multiple single tiles can be selected allowing them to be dragged as a group, whether a valid set or not, by long clicking a selected tile. Groups and runs can be dragged by long clicking on one of the sets tiles.");
      cardElement(intro,'h4','Making room on the rack');
      cardElement(intro,'p','Extra rack rows use the gold arrows or scrollbar on the right. The rack and playing area stay in place. If the tabletop fills up, scroll it or use its arrows to reach other sets. The table and tile size stay fixed during play. The rack and table use the same tile size. HD and larger desktop screens use the same size in CSS pixels. The layout fits again when you resize or rotate the screen.');
      cardElement(intro,'h4','Move player status in Rummy Kube');
      cardElement(intro,'p',"Drag a player’s name or rack-count icon to move both together. This works for your own status and opponents. Double-click either part to reset its position. Your placements are visible only on your screen.");
      cardElement(intro,'h4','The Lantern Chronicles');
      cardElement(intro,'p','Open the Field folio for Truth and witness statements. Open Party for voice with another human. Use Game saves or Alt+S for checkpoints. See pages 91–92 of the guide.');
      mascotHelp(intro);
    }
    $('help-panel-'+id).prepend(intro);
  }
  const tabs=modal.querySelector('.rules-tabs');
  tabs.addEventListener('click',()=>{reader.scrollTop=0;});
  for(const [id,mode] of [['home',()=>$('select-game-mode').value],['lobby',()=>gameState?.mode],['game',()=>gameState?.mode]]){
    $('btn-show-rules-'+id).addEventListener('click',()=>{
      tabs.querySelector('[data-tab="'+mode()+'"]')?.click();
    });
  }
  $('help-panel-about').querySelector('h3').textContent='About Family Games '+(window.familyGamesVersion||'');
});
