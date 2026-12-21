// HUD: inventory bar, objective line, message toast, side panels, and the
// ending card. DOM over the canvas, so text stays crisp at any size.

import { ITEMS } from './config.js';
import { formatClock, keeperGrade, locksOpenCount, state } from './state.js';
import { describeItem, giveHint } from './puzzles.js';
import { isMuted, setMuted, sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const SLOT_COUNT = 5;

export function say(html) {
  state.message = html;
  $('message').innerHTML = html;
}

export function objectiveText() {
  if (state.finished) return 'Out — before the fog bell';
  const open = locksOpenCount();
  if (open === 3) return 'All locks open — push the door';
  if (open > 0) return `${open} of 3 locks open — keep going`;
  if (state.drawerOpen) return 'Three locks: keypad, key, dial';
  if (state.lampLit) return 'Read the room by lamplight';
  if (state.inventory.length) return 'Search the room, use what you find';
  return 'Find a way out before the fog bell';
}

export function refreshHud() {
  $('objectiveText').textContent = objectiveText();
  $('clockLine').textContent = `${formatClock(state.elapsed)} · ${locksOpenCount()} of 3 locks open`
    + (state.hintsUsed ? ` · ${state.hintsUsed} hint${state.hintsUsed > 1 ? 's' : ''}` : '');
  renderInventory();
}

function renderInventory() {
  const bar = $('inventory');
  bar.innerHTML = '';
  for (let i = 0; i < SLOT_COUNT; i++) {
    const id = state.inventory[i];
    const slot = document.createElement('div');
    if (!id) {
      slot.className = 'slot empty';
      slot.innerHTML = '<div class="icon">·</div><div class="name">EMPTY</div>';
    } else {
      const item = ITEMS[id];
      slot.className = 'slot' + (state.selectedItem === id ? ' selected' : '');
      slot.innerHTML = `<div class="icon">${item.icon}</div><div class="name">${item.name}</div>`;
      slot.title = `${item.name} — ${item.blurb} (key ${i + 1})`;
      slot.addEventListener('click', () => selectItem(id));
    }
    bar.appendChild(slot);
  }
}

export function selectItem(id) {
  if (state.selectedItem === id) {
    describeItem(id);
    return;
  }
  state.selectedItem = id;
  sfx.click();
  say(`Holding the <b>${ITEMS[id].name}</b>. <span class="dim">Click where it belongs — or click it again to examine it.</span>`);
  refreshHud();
}

export function openPanel(titleHtml, sub, bodyElement) {
  $('panelTitle').innerHTML = titleHtml;
  $('panelSub').textContent = sub;
  const body = $('panelBody');
  body.innerHTML = '';
  body.appendChild(bodyElement);
  $('panel').classList.add('open');
  // puzzles.js refines this for poster/note; keypad/dial set it here by title.
  if (titleHtml.includes('KEYPAD')) state.panel = 'keypad';
  else if (titleHtml.includes('DIAL')) state.panel = 'dial';
  else if (!state.panel) state.panel = 'panel';
}

export function closePanel() {
  $('panel').classList.remove('open');
  state.panel = null;
}

export function panelIsOpen() {
  return $('panel').classList.contains('open');
}

function openEndPanel() {
  const { grade, title } = keeperGrade();
  const body = document.createElement('div');
  body.innerHTML = `
    <div class="statsGrid">
      <div class="statBox"><div class="v">${formatClock(state.escapedAt ?? state.elapsed)}</div><div class="k">TIME INSIDE</div></div>
      <div class="statBox"><div class="v">${grade}</div><div class="k">KEEPER’S GRADE</div></div>
      <div class="statBox"><div class="v">${state.hintsUsed}</div><div class="k">HINTS TAKEN</div></div>
      <div class="statBox"><div class="v">${state.clicks}</div><div class="k">THINGS TOUCHED</div></div>
    </div>
    <div class="chalk">“${title}.” The cat follows you out, unhurried, as if she
      had the key all along. The fog bell tolls behind you — for the next keeper.</div>
    <button class="wideBtn" id="playAgain">LOCK UP AND PLAY AGAIN</button>`;
  openPanel('YOU <span class="accent">ESCAPED</span>',
    'The Last Ferry Office, solved: timetable, teapot, drawer, verse.', body);
  state.panel = 'end';
  body.querySelector('#playAgain').addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('ferry:restart'));
  });
}

export function initHud() {
  $('panelClose').addEventListener('click', () => { sfx.click(); closePanel(); });
  $('hintBtn').addEventListener('click', giveHint);
  $('soundBtn').addEventListener('click', () => {
    setMuted(!isMuted());
    $('soundBtn').textContent = isMuted() ? 'Sound off' : 'Sound on';
    if (!isMuted()) sfx.click();
  });
  document.addEventListener('ferry:escaped', openEndPanel);
  refreshHud();
}
