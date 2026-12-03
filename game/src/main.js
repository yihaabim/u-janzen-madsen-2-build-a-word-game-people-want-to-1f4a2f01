// main.js — bootstrap: read ?shot= &seed=, stage the scene or start a fresh
// forge, wire mouse + keyboard, and signal window.__shotReady for screenshots.
import { fuseSelected, newForge } from './forgeState.js';
import { renderApp } from './renderForge.js';
import { stageShot } from './shotScenes.js';

const params = new URLSearchParams(location.search);
const shotName = params.get('shot') || '';
const seed = Number(params.get('seed') || '7') || 7;

let forge;
let ui = { showTitle: false, showHowTo: false, showCodex: false };

if (shotName) {
  const staged = stageShot(shotName, seed);
  forge = staged.forge;
  ui = { ...ui, ...staged.ui };
} else {
  forge = newForge((Date.now() % 100000) + 1);
}

const actions = {
  onFuse() {
    if (forge.selected.length === 2 && !forge.over) {
      fuseSelected(forge);
      draw();
    }
  },
  onCard(i) {
    if (forge.over) return;
    const at = forge.selected.indexOf(i);
    if (at >= 0) forge.selected.splice(at, 1);
    else if (forge.selected.length < 2) forge.selected.push(i);
    else forge.selected = [forge.selected[1], i];
    draw();
  },
  onClosePanels() {
    ui.showHowTo = false;
    ui.showCodex = false;
    draw();
  },
  onRestart() {
    forge = newForge((Date.now() % 100000) + 1);
    ui.showHowTo = false;
    ui.showCodex = false;
    draw();
  },
};

function draw() {
  renderApp(forge, { ...ui, ...actions });
  window.__shotReady = true;
}

document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '8') {
    const i = Number(e.key) - 1;
    if (i < forge.hand.length) actions.onCard(i);
  } else if (e.key === 'Enter') {
    actions.onFuse();
  } else if (e.key === 'c' || e.key === 'C') {
    ui.showCodex = !ui.showCodex;
    ui.showHowTo = false;
    draw();
  } else if (e.key === 'h' || e.key === 'H') {
    ui.showHowTo = !ui.showHowTo;
    ui.showCodex = false;
    draw();
  } else if (e.key === 'r' || e.key === 'R') {
    actions.onRestart();
  } else if (e.key === 'Escape') {
    actions.onClosePanels();
  }
});

draw();
