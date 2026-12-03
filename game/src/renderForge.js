// renderForge.js — draws the forge state into the DOM: header stats, the
// fusion stage, the hand of cards, the forged tray, and the codex / end /
// how-to overlays. Every word stays inside the 768x480 frame.
import { COMPOUNDS } from './words.js';
import { GOAL_FORGED, diagnose, missedCompounds, movesOfHeatLeft } from './forgeState.js';

const $ = (id) => document.getElementById(id);

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function heatClass(heat) {
  return heat > 50 ? 'hot' : heat > 25 ? 'warm' : 'cold';
}

/** The whole play screen, rebuilt from the forge state on every change. */
export function renderApp(forge, ui) {
  const app = $('app');
  app.innerHTML = '';

  // ---- header: title + live stats on solid plates ----
  const head = el('header', ui.showTitle ? 'head cover' : 'head');
  const brand = el('div', 'brand');
  brand.append(el('span', 'brand-name', 'EMBERFORGE'));
  brand.append(el('span', 'brand-sub', 'Fuse Words Into New Words — 64 Compounds'));
  head.append(brand);

  const stats = el('div', 'stats');
  const heat = el('div', 'stat heat-stat');
  heat.append(el('span', 'stat-label', 'HEAT'));
  const bar = el('div', 'heat-bar');
  const fill = el('div', `heat-fill ${heatClass(forge.heat)}`);
  fill.style.width = `${forge.heat}%`;
  bar.append(fill);
  heat.append(bar);
  heat.append(el('span', 'stat-num', String(forge.heat)));
  const frost = el('span', 'frost', `❄ −6/move · ${movesOfHeatLeft(forge)} left`);
  heat.append(frost);
  stats.append(heat);

  const sparks = el('div', 'stat');
  sparks.append(el('span', 'stat-label', 'SPARKS'));
  const dots = el('span', 'spark-dots');
  for (let i = 0; i < 5; i += 1) dots.append(el('span', i < forge.sparks ? 'spark on' : 'spark off', '●'));
  sparks.append(dots);
  stats.append(sparks);

  const score = el('div', 'stat');
  score.append(el('span', 'stat-label', 'SCORE'));
  score.append(el('span', 'stat-num big', String(forge.score)));
  stats.append(score);

  const forged = el('div', 'stat');
  forged.append(el('span', 'stat-label', 'FORGED'));
  forged.append(el('span', 'stat-num big', `${forge.forged.length}/${GOAL_FORGED}`));
  stats.append(forged);
  head.append(stats);
  app.append(head);

  // ---- permanent info strip: the one rule, the threat, the last result ----
  const strip = el('div', 'strip');
  strip.append(el('span', 'rule', 'ONE RULE: two words must make ONE real word.'));
  const last = forge.lastResult ? forge.lastResult.text : 'Pick two cards, then FUSE.';
  strip.append(el('span', 'last', `LAST: ${last}`));
  app.append(strip);

  // ---- fusion stage: two slots, FUSE button, big result ----
  const stage = el('div', 'stage');
  const slots = el('div', 'slots');
  const slotWords = ui.fusedPair ? [ui.fusedPair.x, ui.fusedPair.y] : [undefined, undefined];
  for (let s = 0; s < 2; s += 1) {
    const idx = forge.selected[s];
    const shown = slotWords[s] !== undefined ? slotWords[s] : (idx === undefined ? undefined : forge.hand[idx]);
    const slot = el('div', shown === undefined ? 'slot empty' : 'slot filled', shown === undefined ? '?' : shown);
    slots.append(slot);
    if (s === 0) slots.append(el('div', 'plus', '+'));
  }
  const fuseBtn = el('button', 'fuse-btn', 'FUSE');
  fuseBtn.disabled = forge.selected.length !== 2 || forge.over;
  fuseBtn.addEventListener('click', () => ui.onFuse());
  slots.append(fuseBtn);
  stage.append(slots);

  const result = el('div', 'result');
  if (forge.lastResult && forge.lastResult.ok) {
    result.append(el('div', 'fused-word', forge.lastResult.word));
    result.append(el('div', 'fused-mean', `${forge.lastResult.x} + ${forge.lastResult.y}: ${forge.lastResult.meaning}`));
  } else if (forge.lastResult) {
    result.append(el('div', 'fused-fail', forge.lastResult.text));
  } else {
    result.append(el('div', 'fused-hint', 'Fuse two cards into a REAL compound word.'));
  }
  stage.append(result);
  app.append(stage);

  // ---- the hand of 8 cards ----
  const hand = el('div', 'hand');
  forge.hand.forEach((word, i) => {
    const card = el('button', `card${forge.selected.includes(i) ? ' sel' : ''}${word.length > 8 ? ' long' : ''}`, word);
    card.append(el('span', 'key', String(i + 1)));
    card.addEventListener('click', () => ui.onCard(i));
    hand.append(card);
  });
  app.append(hand);

  // ---- forged tray: every word the player has made ----
  const tray = el('div', 'tray');
  tray.append(el('span', 'tray-label', 'FORGED:'));
  if (forge.forged.length === 0) tray.append(el('span', 'tray-none', 'nothing yet — fuse your first word!'));
  const shown = forge.forged.slice(-5);
  for (const w of shown) tray.append(el('span', 'forged-chip', w));
  if (forge.forged.length > shown.length) {
    tray.append(el('span', 'forged-chip more', `+${forge.forged.length - shown.length} more`));
  }
  app.append(tray);

  // ---- footer: controls ----
  const foot = el('div', 'foot', '1–8 select card · ENTER fuse · C codex · H how to play · R restart');
  app.append(foot);

  // ---- overlays ----
  if (ui.showHowTo) app.append(howToPanel(ui));
  if (ui.showCodex) app.append(codexPanel(forge, ui));
  if (forge.over) app.append(endPanel(forge, ui));
}

