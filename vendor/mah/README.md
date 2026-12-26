# Mahjong Solitaire (mah)

Upstream: https://github.com/ffalt/mah (MIT, copyright 2016 ffalt)
Upstream commit: 51154f2ecb21ced1c56a0a142f8885b633e31d5e

`public/mah/` is the production build of that commit, built with
`ng build --configuration production --aot --base-href "/mah/"`
(Angular 22, Node 26). The license is in `public/mah/LICENSE.txt`.

Iantopia's changes are in `patch-mah.diff` (text files only; the binary assets
are listed below):

- A won board posts `{ type: 'mah-solved' }` to its parent page (same origin),
  which `src/pages/solitaire.astro` uses to pay Strubles.
- Pixel font (Press Start 2P) for the game's text.
- Bamboo panel as the background (`src/assets/bg/bamboo.jpg`, from
  Bamboo-panel.jpg), with black text that has a white glow.
- Background music that cycles through three tracks while a game runs
  (`src/assets/music/`: avatars-love.mp3, fei-yu-yi-jian-mei.mp3,
  ninjago-overture.mp3, all 128 kbps), with a music button and a volume slider
  in the bottom menu, saved in localStorage as `mah_music_volume`. Music is on
  by default.
- Sound effects added for an Oops on a wrong pick and a card sound on a match
  (`src/assets/sfx/`). The game's own synthesized sounds are still there.

To rebuild: clone upstream at the commit above, apply the patch with
`git apply patch-mah-solved.diff`, run `npm ci`, then the build command above,
and copy `dist/` into `public/mah/`.

Later changes (also in patch-mah.diff): the music starts with each game; the Oops sound
is removed; each hint is counted and reported with the solve (the page pays 10% less per
hint); a back link to Puzzles sits in the bottom-left; the welcome panel uses the wooden
sign (src/assets/bg/wood-sign.jpg); fullscreen keeps the bamboo backdrop; the top and
bottom bars are a lighter gradient.

Daily and board changes (Oct 22, 2026): the daily challenge is on in this build (`daily: true` in the
build config). The other layouts stay locked until today's daily is won, and the daily tab is the only
option until then. The board no longer rotates to portrait, so tiles stay upright on narrow or tall
windows. The rotate-board and show-daily settings are removed. The build config for this is a local
`custom-build-config.json` with `"daily": true` (the `.dist` file is the template).

Music and background (later): the music picks a random track each time (never the same one twice in a row) instead of a fixed order. The bamboo background is served as `public/mah/media/bamboo-hd.jpg`, a 2x upscale of the 940x627 panel (no higher-resolution source is on disk), so the CSS and index.html point there.

House look (later): the game's panels, buttons, inputs and bars use the Iantopia skin: black fill, gold (#ffd700) outline, white pixel text, square corners, gold fill on hover. The rules are in `vendor/mah/iantopia-skin.css`, appended to the built stylesheet `public/mah/styles-*.css` (the game's component styles are in the JS bundle, so the skin uses !important). The welcome panel no longer uses the wood sign, and the board's challenge bar is black. Re-append the skin file after any rebuild.

Bottom-bar cleanup (later): the separate Sound button, Music button and volume slider are one Audio button. It opens a small panel with the Sound effects and Music switches and the Volume slider. Nothing is removed, the audio controls just sit together. `patch-mah.diff` is now a clean diff from the upstream commit above (`git apply` works with no `--recount`).

Rebuilding from source: the binary assets are not in git. Copy the built `public/mah/assets/` into the upstream checkout as `src/assets/`, and copy `public/mah/media/bamboo-hd.jpg` over `src/assets/bg/bamboo.jpg` so the HD background is used. Write `custom-build-config.json` with `"daily": true` (copy the `.dist` file and set it). Then `npx ng build --configuration production --aot --base-href "/mah/"`, append `iantopia-skin.css` to the built `styles-*.css`, and copy `dist/` into `public/mah/` (plus the LICENSE as `LICENSE.txt`).

Tutorial and links (Dec 26, 2026): the welcome panel is gone. The tutorial starts on its first step, and its
panel is laid out so the Skip button stays on screen on small windows (`tutorial.component.*`, `tutorial.component.scss`).
The game's back link goes to the Games page (`/games`), not Puzzles. Built from the patched source, with the
skin appended. Rebuild steps are as above, using `public/mah/media/bamboo-M7M6MCB5.jpg` as the HD background
(the hashed file name from the build).
