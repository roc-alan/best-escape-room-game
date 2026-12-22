// Game flow: title screen, the room, three chained locks, dawn ending.
import { drawRoom, W, H } from "./art.js";
import { ROOM, CLUES, CODES, HINTS } from "./story.js";
import { sfx } from "./audio.js";

const cv = document.getElementById("room");
const g = cv.getContext("2d");
const msg = document.getElementById("msg");
const inv = document.getElementById("inv");
const overlay = document.getElementById("overlay");

const s = {
  started: false, won: false, wonAt: 0,
  paintingMoved: false, hasKey: false, keyUsed: false,
  rugMoved: false, keypadDone: false, dialDone: false,
  dial: [0, 0, 0, 0], entry: "", mode: "room", hintAt: 0, lastAct: Date.now(),
};

function say(text) { msg.textContent = text; s.lastAct = Date.now(); }
function inventory() {
  const items = [];
  if (s.hasKey && !s.keyUsed) items.push("🔑 brass key");
  if (s.keyUsed) items.push("✓ key turned");
  if (s.keypadDone) items.push("✓ code accepted");
  if (s.dialDone) items.push("✓ dial set");
  inv.textContent = "Inventory: " + (items.length ? items.join("   ") : "— empty —");
}

const ZONES = [
  { id: "painting", x: 390, y: 145, w: 260, h: 200 },
  { id: "clock", x: 725, y: 140, w: 150, h: 150 },
  { id: "desk", x: 410, y: 420, w: 300, h: 190 },
  { id: "window", x: 150, y: 120, w: 210, h: 280 },
  { id: "rug", x: 190, y: 590, w: 330, h: 130 },
  { id: "keypad", x: 872, y: 292, w: 72, h: 108 },
  { id: "door", x: 950, y: 110, w: 210, h: 500 },
];

function act(id) {
  if (!s.started || s.won) return;
  sfx.click();
  if (id === "painting") {
    if (!s.paintingMoved) { s.paintingMoved = true; say(CLUES.painting); }
    else if (!s.hasKey) { s.hasKey = true; sfx.key(); say("You take the brass key."); }
    else say("1874. The year the light first burned.");
  } else if (id === "clock") say(CLUES.clock);
  else if (id === "desk") say(CLUES.desk);
  else if (id === "window") say(CLUES.window);
  else if (id === "rug") {
    if (!s.rugMoved) { s.rugMoved = true; say(CLUES.rug); }
    else openDial();
  } else if (id === "keypad") openKeypad();
  else if (id === "door") tryDoor();
  inventory();
}

function tryDoor() {
  if (s.hasKey && !s.keyUsed) {
    s.keyUsed = true; sfx.unlock();
    say("The brass key turns with a heavy, satisfying clunk. One lock down.");
  } else if (!s.keyUsed) say("Locked. A keyhole, a keypad bolt, and something under the floor.");
  else if (!s.keypadDone) say("The key turned, but the keypad bolt still holds.");
  else if (!s.dialDone) say("Two locks open. The floor dial still holds the last bolt.");
  else win();
  inventory();
}

function win() {
  s.won = true; s.wonAt = performance.now();
  sfx.creak(); sfx.dawn();
  say(ROOM.win);
  overlay.innerHTML = `<h1>DAWN</h1><p>${ROOM.win}</p>` +
    `<button id="again">Play again</button>`;
  overlay.style.display = "flex";
  document.getElementById("again").onclick = () => location.reload();
}

// --- keypad overlay (mouse + keyboard digits) ---
function openKeypad() {
  if (s.keypadDone) { say("The keypad glows green. Already accepted."); return; }
  s.mode = "keypad"; s.entry = "";
  overlay.innerHTML = `<h2>KEYPAD</h2><div id="digits">····</div>` +
    `<div class="pad">${"123456789C0⌫".split("").map(d =>
      `<button data-d="${d}">${d}</button>`).join("")}</div>` +
    `<p>Four digits. The logbook trusts the clock.</p>` +
    `<button id="close">Step back (Esc)</button>`;
  overlay.style.display = "flex";
  overlay.querySelectorAll("[data-d]").forEach(b =>
    b.onclick = () => pressKey(b.dataset.d));
  document.getElementById("close").onclick = closeOverlay;
}
function pressKey(d) {
  if (d === "C") s.entry = "";
  else if (d === "⌫") s.entry = s.entry.slice(0, -1);
  else if (s.entry.length < 4) s.entry += d;
  sfx.beep(true);
  document.getElementById("digits").textContent =
    (s.entry + "····").slice(0, 4).split("").join(" ");
  if (s.entry.length === 4) {
    if (s.entry === CODES.keypad) {
      s.keypadDone = true; sfx.unlock(); closeOverlay();
      say("Green light. The keypad bolt slides back. Two locks down.");
      inventory();
    } else {
      sfx.beep(false); s.entry = "";
      document.getElementById("digits").textContent = "� � � �";
      say("Red light. Wrong code — the clock knows the right one.");
    }
  }
}

