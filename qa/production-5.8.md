# Family Games 5.8 production test record

December 14, 2026. Tests used disposable QA players and isolated practice wallets. Synthetic microphones supplied the voice inputs.

## Publication baseline

The development and production documentation went live before functional testing resumed. The deployed guide, in-game Help, incoming-visit controls, release instructions and loader matched the published files on both sites. Each illustrated guide contains 87 pages, 87 bookmarks and 213 links.

| Deployment | Documentation commit | Player guide |
|---|---|---|
| Development | 80f588a4b98cd9a19ed2ef1f84f40b9978a2cb00 | [Development guide](https://williamfross0-hash.github.io/familygamesadv/Family-Games-Illustrated-Player-Guide.pdf?v=docs58) |
| Production 5.8 Final | efe1ae1e8678c41e97cf763dd175339593983893 | [Production guide](https://williamfross0-hash.github.io/familyrummykube/Family-Games-Illustrated-Player-Guide.pdf?v=docs58) |

## Production game coverage

All 73 catalog entries opened through the production interface. Solitaire used its dedicated launch button. The five games below also received interactive move checks and completed a separate round using the deployed bot move logic for every seat.

| Family | Game | Seats in completed round | Observed play |
|---|---|---:|---|
| Tiles | Rummy Kube Classic | 8 | Sorting and drawing worked. A draw increased the rack from 14 to 15 and advanced the turn. |
| Board | Connect Four | 2 | Dropping a disc advanced the turn. |
| Dice | Yahtzee | 4 | Rolled five dice, selected a score and advanced the turn. |
| Cards | UNO | 8 | A legal draw changed game state. |
| Dominoes | Mexican Train | 6 | Selected a playable domino and changed game state. |

Solitaire passed stock draw, Undo, New deal and return to the main menu. Separate release-code regressions completed 15 seat configurations across Azul, Catan, Clue, Labyrinth and Sorry! and checked wallet debit and equip. A launch check does not establish full rules or scoring coverage for each game.

## Online results

| Check | Observation |
|---|---|
| Eight-seat UNO | Eight distinct browser seats, zero bots. The production room started. Relay transport was observed. Three initial automated joins timed out during the concurrent launch. Two fresh attempts succeeded and a separate remote browser filled the eighth seat. |
| Public chat | The remote browser showed the host’s test message. The host also received a message after a guest rejoined. |
| Private chat | Two one-to-one messages showed Unconfirmed on the sender. The recipient did not display the test message. |
| Guest recovery | An UNO guest reloaded and recovered the same seat ID, hand, round and incoming-visit preferences. In three-seat Clue, private hands and duplicate-action handling passed before a guest reload. The rejoin timed out after 100 seconds. |
| Host recovery | Closing the eight-seat UNO host promoted a guest. Its game state remained playing with eight seats. A subsequent game move after promotion was not verified. |
| Voice | Both synthetic-mic clients entered voice and had a live audio track. Mute changed to Unmute. A separate attempt to establish a connected media call for packet and audio-level measurement timed out. Two-way audible delivery and remote mute suppression remain unverified. |
| WAN | The browsers reported the same public egress address. The remote network diagnostic gathered no external STUN or TURN candidates. A separate Killercoda session did not complete sign-in. Independent-public-IP connectivity remains unverified. |

## Follow-up on December 14

The Clue retest waited for the room recovery code to load after the page refresh. The three-player production room used the relay. The guest recovered its original seat, private evidence, round ID and turn. After host loss, the successor took over, made a move and completed an accusation. The remaining guest saw the same winner. The earlier timeout remains recorded above.

A separate two-player production UNO room used a direct WebRTC connection on the same test machine. The browsers exchanged private messages in both directions, and the sender saw Delivered. Both clients reached round end through ordinary game controls. The earlier relayed table displayed Unconfirmed on both private-message attempts. Public room chat and private chat use different delivery paths.

The direct connection carried synthetic audio in both directions. The recipient's inbound packet count and audio energy increased. Muting either sender reduced the opposite recipient's measured audio-energy change to zero over a 1.8-second sample. Unmuting restored positive audio energy in both directions. Media transport on the earlier relay-only route remains unverified.

At a 390 × 844 CSS-pixel viewport, Rummy Kube Classic (8 seats), Connect Four (2), Yahtzee (4), UNO (8) and Mexican Train (6) each measured 390 × 844 for the full document at game start. Three cold practice launches reached the interactive menu in a median 18.29 seconds and opened Catan in a further median 0.88 seconds. Only Catan's edition rules loaded during that game launch.

The independent-public-IP WAN test was deferred at the owner's request. The direct and relay checks above do not verify a cellular or separate-household connection.

## Mascots, Help and shop

- All 11 Reacts and 10 Pokes completed in the live demo on desktop and phone-sized screens. Verified paused entry, play, completion, replay and stop.
- On the live table, a guest received a Poke and a React. Checking Block incoming Pokes dismissed an active Poke and blocked the next. React still arrived. Checking Block incoming Reacts dismissed the active reaction. The guest could still send, and both preferences persisted after rejoining.
- Opened all 78 practice Help topics and expanded available rule sections. Verified the signed-in Backup topic separately, bringing the signed-in total to 79. Verified the guide open and download destinations.
- Opened all 29 shop sections. Previewed and purchased one item in each of the 27 merchandise sections using an isolated profile, restoring the backup between purchases. Every tested purchase debited the wallet. Royal Navy Velvet equipped immediately. The personalized card back saved its monogram and equipped. An adopted rabbit appeared in the online lobby.
- Daily claim raised 500,000 to 700,000 coins, disabled repeat collection and posted the 200,000 transaction to the coin statement.
- Canceling the signed-in profile reset preserved the balance and rabbit. Confirming reset changed 300,000 to 700,000 coins, selected the classic theme and removed the mascot.
- Checked the eight-player game finder, time filter, scrapbook and practice instructions. Individual artwork and every possible shop configuration were not visually audited.
