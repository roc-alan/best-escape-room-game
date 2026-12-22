// Draws the whole room on one canvas: wall, window, door with three
// locks, painting, clock, desk, rug, keypad and floor dial.
export const W = 1280, H = 800;

export function drawRoom(g, s, t) {
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#10182e"); sky.addColorStop(1, "#1d2440");
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // back wall and floor
  g.fillStyle = "#2a2f4a"; g.fillRect(90, 70, 1100, 520);
  g.fillStyle = "#171a2e"; g.fillRect(90, 590, 1100, 150);
  g.strokeStyle = "#0c0f1f"; g.lineWidth = 6; g.strokeRect(90, 70, 1100, 670);
  for (let i = 0; i < 9; i++) { // floorboards
    g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(90, 606 + i * 16); g.lineTo(1190, 606 + i * 16); g.stroke();
  }
  drawWindow(g, s, t);
  drawPainting(g, s);
  drawClock(g, s);
  drawDesk(g, s);
  drawRug(g, s);
  drawDoor(g, s, t);
  drawKeypad(g, s);
  drawDial(g, s);
}

function box(g, x, y, w, h, fill, line = "#0c0f1f") {
  g.fillStyle = fill; g.fillRect(x, y, w, h);
  g.strokeStyle = line; g.lineWidth = 4; g.strokeRect(x, y, w, h);
}
function label(g, text, x, y, size = 20, color = "#e8e4d8") {
  g.fillStyle = color; g.font = `bold ${size}px Georgia, serif`;
  g.textAlign = "center"; g.fillText(text, x, y);
}

function drawWindow(g, s, t) {
  box(g, 150, 120, 210, 270, "#0a1230");
  const dawn = s.won ? 1 : 0.25 + 0.1 * Math.sin(t / 900);
  const gr = g.createLinearGradient(0, 120, 0, 390);
  gr.addColorStop(0, `rgba(255,170,90,${dawn})`);
  gr.addColorStop(1, "rgba(40,60,140,.2)");
  g.fillStyle = gr; g.fillRect(154, 124, 202, 262);
  g.fillStyle = "#ffd98a"; // harbour light
  g.beginPath(); g.arc(300, 210, 9 + 3 * Math.sin(t / 300), 0, 7); g.fill();
  g.strokeStyle = "#05070f"; g.lineWidth = 9;
  for (let i = 1; i < 4; i++) {
    g.beginPath(); g.moveTo(150 + i * 52, 120); g.lineTo(150 + i * 52, 390); g.stroke();
  }
  label(g, "HARBOUR", 255, 425, 18, "#9fb4d8");
}

function drawPainting(g, s) {
  const tilt = s.paintingMoved ? -0.16 : 0;
  g.save(); g.translate(520, 240); g.rotate(tilt);
  box(g, -130, -95, 260, 190, "#c9a227");
  box(g, -114, -79, 228, 158, "#274b73");
  g.fillStyle = "#f4c95d"; g.beginPath(); g.arc(60, -38, 26, 0, 7); g.fill();
  g.fillStyle = "#123"; g.beginPath(); // lighthouse silhouette
  g.moveTo(-70, 79); g.lineTo(-52, -30); g.lineTo(-34, 79); g.fill();
  g.fillStyle = "#e8e4d8"; g.fillRect(-58, -46, 12, 18);
  g.restore();
  if (s.paintingMoved && !s.hasKey) label(g, "🔑", 520, 360, 34);
  label(g, "THE FIRST LIGHT", 520, 380, 17, "#c9c2ae");
}

