// case-data.js
// CS2-style case system: rarity tiers, the master item pool, and case definitions.
//
// HOW A ROLL WORKS
//   1. Pick a rarity tier by its `chance` (percentages, must total 100).
//   2. Pick uniformly at random among the items of that tier *in that case*.
// This is the CS2 model: rarity is decided first, so adding more items to a
// tier does NOT make that tier rarer — it just dilutes which item you get.
//
// Odds are deliberately easier than real CS2, which runs
// 79.92 / 15.98 / 3.20 / 0.64 / 0.26. Covert is ~5x more likely here and the
// gold tier ~3x, so a session actually produces highlights.

window.CASE_RARITIES = {
  mil_spec:         { label: 'Mil-Spec',          color: '#4b69ff', chance: 65.0 },
  restricted:       { label: 'Restricted',        color: '#8847ff', chance: 22.0 },
  classified:       { label: 'Classified',        color: '#d32ce6', chance: 9.0 },
  covert:           { label: 'Covert',            color: '#eb4b4b', chance: 3.2 },
  exceedingly_rare: { label: 'Exceedingly Rare',  color: '#ffd700', chance: 0.8 },
};

// Tier order, low -> high. Used for sorting and for the reveal's rank.
window.CASE_RARITY_ORDER = ['mil_spec', 'restricted', 'classified', 'covert', 'exceedingly_rare'];

