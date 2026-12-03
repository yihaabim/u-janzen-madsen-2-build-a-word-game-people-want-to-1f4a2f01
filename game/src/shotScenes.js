// shotScenes.js — the four deterministic screenshot scenes. Each one plays the
// real rules forward from a seeded deal (no hand-placed pixels): the frame is
// what a short game really looks like, and the same seed always gives it.
import { findCompound } from './words.js';
import { fuseSelected, fusiblePairs, newForge } from './forgeState.js';

/** Fuse the first fusible pair in the hand, by real rules. */
function fuseFirstPair(forge) {
  const pair = fusiblePairs(forge)[0];
  if (!pair) return false;
  const i = forge.hand.indexOf(pair.a);
  const j = forge.hand.indexOf(pair.b);
  forge.selected = [i, j];
  fuseSelected(forge);
  return true;
}

/** Attempt one fusion that must fail, for the feedback line. */
function failOnce(forge) {
  for (let i = 0; i < forge.hand.length; i += 1) {
    for (let j = i + 1; j < forge.hand.length; j += 1) {
      if (!findCompound(forge.hand[i], forge.hand[j])) {
        forge.selected = [i, j];
        fuseSelected(forge);
        return true;
      }
    }
  }
  return false;
}

/**
 * Stage the named shot from a seed. Returns { forge, ui } where ui carries
 * which overlays the shot shows. Names: cover | play | codex | end.
 */
export function stageShot(name, seed) {
  const forge = newForge(seed);
  const ui = { showTitle: false, showHowTo: false, showCodex: false };

  if (name === 'codex') {
    // Forge nine words, then open the codex: the scope proof.
    let forged = 0;
    for (let n = 0; n < 40 && forged < 9 && !forge.over; n += 1) {
      if (fuseFirstPair(forge)) forged += 1;
      else break;
    }
    ui.showCodex = true;
    return { forge, ui };
  }

  if (name === 'end') {
    // Three true fusions, then five misses: out of sparks at 3 of 12.
    for (let n = 0; n < 3; n += 1) fuseFirstPair(forge);
    for (let n = 0; n < 6 && !forge.over; n += 1) failOnce(forge);
    return { forge, ui };
  }

  if (name === 'play') {
    // Three fusions and one miss, then two cards selected for the next
    // fusion: a round in progress with live feedback AND the next move.
    for (let n = 0; n < 3; n += 1) fuseFirstPair(forge);
    failOnce(forge);
    const pair = fusiblePairs(forge)[0];
    if (pair) forge.selected = [forge.hand.indexOf(pair.a), forge.hand.indexOf(pair.b)];
    return { forge, ui };
  }

  // cover: one bright fusion, full title in the header, full HUD visible.
  const pair = fusiblePairs(forge)[0];
  fuseFirstPair(forge);
  ui.showTitle = true;
  if (pair) ui.fusedPair = { x: pair.a, y: pair.b };
  return { forge, ui };
}
