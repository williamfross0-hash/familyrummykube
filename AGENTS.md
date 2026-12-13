# Version 4.5 Final

GitHub Pages publishes Version 4.5 from main. The release branch is `version-4.5-final`. Version 4.3 is preserved on `version-4.3-final`. Version 4.2 is preserved on `version-4.2-final`. Version 4.0 is preserved on `version-4-final`. Future development belongs in `williamfross0-hash/familygamesadv`.

Version 3 Final is preserved in `williamfross0-hash/familyrummykube` on `version-3-final`.

Version 2 Final is preserved in `williamfross0-hash/familyrummykube` on `version-2-final` at commit `99a914dd9634b1ce32c49938b0288633a9caada2`.

The compact startup pack and `game-playerbacks.bundle.txt` decode to the same HTML. When replacing that source HTML, regenerate both packs. The compact format is gzip of the original HTML bytes, encrypted with the existing AES-GCM key and a fresh random 12-byte IV prefixed to the ciphertext. Update the fingerprinted filename and SHA-256 integrity value in `unlock.js` and its cache version in `index.html`. Changes to separate game scripts do not require repacking.
