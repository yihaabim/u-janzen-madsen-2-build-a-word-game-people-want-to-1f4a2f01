// forgeState.js — the forge itself: seeded deal, fusion rules, heat, sparks,
// score and the end of a round. No DOM here; renderForge.js draws this state.
import { COMPOUNDS, PARTS, findCompound } from './words.js';

export const GOAL_FORGED = 12;
export const HEAT_START = 100;
export const HEAT_PER_MOVE = 6;
export const HEAT_PER_FUSION = 14;
export const SPARKS_START = 5;
export const HAND_SIZE = 8;

/** mulberry32 — tiny deterministic RNG so a seed always deals the same hand. */
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(rng, items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A fresh forge: full heat, full sparks, nothing forged yet. */
export function newForge(seed) {
  const rng = makeRng(seed);
  const forge = {
    seed, rng,
    hand: [], forged: [], found: new Set(),
    seenPairs: new Set(), // compound words whose two parts were ever in hand
    heat: HEAT_START, sparks: SPARKS_START, score: 0,
    moves: 0, fusions: 0, misses: 0, chain: 0, bestChain: 0,
    selected: [], lastResult: null, over: false, overCause: '',
    log: [],
  };
  dealHand(forge, true);
  return forge;
}

/** All fusible pairs currently in the hand, as compound words. */
export function fusiblePairs(forge) {
  const out = [];
  for (let i = 0; i < forge.hand.length; i += 1) {
    for (let j = i + 1; j < forge.hand.length; j += 1) {
      const c = findCompound(forge.hand[i], forge.hand[j]);
      if (c) out.push(c);
    }
  }
  return out;
}

function noteSeenPairs(forge) {
  for (const c of fusiblePairs(forge)) forge.seenPairs.add(c.word);
}

/**
 * Deal a hand of 8: three whole compounds (6 cards) plus two fillers that fuse
 * with nothing in the hand, so every deal holds at least 3 fusions to find.
 */
function dealHand(forge, firstDeal) {
  const rng = forge.rng;
  const picked = shuffled(rng, COMPOUNDS).slice(0, 3);
  const hand = [];
  for (const c of picked) hand.push(c.a, c.b);
  const fillers = shuffled(rng, PARTS).filter((w) => {
    if (hand.includes(w)) return false;
    return !hand.some((h) => findCompound(w, h));
  });
  // Keep fillers from fusing with each other too.
  const chosen = [];
  for (const w of fillers) {
    if (chosen.length >= 2) break;
    if (!chosen.some((h) => findCompound(w, h))) chosen.push(w);
  }
  hand.push(...chosen);
  forge.hand = shuffled(rng, hand).slice(0, HAND_SIZE);
  forge.selected = [];
  noteSeenPairs(forge);
  if (!firstDeal) forge.log.push('The forge deals a fresh hand of 8 cards.');
}

/**
 * Draw one fresh part-word for the hand. It must never complete a compound
 * already forged, and it prefers a part whose partner is already in hand
 * (so the forge always holds a fusion to find) — otherwise any part of an
 * unfound compound.
 */
function freshCard(forge) {
  const inHand = (w) => forge.hand.includes(w);
  const safe = (w) => {
    if (inHand(w)) return false;
    // Never bring back a part that would re-forge a found word.
    for (const h of forge.hand) {
      const c = findCompound(w, h);
      if (c && forge.found.has(c.word)) return false;
    }
    return COMPOUNDS.some((c) => !forge.found.has(c.word) && (c.a === w || c.b === w));
  };
  const completes = (w) => forge.hand.some((h) => {
    const c = findCompound(w, h);
    return c && !forge.found.has(c.word);
  });
  const pool = shuffled(forge.rng, PARTS).filter(safe);
  const completing = pool.filter(completes);
  if (completing.length && forge.rng() < 0.8) return completing[0];
  return pool[0] || shuffled(forge.rng, PARTS).find((w) => !inHand(w)) || PARTS[0];
}

/**
 * Try to fuse the two selected cards. Returns the result object that the
 * renderer shows: success with the new word and its meaning, or failure
 * with the reason the pair makes no real word.
 */
export function fuseSelected(forge) {
  if (forge.over || forge.selected.length !== 2) return null;
  const [i, j] = [...forge.selected].sort((a, b) => a - b);
  const x = forge.hand[i];
  const y = forge.hand[j];
  forge.moves += 1;
  forge.heat = Math.max(0, forge.heat - HEAT_PER_MOVE);
  const compound = findCompound(x, y);
  if (compound) {
    forge.fusions += 1;
    forge.chain += 1;
    forge.bestChain = Math.max(forge.bestChain, forge.chain);
    const gained = 100 + 25 * (forge.chain - 1);
    forge.score += gained;
    forge.heat = Math.min(HEAT_START, forge.heat + HEAT_PER_FUSION);
    forge.forged.push(compound.word);
    forge.found.add(compound.word);
    forge.lastResult = {
      ok: true, x, y, word: compound.word, meaning: compound.meaning,
      gained, chain: forge.chain,
      text: `${x} + ${y} = ${compound.word} — ${compound.meaning}. +${gained} points.`,
    };
    // The fused word joins the forged tray; both slots get fresh cards.
    forge.hand.splice(j, 1);
    forge.hand.splice(i, 1);
    forge.hand.push(freshCard(forge), freshCard(forge));
    noteSeenPairs(forge);
  } else {
    forge.misses += 1;
    forge.chain = 0;
    forge.sparks = Math.max(0, forge.sparks - 1);
    const partners = PARTS.filter((p) => findCompound(x, p) && forge.hand.includes(p));
    const hint = partners.length
      ? `${x} fuses with ${partners.join(' or ')} — look for one of those.`
      : `${x} fuses with nothing in this hand — try another pair.`;
    forge.lastResult = {
      ok: false, x, y,
      text: `${x} + ${y} make no real word. ${hint}`,
    };
  }
  forge.selected = [];
  checkEnd(forge);
  return forge.lastResult;
}

function checkEnd(forge) {
  if (forge.forged.length >= GOAL_FORGED) {
    forge.over = true; forge.overCause = 'win';
  } else if (forge.heat <= 0) {
    forge.over = true; forge.overCause = 'cold';
  } else if (forge.sparks <= 0) {
    forge.over = true; forge.overCause = 'sparks';
  }
}

/** Compounds that were in hand together but never forged — the missed chances. */
export function missedCompounds(forge) {
  return COMPOUNDS.filter((c) => forge.seenPairs.has(c.word) && !forge.found.has(c.word));
}

/** Moves of heat left before the forge goes cold at the current cost. */
export function movesOfHeatLeft(forge) {
  return Math.floor(forge.heat / HEAT_PER_MOVE);
}

/** End-of-round diagnosis: a numbered cause, its effect, and the fix. */
export function diagnose(forge) {
  const missed = missedCompounds(forge);
  if (forge.overCause === 'win') {
    return {
      title: 'MASTER SMITH!',
      cause: `You forged ${forge.forged.length} words in ${forge.moves} moves with ${forge.sparks} sparks to spare.`,
      effect: `Score ${forge.score} — best chain ${forge.bestChain} fusions in a row.`,
      fix: `FIX → Chase the codex: ${COMPOUNDS.length - forge.found.size} compounds still unfound. Play again and find them.`,
      missed: missed.slice(0, 3),
    };
  }
  if (forge.overCause === 'cold') {
    return {
      title: 'THE FORGE WENT COLD',
      cause: `Heat hit 0 after ${forge.moves} moves — every move costs ${HEAT_PER_MOVE} heat and only a fusion stokes +${HEAT_PER_FUSION}.`,
      effect: `${forge.forged.length} of ${GOAL_FORGED} words forged. ${forge.misses} missed fusions wasted ${forge.misses * HEAT_PER_MOVE} heat.`,
      fix: 'FIX → Fuse on your first guess: scan the hand for a pair you know, then fuse. A miss cools the forge for nothing.',
      missed: missed.slice(0, 3),
    };
  }
  return {
    title: 'OUT OF SPARKS',
    cause: `All ${SPARKS_START} sparks are gone after ${forge.misses} missed fusions in ${forge.moves} moves.`,
    effect: `${forge.forged.length} of ${GOAL_FORGED} words forged. Each miss costs 1 spark and ${HEAT_PER_MOVE} heat.`,
    fix: 'FIX → Only fuse pairs you are sure of: a real compound word you can say aloud. When unsure, check the codex first (C).',
    missed: missed.slice(0, 3),
  };
}
