// main.js — the engine room. It owns the canvas loop, Wren's walking,
// the dialogue box, the inventory strip and the mouse. The story lives
// in story.js, the decisions in hotspots.js, the painting in art.js;
// this file only moves things between them.

import { drawScene, drawHotspotGlow, SCENE_W, SCENE_H } from './art.js';
import { newGameState, ITEMS, selectItem } from './state.js';
import { HOTSPOTS, hotspotAt } from './hotspots.js';
import { OPENING, launchLines } from './story.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const tooltip = document.getElementById('tooltip');
const dialogueBox = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const lineEl = document.getElementById('line');
const inventoryEl = document.getElementById('inventory');
const goalEl = document.getElementById('goal');
const endcardEl = document.getElementById('endcard');

const state = newGameState();
const wren = { x: 208, dir: 1, moving: false, walkPhase: 0, targetX: 208, pending: null };
const view = { t: 0, wren, lanternRise: 0, gullFlight: 0 };
let hover = null;
let launching = false;

// ---------- dialogue ----------

const talk = { lines: [], index: 0, chars: 0, active: false };

function say(linesToSay) {
  if (!linesToSay || linesToSay.length === 0) return;
  talk.lines = linesToSay;
  talk.index = 0;
  talk.chars = 0;
  talk.active = true;
  dialogueBox.classList.add('show');
  renderLine();
}

function renderLine() {
  const line = talk.lines[talk.index];
  speakerEl.textContent = line.who;
  speakerEl.dataset.who = line.who;
  lineEl.textContent = line.text.slice(0, Math.floor(talk.chars));
}

function advanceDialogue() {
  const line = talk.lines[talk.index];
  if (talk.chars < line.text.length) {
    talk.chars = line.text.length; // first click completes the line
    renderLine();
    return;
  }
  talk.index += 1;
  talk.chars = 0;
  if (talk.index >= talk.lines.length) {
    talk.active = false;
    dialogueBox.classList.remove('show');
  } else {
    renderLine();
  }
}

// ---------- the api hotspots.js talks to ----------

const api = {
  say,
  pickUp(itemId) {
    if (!state.inventory.includes(itemId)) {
      state.inventory.push(itemId);
      sfx.playPop();
      renderInventory();
    }
  },
  cutRope() {
    state.ropeCut = true;
    sfx.playSnip();
  },
  fillLamp() {
    state.lampLit = true;
    sfx.playPour();
  },
  ringBell() {
    sfx.playBell();
    view.gullFlight = 0.0001; // starts the gulls' spiral in the loop
  },
  launch() {
    launching = true;
    sfx.playLaunch();
  },
};

// ---------- inventory strip ----------

function renderInventory() {
  inventoryEl.innerHTML = '';
  for (const itemId of state.inventory) {
    const item = ITEMS[itemId];
    const slot = document.createElement('button');
    slot.className = 'slot' + (state.selectedItem === itemId ? ' selected' : '');
    slot.title = item.blurb;
    slot.innerHTML = itemIcon(itemId) + '<span>' + item.name + '</span>';
    slot.addEventListener('click', () => {
      selectItem(state, itemId);
      renderInventory();
    });
    inventoryEl.appendChild(slot);
  }
  if (state.inventory.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = 'Your pockets are empty.';
    inventoryEl.appendChild(empty);
  }
  goalEl.textContent = goalText();
}

function goalText() {
  if (state.ended) return 'The harbor is lit. Thank you for playing.';
  if (!state.ropeCut) return 'Goal: free the tangled mooring rope.';
  if (!state.lampLit) return 'Goal: fill and light the Moon Lantern\'s lamp.';
  return 'Goal: pull the release lever.';
}

function itemIcon(itemId) {
  // small inline drawings, one per item, so the strip reads at a glance
  if (itemId === 'oilCan') {
    return '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="10" y="12" width="18" height="20" rx="2" fill="#7d8894"/><rect x="15" y="6" width="8" height="6" fill="#5d6771"/><path d="M28 16 q10 -4 8 8" stroke="#9aa5b1" stroke-width="3" fill="none"/><rect x="14" y="18" width="7" height="9" fill="#ffd98a"/></svg>';
  }
  return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 30 L26 10 l4 4 L12 34 z" fill="#c8cfd6"/><path d="M26 10 l6 -4 -2 8 z" fill="#e8ecf0"/><rect x="4" y="28" width="10" height="6" rx="3" transform="rotate(-45 9 31)" fill="#8a5a2a"/></svg>';
}

