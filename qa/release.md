# Family Games 5.9 release checklist

[Production 5.8 verification results](production-5.8.md)

Copy the game's row for each release. Enter the commit, tester, date, device, and evidence link in the release record. An empty box is pending. Record the reason when a check does not apply.

Before implementation, record the named published edition and its rule reference, or choose Family edition and list house rules in the picker, lobby and Help. Compare setup, legal moves, ties, victory and scoring. Verify bots finish and players can use the controls at minimum and maximum seats. On a phone check the board, actions and scroll bounds. Check preview, ownership after reload, equip, a single charge, and readable piece art. Open Help and both guide links.

For multiplayer, check seat-private views, duplicate delivery, rejoining during a turn, loss of the host and scoring after recovery. For new network behavior, use two independently verified public networks. Record direct or relay transport and require an acknowledged move after reconnect. Measure a cold visit to an interactive menu separately from opening the first game. Record device, network and cache state alongside timings.

### Mascot visits and reactions

Latest production acceptance: [December 18 free Smiley and two-human multiplayer verification](smiley-2026-12-18.md).

- Send React and Poke from a guest with one, then four equipped mascots to two other human seats. Check the same visitor ID on both screens and compare each with its single-mascot dimensions. With no purchased mascot equipped, Smiley must be visible before, during and after both types of visits. Test Smiley-to-Smiley, Smiley-to-purchased and purchased-to-Smiley in both directions. Check that first adoption replaces Smiley without consuming an equipment slot and unequipping all purchased mascots restores Smiley.
- Exercise the 13 reaction choices and 12 Poke choices. Check the sender name, three-second compact reaction beside the recipient, selected recipients, interruptions, phone layout and reduced motion. Verify the individual timings documented in the player guide. Test the registered Poke demos from a paused start, Stop, replay and seat restoration. Verify For You!!! hands over a drink and HUG delivers roses.
- In Block Popups, block each type separately, then both. Confirm an active incoming visit ends, queued incoming reactions are discarded, the other type still works, and sending remains available and React appears only on the receiving seats. Reload, rejoin, and re-enable the preferences.
- Run `node qa/pokes.cjs` when modifying the effect registry. Verify Controls, Features, PDF links and the Qwirkle practice link against the deployed ADV build.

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
| Labyrinth | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Life | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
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
