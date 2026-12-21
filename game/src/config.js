// The Last Ferry Office — puzzle data, items, hotspots, and clue text.
// Every clue is written here once; the renderer and the panels read from it,
// so the poster on the wall and its close-up can never disagree.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The three locks on the office door, top to bottom.
export const LOCKS = [
  { id: 'keypad', numeral: 'I', name: 'KEYPAD LOCK', x: 946, y: 252 },
  { id: 'key', numeral: 'II', name: 'BRASS KEY LOCK', x: 946, y: 398 },
  { id: 'dial', numeral: 'III', name: 'SYMBOL DIAL', x: 946, y: 540 },
];

// Lock I: the minutes of the ferries that actually sailed, in order.
// 18:05 and 19:42 sailed; the 23:10 was cancelled in fog, so it never counts.
export const TIMETABLE = [
  { time: '18:05', boat: 'Gull', sailed: true },
  { time: '19:42', boat: 'Moth', sailed: true },
  { time: '23:10', boat: 'Fog Bell', sailed: false },
];
export const KEYPAD_CODE = '0542';
export const CHALK_RULE = 'Keeper’s rule, chalked under the timetable: '
  + '“Count only the boats that sailed — minutes only, in order.”';

// Lock III: three symbol rings. The drawer note gives the order.
export const DIAL_SYMBOLS = [
  { id: 'moth', glyph: '🦋', name: 'MOTH' },
  { id: 'moon', glyph: '☾', name: 'MOON' },
  { id: 'bell', glyph: '🔔', name: 'BELL' },
  { id: 'wave', glyph: '≋', name: 'WAVE' },
  { id: 'star', glyph: '★', name: 'STAR' },
  { id: 'key', glyph: '⚷', name: 'KEY' },
];
export const DIAL_SOLUTION = ['moth', 'moon', 'bell'];
export const DIAL_VERSE = [
  'First the moth that seeks the light,',
  'then the moon that rules the tide,',
  'last the bell across the water.',
];

export const ITEMS = {
  matchbox: { icon: '🔥', name: 'MATCHBOX', blurb: 'Three dry matches. The oil lamp on the desk is cold.' },
  smallKey: { icon: '🗝️', name: 'SMALL KEY', blurb: 'It was hiding in the teapot. Desk-drawer size, surely.' },
  brassKey: { icon: '🔑', name: 'BRASS KEY', blurb: 'Heavy, warm from the drawer. This is a door key.' },
  crank: { icon: '⚙️', name: 'CRANK', blurb: 'A square socket on one end. Something round wants turning.' },
  ticket: { icon: '🎟️', name: 'TORN TICKET', blurb: 'Half a ticket: “—one way, no return, mind the fog.”' },
};

// Clickable places in the room. Rectangles are in view coordinates and are
// tested top-most last, so small hotspots sit after the big furniture.
export const HOTSPOTS = [
  { id: 'window', label: 'Window — the fog', x: 78, y: 74, w: 238, h: 292 },
  { id: 'poster', label: 'Ferry timetable', x: 356, y: 82, w: 182, h: 258 },
  { id: 'clock', label: 'Stopped clock', x: 568, y: 66, w: 118, h: 118 },
  { id: 'shelf', label: 'Shelf of jars', x: 700, y: 108, w: 168, h: 96 },
  { id: 'coat', label: 'Keeper’s coat', x: 52, y: 344, w: 128, h: 282 },
  { id: 'desk', label: 'Ticket desk', x: 318, y: 452, w: 392, h: 168 },
  { id: 'lamp', label: 'Oil lamp', x: 348, y: 356, w: 86, h: 104 },
  { id: 'teapot', label: 'Teapot', x: 560, y: 392, w: 92, h: 70 },
  { id: 'drawer', label: 'Locked drawer', x: 468, y: 492, w: 196, h: 74 },
  { id: 'cat', label: 'Office cat', x: 718, y: 492, w: 162, h: 128 },
  { id: 'rug', label: 'Worn rug', x: 268, y: 616, w: 300, h: 62 },
  { id: 'door', label: 'Office door', x: 884, y: 58, w: 312, h: 584 },
  { id: 'lockKeypad', label: 'Lock I — keypad', x: 902, y: 196, w: 92, h: 118 },
  { id: 'lockKey', label: 'Lock II — brass keyhole', x: 902, y: 342, w: 92, h: 118 },
  { id: 'lockDial', label: 'Lock III — symbol dial', x: 902, y: 484, w: 92, h: 118 },
];

export const INTRO_MESSAGE = 'The last ferry has gone and the office door is locked '
  + 'from the outside. <span class="dim">Search the room — everything you need is in plain sight.</span>';

export const HINTS = [
  'Start with what a keeper carries: search the coat by the window.',
  'The desk lamp is cold. A match would let you read what the dark is hiding.',
  'Something small rattles inside the teapot.',
  'The small key fits the desk drawer. Keepers keep door keys close.',
  'Read the timetable by lamplight — and mind which boats actually sailed.',
  'Lock I wants four digits: minutes only, in order, sailed boats only.',
  'The drawer note is a poem, but it is also an order of symbols.',
  'Lock III will not turn by hand. It wants the crank from the drawer.',
];

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
