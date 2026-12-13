# Version 4.8 Final

## Handoff and release workflow

Start all feature work, fixes, art, help updates, and verification in `williamfross0-hash/familygamesadv` on `main`. This is the Family Games development repository. Publish the development site at the end of the work and verify its GitHub Pages deployment.

When the user says **sync work**, bring the current production site in `williamfross0-hash/familyrummykube` up to date with the verified development site, including game scripts, art, rules and fixes. Preserve production release labeling and previous release branches. Update the appropriate release branch and production `main`, publish the production site, and verify the live release.

Production 4.8 is published from `main` and recorded on `version-4.8-final`.

Version 3 Final is preserved in `williamfross0-hash/familyrummykube` on `version-3-final`.

Version 2 Final is preserved in `williamfross0-hash/familyrummykube` on `version-2-final` at commit `99a914dd9634b1ce32c49938b0288633a9caada2`.

The compact startup pack and `game-playerbacks.bundle.txt` decode to the same HTML. When replacing that source HTML, regenerate both packs. The compact format is gzip of the original HTML bytes, encrypted with the existing AES-GCM key and a fresh random 12-byte IV prefixed to the ciphertext. Update the fingerprinted filename and SHA-256 integrity value in `unlock.js` and its cache version in `index.html`. Changes to separate game scripts do not require repacking.