// --- floor dial overlay (click rings, or arrow keys) ---
function openDial() {
  if (s.dialDone) { say("The dial sits at 1874, bolt withdrawn."); return; }
  s.mode = "dial";
  overlay.innerHTML = `<h2>FLOOR DIAL</h2><div class="rings">` +
    s.dial.map((v, i) =>
      `<div class="ring"><button data-r="${i}" data-dir="1">▲</button>` +
      `<span id="ring${i}">${v}</span>` +
      `<button data-r="${i}" data-dir="-1">▼</button></div>`).join("") +
    `</div><p>Turn to the year the light first burned.</p>` +
    `<button id="try">Turn the dial (Enter)</button>` +
    `<button id="close">Step back (Esc)</button>`;
  overlay.style.display = "flex";
  overlay.querySelectorAll("[data-r]").forEach(b =>
    b.onclick = () => turnRing(+b.dataset.r, +b.dataset.dir));
  document.getElementById("try").onclick = tryDial;
  document.getElementById("close").onclick = closeOverlay;
}
function turnRing(i, dir) {
  s.dial[i] = (s.dial[i] + dir + 10) % 10; sfx.dial();
  document.getElementById("ring" + i).textContent = s.dial[i];
}
function tryDial() {
  if (s.dial.every((v, i) => v === CODES.dial[i])) {
    s.dialDone = true; sfx.unlock(); closeOverlay();
    say("The rings settle at 1874. A bolt withdraws under the floor. " +
      "All three locks are open — try the door.");
    inventory();
  } else { sfx.beep(false); say("The dial resists. That is not the year."); }
}
function closeOverlay() { s.mode = "room"; overlay.style.display = "none"; }

// --- input ---
cv.addEventListener("click", e => {
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width;
  const y = (e.clientY - r.top) * H / r.height;
  const z = ZONES.find(z => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
  if (z) act(z.id);
});
document.getElementById("hint").onclick = () => {
  say("Hint: " + HINTS[Math.min(s.hintAt, HINTS.length - 1)]);
  s.hintAt++;
};
document.addEventListener("keydown", e => {
  if (!s.started) { if (e.key === "Enter" || e.key === " ") start(); return; }
  if (e.key === "Escape") closeOverlay();
  else if (s.mode === "keypad" && /^[0-9]$/.test(e.key)) pressKey(e.key);
  else if (s.mode === "keypad" && e.key === "Backspace") pressKey("⌫");
  else if (s.mode === "dial" && e.key === "Enter") tryDial();
  else if (s.mode === "dial" && e.key.startsWith("Arrow")) {
    const i = { ArrowLeft: 0, ArrowUp: 1, ArrowDown: 2, ArrowRight: 3 }[e.key];
    turnRing(i, e.shiftKey ? -1 : 1);
  }
  else if (s.mode === "room") {
    const map = { p: "painting", c: "clock", d: "desk", r: "rug",
      k: "keypad", w: "window", Enter: "door" };
    if (map[e.key]) act(map[e.key]);
  }
});

function start() {
  s.started = true; overlay.style.display = "none";
  say(ROOM.intro); inventory();
}
overlay.innerHTML = `<h1>${ROOM.title}</h1><p>${ROOM.subtitle}</p>` +
  `<p class="small">Click the room to search it. Keys: P painting · ` +
  `C clock · D desk · R rug · K keypad · Enter door</p>` +
  `<button id="begin">Begin (Enter)</button>`;
document.getElementById("begin").onclick = start;

function frame(t) {
  drawRoom(g, s, t);
  if (s.started && !s.won && Date.now() - s.lastAct > 45000) {
    say("Stuck? The Hint button only speaks when the room stalls.");
    s.lastAct = Date.now();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
inventory();
