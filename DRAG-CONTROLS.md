# Family Games direct manipulation — production 5.9

Direct drag is a gesture alternative to an existing legal action, not an override of the game rules. Invalid or out-of-turn drops do not commit moves. A committed trick, discard, chess/checkers move or domino placement cannot be taken back. Existing click/keyboard controls remain as accessible alternatives.

- Click or tap a tile in a sorted run or group to select it alone. Hold it for half a second to highlight the whole set, then drag any highlighted tile onto the table. To take tiles back, drag one tile you played this turn to your rack, or hold it to highlight all the tiles you played in that table set and drag them back together. Tiles from earlier turns stay on the table.
- Chess/checkers: drag one legal piece onto a legal square; pawn promotion still prompts for the promotion piece.
- Solitaire: drag a legal card or ordered run to a column or foundation; undo remains available.
- Go, Connect Four and Reversi: drag a stone/disc from your own supply to a legal intersection, column or square.
- Domino variants: drop a playable domino on a legal end, branch or train; the host recomputes legal choices.
- Hearts/Castle/Cribbage: use the existing legal multi-card selection and drag to commit the group. Trick and pegging phases use single-card play.
- UNO, Spades, Gin, Skip-Bo and eligible card-based Family table renderers: drag playable cards onto the table or pile; some staged actions still require a destination choice.
- President, Yaniv, Rummy 500 and Canasta: select multiple eligible cards and drag to submit an exact, unambiguous legal group choice. The original controls still handle other move types or ambiguous choices.
- Scrabble: select tiles in order and drag onto a row/column. Draft tiles can move or return to the rack before Play. The original typed-word control remains for blanks and accessibility.
- Qwirkle: drag the selected legal tile into the grid; return the most recent uncommitted tile to the rack/side panel. Blokus and Carcassonne: drag the selected piece/orientation preview to a legal origin.
- Automatic movement, hidden-card picking, bidding, dice, voting, memory matching, and adventure interactions retain their existing rule-specific controls.

## Verification
Local Chromium fixture using current development extension scripts: actual successful drops in chess, checkers, UNO, Draw Dominoes, Hearts three-card pass, Scrabble multi-tile draft and return, Qwirkle placement and return, Blokus, Carcassonne, Go, Connect Four and Reversi. Phone-size synthetic touch checks passed in UNO, Qwirkle and Draw Dominoes on a repeat; an initial Draw Dominoes touch attempt failed. Solitaire source registration verified, but a full drag game was not tested. Other modes received launch/source checks or code inspection only. No WAN multiplayer or live deployment test is implied by these results.

## Direct destinations, second pass
- Kings in the Corners and Sequence offer card-to-pile and card-to-square destinations, respectively; Rat-a-Tat Cat offers discard pickup and held-card-to-slot movement.
- Pinochle has a private selected-card staging area. A group of up to four cards can be placed at once and reviewed before sending; staged cards can return individually.
- Qwirkle uses actual selectable rack tiles, with horizontal or vertical group placement validated atomically by the host. The most recent draft tile can be returned. The redundant tile selector is removed.
- Azul, Clue, Labyrinth, Sorry and Catan use generated legal moves at actual board destinations; former text-only choices are removed when represented by unambiguous direct moves. Multi-part or ambiguous moves retain an explicit selector.
- Ticket to Ride uses selectable payment cards and route targets. The route selector remains an accessible alternative; train-card draws can be dragged to the hand.
- War and Slapjack use a face-down deck gesture to flip; timed slap remains an explicit response.
- The hidden Lantern Chronicles is unchanged.

Any irreversible turn action is not a draft and cannot be dragged back. The host checks every new group action for current round, turn, actor, piece ownership, count and legal placement before mutating state.

Second-pass Chromium fixture: verified actual legal drops in Azul, Catan (initial settlement), Clue, Labyrinth, Sorry, Kings in the Corners, Sequence, Rat-a-Tat Cat, Old Maid, War and Slapjack; Pinochle two-card staging and individual return; Qwirkle two-tile placement and last-tile return; and Ticket to Ride payment-card group claim. Tests use controlled legal game states; they are not full-game or independent WAN tests. First Pinochle/Old Maid return/draw attempts during the card-dealing animation failed; the settled-card retests passed.

Further card-table cases: Golf stock/discard pickup and direct card-to-own-slot placement; five-card draw private selected replacement-card draft and individual return before confirming Draw selected cards. The fixture verified Golf card-to-slot and poker two-card draft and return after card animation settled.
