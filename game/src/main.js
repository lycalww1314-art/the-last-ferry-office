// The Last Ferry Office — boot, main loop, and restart.
// One room, three locks: a keypad fed by a timetable in plain sight, a
// brass key kept in a locked drawer, and a symbol dial ordered by a verse.

import { INTRO_MESSAGE } from './config.js';
import { allLocksOpen, resetState, state } from './state.js';
import { drawHotspotHighlight, drawRoom } from './render-room.js';
import { focusedHotspot, initInput } from './input.js';
import { closePanel, initHud, refreshHud, say } from './hud.js';
import { applyShotPose } from './shots.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');

initHud();
initInput(canvas);
say(INTRO_MESSAGE);

const params = new URLSearchParams(location.search);
const shotPose = params.get('shot');
if (shotPose) applyShotPose(shotPose);
refreshHud();

document.addEventListener('ferry:restart', () => {
  resetState();
  closePanel();
  say(INTRO_MESSAGE);
  refreshHud();
});

let lastFrame = performance.now();
let hudTick = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = now / 1000;

  if (!state.finished && !shotPose) {
    state.elapsed = (now - state.startedAt) / 1000;
  }
  // the door swings once every lock is open and the player pushes it;
  // in the escape pose it is already wide
  if (state.finished && state.doorOpen < 1) {
    state.doorOpen = Math.min(1, state.doorOpen + dt * 0.55);
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.2);

  drawRoom(ctx, t);
  if (!state.panel) drawHotspotHighlight(ctx, focusedHotspot(), t);

  hudTick += dt;
  if (hudTick > 0.5) {
    hudTick = 0;
    refreshHud();
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// A small handle for play-testing and screenshot verification.
window.__lastFerry = { state, allLocksOpen };