// Master item pool. Cases reference these by id.
//
// Visuals: `img` (a real asset path) or `emoji` (drawn as text). Emoji entries
// exist so an item can ship without commissioning art.
//
// `type` + its params are what the engine actually grants — these match the
// existing grant types in lootbox.js so inventory/unlock plumbing is unchanged.
//
// `draggable: true` (type: 'item' only) also spawns the item as a movable toy
// on the homepage desktop once owned — see desktop-items.js. Requires a real
// `img` (no emoji-only draggables).
window.CASE_ITEMS = {
  // ---------- Mil-Spec (blue) — flavor collectibles, revived from the old archive ----------
  s_2500:      { label: '+2,500 Strubles',                tier: 'mil_spec',   img: '/strubles.png',                        type: 'strubles', amount: 2500 },
  sock:        { label: 'Stinky Ian Sock',                tier: 'mil_spec',   img: '/assets/items/dirty-sock.webp',        type: 'item', draggable: true },
  used_deck:   { label: 'Used Deck of Cards',             tier: 'mil_spec',   img: '/assets/items/used-cards.png',         type: 'item', draggable: true },
  panda:       { label: "Ian's Panda Express",            tier: 'mil_spec',   img: '/assets/items/panda-express.png',      type: 'item', draggable: true },
  costco_card: { label: 'Costco Executive Membership',    tier: 'mil_spec',   img: '/assets/items/costco-membership.png',  type: 'item', draggable: true },
  bag_of_rice: { label: 'Bag of Rice',                    tier: 'mil_spec',   img: '/assets/items/bag-of-rice.png',        type: 'item', draggable: true },
  mcchicken:   { label: 'McChicken',                      tier: 'mil_spec',   img: '/assets/items/mcchicken.png',          type: 'item', draggable: true },
  display_shelf: { label: 'Display Shelf',                tier: 'mil_spec',   img: '/assets/decorations/display-shelf.webp', type: 'item', draggable: true, size: 195 },
  smiski_blind_box: { label: 'Smiski Blind Box',          tier: 'mil_spec',   img: '/assets/decorations/smiski-blind-box.png', type: 'item', draggable: true, size: 91 },
  // Backgrounds and tracks that had no unlock item, so they can be sold and dropped.
  bg_puzzle:    { label: 'Background: Puzzle',                tier: 'restricted',       emoji: '🧩', type: 'background_unlock', key: 'puzzle_gif' },
  bg_wood:      { label: 'Background: Iantopia Wood',          tier: 'mil_spec',         emoji: '🪵', type: 'background_unlock', key: 'iantopia_wood' },
  bg_patrick:   { label: 'Background: Patrick on a Seahorse',  tier: 'exceedingly_rare', emoji: '🐴', type: 'background_unlock', key: 'patrick_seahorse' },
  mus_bladee:   { label: 'Bladee – Waster',                    tier: 'classified',       emoji: '🎵', type: 'music_unlock', key: 'bladee_waster' },
  mus_evian:    { label: 'Evian Christ – Yxguden',             tier: 'covert',           emoji: '🎵', type: 'music_unlock', key: 'evian_yxguden' },
  mus_clarity:  { label: 'Zedd – Clarity ft. Foxes',           tier: 'covert',           emoji: '🎵', type: 'music_unlock', key: 'clarity' },
  mus_hellokitty: { label: 'Hello Kitty',                      tier: 'restricted',       emoji: '🎵', type: 'music_unlock', key: 'hello_kitty' },
  mus_girllikeme: { label: 'PinkPantheress – Girl Like Me',    tier: 'classified',       emoji: '🎵', type: 'music_unlock', key: 'girl_like_me' },
  mus_minecraft:  { label: 'Minecraft OST (C418)',             tier: 'restricted',       emoji: '🎵', type: 'music_unlock', key: 'minecraft_ost' },
  // Music that had no unlock item, so every track can be sold and dropped.
  mus_avatar:   { label: "The Avatar's Love",                 tier: 'classified',       emoji: '🎵', type: 'music_unlock', key: 'avatars_love' },
  mus_ghost:    { label: 'Ghost House',                       tier: 'covert',           emoji: '🎃', type: 'music_unlock', key: 'ghost_house' },
  mus_koronba:  { label: 'Koronba – Ryegen',                  tier: 'restricted',       emoji: '🎵', type: 'music_unlock', key: 'koronba' },
  mus_tian:     { label: 'Tian Tian Yue Yuan',               tier: 'covert',           emoji: '🎵', type: 'music_unlock', key: 'tian_tian_yue' },
  mus_sacred:   { label: 'Sacred Pool of Tears',              tier: 'covert',           emoji: '🎵', type: 'music_unlock', key: 'sacred_pool_of_tears' },
  mus_oogway:   { label: 'Oogway Ascends',                    tier: 'classified',       emoji: '🐢', type: 'music_unlock', key: 'oogway_ascends' },
  mus_han:      { label: 'Spring Morning in the Han Palace',  tier: 'exceedingly_rare', emoji: '🎵', type: 'music_unlock', key: 'han_palace' },
  bg_han:       { label: 'Background: Han Palace',            tier: 'exceedingly_rare', emoji: '🏯', type: 'background_unlock', key: 'han_palace' },
  mus_circus:  { label: 'Circus',                         tier: 'mil_spec',   emoji: '🎪',                                  type: 'music_unlock', key: 'circus' },
  mus_balatro: { label: 'Balatro Main Theme',             tier: 'mil_spec',   emoji: '🃏',                                  type: 'music_unlock', key: 'balatro' },
  mus_desert:  { label: 'Desert (Mario, Bitcrushed)',     tier: 'mil_spec',   emoji: '🏜️',                                  type: 'music_unlock', key: 'mario_desert' },
  mus_hotel:   { label: 'Hotel Lounge',                   tier: 'mil_spec',   emoji: '🛎️',                                  type: 'music_unlock', key: 'hotel' },
  bg_circus:   { label: 'Background: Circus',             tier: 'mil_spec',   img: '/video/circus.gif',                    type: 'background_unlock', key: 'circus' },
  cur_joker:   { label: 'Cursor: The Joker',              tier: 'mil_spec',   img: '/assets/casino/cards/card_joker_red.png', type: 'cursor_unlock', key: 'joker' },

  // ---------- Restricted (purple) ----------
  ians_id:     { label: "Ian's Driver License",           tier: 'restricted', img: '/assets/items/ians-drivers-license.png', type: 'item', draggable: true },
  mini_trophy: { label: 'Iantopia Trophy',                tier: 'restricted', img: '/assets/badges/iantopia-trophy.png',   pixelated: true, type: 'badge', key: 'mini_trophy', draggable: true },
  bg_casino:   { label: 'Background: Casino Entrance',    tier: 'restricted', img: '/video/casino-entrance.gif',           type: 'background_unlock', key: 'casino_entrance' },
  bg_nyc:      { label: 'Background: NY Skyline',         tier: 'restricted', img: '/video/nyskyline.gif',                 type: 'background_unlock', key: 'ny_skyline' },
  bg_leafy_shelf: { label: 'Inventory Background: Leafy Shelf', tier: 'restricted', img: '/video/inventory-shelf-leafy.jpg', type: 'background_unlock', key: 'inventory_shelf_leafy' },

  // ---------- Classified (pink) ----------
  s_10000:     { label: '+10,000 Strubles',               tier: 'classified', img: '/strubles.png',                        type: 'strubles', amount: 10000 },
  mus_atari:   { label: 'Ecco2k – Play Em Like Atari',    tier: 'classified', emoji: '🕹️',                                  type: 'music_unlock', key: 'atari' },
  mus_death:   { label: 'Panchiko – DEATHMETAL',          tier: 'classified', emoji: '📻',                                  type: 'music_unlock', key: 'deathmetal' },
  bg_money:    { label: 'Background: Raining Money',      tier: 'classified', img: '/video/raining-money.gif',             type: 'background_unlock', key: 'raining_money' },
  mus_arvan:   { label: 'Arvan Khoyor Jil',               tier: 'classified', emoji: '🐎',                                  type: 'music_unlock', key: 'arvan_khoyor_jil' },
  mus_chinggis: { label: 'Chinggis Khaan',                tier: 'classified', emoji: '🏹',                                  type: 'music_unlock', key: 'chinggis_khaan' },
  mus_altain:  { label: 'Altain Magtaal',                 tier: 'classified', emoji: '🏔️',                                  type: 'music_unlock', key: 'altain_magtaal' },
  mus_orb:     { label: 'The Orb of Dreamers',            tier: 'classified', emoji: '🔮',                                  type: 'music_unlock', key: 'orb_of_dreamers' },
  // Archived: kept so existing owners' history/labels still resolve, but
  // excluded from ALL_IDS below so it can no longer be rolled.
  haiku_email: { label: 'Email from the Void',            tier: 'classified', emoji: '✉️',                                  type: 'action', effect: 'email_void', archived: true },

  // ---------- Covert (red) ----------
  mus_taipei:  { label: 'Yung Lean – Taipei Instrumental', tier: 'covert',    emoji: '🌆',                                  type: 'music_unlock', key: 'taipei_instrumental' },
  mus_cursed:  { label: 'Cursed Audio File',              tier: 'covert',     emoji: '💀',                                  type: 'music_unlock', key: 'cursed' },
  mus_yadakk:  { label: 'Yaddak Theme - Battle of Polytopia', tier: 'covert', emoji: '⚔️',                                  type: 'music_unlock', key: 'yadakk' },
  bg_vegas:    { label: 'Background: Las Vegas Skyline',  tier: 'covert',     img: '/video/vegas-skyline.gif',             type: 'background_unlock', key: 'vegas_skyline' },
  bg_oldppl:   { label: 'Background: Old People Slot',    tier: 'covert',     img: '/video/old-ppl-slot.gif',              type: 'background_unlock', key: 'old_ppl_slot' },
  mus_build:   { label: 'Yung Lean × Thaiboy × Bladee – Buildings', tier: 'covert', emoji: '🏙️',                            type: 'music_unlock', key: 'buildings' },
  mus_aaa:     { label: 'Ecco2k – AAA Powerline',         tier: 'covert',     emoji: '⚡',                                   type: 'music_unlock', key: 'aaa_powerline' },
  bg_waster:   { label: 'Background: Bladee – Waster',    tier: 'covert',     emoji: '🧊',                                  type: 'background_unlock', key: 'bladee_waster' },
  bg_yxguden:  { label: 'Background: Evian Christ – Yxguden', tier: 'covert', emoji: '🌊',                                  type: 'background_unlock', key: 'evian_yxguden' },
  bg_clarity:  { label: 'Background: Zedd – Clarity',     tier: 'covert',     emoji: '💎',                                  type: 'background_unlock', key: 'clarity' },
  bg_hellokitty: { label: 'Background: Hello Kitty',      tier: 'covert',     emoji: '🎀',                                  type: 'background_unlock', key: 'hello_kitty' },
  bg_girllikeme: { label: 'Background: PinkPantheress – Girl Like Me', tier: 'covert', emoji: '🐆',                        type: 'background_unlock', key: 'girl_like_me' },
  bg_minecraft: { label: 'Background: Minecraft',        tier: 'covert',     emoji: '🟩',                                  type: 'background_unlock', key: 'minecraft' },
  bg_mongolia: { label: 'Background: Mongolia',          tier: 'covert',     emoji: '🐴',                                  type: 'background_unlock', key: 'mongolia' },
  bg_dreamer:  { label: 'Background: Dreamer',           tier: 'covert',     emoji: '🌩️',                                  type: 'background_unlock', key: 'dreamer' },
  cur_horse:   { label: 'Cursor: Horse',                  tier: 'covert',     img: '/cursors/horse-point.png',             type: 'cursor_unlock', key: 'horse' },
  // Archived: kept so existing owners' history/labels still resolve, but
  // excluded from ALL_IDS below so it can no longer be rolled.
  finish_ian:  { label: 'Email Ian to Finish Iantopia',   tier: 'covert',     emoji: '📧',                                  type: 'action', effect: 'email_finish', archived: true },

  // ---------- Exceedingly Rare (gold) ----------
  one_true:    { label: 'The One True Struble',           tier: 'exceedingly_rare', img: '/strubles.png',                  type: 'strubles', amount: 100000 },
  mus_forever: { label: 'Alphaville – Forever Young',     tier: 'exceedingly_rare', emoji: '🌅',                            type: 'music_unlock', key: 'forever_young' },
  bg_taipei_n: { label: 'Background: Taipei Nightlife',   tier: 'exceedingly_rare', emoji: '🌃',                            type: 'background_unlock', key: 'taipei_nightlife' },
  alt_ending:  { label: 'Alternate Ending',               tier: 'exceedingly_rare', emoji: '🎬',                            type: 'unlock_page', path: '/alternate-ending' },
  cur_struble: { label: 'Cursor: Struble Coin',           tier: 'exceedingly_rare', img: '/strubles.png',                  type: 'cursor_unlock', key: 'struble_coin' },
  cur_turkey:  { label: 'Cursor: Turkey', tier: 'restricted', img: '/cursors/turkey-point.png', type: 'cursor_unlock', key: 'turkey', grantOnly: true },
  cur_hamood:  { label: 'Cursor: Hamood Habibi',          tier: 'exceedingly_rare', img: '/cursors/hamood-point.png',      type: 'cursor_unlock', key: 'hamood_habibi' },

  // ---------- Horse Game Collectibles ----------
  horse_rock:  { label: 'Rock Collectible',               tier: 'mil_spec',         img: '/horse-game/rock.png',                type: 'item', draggable: true },
  horse_steed: { label: 'Horse Collectible',              tier: 'restricted',       img: '/horse-game/horse.png',           type: 'item', draggable: true },
  horse_bat:   { label: 'Bat Collectible',                tier: 'restricted',       img: '/horse-game/bat.png',             type: 'item', draggable: true },
  horse_happy: { label: 'Happy Horse (Jumping)',          tier: 'classified',       img: '/horse-game/horse-jump.png',      type: 'item', draggable: true },

  // ---------- Iantopia Tycoon buildings ----------
  // Unlike every other type above, these are NOT simple one-time
  // collectibles — a player can own up to TYCOON_MAX_PER_TYPE (10) of the
  // SAME building, so lootbox.js's isOwned()/applyItem() special-case
  // `building_unlock` instead of using the generic single-flag ownership
  // path every other type uses. Gameplay stats (production, build time,
  // placement cost) live in tycoon-buildings.js, not here — this only
  // defines what opening a case grants, matching how background_unlock
  // items only grant a key that background-library.js gives meaning to.
  // `description` mirrors tycoon-buildings.js's copy (kept short and
  // duplicated rather than cross-file-referenced, same as `label` already
  // is) so the reveal card on /lootbox can show what you just won without
  // needing tycoon-buildings.js loaded on that page.
  bld_shabby:     { label: 'Building: Shabby Apartment',    tier: 'mil_spec',         img: '/tycoon/shabby-apartment.png', type: 'building_unlock', key: 'shabby_apartment',
    description: "A run-down walk-up that's seen better decades. Barely pays rent, but it's honest work." },
  bld_generic:    { label: 'Building: Generic Building',    tier: 'restricted',       img: '/tycoon/generic-building.png', type: 'building_unlock', key: 'generic_building',
    description: 'A perfectly ordinary mid-rise. Nobody remembers its name, but the tenants pay on time.' },
  bld_pagoda:     { label: 'Building: Pagoda',              tier: 'classified',       img: '/tycoon/pagoda.png',           type: 'building_unlock', key: 'pagoda',
    description: 'An ornate tower channeling old-world prosperity. Owning one quietly improves your luck on every Iantopia Lootbox Basic you open afterward.' },
  bld_skyscraper: { label: 'Building: Generic Skyscraper',  tier: 'covert',           img: '/tycoon/skyscraper.png', type: 'building_unlock', key: 'generic_skyscraper',
    description: 'A gleaming corporate tower. Excellent return on investment, brutal commute for everyone inside.' },
  bld_taipei101:  { label: 'Building: Taipei 101',          tier: 'exceedingly_rare', img: '/tycoon/taipei-101.png',       type: 'building_unlock', key: 'taipei_101',
    description: 'The crown jewel of the skyline. Owning one is basically bragging rights with a paycheck attached.' },
  bld_office:     { label: 'Building: Office Building',     tier: 'mil_spec',         img: '/tycoon/art/office_building.png?v=2', type: 'building_unlock', key: 'office_building',
    description: 'Glass, open-plan and entirely beige inside. Reliable rent from people who never look up from their screens.' },
  bld_bank:       { label: 'Building: Bank',                tier: 'mil_spec',         img: '/tycoon/art/bank.png?v=2',            type: 'building_unlock', key: 'bank',
    description: 'A proper vault, with real marble. You need one standing before you can raise your wallet cap.' },
  bld_sweatshop:  { label: 'Building: Sweatshop',           tier: 'restricted',       img: '/tycoon/art/sweatshop.png?v=2',       type: 'building_unlock', key: 'sweatshop',
    description: 'Cheap labour, long hours. It pays far better than it costs to build, and everybody nearby knows it.' },
  bld_factory:    { label: 'Building: Factory',             tier: 'classified',       img: '/tycoon/art/factory.png?v=2',         type: 'building_unlock', key: 'factory',
    description: 'Brick, smokestacks and a loading dock that never stops. Solid output, and the air shows it.' },
  bld_coal:       { label: 'Building: Coal Plant',          tier: 'covert',           img: '/tycoon/art/coal_plant.png?v=2',      type: 'building_unlock', key: 'coal_plant',
    description: 'Burns the old way. Big, dependable output, and a haze over everything within sight of it.' },
  bld_711:        { label: 'Building: 7-Eleven',            tier: 'restricted',       img: '/tycoon/art/seven_eleven.png?v=2',    type: 'building_unlock', key: 'seven_eleven',
    description: "Open all night, every night. Keeps your residents fed, and the slushie machine never breaks." },
  bld_park:       { label: 'Building: Park',                tier: 'mil_spec',         img: '/tycoon/art/park.png?v=2',            type: 'building_unlock', key: 'park',
    description: 'A winding path, a big old tree and a bench with a view. Villagers pour in at noon and at 6 pm, and a happy village works harder.' },
  bld_nuclear:    { label: 'Building: Nuclear Plant',       tier: 'exceedingly_rare', img: '/tycoon/art/nuclear_plant.png?v=2',   type: 'building_unlock', key: 'nuclear_plant',
    description: 'The most output of anything you can build. The neighbours are supportive in public.' },
};

