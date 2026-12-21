// Input: mouse hover/click on room hotspots, plus a full keyboard route —
// Tab cycles places, Enter inspects, digits work the keypad, arrows turn
// the dial, 1–6 hold items, H asks for a hint, Esc closes panels.

import { HOTSPOTS, VIEW_H, VIEW_W, hotspotAt } from './config.js';
import { state } from './state.js';
import { startAmbience } from './audio.js';
import { closePanel, panelIsOpen, refreshHud, selectItem } from './hud.js';
import { giveHint, inspectHotspot, pressKeypad, tryDial, turnDialRing } from './puzzles.js';

export function initInput(canvas) {
  const tooltip = document.getElementById('tooltip');
  const wrap = document.getElementById('wrap');

  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * VIEW_W,
      y: (event.clientY - rect.top) / rect.height * VIEW_H,
      px: event.clientX - wrap.getBoundingClientRect().left,
      py: event.clientY - wrap.getBoundingClientRect().top,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const { x, y, px, py } = toView(event);
    const hotspot = panelIsOpen() ? null : hotspotAt(x, y);
    state.hoverId = hotspot?.id ?? null;
    if (hotspot) {
      tooltip.textContent = hotspot.label;
      tooltip.style.left = `${px}px`;
      tooltip.style.top = `${py}px`;
      tooltip.style.opacity = '1';
      canvas.style.cursor = 'pointer';
    } else {
      tooltip.style.opacity = '0';
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('pointerleave', () => {
    state.hoverId = null;
    tooltip.style.opacity = '0';
  });

  canvas.addEventListener('click', (event) => {
    startAmbience();
    if (panelIsOpen()) return;
    const { x, y } = toView(event);
    const hotspot = hotspotAt(x, y);
    if (!hotspot) return;
    state.clicks += 1;
    state.focusIndex = HOTSPOTS.findIndex((h) => h.id === hotspot.id);
    inspectHotspot(hotspot.id);
    refreshHud();
  });

  window.addEventListener('keydown', (event) => {
    startAmbience();
    const key = event.key;
    if (key === 'Escape') {
      if (panelIsOpen()) closePanel();
      state.selectedItem = null;
      refreshHud();
      return;
    }
    if (state.panel === 'keypad') {
      if (/^[0-9]$/.test(key) || key === 'Backspace' || key === 'Enter') {
        event.preventDefault();
        pressKeypad(key);
        return;
      }
    }
    if (state.panel === 'dial') {
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        event.preventDefault();
        state.dialFocus = (state.dialFocus + (key === 'ArrowDown' ? 1 : 2)) % 3;
        // re-open to repaint the focused ring
        inspectHotspot('lockDial');
        return;
      }
      if (key === 'ArrowLeft' || key === 'ArrowRight') {
        event.preventDefault();
        turnDialRing(state.dialFocus, key === 'ArrowRight' ? 1 : -1);
        return;
      }
      if (key === 'Enter') {
        event.preventDefault();
        tryDial();
        return;
      }
    }
    if (key === 'Tab') {
      event.preventDefault();
      const step = event.shiftKey ? -1 : 1;
      state.focusIndex = (state.focusIndex + step + HOTSPOTS.length) % HOTSPOTS.length;
      state.hoverId = HOTSPOTS[state.focusIndex].id;
      return;
    }
    if ((key === 'Enter' || key === ' ') && state.focusIndex >= 0 && !panelIsOpen()) {
      event.preventDefault();
      state.clicks += 1;
      inspectHotspot(HOTSPOTS[state.focusIndex].id);
      refreshHud();
      return;
    }
    if (/^[1-6]$/.test(key)) {
      const id = state.inventory[Number(key) - 1];
      if (id) selectItem(id);
      return;
    }
    if (key === 'h' || key === 'H') giveHint();
  });
}

export function focusedHotspot() {
  if (state.hoverId) return HOTSPOTS.find((h) => h.id === state.hoverId) ?? null;
  if (state.focusIndex >= 0) return HOTSPOTS[state.focusIndex];
  return null;
}
