# Family Games direct manipulation — development

Direct drag is a gesture alternative to an existing legal action, not an override of the game rules. Invalid tabletop drops and out-of-turn plays do not commit moves. Arranging your own rack is available between turns. A committed trick, discard, chess/checkers move or domino placement cannot be taken back. Existing click/keyboard controls remain as accessible alternatives.

- In Rummy Kube, short-click to toggle one tile. Long-click a selected tile to drag the selection, including a draft selection. Long-click a tile in a run or group to move that set.
- Chess/checkers: drag one legal piece onto a legal square; pawn promotion still prompts for the promotion piece.
- Solitaire: drag a legal card or ordered run to a column or foundation; undo remains available.
- Go, Connect Four and Reversi: drag a stone/disc from your own supply to a legal intersection, column or square.
- Domino variants: drop a playable domino on a legal end, branch or train; the host recomputes legal choices.
- Hearts/Castle/Cribbage: click individual cards, drag the selection onto the table, and use the game's play, pass, or crib button to confirm. Before confirmation, select staged cards and drag them back to the hand. Trick and pegging phases use single-card play.
- UNO, Spades, Gin, Skip-Bo and eligible card-based Family table renderers: drag playable cards onto the table or pile; some staged actions still require a destination choice.
- President, Yaniv, Rummy 500 and Canasta: click any cards in the hand and drag them together to the table. Select staged cards and drag them back to revise the play. Choose Play staged cards to submit a legal group. The original controls still handle other move types or ambiguous choices.
- Scrabble: select tiles in order and drag onto a row/column. Draft tiles can move or return to the rack before Play. The original typed-word control remains for blanks and accessibility.
- Qwirkle: drag the selected legal tile into the grid; return the most recent uncommitted tile to the rack/side panel. Blokus and Carcassonne: drag the selected piece/orientation preview to a legal origin.
- Automatic movement, hidden-card picking, bidding, dice, voting, memory matching, and adventure interactions retain their existing rule-specific controls.

## Historical verification of direct drag
Local Chromium fixture using current development extension scripts: actual successful drops in chess, checkers, UNO, Draw Dominoes, Hearts three-card pass, Scrabble multi-tile draft and return, Qwirkle placement and return, Blokus, Carcassonne, Go, Connect Four and Reversi. Phone-size synthetic touch checks passed in UNO, Qwirkle and Draw Dominoes on a repeat; an initial Draw Dominoes touch attempt failed. Solitaire source registration verified, but a full drag game was not tested. Other modes received launch/source checks or code inspection only. No WAN multiplayer or live deployment test is implied by these results.