function drawClock(g, s) {
  g.fillStyle = "#e8e4d8"; g.beginPath(); g.arc(800, 215, 72, 0, 7); g.fill();
  g.strokeStyle = "#0c0f1f"; g.lineWidth = 7; g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    g.fillStyle = "#222"; g.beginPath();
    g.arc(800 + 58 * Math.sin(a), 215 - 58 * Math.cos(a), 4, 0, 7); g.fill();
  }
  const hand = (a, len, wdt) => {
    g.strokeStyle = "#111"; g.lineWidth = wdt; g.beginPath();
    g.moveTo(800, 215);
    g.lineTo(800 + len * Math.sin(a), 215 - len * Math.cos(a)); g.stroke();
  };
  hand((4.28 / 12) * Math.PI * 2, 38, 9);   // hour hand, just past 4
  hand((17 / 60) * Math.PI * 2, 56, 6);      // minute hand on 17
  label(g, "STOPPED 4:17", 800, 325, 18, "#c9c2ae");
}

function drawDesk(g, s) {
  box(g, 410, 470, 300, 26, "#5a4030");
  box(g, 430, 496, 26, 110, "#43301f"); box(g, 664, 496, 26, 110, "#43301f");
  box(g, 500, 428, 120, 42, "#e8e4d8"); // logbook
  g.strokeStyle = "#8a2f2f"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(512, 458); g.lineTo(608, 458); g.stroke();
  label(g, "LOGBOOK", 560, 452, 17, "#333");
  g.fillStyle = "#ffd98a"; g.beginPath(); g.arc(665, 440, 13, 0, 7); g.fill(); // lamp
  label(g, "DESK", 560, 640, 17, "#9fb4d8");
}

function drawRug(g, s) {
  const lift = s.rugMoved ? 46 : 0;
  box(g, 190, 640 - lift, 330, 74, "#6e2434");
  box(g, 206, 652 - lift, 298, 50, "#8a3049");
  label(g, "RUG", 355, 685 - lift, 17, "#e8c9d0");
}

function drawDoor(g, s, t) {
  const open = s.won ? Math.min(1, (t - s.wonAt) / 900) : 0;
  box(g, 950, 110, 210, 500, "#05070f");
  if (open > 0) {
    const gr = g.createLinearGradient(950, 110, 950, 610);
    gr.addColorStop(0, "#ffd98a"); gr.addColorStop(1, "#ff9a5c");
    g.fillStyle = gr; g.fillRect(954, 114, 202, 492);
  }
  g.save(); g.translate(950, 0); g.scale(1 - open * 0.92, 1);
  box(g, 0, 110, 210, 500, "#3d5a80");
  box(g, 24, 140, 162, 180, "#33506f"); box(g, 24, 350, 162, 220, "#33506f");
  g.fillStyle = "#c9a227"; g.beginPath(); g.arc(178, 380, 13, 0, 7); g.fill();
  g.restore();
  const locks = [
    ["KEY", s.keyUsed], ["CODE", s.keypadDone], ["DIAL", s.dialDone],
  ];
  locks.forEach(([name, done], i) => {
    const x = 985 + i * 62, y = 648;
    g.fillStyle = done ? "#3fae6a" : "#b03a3a";
    g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill();
    g.strokeStyle = "#0c0f1f"; g.lineWidth = 4; g.stroke();
    label(g, done ? "✓" : "🔒", x, y + 7, 20, "#fff");
    label(g, name, x, y + 48, 15, "#c9c2ae");
  });
  label(g, "EXIT → DAWN", 1055, 92, 30, "#ffd98a");
}

function drawKeypad(g, s) {
  box(g, 880, 300, 56, 92, "#22283f");
  label(g, s.keypadDone ? "✓" : "▦", 908, 345, 30, s.keypadDone ? "#3fae6a" : "#ffd98a");
  label(g, "KEYPAD", 908, 412, 14, "#9fb4d8");
}

function drawDial(g, s) {
  if (!s.rugMoved) return;
  g.fillStyle = "#22283f"; g.beginPath(); g.arc(355, 700, 52, 0, 7); g.fill();
  g.strokeStyle = "#c9a227"; g.lineWidth = 5; g.stroke();
  label(g, s.dial.join(" "), 355, 712, 30, s.dialDone ? "#3fae6a" : "#ffd98a");
  label(g, "FLOOR DIAL", 355, 772, 15, "#9fb4d8");
}
