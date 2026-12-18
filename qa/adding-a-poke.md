# Add a mascot Poke

Register a unique ID, a selector label, a balloon caption and a play function in `mascot-pokes.js`. Each registration automatically adds a choice between the Poke button and the recipient selector. Set an optional numeric order to position the choice. The sender selects one effect for all recipients. Older packets and unknown IDs use the bump. Put the sender's name in the shared balloon by supplying only the caption.

The drop and cannon are working examples. Position the visiting mascot with `scene.move(visitor, x, y)`. Each local target has a sprite, center coordinates and size. Add any props to `scene.layer` and schedule callbacks with `scene.after(milliseconds, callback)`. The controller removes the layer and cancels pending callbacks if a new poke arrives, the game ends or the viewport changes.

Call scene.impact() at contact and schedule scene.stop() with scene.after(). Use themedVisit for a three-second curved approach with a two-second caption. Boop, Beep and Yo-yo have their own shorter approaches. Keep flightMs and stillDuration consistent with the animated path. Attach particles to the scene layer so interruption removes them.

The demo opens paused. Choose an individual visit or a playlist, then press Play. Run node qa/pokes.cjs and check reduced motion, interruptions, single and grouped seats, and the two independent Block incoming Pokes / Reacts switches with connected opponents.

React uses a separate phrase menu. Append new strings to `phrases` in `table-social.js` so existing phrase indices keep their meaning. The host selects one equipped portrait per accepted reaction and transmits its ID to every recipient. Poke selects one on the sender before routing to the selected seats. Render the received ID at single-visitor size. Each Poke targets only the independently selected recipient mascot, which moves to the leftmost position; the other portraits stay visible.

The free Smiley (`poke-smiley`) is the normal default portrait for each human player with no purchased mascot equipped. It is not a shop purchase or saved equipment slot. Adopt or equip a purchased mascot to replace Smiley; unequip all purchased mascots to restore it. Use the normal seated portrait for incoming and outgoing Pokes and Reacts, including the two gift Reacts; no temporary portrait or extra introduction delay is needed. Bots are excluded from social recipients.

Keep the Controls and Features text in `game-help.js`, the illustrated guide and its in-app links synchronized. Use the shared multiplayer checks in [the release checklist](release.md).
