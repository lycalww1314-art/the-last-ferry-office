// Screenshot poses (?shot=cover|keypad|dial|escape): real game states,
// reached by setting the same flags play would set, so every screenshot is
// an honest render of the room mid-story — locks, clue and inventory in frame.

import { giveItem, openLock, state } from './state.js';
import { openDialPanel, openKeypadPanel } from './puzzles.js';
import { refreshHud, say } from './hud.js';

function midGame() {
  state.found.coat = true;
  state.found.teapot = true;
  state.found.drawer = true;
  state.lampLit = true;
  state.drawerOpen = true;
  state.inventory = [];
  giveItem('matchbox');
  state.inventory.push('ticket', 'smallKey', 'brassKey', 'crank');
  state.selectedItem = null;
  state.elapsed = 214;
  state.clicks = 23;
}

export function applyShotPose(name) {
  if (!name) return false;
  if (name === 'cover') {
    midGame();
    openLock('keypad');
    state.keypadEntry = '0542';
    state.selectedItem = 'brassKey';
    say('The keypad clicks green — <b>0542</b>, the boats that sailed. '
      + '<span class="dim">Two locks to go: brass key, then the symbol dial.</span>');
  } else if (name === 'keypad') {
    midGame();
    state.keypadEntry = '05';
    say('Minutes only, in order, sailed boats only. <span class="dim">18:05 … 19:42 …</span>');
    refreshHud();
    openKeypadPanel();
    return true;
  } else if (name === 'dial') {
    midGame();
    openLock('keypad');
    openLock('key');
    state.crankFitted = true;
    state.dialRings = [0, 1, 3]; // moth, moon, wave — one ring from the verse
    state.dialFocus = 2;
    say('“First the moth… then the moon… last the bell.” '
      + '<span class="dim">One ring still wrong.</span>');
    refreshHud();
    openDialPanel(null);
    return true;
  } else if (name === 'escape') {
    midGame();
    openLock('keypad');
    openLock('key');
    state.crankFitted = true;
    state.dialRings = [0, 1, 2];
    openLock('dial');
    state.finished = true;
    state.escapedAt = 386;
    state.elapsed = 386;
    state.doorOpen = 1;
    state.catAwake = true;
    say('Dawn over the harbour, gulls up, and the fog rolling back. '
      + '<span class="dim">Out before the bell.</span>');
  } else {
    return false;
  }
  refreshHud();
  return true;
}
