# Slots (slotjs, Iantopia port)

Upstream: https://github.com/Danziger/slotjs (MIT, copyright 2018-2020 Daniel Gámez Franco). The licence is in `LICENSE`.

This folder is the source Iantopia builds from. The built site is in `public/slots/`, served at `/slots/`.

Changes from upstream:
- Symbols are the site's own art (`static/iantopia/symbols/*.webp`), in place of emojis. Symbols are referred to by id (`src/app/constants/symbols.constants.js`), and the reel reads the id from its cell, not from text.
- One symbol set: the 12 Iantopia tiles. Upstream's seasonal sets and the commented-out cheat mode are not used.
- Header, footer, instructions and pay table use Iantopia pictures or text labels in place of emojis.
- Dark Iantopia theme in `src/app/styles/iantopia.scss`.
- Analytics, Google site verification, the author tiles and the Workbox/git-dependent build steps are removed. The title is "Iantopia Slots".
- Coins are kept in the browser's localStorage, as upstream does. Nothing here touches Strubles.

To rebuild: `npm ci`, then `npx webpack --mode production`, and copy `dist/` into `public/slots/`. The build needs a git checkout, or it falls back to a placeholder commit hash.
