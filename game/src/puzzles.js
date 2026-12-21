// Puzzle logic: searching the room, using items, and opening the three
// locks. Each handler answers at once — a message, a sound, a visible change
// — and the chain only ever asks for things the room has already shown you.

import {
  CHALK_RULE, DIAL_SOLUTION, DIAL_SYMBOLS, DIAL_VERSE, HINTS,
  ITEMS, KEYPAD_CODE, TIMETABLE,
} from './config.js';
import {
  allLocksOpen, dialSymbolNames, giveItem, hasItem, locksOpenCount,
  markProgress, openLock, state,
} from './state.js';
import { sfx } from './audio.js';
import { closePanel, openPanel, refreshHud, say } from './hud.js';

function lockOpenedMessage(id) {
  const left = 3 - locksOpenCount();
  if (left === 0) {
    return 'The third lock falls open. <span class="dim">The door is yours — push it wide.</span>';
  }
  const names = { keypad: 'The keypad clicks green', key: 'The brass key turns with a deep clunk', dial: 'The symbol dial rolls free' };
  return `${names[id]}. <span class="dim">${left} lock${left > 1 ? 's' : ''} to go.</span>`;
}

function afterLockOpened(id) {
  sfx.unlock();
  say(lockOpenedMessage(id));
  closePanel();
  refreshHud();
}

export function inspectHotspot(id) {
  if (state.finished && id !== 'door') {
    say('Dawn, gulls, and the whole harbour. <span class="dim">You are out.</span>');
    return;
  }
  const held = state.selectedItem;
  switch (id) {
    case 'coat': return searchCoat();
    case 'lamp': return touchLamp(held);
    case 'teapot': return searchTeapot();
    case 'drawer': return touchDrawer(held);
    case 'poster': return readPoster();
    case 'clock':
      sfx.click();
      return say('The clock stopped at ten past eleven — the fog boat’s hour. '
        + '<span class="dim">Its second hand still twitches, hoping.</span>');
    case 'window':
      sfx.click();
      return say(state.lampLit
        ? 'Fog over the harbour, moths at the glass. <span class="dim">The lighthouse keeps its own counsel.</span>'
        : 'Fog, moonlight, and the last ferry shrinking away. <span class="dim">It is very dark in here.</span>');
    case 'shelf': return searchShelf();
    case 'desk':
      sfx.paper();
      return say('Ticket stubs, a ledger of crossings, cold tea rings. '
        + '<span class="dim">The drawer underneath is locked.</span>');
    case 'cat': return petCat();
    case 'rug': return searchRug();
    case 'door': return pushDoor();
    case 'lockKeypad': return openKeypadPanel();
    case 'lockKey': return touchKeyLock(held);
    case 'lockDial': return openDialPanel(held);
    default: return undefined;
  }
}

function searchCoat() {
  if (!state.found.coat) {
    state.found.coat = true;
    giveItem('matchbox');
    state.inventory.push('ticket');
    sfx.pickup();
    say('In the keeper’s coat pocket: a <b>matchbox</b> and half a <b>torn ticket</b>. '
      + '<span class="dim">“One way, no return, mind the fog.”</span>');
  } else {
    sfx.click();
    say('The coat smells of salt and lamp oil. <span class="dim">Nothing else in the pockets.</span>');
  }
  refreshHud();
}

function touchLamp(held) {
  if (state.lampLit) {
    sfx.click();
    say('The lamp burns steady, and moths write small circles round it. '
      + '<span class="dim">By this light, red pencil shows on the timetable.</span>');
    return;
  }
  if (held === 'matchbox' || hasItem('matchbox')) {
    state.lampLit = true;
    state.selectedItem = null;
    markProgress();
    sfx.match();
    setTimeout(() => sfx.lamp(), 260);
    say('A match flares — the oil lamp catches. '
      + '<span class="dim">Chalk writing and red pencil appear on the timetable poster.</span>');
  } else {
    sfx.click();
    say('A cold oil lamp, full and ready. <span class="dim">It only wants a match.</span>');
  }
  refreshHud();
}

function searchTeapot() {
  if (!state.found.teapot) {
    state.found.teapot = true;
    giveItem('smallKey');
    sfx.pickup();
    say('Inside the teapot, among the leaves: a <b>small key</b>. '
      + '<span class="dim">Keepers hide things where only they would look.</span>');
  } else {
    sfx.click();
    say('Cold tea and leaves. <span class="dim">The key was the only surprise.</span>');
  }
  refreshHud();
}

