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

Strubles and the wheel (Dec 26, 2026): each spin takes the bet in Strubles from the shared wallet and pays
the multiple it wins (`src/app/constants/paytable.constants.js`, the one place the paytable lives; the server
caps a slots payout at 300x the stake in `arena-server/wallet.js`). The diamond is an ordinary symbol now (the original rule has no wild). Matches count along any line of the wheel
on the five reels, and every matching symbol glows. The page is called the Iantopia Slot Wheel. The bottom bar is
gone: the Pay Table, Instructions and the one sound button are in the bet bar, and AUTO spins again by itself.
The MIT credit is at the foot of the Instructions. Vibration is off. The background GIF is set in the template
(`app.template.ejs`) so its path stays a plain URL.

## Win rule (Dec 26, 2026)

The original slotjs `checkPrize` rule is applied to every radial line of the wheel, not only the row on the display. Each reel has 12 positions around its ring; the line at position `m` is read with `reel.symbolAt(m)` in `src/app/components/slot-machine/reel/slot-machine-reel.component.js`, giving five symbols in reel order.

A line wins when the same symbol runs three or more times in a row. The payout is the original fraction (run length x symbol value / symbol count / reel count) times `PAYOUT_SCALE`, which is 11 in `src/app/constants/paytable.constants.js`. `PAYOUT_SCALE` was tuned by simulation to about 94-99% return to player (the simulation varies from run to run).

Simulation puts the win rate at about 21% of spins paying at least a little.

The highlight glows the run that produced the count. The original rule picks the best line by its own formula, so it can pay a symbol whose run is not the longest run on that line.