## Direct destinations, second pass
- Kings in the Corners and Sequence offer card-to-pile and card-to-square destinations, respectively; Rat-a-Tat Cat offers discard pickup and held-card-to-slot movement.
- Pinochle has a private selected-card staging area. A group of up to four cards can be placed at once and reviewed before sending; staged cards can return individually.
- Qwirkle uses actual selectable rack tiles, with horizontal or vertical group placement validated atomically by the host. The most recent draft tile can be returned. The redundant tile selector is removed.
- Azul, Clue, Labyrinth, Sorry and Catan use generated legal moves at actual board destinations; former text-only choices are removed when represented by unambiguous direct moves. Multi-part or ambiguous moves retain an explicit selector.
- Ticket to Ride uses selectable payment cards and route targets. The route selector remains an accessible alternative; train-card draws can be dragged to the hand.
- War and Slapjack use a face-down deck gesture to flip; timed slap remains an explicit response.
- The Lantern Chronicles uses scene and puzzle interactions. See the [field guide](https://lantern-chronicles-family-games.precision-co-1669.chatgpt.site/guide.html#truth).

Any irreversible turn action is not a draft and cannot be dragged back. The host checks every new group action for current round, turn, actor, piece ownership, count and legal placement before mutating state.

Second-pass Chromium fixture: verified actual legal drops in Azul, Catan (initial settlement), Clue, Labyrinth, Sorry, Kings in the Corners, Sequence, Rat-a-Tat Cat, Old Maid, War and Slapjack; Pinochle two-card staging and individual return; Qwirkle two-tile placement and last-tile return; and Ticket to Ride payment-card group claim. Tests use controlled legal game states; they are not full-game or independent WAN tests. First Pinochle/Old Maid return/draw attempts during the card-dealing animation failed; the settled-card retests passed.

Further card-table cases: Golf stock/discard pickup and direct card-to-own-slot placement; five-card draw private selected replacement-card draft and individual return before confirming Draw selected cards. The fixture verified Golf card-to-slot and poker two-card draft and return after card animation settled.

## Group selection
Click or tap each item to select it. Tap again to remove it. Hold a highlighted item for half a second and drag it to a legal destination. Release a stationary hold to clear the selection. Each turn, draft, pass and exchange keeps its own restrictions.

- Select a legal hand play, crib discard, pass or replacement group. Pinochle and five-card draw also support group returns from their private staging areas.
- Return selected Scrabble draft letters before Play. Return the newest Qwirkle draft tiles together, including every tile placed after the oldest one selected.
- Use an entire legal Solitaire sequence or Kings in the Corners pile. Azul takes one color from one source. Ticket to Ride requires the exact route payment.
- Select Yahtzee dice and use Hold selected or Release selected between rolls. Sleeping Queens accepts equal pairs and number equations. Sushi Go! permits a second dish when exchanging chopsticks already on your plate.


## Table layout and overflow

In Rummy Kube, select and arrange your own rack at any time, including while another player takes their turn. Your rack positions are private. Short-click to toggle one tile. Long-click a selected tile to move the selection together, even while it is a draft. Long-click a tile in a run or group to move that set. A multi-selection takes priority over the set under the pointer. Only legal groups and runs count at End Turn. Drawn tiles fill the leftmost available space large enough for a tile, with extra rows used when needed. On your turn, grab a tile from its rack slot as the tiles arrive. Drop tiles anywhere on open felt, including clear space beside the seats, to start a group where you release them. Drop anywhere along the rack to keep a tile there, including empty gaps and the far end. Drop between occupied slots or within a group to insert there. The rack may adjust placements slightly to keep tiles from overlapping or crossing the edge. Select and drag a tile out of a group to split it, then drop it back wherever it belongs. After your opening meld, you may temporarily hold original tabletop tiles on your rack. Return them to legal sets before ending the turn. Legal runs and groups stay in place and count when you choose **End Turn**. **Undo Turn** restores the turn-start table.

Displayed card groups, domino chains and dice groups can also move on supported tables.

The tabletop stays fixed. The rack can grow over empty table space for extra rows, then returns to its starting size. The gold arrows only appear when the rack cannot grow farther. If the tabletop fills up, scroll it or use its arrows to reach other sets. The table and tile size stay fixed during play. The rack and table use the same tile size. HD and larger desktop screens use the same size in CSS pixels. The layout fits again when you resize or rotate the screen.

Drag a player’s name or rack-count icon to move both together. This works for your own status and opponents. Double-click either part to reset its position. Your placements are visible only on your screen.


## Jigsaw Puzzles

Drag a single piece or connected group. Only pieces sharing an actual border snap, and the group stays aligned. Use **Fit** to see the whole table. Switch on **Pan** to move the view, and use **−** or **+** to zoom. Use **Reference** for a faint image of the completed puzzle. With the keyboard piece chooser, select a piece, move with the arrow keys, then press Enter to drop or Escape to cancel. When all 250 pieces join, the host selects **Finish puzzle**, including in Solo.

### Bottom-panel wording

> Short-click any tile to select or deselect it. Hold and drag a selected tile to move the selection. Hold an unselected tile to pick up its consecutive run or group, or just that tile. End Turn counts your valid sets.

### Linking tiles and ending your turn

Short-click to toggle one tile. Hold a selected tile to move the selection. Hold a tile in a consecutive run or group to move the set. Nearby drops snap into place. Moving a tile away leaves its space open. End Turn counts valid sets in their existing order.

End Turn counts legal sets in place and returns unfinished tiles from your rack. If a rearrangement breaks a previously played set, its original table tiles are restored. The first-play minimum still applies. If nothing legal remains, draw as usual. Tiles you placed stay put. New draws and returned draft tiles fill the leftmost available gaps.