// ---------- Collectibles ----------
// Display versions of the My Iantopia buildings and terrain, plus a few
// oddities (drinks, a very tuff bear). Unlike the building_unlock items above (which hand you a building to
// PLACE in the village), these are ordinary collectibles: own one, and it can be
// dragged around the homepage like any other toy. They are flagged `glow` so they
// shimmer in the shop, the reel and the inventory, and `collectible` so the shop
// sells them directly. Each building's collectible shares its tier with the
// building itself.
(function addCollectibles() {
  const I = window.CASE_ITEMS;
  Object.keys(I).filter((id) => id.startsWith('bld_')).forEach((id) => {
    const b = I[id];
    const name = b.label.replace(/^Building: /, '');
    I['col_' + id.slice(4)] = {
      label: name + ' (Collectible)', tier: b.tier, img: b.img,
      type: 'item', draggable: true, glow: true, collectible: true, buildingCollectible: true, size: 120,
    };
  });
  Object.assign(I, {
    col_grass:   { label: 'Grass Tile',        tier: 'mil_spec',   img: '/assets/collectibles/grass-tile.png',  type: 'item', draggable: true, glow: true, collectible: true, size: 96 },
    col_road:    { label: 'Cobblestone Road Tile', tier: 'mil_spec', img: '/assets/collectibles/road-tile.png', type: 'item', draggable: true, glow: true, collectible: true, size: 96 },
    col_water:   { label: 'Water Tile',        tier: 'restricted', img: '/assets/collectibles/water-tile.png',  type: 'item', draggable: true, glow: true, collectible: true, size: 96 },
    col_smirnoff: { label: 'Smirnoff Ice',     tier: 'mil_spec',   img: '/assets/items/smirnoff-ice.png',       type: 'item', draggable: true, glow: true, collectible: true, size: 70 },
    col_tuffbear: { label: 'Tuff Ahh Bear',    tier: 'classified', img: '/assets/items/tuff-ahh-bear.png',      type: 'item', draggable: true, glow: true, collectible: true, size: 110 },
    col_modelo:  { label: 'Modelo Negra',      tier: 'restricted', img: '/assets/items/modelo-negra.png',       type: 'item', draggable: true, glow: true, collectible: true, size: 90 },
    // Halloween-exclusive: neither is in any case's roll pool or the shop
    // (no `collectible: true`) -- the jack-o'-lantern is a free gift every
    // visitor gets once during October (see index.astro), and the job
    // application is handed out specifically for finishing the maze
    // (see scary-maze.astro). Each is granted directly to the inventory,
    // not won.
    col_jackolantern: { label: "Jack-o'-Lantern", tier: 'restricted', img: '/assets/items/jack-o-lantern.png', type: 'item', draggable: true, glow: true, size: 140 },
    col_jobapplication: { label: 'Job Application Form', tier: 'covert', img: '/assets/decorations/job-application-form.png', type: 'item', draggable: true, glow: true, size: 120 },
  });
})();

