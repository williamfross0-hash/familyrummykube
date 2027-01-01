# Family Games 7.0 release checklist

[Production 5.8 verification results](production-5.8.md)

Copy the game's row for each release. Enter the commit, tester, date, device, and evidence link in the release record. An empty box is pending. Record the reason when a check does not apply.

Before implementation, record the named published edition and its rule reference, or choose Family edition and list house rules in the picker, lobby and Help. Compare setup, legal moves, ties, victory and scoring. Verify bots finish and players can use the controls at minimum and maximum seats. On a phone check the board, actions and scroll bounds. Check preview, ownership after reload, equip, a single charge, and readable piece art. Open Help and verify the guide preview, PDF open and download, documentation ZIP and quick links. For Jigsaw, distinguish a staged finish-path check from a complete unassisted solve. Verify guest final drop, host Finish puzzle and no duplicate award on reconnect.

For multiplayer, check seat-private views, duplicate delivery, rejoining during a turn, loss of the host and scoring after recovery. For new network behavior, use two independently verified public networks. Record direct or relay transport and require an acknowledged move after reconnect. Measure a cold visit to an interactive menu separately from opening the first game. Record device, network and cache state alongside timings.

### Mascot visits and reactions

Latest production acceptance: [December 18 free Smiley and two-human multiplayer verification](smiley-2026-12-18.md).

- Send Peek and Poke in a private human QA room with one and multiple equipped mascots. Check the selected original disappears in smoke before the action, mirrored target and entry agree, other mascots stay visible and the original returns to its exact spot. Check free Smiley when no mascot is equipped.
- Cover 13 Peek phrases and 13 Poke effects, including Rocket Launcher where all selected recipients support it. Verify recipients, reduced motion, interruption and phone layout. For You!!! delivers a drink and HUG delivers roses.
- Cycle incoming Mascots through green All, yellow Visits and red Blocked, then back to green. Check the saved setting, comments, directed and All visits, compact send-only behavior, and ordinary player chat.
- Run `node qa/pokes.cjs` when modifying the effect registry. Verify Controls, Features, PDF links and the Qwirkle practice link against the deployed production build.

| Game | Rules / edition | Solo bots | Min seats | Max seats | Phone | Shop | Help | WAN | Final scoring |
|---|---|---|---|---|---|---|---|---|---|
| Azul | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Battleship | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Bergen | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Blackjack | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Block Dominoes | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Blokus | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Bridge | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Canasta | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Candy Land | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Carcassonne | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Castle | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Catan | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Checkers | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Chess | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Chicken Foot | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Chutes and Ladders | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Classic | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Clue | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Codenames | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Concentration | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Connect Four | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Craps | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Crazy Eights | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Cribbage | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Draw Dominoes | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Durak | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Euchre | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Fives and Threes | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| German Whist | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Gin Rummy | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Go (9×9) | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Go Fish | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Golf | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Hearts | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| I Doubt It | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Kings in the Corners | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Knock-Out Whist | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Jigsaw Puzzles | ☐ | ☐ | ☐ | ☐ | ☐ | N/A | ☐ | ☐ | ☐ |
| Labyrinth | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Life | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Mahjong | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Mega Wrap | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Mexican Train Dominoes | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Monopoly | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Muggins | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Ninety-Nine | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Oh Hell | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Old Maid | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Partnership Spades | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Pinochle | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Poker (Five-Card Draw) | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| President | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Qwirkle | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Rat-a-Tat Cat | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Reversi (Othello) | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Rummy 500 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Scrabble | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Sequence | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Sevens | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Skip-Bo | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Slapjack | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Sleeping Queens | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Solitaire | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Sorry! | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Sushi Go! | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Take 5 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Texas Hold’em | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Thirty-One | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Ticket to Ride | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Tournament Pro | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Twist Edition | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| UNO | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| War | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Yahtzee | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Yaniv | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |

## Shop and birthday checks

- Open the same category with two profiles that own different items. Confirm each sees its owned and equipped items first, then the remaining catalog. Buy an item and check its new position, preview and filters. Check free Smiley and adopted mascots in Seat mascots; ensure Smiley never costs coins.
- Check the birthday and the first visit on days seven and eight. The birthday and day-seven visits qualify, day eight is too late, and returning again never repeats the greeting for that birthday.


## Layout and player guide checks

- Compare desktop layouts down to 1024 × 768. Check the play area without page scrolling, full player stats, Shop previews and theme changes. Rotate a phone and compare rack and table tile sizes.
- Overflow a rack with free space and again with a low set. Verify aligned rows, the gold scrollbar when blocked and recovery when tiles leave the rack.
- Compare two seats during an edit, return and bot turn. Check public plays appear in order, personal positioning stays local and hidden choices stay private.
- Check Help topics, PDF preview, open and download. Follow the index to pages 90–92 and the [Lantern guide](https://lantern-chronicles-family-games.precision-co-1669.chatgpt.site/guide.html#truth).
- In The Lantern Chronicles, check Truth against a correct finding and a witness conversation. Compare a solo party with two human players for voice. Test all Leave race options and a host restore across seats.
