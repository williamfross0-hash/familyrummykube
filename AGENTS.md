# Version 5.9 Final

## Handoff and release workflow

Start all feature work, fixes, art, help updates, and verification in `williamfross0-hash/familygamesadv` on `main`. This is the Family Games development repository. Publish the development site at the end of the work and verify its GitHub Pages deployment.

When the user says **sync work**, bring the current production site in `williamfross0-hash/familyrummykube` up to date with the verified development site, including game scripts, art, rules and fixes. Preserve production release labeling and previous release branches. Update the appropriate release branch and production `main`, publish the production site, and verify the live release.

Production 5.9 is published from `main` and recorded on `version-5.9-final`.

Version 5.8 Final is preserved on `version-5.8-final`.

Version 5.6 Final is preserved on `version-5.6-final`.

Version 5.5 Final is preserved on `version-5.5-final`.

Version 5.1 Final is preserved on `version-5.1-final`.

Version 5.0 Final is preserved on `version-5-final`.

Version 4.8 Final is preserved on `version-4.8-final`.

Version 3 Final is preserved in `williamfross0-hash/familyrummykube` on `version-3-final`.

Version 2 Final is preserved in `williamfross0-hash/familyrummykube` on `version-2-final` at commit `99a914dd9634b1ce32c49938b0288633a9caada2`.

The compact startup pack and `game-playerbacks.bundle.txt` decode to the same HTML. When replacing that source HTML, regenerate both packs. The compact format is gzip of the original HTML bytes, encrypted with the existing AES-GCM key and a fresh random 12-byte IV prefixed to the ciphertext. Update the fingerprinted filename and SHA-256 integrity value in `unlock.js` and its cache version in `index.html`. Changes to separate game scripts do not require repacking.

## Help documentation

Every request to update Help or help docs includes the illustrated player guide. Keep the receiving labels in Controls, Features and the guide aligned with the game. Update the saved Family-Games-Illustrated-Player-Guide.pdf and publish its current web copy at the repository root alongside the in-game rules, Features and Controls. Keep all pages, links, bookmarks, illustrations and instructions in sync. Refresh the PDF version query on both links in unlock.js and bump the loader query in index.html. Test the Help selector, preview, open and download links on the deployed site. Include the PDF when syncing to production and check release labels and site links for the destination.