// Paths an `unlock_page` item may grant. A path only belongs here once the page
// is a real built route — the engine refuses anything not listed, so an item can
// never hand out a dead link. Add the route in the same change that adds the page.
window.LOOTBOX_UNLOCKABLE_PAGES = [
  '/alternate-ending', // src/pages/alternate-ending.astro
];

// Case contents are DERIVED from the item pool rather than hand-listed, so
// adding an item above automatically places it in every case it qualifies for.
// Hand-maintained id arrays rot the moment a new asset lands.
const ALL_IDS = Object.keys(window.CASE_ITEMS).filter((id) => !window.CASE_ITEMS[id].archived);
// Buildings are exclusive to the Iantopia Lootbox Basic case (see below) —
// every other case's "everything"/"everything at this tier+" pools are
// built from this instead of ALL_IDS, so a building can never turn up in
// Starter or Vault just because it happens to fit their tier odds.
const GENERAL_IDS = ALL_IDS.filter((id) => window.CASE_ITEMS[id].type !== 'building_unlock' && !window.CASE_ITEMS[id].grantOnly);
const idsByType = (...types) => GENERAL_IDS.filter((id) => types.includes(window.CASE_ITEMS[id].type));
const idsFromTier = (minTier) => {
  const min = window.CASE_RARITY_ORDER.indexOf(minTier);
  return GENERAL_IDS.filter((id) => window.CASE_RARITY_ORDER.indexOf(window.CASE_ITEMS[id].tier) >= min);
};