// ---------- walking & interaction ----------

function walkTo(targetX, pending) {
  wren.targetX = Math.max(56, Math.min(SCENE_W - 56, targetX));
  wren.pending = pending || null;
  wren.moving = wren.targetX !== wren.x;
  if (wren.moving) wren.dir = wren.targetX > wren.x ? 1 : -1;
  else if (pending) arrive();
}

function arrive() {
  const pending = wren.pending;
  wren.pending = null;
  if (!pending) return;
  wren.dir = pending.anchor.x >= wren.x ? 1 : -1;
  const item = state.selectedItem;
  if (item) {
    state.selectedItem = null;
    renderInventory();
  }
  pending.hotspot.interact(api, state, item);
  renderInventory();
}

function update(dt) {
  view.t += dt;
  if (talk.active) {
    const line = talk.lines[talk.index];
    if (line && talk.chars < line.text.length) {
      talk.chars = Math.min(line.text.length, talk.chars + dt * 55);
      renderLine();
    }
  }
  if (wren.moving) {
    const step = 300 * dt;
    const dx = wren.targetX - wren.x;
    if (Math.abs(dx) <= step) {
      wren.x = wren.targetX;
      wren.moving = false;
      arrive();
    } else {
      wren.x += Math.sign(dx) * step;
      const before = wren.walkPhase;
      wren.walkPhase += dt * 11;
      if (Math.floor(before / Math.PI) !== Math.floor(wren.walkPhase / Math.PI)) sfx.playStep();
    }
  }
  if (launching && view.lanternRise < 1) {
    view.lanternRise = Math.min(1, view.lanternRise + dt / 3.8);
    if (view.lanternRise >= 1) {
      launching = false;
      state.ended = true;
      renderInventory();
      say(launchLines());
      endcardEl.classList.add('show');
    }
  }
  if (view.gullFlight > 0 && view.gullFlight < 1) {
    view.gullFlight = Math.min(1, view.gullFlight + dt / 2.6);
    if (view.gullFlight >= 1) view.gullFlight = 0;
  }
}

// ---------- mouse ----------

function scenePos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (SCENE_W / rect.width),
    y: (event.clientY - rect.top) * (SCENE_H / rect.height),
    cssX: event.clientX - rect.left,
    cssY: event.clientY - rect.top,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = scenePos(event);
  hover = talk.active || launching ? null : hotspotAt(state, p.x, p.y);
  if (hover) {
    const held = state.selectedItem ? ITEMS[state.selectedItem].name + ' → ' : '';
    tooltip.textContent = held + hover.label(state);
    tooltip.style.left = p.cssX + 14 + 'px';
    tooltip.style.top = p.cssY + 10 + 'px';
    tooltip.classList.add('show');
    canvas.style.cursor = 'pointer';
  } else {
    tooltip.classList.remove('show');
    canvas.style.cursor = state.selectedItem ? 'copy' : 'default';
  }
});

canvas.addEventListener('mouseleave', () => tooltip.classList.remove('show'));

canvas.addEventListener('click', (event) => {
  if (talk.active) {
    advanceDialogue();
    return;
  }
  if (launching) return;
  const p = scenePos(event);
  const spot = hotspotAt(state, p.x, p.y);
  if (spot) walkTo(spot.standX, { hotspot: spot, anchor: spot.anchor });
  else walkTo(p.x, null);
});

window.addEventListener('keydown', (event) => {
  if (talk.active && (event.key === ' ' || event.key === 'Enter')) {
    event.preventDefault();
    advanceDialogue();
  }
  if (event.key === 'Escape' && state.selectedItem) {
    state.selectedItem = null;
    renderInventory();
  }
});

document.getElementById('again').addEventListener('click', () => location.reload());

// ---------- the loop ----------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  drawScene(ctx, state, view);
  if (hover) drawHotspotGlow(ctx, hover.anchor.x, hover.anchor.y, hover.anchor.r, view.t);
  requestAnimationFrame(frame);
}

renderInventory();
say(OPENING);
requestAnimationFrame(frame);