function touchDrawer(held) {
  if (state.drawerOpen) {
    openNotePanel();
    return;
  }
  if (held === 'smallKey' || hasItem('smallKey')) {
    state.drawerOpen = true;
    state.found.drawer = true;
    state.selectedItem = null;
    giveItem('brassKey');
    state.inventory.push('crank');
    sfx.keyTurn();
    setTimeout(() => sfx.drawer(), 240);
    say('The small key turns. Inside: a heavy <b>brass key</b>, a <b>crank handle</b>, '
      + 'and a note in verse. <span class="dim">Click the drawer again to read it.</span>');
  } else {
    sfx.rattle();
    state.shake = Math.max(state.shake, 0.4);
    say('The desk drawer is locked. <span class="dim">A small keyhole — a small key, somewhere.</span>');
  }
  refreshHud();
}

function searchShelf() {
  if (!state.found.shelf) {
    state.found.shelf = true;
    sfx.bell();
    say('You ring the brass hand-bell. Nobody comes — but the cat opens one eye. '
      + '<span class="dim">Jars of buttons, string, and ferry tokens.</span>');
  } else {
    sfx.click();
    say('Buttons, string, ferry tokens. <span class="dim">Everything labelled, nothing useful.</span>');
  }
  refreshHud();
}

function petCat() {
  state.catAwake = !state.catAwake;
  sfx.meow();
  say(state.catAwake
    ? 'The office cat wakes, judges you, and allows one stroke. '
      + '<span class="dim">She has seen every keeper solve this room.</span>'
    : 'The cat curls tighter and goes back to sleep. '
      + '<span class="dim">Moths, moons and bells are not her problem.</span>');
  refreshHud();
}

function searchRug() {
  if (!state.found.rug) {
    state.found.rug = true;
    sfx.paper();
    say('Under the rug: a floorboard, a draught, and a lost ferry token. '
      + '<span class="dim">No key. The keeper was tidier than that.</span>');
  } else {
    sfx.click();
    say('Just the draught and the token. <span class="dim">The rug has told you everything.</span>');
  }
  refreshHud();
}

function pushDoor() {
  if (allLocksOpen()) {
    escapeRoom();
    return;
  }
  sfx.rattle();
  state.shake = 1;
  const left = 3 - locksOpenCount();
  say(`The door rattles but holds — <b>${left} lock${left > 1 ? 's' : ''}</b> still fast. `
    + '<span class="dim">Keypad, brass key, symbol dial: top to bottom.</span>');
  refreshHud();
}

export function escapeRoom() {
  if (state.finished) return;
  state.finished = true;
  state.escapedAt = state.elapsed;
  sfx.escape();
  say('Dawn over the harbour, gulls up, and the fog rolling back. '
    + '<span class="dim">You are out before the bell.</span>');
  refreshHud();
  setTimeout(() => openEndPanel(), 1400);
}

// ---- Lock I: the keypad -------------------------------------------------

export function openKeypadPanel() {
  if (state.locksOpen.keypad) {
    sfx.click();
    say('Lock I stands open, its little lamp green. <span class="dim">0542 — the boats that sailed.</span>');
    return;
  }
  sfx.click();
  const body = document.createElement('div');
  body.innerHTML = `
    <div class="keypadDisplay" id="keypadDisplay"></div>
    <div class="keypadGrid" id="keypadGrid"></div>
    <div class="chalk">${state.lampLit
      ? 'By lamplight the timetable shows red circles round two sets of minutes.'
      : 'Four digits. The room knows them — if you can read it in this dark.'}</div>`;
  openPanel('LOCK I · <span class="accent">KEYPAD</span>',
    'A keeper’s keypad, worn smooth. Type or click four digits.', body);
  const grid = body.querySelector('#keypadGrid');
  for (const key of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '↵']) {
    const btn = document.createElement('button');
    btn.textContent = key;
    btn.addEventListener('click', () => pressKeypad(key));
    grid.appendChild(btn);
  }
  renderKeypadDisplay();
}

function renderKeypadDisplay() {
  const display = document.getElementById('keypadDisplay');
  if (!display) return;
  display.innerHTML = '';
  for (let i = 0; i < 4; i++) {
    const cell = document.createElement('div');
    cell.className = 'digit' + (state.keypadEntry[i] ? ' filled' : '');
    cell.textContent = state.keypadEntry[i] ?? '·';
    display.appendChild(cell);
  }
}