// Case definitions. `items` are ids from CASE_ITEMS.
// `odds` optionally overrides CASE_RARITIES chances for that case (must total 100).
// A case must contain at least one item in every tier its odds can roll —
// validateCases() below reports any that don't.
window.CASES = {
  starter: {
    label: 'Topian Starter Case',
    cost: 1000,
    emoji: '📦',
    blurb: 'The standard issue. Cheap and plentiful — legendary pulls exist, but you\'ll earn them.',
    // Each case has its own odds now (previously Starter and Signal shared
    // the same curve and only differed by item pool — every tier below
    // Mil-Spec climbs Starter -> Signal -> Vault, so paying more always
    // means meaningfully rarer, not just a different item list).
    odds: {
      mil_spec: 60.0,
      restricted: 25.0,
      classified: 10.0,
      covert: 4.0,
      exceedingly_rare: 1.0,
    },
    items: GENERAL_IDS,
  },

  signal: {
    label: 'Signal Case',
    cost: 2500,
    emoji: '📻',
    blurb: 'Audio and visual unlocks only, and real odds to match the price — legendary hits 5x more than Starter.',
    // Cosmetics only, plus two cheap Mil-Spec entries because this case still
    // rolls Mil-Spec 30% of the time and needs something to land on there.
    // s_2500 specifically (not the shared mil_spec currency item) so a
    // Mil-Spec pull here can never net less than this case's own cost.
    odds: {
      mil_spec: 30.0,
      restricted: 35.0,
      classified: 20.0,
      covert: 10.0,
      exceedingly_rare: 5.0,
    },
    items: ['s_2500', 'used_deck'].concat(
      idsByType('music_unlock', 'background_unlock', 'cursor_unlock')
    ),
  },

  vault: {
    label: 'Iantopia Vault Case',
    cost: 10000,
    emoji: '🔐',
    blurb: 'Expensive, and the odds know it. No Mil-Spec at all — the floor is Restricted.',
    odds: {
      mil_spec: 0,
      restricted: 45.0,
      classified: 30.0,
      covert: 17.0,
      exceedingly_rare: 8.0,
    },
    items: idsFromTier('restricted'),
  },

  iantopia_tycoon_basic: {
    label: 'Iantopia Lootbox Basic',
    // Raised to 2500 alongside the Taipei 101 odds bump below (750 was
    // priced for a 1% Legendary shot, not 5%), then eased back down 20%
    // now that the Shopkeep gives high-balance players another place to
    // spend — the case didn't need to carry the full weight of the sink
    // on its own anymore.
    cost: 2000,
    emoji: '🏗️',
    blurb: 'Drops one of thirteen buildings for My Iantopia — you start with none. Taipei 101 and the Nuclear Plant are 1.5% each, and owning Pagodas nudges every future pull further from Common.',
    // Rarity tiers reused as the building rarity odds specified for this
    // case specifically, mapped onto the shared mil_spec..exceedingly_rare
    // scale rather than inventing a parallel one. Taipei 101 is prestige-tier
    // rarity; the others climb toward it in proportion.
    // Odds are per TIER, and a tier's chance is split evenly between the
    // buildings in it, so each building's own chance is tier / count:
    //   mil_spec 46 / 4 (Shabby, Office, Bank, Park)         = 11.5% each
    //   restricted 26 / 3 (Generic, Sweatshop, 7-Eleven)     =  8.7% each
    //   classified 18 / 2 (Pagoda, Factory)        =  9%   each
    //   covert 7 / 2 (Skyscraper, Coal Plant)      =  3.5% each
    //   exceedingly_rare 3 / 2 (Taipei, Nuclear)   =  1.5% each
    // The Bank sits in the common tier on purpose: raising the wallet cap needs
    // one, so it must be reachable with the starting balance.
    odds: {
      mil_spec: 46.0,
      restricted: 26.0,
      classified: 18.0,
      covert: 7.0,
      exceedingly_rare: 3.0,
    },
    // Owning Pagodas shifts these odds further off mil_spec at open time —
    // see lootbox.js's oddsFor(), which checks this flag rather than
    // hardcoding this case's key.
    pagodaBuff: true,
    items: ['bld_shabby', 'bld_office', 'bld_bank', 'bld_park', 'bld_generic', 'bld_sweatshop', 'bld_711', 'bld_pagoda', 'bld_factory', 'bld_skyscraper', 'bld_coal', 'bld_taipei101', 'bld_nuclear', 'bg_wood', 'bg_patrick', 'mus_bladee', 'mus_evian', 'mus_clarity', 'mus_hellokitty', 'mus_girllikeme', 'mus_minecraft', 'bg_puzzle', 'mus_avatar', 'mus_ghost', 'mus_koronba', 'mus_tian', 'mus_sacred', 'mus_oogway', 'mus_han', 'bg_han'],
  },
};

// Dev guard: a case whose odds can roll a tier it has no items for would throw
// at open time. Surface that at load instead, in the console, where it's cheap.
(function validateCases() {
  const R = window.CASE_RARITIES, I = window.CASE_ITEMS;
  Object.entries(window.CASES).forEach(([caseKey, def]) => {
    const odds = def.odds || Object.fromEntries(Object.entries(R).map(([k, v]) => [k, v.chance]));
    const total = Object.values(odds).reduce((s, n) => s + n, 0);
    if (Math.abs(total - 100) > 0.001) {
      console.warn(`[cases] "${caseKey}" odds total ${total}, expected 100.`);
    }
    def.items.forEach((id) => {
      if (!I[id]) console.warn(`[cases] "${caseKey}" references unknown item id "${id}".`);
    });
    Object.entries(odds).forEach(([tier, chance]) => {
      if (chance <= 0) return;
      const has = def.items.some((id) => I[id] && I[id].tier === tier);
      if (!has) console.warn(`[cases] "${caseKey}" can roll ${tier} (${chance}%) but has no items in it.`);
    });
  });
})();
