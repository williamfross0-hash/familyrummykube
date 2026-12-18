# Shared tabletop presentation — December 18, 2026

- Monopoly: 16 sets, eight independently selectable original miniature models per theme, transparent WebP sprite atlases at 144px per cell. Theme order is explicit in monopoly.js. On the board, each token's box is exactly one third of its square in both dimensions, and up to eight share a square in a 3×3 arrangement.
- Life and Chutes: existing themed sprite artwork is cut out and cached at runtime; occupancy markers are half-square, reduced to one third when five or more share a square.
- Candy Land: existing pawn designs are retained; occupied squares and allotted seats share the same view.
- Each of these four games gives the viewer a place at the bottom and lays out all remaining seats around the board, with compact two-row opponent seating on smaller screens. Public position and balances are still sourced from the host view; no gameplay or networking rules were changed.
- Monopoly and Life display denomination stacks with exact quantities and an exact total derived only from the public in-game balance.
- Node test `node qa/shared-board-table.cjs`: 35 viewer/count combinations; verifies every seat is rendered once, the viewer sits at the bottom and displayed denominations sum exactly to balances. 
- All four sprite sheets were visually inspected; each has 32 objects in the expected four rows and eight columns. 
- Image generation prompts: product photography of unique original miniature collectibles with crisp silhouettes and true transparent backgrounds; eight columns in order building, vehicle, key, hat, bridge, locomotive, streetlamp, door; four rows of coordinated theme-specific materials. Built-in image generation was used; isolated alpha components were trimmed and normalized into four transparent game sprite atlases.

- Live development site tested at 1529×1023: eight-player Monopoly game with one human test profile and seven bots. All eight claimed pieces were on GO simultaneously, eight seats and exact balances were present, and the page dimensions matched the viewport. A 66.53px GO square held a 21.5×20.5px token (roughly one third). Added contrasting drop shadows and mixed-denomination opening stacks after visual inspection. WAN and real-human guest screens were not tested in this change.