/** How-to-play: rules, controls, the twist, and the two named rivals. */
function howToPanel(ui) {
  const p = el('div', 'overlay');
  const box = el('div', 'panel howto');
  box.append(el('div', 'panel-title', 'HOW TO PLAY'));
  const lines = [
    'You are EMBER, apprentice smith. OLD MAN FROST creeps in: every move costs 6 heat.',
    'THE TWIST: pick TWO word-cards and FUSE them into one REAL compound word.',
    'SUN + FLOWER = SUNFLOWER. FIRE + FLY = FIREFLY. A true fusion stokes the forge +14 heat.',
    'A false pair shakes, costs 1 spark, and the forge tells you WHY it fails.',
    'GOAL: forge 12 words before the heat hits 0 or the sparks run out.',
    'CONTROLS: click cards or press 1–8, ENTER to fuse, C for the codex, R to restart.',
  ];
  for (const line of lines) box.append(el('div', 'how-line', line));
  const close = el('button', 'panel-btn', 'BACK TO THE FORGE (H)');
  close.addEventListener('click', () => ui.onClosePanels());
  box.append(close);
  p.append(box);
  return p;
}

/** The codex: all 64 compounds as a grid — found lit, unfound dim. */
function codexPanel(forge, ui) {
  const p = el('div', 'overlay');
  const box = el('div', 'panel codex');
  box.append(el('div', 'panel-title', `CODEX — ${forge.found.size} of ${COMPOUNDS.length} compounds forged`));
  const grid = el('div', 'codex-grid');
  for (const c of COMPOUNDS) {
    const found = forge.found.has(c.word);
    const cell = el('div', `codex-cell${found ? ' found' : ''}`, found ? c.word : `${c.a} + ???`);
    grid.append(cell);
  }
  box.append(grid);
  box.append(el('div', 'codex-foot', 'Found words glow gold. Unfound words show their first half — fuse it to reveal the rest.'));
  const close = el('button', 'panel-btn', 'BACK TO THE FORGE (C)');
  close.addEventListener('click', () => ui.onClosePanels());
  box.append(close);
  p.append(box);
  return p;
}

/** End of round: score, stats, and a diagnosis with cause, effect and fix. */
function endPanel(forge, ui) {
  const d = diagnose(forge);
  const p = el('div', 'overlay');
  const box = el('div', 'panel end');
  box.append(el('div', 'panel-title', d.title));
  const stats = el('div', 'end-stats');
  stats.append(el('span', 'end-stat', `SCORE ${forge.score}`));
  stats.append(el('span', 'end-stat', `FORGED ${forge.forged.length}/${GOAL_FORGED}`));
  stats.append(el('span', 'end-stat', `MOVES ${forge.moves}`));
  stats.append(el('span', 'end-stat', `BEST CHAIN ${forge.bestChain}`));
  stats.append(el('span', 'end-stat', `MISSES ${forge.misses}`));
  box.append(stats);
  const diag = el('div', 'diag');
  diag.append(el('div', 'diag-line', `CAUSE: ${d.cause}`));
  diag.append(el('div', 'diag-line', `EFFECT: ${d.effect}`));
  diag.append(el('div', 'diag-line fix', d.fix));
  box.append(diag);
  const missed = missedCompounds(forge);
  if (missed.length) {
    box.append(el('div', 'missed-title', 'YOU MISSED THESE FUSIONS:'));
    for (const c of missed.slice(0, 3)) {
      box.append(el('div', 'missed-line', `${c.a} + ${c.b} = ${c.word} — ${c.meaning}. FIX → fuse them next time.`));
    }
  }
  const again = el('button', 'panel-btn', 'FORGE AGAIN (R)');
  again.addEventListener('click', () => ui.onRestart());
  box.append(again);
  p.append(box);
  return p;
}
