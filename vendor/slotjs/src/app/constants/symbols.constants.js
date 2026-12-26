// Iantopia symbol set: the site's own art, one tile per symbol (see static/iantopia/symbols).
// A symbol is referred to by its id; SYMBOL_IMAGES maps each id to its picture.
export const SYMBOL_IMAGES = {
    coin: 'iantopia/symbols/coin.webp',
    diamond: 'iantopia/symbols/diamond.webp',
    trophy: 'iantopia/symbols/trophy.webp',
    rice: 'iantopia/symbols/rice.webp',
    costco: 'iantopia/symbols/costco.webp',
    sock: 'iantopia/symbols/sock.webp',
    license: 'iantopia/symbols/license.webp',
    mcchicken: 'iantopia/symbols/mcchicken.webp',
    panda: 'iantopia/symbols/panda.webp',
    bear: 'iantopia/symbols/bear.webp',
    smiski: 'iantopia/symbols/smiski.webp',
    smirnoff: 'iantopia/symbols/smirnoff.webp',
    modelo: 'iantopia/symbols/modelo.webp',
    horse: 'iantopia/symbols/horse.webp',
    cards: 'iantopia/symbols/cards.webp',
};

export const SYMBOLS_IANTOPIA = Object.keys(SYMBOL_IMAGES);

export const SYMBOLS_CLASSIC = SYMBOLS_IANTOPIA;

export const ALL_SYMBOLS = [SYMBOLS_IANTOPIA];

export const SYMBOLS_RANDOM = SYMBOLS_IANTOPIA;
