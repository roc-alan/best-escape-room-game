// Escape the Drowned Light — game state, input and the puzzle chain.
//
// The chain, all in one frame: fern pot hides the little key -> desk
// drawer gives the brass key and the keeper's note -> the note and the
// red book of tides set the symbol dial (moon, wave, star) -> the
// painting's caption points at the stopped clock for the keypad (742)
// -> the brass key turns the padlock and the door opens on dawn.
// Meanwhile the flood clock runs: eight minutes of dry floor.

import {
  W, H, drawRoom, drawKeypadPanel, drawDialPanel, drawNotePanel,
  drawTitle, drawEnd, KEYPAD_LAYOUT, DIAL_RINGS,
} from './art.js';
import {
  FLOOD_SECONDS, KEYPAD_CODE, DIAL_SYMBOLS, DIAL_TARGET,
  OBJECTIVES, HINTS, MESSAGES, WIN_LINES, LOSE_LINES,
} from './story.js';
import { sfx, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot'); // deterministic states for screenshots

function freshState() {
  return {
    screen: 'title', // title | playing | win | lose
    panel: null, // null | keypad | dial | note
    inventory: [],
    hasSmallKey: false,
    drawerOpen: false,
    keypadSolved: false,
    keypadEntry: '',
    dial: [3, 5, 1], // bell, key, wave — nothing right yet
    dialCursor: 0,
    dialSolved: false,
    padlockOpen: false,
    timeLeft: FLOOD_SECONDS,
    flood: 0,
    hintsUsed: 0,
    message: '',
    messageUntil: 0,
    objective: OBJECTIVES[0],
    hover: null,
    panelHover: null,
    locksOpen: 0,
    winLines: WIN_LINES,
    loseLines: LOSE_LINES,
    warned: false,
    thunderAt: 14,
  };
}

let s = freshState();
let startButton = null;
let endButton = null;
let panelShell = null;
let dialTurnButton = null;
let elapsed = 0;
let lastStamp = performance.now();

// Clickable things in the room, in keyboard order (1-8).
const HOTSPOTS = [
  { id: 'keypad', label: '1 · Keypad lock', x: 214, y: 500, w: 76, h: 122 },
  { id: 'dial', label: '2 · Symbol dial', x: 92, y: 318, w: 160, h: 168 },
  { id: 'padlock', label: '3 · Brass padlock', x: 84, y: 522, w: 110, h: 110 },
  { id: 'painting', label: '4 · Painting — “the hour the light died”', x: 322, y: 104, w: 244, h: 228 },
  { id: 'clock', label: '5 · Stopped clock', x: 576, y: 112, w: 132, h: 132 },
  { id: 'drawer', label: '6 · Desk drawer', x: 344, y: 512, w: 140, h: 104 },
  { id: 'plant', label: '7 · Fern pot', x: 648, y: 492, w: 108, h: 140 },
  { id: 'book', label: '8 · TIDES, the red book', x: 996, y: 398, w: 64, h: 84 },
  { id: 'window', label: 'Storm window', x: 742, y: 104, w: 292, h: 346 },
  { id: 'lamp', label: 'The great lens, dark', x: 1096, y: 176, w: 156, h: 300 },
  { id: 'cat', label: 'Mackerel the cat', x: 884, y: 602, w: 170, h: 72 },
];

function say(message, seconds = 4.2) {
  s.message = message;
  s.messageUntil = elapsed + seconds;
}

function refreshObjective() {
  const open = [s.keypadSolved, s.dialSolved, s.padlockOpen].filter(Boolean).length;
  s.locksOpen = open;
  if (s.keypadSolved && s.dialSolved && !s.padlockOpen) s.objective = OBJECTIVES[5];
  else if (open >= 2) s.objective = OBJECTIVES[4];
  else if (s.drawerOpen) s.objective = OBJECTIVES[3];
  else if (s.hasSmallKey) s.objective = OBJECTIVES[2];
  else if (elapsed > 20) s.objective = OBJECTIVES[1];
  else s.objective = OBJECTIVES[0];
}

function give(item) {
  if (!s.inventory.includes(item)) s.inventory.push(item);
}

function startGame() {
  s = freshState();
  s.screen = 'playing';
  say(MESSAGES.intro, 5);
  refreshObjective();
  sfx.creak();
}

function winGame() {
  s.padlockOpen = true;
  s.screen = 'win';
  s.panel = null;
  refreshObjective();
  sfx.keyTurn();
  setTimeout(() => sfx.win(), 350);
}

function loseGame() {
  s.screen = 'lose';
  s.panel = null;
  sfx.lose();
}

function useHint() {
  if (s.screen !== 'playing') return;
  let hint;
  if (!s.hasSmallKey && !s.drawerOpen) hint = HINTS[0];
  else if (!s.drawerOpen) hint = HINTS[1];
  else if (!s.dialSolved && !s.keypadSolved) hint = HINTS[2];
  else if (!s.keypadSolved) hint = HINTS[3];
  else hint = HINTS[4];
  s.hintsUsed += 1;
  s.timeLeft = Math.max(1, s.timeLeft - 30);
  say('💡 ' + hint + '  (−30s)', 6);
  sfx.click();
  refreshObjective();
}

function tryKeypad() {
  if (s.keypadEntry === KEYPAD_CODE) {
    s.keypadSolved = true;
    sfx.unlock();
    say(MESSAGES.keypadRight, 5);
    refreshObjective();
    setTimeout(() => { if (s.panel === 'keypad') s.panel = null; }, 900);
  } else {
    s.keypadEntry = '';
    sfx.denied();
    say(MESSAGES.keypadWrong, 4);
  }
}

function pressKeypad(label) {
  if (s.keypadSolved) return;
  if (label === 'C') {
    s.keypadEntry = '';
    sfx.click();
  } else if (label === '⏎') {
    tryKeypad();
  } else if (s.keypadEntry.length < 3) {
    s.keypadEntry += label;
    sfx.keypadBeep();
    if (s.keypadEntry.length === 3) setTimeout(tryKeypad, 260);
  }
}

function turnDialRing(i, step = 1) {
  if (s.dialSolved) return;
  s.dialCursor = i;
  s.dial[i] = (s.dial[i] + step + DIAL_SYMBOLS.length) % DIAL_SYMBOLS.length;
  sfx.dialTick();
}

function tryDial() {
  const names = s.dial.map((i) => DIAL_SYMBOLS[i]);
  if (names.join(',') === DIAL_TARGET.join(',')) {
    s.dialSolved = true;
    sfx.unlock();
    say(MESSAGES.dialRight, 5);
    refreshObjective();
    setTimeout(() => { if (s.panel === 'dial') s.panel = null; }, 1100);
  } else {
    sfx.denied();
    say(MESSAGES.dialWrong, 4);
  }
}

function activate(id) {
  if (s.screen !== 'playing' || s.panel) return;
  if (id === 'keypad') {
    s.panel = 'keypad';
    sfx.click();
  } else if (id === 'dial') {
    s.panel = 'dial';
    sfx.click();
  } else if (id === 'padlock') {
    if (!s.inventory.includes('brassKey')) {
      say(MESSAGES.padlockNoKey);
      sfx.denied();
    } else if (!(s.keypadSolved && s.dialSolved)) {
      say(MESSAGES.padlockEarly);
      sfx.denied();
    } else {
      winGame();
    }
  } else if (id === 'painting') {
    say(MESSAGES.painting, 5);
    sfx.click();
  } else if (id === 'clock') {
    say(MESSAGES.clock, 5);
    sfx.click();
  } else if (id === 'drawer') {
    if (s.drawerOpen) {
      s.panel = 'note';
      sfx.click();
    } else if (s.hasSmallKey) {
      s.drawerOpen = true;
      give('brassKey');
      give('note');
      give('fuse');
      sfx.keyTurn();
      say(MESSAGES.drawerOpen, 5.5);
      refreshObjective();
      setTimeout(() => { if (s.screen === 'playing' && !s.panel) s.panel = 'note'; }, 700);
    } else {
      say(MESSAGES.drawerLocked, 4.5);
      sfx.denied();
    }
  } else if (id === 'plant') {
    if (!s.hasSmallKey && !s.drawerOpen) {
      s.hasSmallKey = true;
      give('smallKey');
      sfx.pickup();
      say(MESSAGES.gotSmallKey, 5);
      refreshObjective();
    } else {
      say(MESSAGES.plantEmpty);
      sfx.click();
    }
  } else if (id === 'book') {
    say(MESSAGES.book, 6.5);
    sfx.click();
  } else if (id === 'window') {
    say(MESSAGES.window, 4.5);
    sfx.thunder();
  } else if (id === 'lamp') {
    say(MESSAGES.lamp, 4.5);
    sfx.click();
  } else if (id === 'cat') {
    say(MESSAGES.cat, 4);
    sfx.pickup();
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function inside(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

canvas.addEventListener('pointermove', (event) => {
  const p = canvasPos(event);
  s.hover = null;
  s.panelHover = null;
  if (s.screen === 'playing' && !s.panel) {
    s.hover = HOTSPOTS.find((h) => inside(p, h)) || null;
  }
  if (s.panel === 'keypad') {
    const b = KEYPAD_LAYOUT.find((btn) => inside(p, btn));
    s.panelHover = b ? b.label : null;
  }
});

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const p = canvasPos(event);
  if (s.screen === 'title') {
    if (startButton && inside(p, startButton)) startGame();
    return;
  }
  if (s.screen === 'win' || s.screen === 'lose') {
    if (endButton && inside(p, endButton)) startGame();
    return;
  }
  // hint button, top right
  if (inside(p, { x: 1174, y: 10, w: 92, h: 46 })) {
    useHint();
    return;
  }
  if (s.panel) {
    if (panelShell && inside(p, panelShell.close)) {
      s.panel = null;
      sfx.click();
      return;
    }
    if (s.panel === 'keypad') {
      const b = KEYPAD_LAYOUT.find((btn) => inside(p, btn));
      if (b) pressKeypad(b.label);
    } else if (s.panel === 'dial') {
      const ring = DIAL_RINGS.findIndex(
        (r) => Math.hypot(p.x - r.x, p.y - r.y) <= r.r);
      if (ring >= 0) turnDialRing(ring, event.shiftKey ? -1 : 1);
      else if (dialTurnButton && inside(p, dialTurnButton)) tryDial();
    } else if (s.panel === 'note') {
      s.panel = null;
      sfx.click();
    }
    return;
  }
  const hit = HOTSPOTS.find((h) => inside(p, h));
  if (hit) activate(hit.id);
});

window.addEventListener('keydown', (event) => {
  unlockAudio();
  const key = event.key;
  if (s.screen === 'title' && (key === 'Enter' || key === ' ')) {
    startGame();
    return;
  }
  if ((s.screen === 'win' || s.screen === 'lose') && key === 'Enter') {
    startGame();
    return;
  }
  if (s.screen !== 'playing') return;
  if (key === 'Escape') {
    s.panel = null;
    return;
  }
  if (key === 'h' || key === 'H') {
    useHint();
    return;
  }
  if (s.panel === 'keypad') {
    if (/^[0-9]$/.test(key)) pressKeypad(key);
    else if (key === 'Enter') pressKeypad('⏎');
    else if (key === 'Backspace') {
      s.keypadEntry = s.keypadEntry.slice(0, -1);
      sfx.click();
    }
    return;
  }
  if (s.panel === 'dial') {
    if (key === 'ArrowLeft') s.dialCursor = (s.dialCursor + 2) % 3;
    else if (key === 'ArrowRight') s.dialCursor = (s.dialCursor + 1) % 3;
    else if (key === 'ArrowUp') turnDialRing(s.dialCursor, 1);
    else if (key === 'ArrowDown') turnDialRing(s.dialCursor, -1);
    else if (key === 'Enter') tryDial();
    if (key.startsWith('Arrow')) event.preventDefault();
    return;
  }
  if (s.panel) return;
  const n = Number(key);
  if (n >= 1 && n <= 8) activate(HOTSPOTS[n - 1].id);
});

// Deterministic screenshot states: the same game, posed mid-story.
function poseForShot(name) {
  s = freshState();
  s.screen = 'playing';
  if (name === 'cover' || name === 'room') {
    s.hasSmallKey = true;
    s.drawerOpen = true;
    s.inventory = ['smallKey', 'brassKey', 'note', 'fuse'];
    s.dial = [0, 1, 4]; // moon, wave, gull — one ring still wrong
    s.timeLeft = 372;
    s.flood = 0.22;
    say('Three locks between you and the dawn.', 999);
  } else if (name === 'keypad') {
    s.hasSmallKey = true;
    s.drawerOpen = true;
    s.inventory = ['smallKey', 'brassKey', 'note', 'fuse'];
    s.dialSolved = true;
    s.dial = [0, 1, 2];
    s.keypadEntry = '74';
    s.panel = 'keypad';
    s.timeLeft = 298;
    s.flood = 0.38;
    say('“The hour the light died…”', 999);
  } else if (name === 'dial') {
    s.hasSmallKey = true;
    s.drawerOpen = true;
    s.inventory = ['smallKey', 'brassKey', 'note', 'fuse'];
    s.dial = [0, 1, 2];
    s.dialCursor = 2;
    s.panel = 'dial';
    s.timeLeft = 341;
    s.flood = 0.29;
    say('Moon, wave, star — the keeper’s verse, ring by ring.', 999);
  } else if (name === 'win') {
    s.hasSmallKey = true;
    s.drawerOpen = true;
    s.inventory = ['smallKey', 'brassKey', 'note', 'fuse'];
    s.keypadSolved = true;
    s.dialSolved = true;
    s.dial = [0, 1, 2];
    s.padlockOpen = true;
    s.screen = 'win';
    s.timeLeft = 214;
    s.flood = 0.55;
    s.hintsUsed = 1;
  } else if (name === 'title') {
    s.screen = 'title';
    s.timeLeft = FLOOD_SECONDS;
  }
  refreshObjective();
  if (name === 'cover') s.objective = 'Three locks: keypad, dial, padlock. The clues are in plain sight.';
  if (name === 'win') s.objective = 'Escaped. Ring the fog bell twice and wait for the tide to fall.';
}

if (shot) poseForShot(shot);

function frame(now) {
  const dt = Math.min(0.05, (now - lastStamp) / 1000);
  lastStamp = now;
  if (!shot) elapsed += dt;
  const t = shot ? 12.5 : elapsed;

  if (s.screen === 'playing' && !shot) {
    s.timeLeft -= dt;
    s.flood = 1 - Math.max(0, s.timeLeft) / FLOOD_SECONDS;
    if (s.timeLeft <= 90 && !s.warned) {
      s.warned = true;
      say(MESSAGES.floodWarning, 5);
      sfx.thunder();
    }
    if (elapsed > s.thunderAt) {
      s.thunderAt = elapsed + 16 + Math.random() * 18;
      sfx.thunder();
    }
    if (s.timeLeft <= 0) {
      s.timeLeft = 0;
      s.flood = 1;
      loseGame();
    }
    if (elapsed > 20 && !s.hasSmallKey) refreshObjective();
  }
  if (s.message && elapsed > s.messageUntil && !shot) s.message = '';

  ctx.clearRect(0, 0, W, H);
  if (s.screen === 'title') {
    startButton = drawTitle(ctx, s, t);
  } else if (s.screen === 'win' || s.screen === 'lose') {
    endButton = drawEnd(ctx, s, t, s.screen === 'win');
  } else {
    drawRoom(ctx, s, t);
    panelShell = null;
    dialTurnButton = null;
    if (s.panel === 'keypad') panelShell = drawKeypadPanel(ctx, s);
    else if (s.panel === 'dial') {
      panelShell = drawDialPanel(ctx, s, t);
      dialTurnButton = panelShell.turnButton;
    } else if (s.panel === 'note') panelShell = drawNotePanel(ctx, s);
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