export function pressKeypad(key) {
  if (state.panel !== 'keypad' || state.locksOpen.keypad) return;
  if (key === '⌫' || key === 'Backspace') {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
    sfx.keypadBeep(1);
  } else if (key === '↵' || key === 'Enter') {
    submitKeypad();
    return;
  } else if (/^[0-9]$/.test(key) && state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    sfx.keypadBeep(Number(key));
    if (state.keypadEntry.length === 4) {
      renderKeypadDisplay();
      setTimeout(submitKeypad, 220);
      return;
    }
  }
  renderKeypadDisplay();
}

function submitKeypad() {
  if (state.keypadEntry.length < 4) {
    sfx.keypadWrong();
    say('Four digits, keeper. <span class="dim">The keypad waits.</span>');
    return;
  }
  if (state.keypadEntry === KEYPAD_CODE) {
    openLock('keypad');
    afterLockOpened('keypad');
  } else {
    sfx.keypadWrong();
    state.shake = Math.max(state.shake, 0.5);
    say(`“${state.keypadEntry}” — the keypad buzzes red. `
      + '<span class="dim">Count only the boats that sailed.</span>');
    state.keypadEntry = '';
    renderKeypadDisplay();
  }
  refreshHud();
}

// ---- Lock II: the brass key ---------------------------------------------

function touchKeyLock(held) {
  if (state.locksOpen.key) {
    sfx.click();
    say('Lock II stands open, the brass key still turned in it.');
    return;
  }
  if (held === 'brassKey' || hasItem('brassKey')) {
    state.selectedItem = null;
    sfx.keyTurn();
    setTimeout(() => {
      openLock('key');
      afterLockOpened('key');
    }, 320);
    say('The brass key slides home and turns…');
  } else if (hasItem('smallKey')) {
    sfx.rattle();
    say('The small key is far too small for this. <span class="dim">It opened something else, remember?</span>');
  } else {
    sfx.rattle();
    state.shake = Math.max(state.shake, 0.5);
    say('Lock II is a great brass keyhole. <span class="dim">Its key is kept close — desk-close.</span>');
  }
  refreshHud();
}

// ---- Lock III: the symbol dial ------------------------------------------

export function openDialPanel(held) {
  if (state.locksOpen.dial) {
    sfx.click();
    say('Lock III stands open: moth, moon, bell. <span class="dim">The verse, exactly.</span>');
    return;
  }
  if (!state.crankFitted && (held === 'crank' || hasItem('crank'))) {
    state.crankFitted = true;
    state.selectedItem = null;
    markProgress();
    sfx.clunk();
    say('The crank handle sockets onto the dial with a satisfying clunk. '
      + '<span class="dim">Now the rings will turn.</span>');
  } else if (!state.crankFitted) {
    sfx.rattle();
    say('Three symbol rings, stiff as a ship’s wheel. '
      + '<span class="dim">They want a crank handle, and an order of symbols.</span>');
    refreshHud();
    return;
  }
  sfx.click();
  const body = document.createElement('div');
  body.innerHTML = `
    <div id="dialRings"></div>
    <button class="wideBtn" id="dialTry">TURN THE WHEEL</button>
    <div class="chalk">${state.drawerOpen
      ? 'The drawer note, from memory: “' + DIAL_VERSE[0] + ' …”'
      : 'Moth, moon, bell, wave, star, key — in some order a keeper would choose.'}</div>`;
  openPanel('LOCK III · <span class="accent">SYMBOL DIAL</span>',
    'Three rings, top to bottom. Arrow keys choose a ring; ← → turn it.', body);
  body.querySelector('#dialTry').addEventListener('click', tryDial);
  renderDialRings();
}

function renderDialRings() {
  const holder = document.getElementById('dialRings');
  if (!holder) return;
  holder.innerHTML = '';
  state.dialRings.forEach((symbolIndex, ring) => {
    const symbol = DIAL_SYMBOLS[symbolIndex];
    const row = document.createElement('div');
    row.className = 'dialRing' + (state.dialFocus === ring ? ' focused' : '');
    row.innerHTML = `
      <button aria-label="Turn ring ${ring + 1} back">◀</button>
      <div class="sym">${symbol.glyph}</div>
      <div class="symName">${symbol.name}</div>
      <button aria-label="Turn ring ${ring + 1} forward">▶</button>`;
    const [back, forward] = row.querySelectorAll('button');
    back.addEventListener('click', () => turnDialRing(ring, -1));
    forward.addEventListener('click', () => turnDialRing(ring, 1));
    row.addEventListener('click', () => { state.dialFocus = ring; renderDialRings(); });
    holder.appendChild(row);
  });
}

