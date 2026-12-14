# Add a mascot Poke

Register a unique ID, a selector label, a balloon caption and a play function in `mascot-pokes.js`. Each registration automatically adds a choice between the Poke button and the recipient selector. Set an optional numeric order to position the choice. The sender selects one effect for all recipients. Older packets and unknown IDs use the bump. Put the sender's name in the shared balloon by supplying only the caption.

The drop and cannon are working examples. Position the visiting mascot with `scene.move(visitor, x, y)`. Each local target has a sprite, center coordinates and size. Add any props to `scene.layer` and schedule callbacks with `scene.after(milliseconds, callback)`. The controller removes the layer and cancels pending callbacks if a new poke arrives, the game ends or the viewport changes.

At contact, call `scene.impact()` to show the caption and target sprites. When the impact animation settles, call `scene.holdAndRecover()` for a five-second hold, a two-second pause and the usual jump-and-run. Use `scene.holdAndRecover({squished:true})` to add the unsquish. For custom timing, finish with `scene.stop()`. The controller supplies the still version when motion is disabled.

Run `node qa/pokes.cjs`, then open the Qwirkle practice table linked from the mascot guide. Verify the effect with one and four mascots and confirm an online recipient sees the sender's name.

## Five-second visits

For an effect with a three-second caption and a five-second takeover, call `registerShortVisit(id, label, caption, choreograph)` in `mascot-pokes.js`. UFO, Photo Bomb, Popcorn and Yo-yo are examples. Animate the supplied visitor and target sprites. The helper shows the caption on impact, removes it at three seconds and restores the live badges at five. The shared display code handles still mode, cleanup and the receiver’s Receive Pokes preference.

React uses a separate phrase menu. Append new strings to `phrases` in `table-social.js` so existing phrase indices keep their meaning. The host selects one equipped portrait per accepted reaction and transmits its ID to every recipient. Poke selects one on the sender before routing to the selected seats. Render the received ID at single-visitor size. Local players' targets may still include all four of their mascots.

Keep the Controls and Features text in `game-help.js`, the illustrated guide and its in-app links synchronized. Use the shared multiplayer checks in [the release checklist](release.md).
