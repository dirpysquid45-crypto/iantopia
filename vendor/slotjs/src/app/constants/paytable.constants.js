// Iantopia paytable, using the original slotjs rule.
//
// A line of reels wins when the same symbol runs three or more times in a row.
// The original pays by the run length and the symbol's place in the list (later is
// more valuable): run length x (symbol value / symbol count) / reel count, as a share
// of the stake. We check every radial line of the wheel (one per symbol position
// around the rings), not just the row at the display, and scale that share by
// PAYOUT_SCALE to turn it into a multiple of the stake.
import { SYMBOLS_IANTOPIA } from './symbols.constants';

export const REEL_COUNT = 5;
export const PAYOUT_SCALE = 15; // tuned by simulation: about 92% of stakes come back over time (every winning row pays)
const MIN_RUN = 3;

export const symbolIndex = (symbol) => SYMBOLS_IANTOPIA.indexOf(symbol);

// The share of the stake a run pays, before PAYOUT_SCALE (the original formula).
export function runFraction(symbol, count) {
    if (count < MIN_RUN) return 0;

    return count * ((symbolIndex(symbol) + 1) / SYMBOLS_IANTOPIA.length) / REEL_COUNT;
}

// The multiple of the stake a run pays (for the pay table).
export function multiplier(symbol, count) {
    return runFraction(symbol, count) * PAYOUT_SCALE;
}

// The best run on one line of reels (symbol ids, reel order). Returns null when nothing wins.
// { fraction, symbol, count, indexes }: the payout and the highlight come from the same run,
// so the lit symbols are always the ones that pay. indexes are the reels in that run.
export function evaluateLine(line) {
    const runs = [];
    let start = 0;

    while (start < line.length) {
        let end = start;

        while (end + 1 < line.length && line[end + 1] === line[start]) end += 1;
        runs.push({ symbol: line[start], start, end, length: end - start + 1 });
        start = end + 1;
    }

    let best = null;

    runs.filter((run) => run.length >= MIN_RUN).forEach((run) => {
        const fraction = runFraction(run.symbol, run.length);

        if (!best || fraction > best.fraction) best = { fraction, symbol: run.symbol, count: run.length, start: run.start, end: run.end };
    });

    if (!best) return null;

    const indexes = [];

    for (let k = best.start; k <= best.end; k += 1) indexes.push(k);

    return { fraction: best.fraction, symbol: best.symbol, count: best.count, indexes };
}