export function turnDialRing(ring, step) {
  if (!state.crankFitted || state.locksOpen.dial) return;
  state.dialFocus = ring;
  state.dialRings[ring] = (state.dialRings[ring] + step + DIAL_SYMBOLS.length) % DIAL_SYMBOLS.length;
  sfx.dialTick();
  renderDialRings();
}

export function tryDial() {
  if (state.locksOpen.dial) return;
  const names = dialSymbolNames();
  if (names.join(',') === DIAL_SOLUTION.join(',')) {
    sfx.clunk();
    setTimeout(() => {
      openLock('dial');
      afterLockOpened('dial');
    }, 300);
    say('Moth, moon, bell — the wheel turns, and something deep in the door lets go…');
  } else {
    sfx.rattle();
    state.shake = Math.max(state.shake, 0.6);
    say(`The wheel strains and stops: ${names.join(', ')}. `
      + '<span class="dim">A verse somewhere knows the order.</span>');
  }
  refreshHud();
}

// ---- Reading things ------------------------------------------------------

export function readPoster() {
  sfx.paper();
  const rows = TIMETABLE.map((row) => `
    <tr class="${row.sailed ? '' : 'cancelled'}">
      <td class="time">${row.time}</td>
      <td>${row.boat}</td>
      <td class="tag">${row.sailed ? 'SAILED' : 'CANCELLED — FOG'}</td>
    </tr>`).join('');
  const body = document.createElement('div');
  body.innerHTML = `
    <table class="timetable">${rows}</table>
    <div class="chalk">${state.lampLit
      ? CHALK_RULE + ' Red pencil circles the minutes of the two boats that sailed.'
      : 'In this gloom you can read the times, but the chalk underneath is only a smudge. '
        + 'Lamplight would help.'}</div>`;
  openPanel('THE <span class="accent">TIMETABLE</span>',
    'Hidden in plain sight, as all good clues are.', body);
  state.panel = 'poster';
}

export function openNotePanel() {
  sfx.paper();
  const body = document.createElement('div');
  body.innerHTML = `
    <div class="notePaper">
      <div class="verse">${DIAL_VERSE.join('<br>')}</div>
      <div style="margin-top:10px">— for whoever locks up after me. Mind the cat.</div>
    </div>
    <button class="wideBtn" id="noteClose">PUT IT BACK</button>`;
  openPanel('THE DRAWER <span class="accent">NOTE</span>',
    'A poem, but also an order of symbols — top ring to bottom.', body);
  state.panel = 'note';
  body.querySelector('#noteClose').addEventListener('click', closePanel);
}

export function openEndPanel() {
  // Filled by hud.js, which owns the ending card layout.
  document.dispatchEvent(new CustomEvent('ferry:escaped'));
}

// ---- Hints: only once the room has stalled, or when asked plainly --------

export function nextHint() {
  if (!state.found.coat) return HINTS[0];
  if (!state.lampLit) return HINTS[1];
  if (!state.found.teapot) return HINTS[2];
  if (!state.drawerOpen) return HINTS[3];
  if (!state.locksOpen.keypad) return state.keypadEntry ? HINTS[5] : HINTS[4];
  if (!state.crankFitted && !state.locksOpen.dial) return HINTS[7];
  if (!state.locksOpen.dial) return HINTS[6];
  if (!state.locksOpen.key) return 'The brass key from the drawer fits Lock II. Click the keyhole.';
  return 'All three locks are open. Push the door.';
}

export function giveHint() {
  const stalledFor = (performance.now() - state.lastProgressAt) / 1000;
  state.hintsUsed += 1;
  sfx.click();
  say(`<b>Hint:</b> ${nextHint()}`
    + (stalledFor < 20 ? ' <span class="dim">(The room would have told you itself, given a moment.)</span>' : ''));
  refreshHud();
}

export function describeItem(id) {
  const item = ITEMS[id];
  if (!item) return;
  sfx.click();
  say(`<b>${item.name}</b> — ${item.blurb}`);
}
