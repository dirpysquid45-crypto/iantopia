// background-library.js
// Every background the homepage switcher can apply.
//
// The key MUST match the `key` of the corresponding background_unlock item in
// case-data.js — the switcher resolves by key and falls back to default on a miss.
//
// type 'gif'   -> painted as body background-image ('position' optional)
// type 'video' -> played in the fullscreen <video id="bg-video"> layer
//
// To add one: drop the file in public/video/, add one line here, and add a
// matching background_unlock item to case-data.js.
window.BACKGROUND_LIBRARY = {
  default: { label: 'Taipei', type: 'gif', src: '/video/taipei.gif', position: 'center' },

  // --- Unlockable ---
  // `theme` (when present) is a body class the active-background applier
  // toggles on/off automatically — see pickers.js's applyBg() and each
  // page's own hand-rolled equivalent (home, lootbox). This is the ONE
  // place a background gets wired to its UI theme; every page that shows
  // that background picks up the same class and just needs matching
  // `body.theme-x` CSS rules of its own for whatever buttons/chrome it
  // actually has — the background itself still only ever changes on
  // whichever single page you picked it on, same as always.
  vegas_skyline:    { label: 'Las Vegas Skyline', type: 'gif',   src: '/video/vegas-skyline.gif', position: 'top center' },
  old_ppl_slot:     { label: 'Old People Slot',   type: 'gif',   src: '/video/old-ppl-slot.gif', position: 'center', theme: 'theme-old-ppl-slot' },
  casino_entrance:  { label: 'Casino Entrance',   type: 'gif',   src: '/video/casino-entrance.gif', position: 'center' },
  ny_skyline:       { label: 'NY Skyline',        type: 'gif',   src: '/video/nyskyline.gif', position: 'center' },
  circus:           { label: 'Circus',            type: 'gif',   src: '/video/circus.gif', position: 'center' },
  raining_money:    { label: 'Raining Money',     type: 'gif',   src: '/video/raining-money.gif', position: 'center' },
  taipei_nightlife: { label: 'Taipei Nightlife',  type: 'video', src: '/video/taipei-nightlife.mp4' },
  // `comboTrack` (when present) is a MUSIC_LIBRARY key this background
  // auto-switches Now Playing to — see pickers.js's applyBg(). Previously
  // only home's own hand-rolled picker did this (BACKGROUND_MUSIC_COMBOS,
  // still in index.astro), so picking e.g. Waster on minesweeper changed
  // the video but left whatever track was already playing untouched.
  bladee_waster:    { label: 'Bladee – Waster',   type: 'video', src: '/video/bladee-waster.mp4', theme: 'theme-waster', comboTrack: 'bladee_waster' },
  evian_yxguden:    { label: 'Evian Christ – Yxguden (feat. Bladee)', type: 'video', src: '/video/evian-christ-yxguden.mp4', theme: 'theme-evian', comboTrack: 'evian_yxguden' },
  // ?v=2 cache-busts the video file itself, not just this .js file — the
  // original clarity.mp4 had baked-in black letterbox bars (cropped out in
  // this replacement), and video files aren't covered by the site's usual
  // <script src="...?v=N"> convention, so without this the same URL keeps
  // serving whatever bytes a browser or edge cache already has for it.
  clarity:          { label: 'Zedd – Clarity ft. Foxes', type: 'video', src: '/video/clarity.mp4?v=2', theme: 'theme-clarity', comboTrack: 'clarity' },
  hello_kitty:      { label: 'Hello Kitty',       type: 'video', src: '/video/hello-kitty.mp4', theme: 'theme-hello-kitty', comboTrack: 'hello_kitty' },
  girl_like_me:     { label: 'PinkPantheress – Girl Like Me', type: 'video', src: '/video/girl-like-me.mp4', theme: 'theme-girl-like-me', comboTrack: 'girl_like_me' },
  minecraft:        { label: 'Minecraft',          type: 'video', src: '/video/minecraft-panorama.mp4', theme: 'theme-minecraft', comboTrack: 'minecraft_ost' },
  mongolia:         { label: 'Mongolia',           type: 'video', src: '/video/mongolia.mp4', theme: 'theme-mongolia' },
  // Seasonal: index.astro resolves this as the home page's DEFAULT for all
  // of October (see isHalloweenSeason()/getActiveBgKey() there), not
  // through the picker or an unlock — nobody owns it, it's just what you
  // get absent an explicit choice, the same way Taipei is every other
  // month. No comboTrack here on purpose: that field persists its track to
  // localStorage as if you'd picked it by hand, which would survive past
  // October — the seasonal music default is resolved the same no-write way
  // as the background, so November 1st reverts both with nothing to clean up.
  halloween_theme:  { label: '🎃 Halloween Theme',  type: 'gif',   src: '/video/halloween-theme.gif', position: 'center', theme: 'theme-halloween' },
  // Seasonal, same shape as halloween_theme above: index.astro resolves it as
  // the home page's default for all of November (isThanksgivingSeason()), with
  // no comboTrack for the same reason -- the track default is resolved there.
  thanksgiving_theme: { label: '🦃 Thanksgiving Theme', type: 'gif', src: '/video/thanksgiving-theme.gif', position: 'center', theme: 'theme-thanksgiving' },
  // December's seasonal default, the same way (isChristmasSeason()).
  christmas_theme: { label: '🎄 Christmas Theme', type: 'gif', src: '/video/christmas-theme.gif', position: 'center', theme: 'theme-christmas' },
  // Unlike every other comboTrack, Orb of Dreamers is ALSO separately
  // unlockable/selectable (see case-data.js's mus_orb) -- owning just the
  // background still gets you the auto-switch on pick, same as always.
  dreamer:          { label: 'Dreamer',             type: 'video', src: '/video/dreamer-storm.mp4', theme: 'theme-dreamer', comboTrack: 'orb_of_dreamers' },

  // Common theme: not an unlock. index.astro's Background picker always lists
  // it (see COMMON_BG_KEYS there). Its theme class skins the homepage buttons
  // with the wood-sign texture.
  iantopia_wood:    { label: 'Iantopia Wood',      type: 'gif',   src: '/video/iantopia-wood.jpg', position: 'center', theme: 'theme-wood' },

  // Shop and loot-crate background. A looping video, and its theme turns the
  // homepage buttons red (see body.theme-han in index.astro).
  han_palace: { label: 'Spring Morning in the Han Palace', type: 'video', src: '/video/han-palace.mp4', position: 'center', theme: 'theme-han' },

  // Shop and loot-crate background (case-data.js's bg_puzzle).
  puzzle_gif: { label: 'Puzzle Background', type: 'gif', src: '/video/puzzle-background.gif', position: 'center' },

  // Unlocked by finishing the Alternate Ending (see alternate-ending.astro).
  // The video has Fly Me to the Moon in it.
  patrick_seahorse: { label: 'Patrick on a Seahorse', type: 'video', src: '/video/patrick-seahorse.mp4', position: 'center' },

  // Inventory-page-only backgrounds. `restricted: true` means every picker
  // (pickers.js, and home's and lootbox's own separate copies) skips this
  // entry entirely UNLESS the current page's own PAGE_BG_ALLOWLIST names it
  // explicitly — PAGE_BG_ALLOWLIST alone only ever restricted the inventory
  // page's OWN picker down to shelf-only, it never stopped these from also
  // showing up as ordinary options on every other page's full library list.
  // `desktopOnly: true` (leafy variant only) additionally hides it below
  // the site's usual 768px mobile breakpoint — it's a fairly busy image and
  // reads cluttered at phone width, and item-space on the shelf is already
  // tighter there to begin with.
  inventory_shelf:       { label: 'Display Shelf', type: 'image', src: '/video/inventory-shelf.jpg', position: 'center', restricted: true },
  inventory_shelf_leafy: { label: 'Leafy Shelf',    type: 'image', src: '/video/inventory-shelf-leafy.jpg', position: 'center', restricted: true, desktopOnly: true },

  // The Shopkeep tavern wing's own default backdrop (lootbox.astro) — not
  // gated behind a lootbox unlock, same as how blackjack's casino-entrance
  // default works: the page's own picker resolves its "Default" option to
  // this directly rather than requiring ownership first.
  tavern: { label: 'Tavern', type: 'gif', src: '/video/tavern.gif', position: 'center' },
};

// Every theme class any background can apply, derived from the library
// above rather than hand-maintained — whoever applies a background clears
// ALL of these off <body> first (only one can be active at a time) before
// adding back whichever one (if any) the newly-picked key declares.
window.BACKGROUND_THEME_CLASSES = Object.values(window.BACKGROUND_LIBRARY).map((bg) => bg.theme).filter(Boolean);
