// Game state: what you carry, which locks are open, and how the room has
// changed. Pure data plus small helpers — puzzles.js mutates it, the
// renderer and HUD only read it.

import { DIAL_SYMBOLS } from './config.js';

export function freshState() {
  return {
    startedAt: performance.now(),
    elapsed: 0,
    finished: false,
    escapedAt: null,
    clicks: 0,
    hintsUsed: 0,
    lastProgressAt: performance.now(),
    inventory: [],            // item ids, in the order found
    selectedItem: null,       // item id held ready to use
    found: {                  // one-time searches
      coat: false, teapot: false, drawer: false, rug: false, shelf: false,
    },
    lampLit: false,
    drawerOpen: false,
    locksOpen: { keypad: false, key: false, dial: false },
    lockOpenedAt: { keypad: 0, key: 0, dial: 0 },
    keypadEntry: '',
    dialRings: [3, 4, 5],     // indices into DIAL_SYMBOLS: wave, star, key
    dialFocus: 0,
    crankFitted: false,
    doorOpen: 0,              // 0 shut … 1 wide open (animated)
    catAwake: false,
    panel: null,              // 'poster' | 'keypad' | 'dial' | 'note' | 'end' | null
    hoverId: null,
    focusIndex: -1,           // keyboard hotspot focus
    message: '',
    shake: 0,                 // door rattle timer
  };
}

export const state = freshState();

export function resetState() {
  Object.assign(state, freshState());
}

export function hasItem(id) {
  return state.inventory.includes(id);
}

export function giveItem(id) {
  if (!hasItem(id)) state.inventory.push(id);
  state.selectedItem = id;
  markProgress();
}

export function openLock(id) {
  if (state.locksOpen[id]) return false;
  state.locksOpen[id] = true;
  state.lockOpenedAt[id] = performance.now();
  markProgress();
  return true;
}

export function locksOpenCount() {
  return Object.values(state.locksOpen).filter(Boolean).length;
}

export function allLocksOpen() {
  return locksOpenCount() === 3;
}

export function markProgress() {
  state.lastProgressAt = performance.now();
}

export function dialSymbolNames() {
  return state.dialRings.map((i) => DIAL_SYMBOLS[i].id);
}

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// The keeper's grade for the ending card: fast and hint-light earns the bell.
export function keeperGrade() {
  const t = state.escapedAt ?? state.elapsed;
  const score = t + state.hintsUsed * 90 + Math.max(0, state.clicks - 40) * 2;
  if (score < 240) return { grade: 'S', title: 'Keeper of the Last Ferry' };
  if (score < 420) return { grade: 'A', title: 'Fog-Wise and Quick' };
  if (score < 660) return { grade: 'B', title: 'Out Before the Bell' };
  return { grade: 'C', title: 'Damp but Departed' };
}
