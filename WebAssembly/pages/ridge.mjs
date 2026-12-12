// SPDX-License-Identifier: GPL-3.0-or-later
import { field } from "./field.mjs";
const $ = (id) => document.getElementById(id);
const root = $("field"),
  start = $("start"),
  menu = $("menu"),
  map = $("map"),
  ctx = map.getContext("2d");
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const names = [
  "Command center",
  "Construction dozer",
  "Heavy armor",
  "Vehicle factory",
  "Supply truck",
  "Scout",
];
const icons = [
  '<path d="M11 21H45L34 10H44L62 25L44 40H34L45 29H11Z"/>',
  '<path d="M24 8H47L56 17V34L47 43H24L15 34V17Z" fill="#dc815c"/><path fill="#26313b" d="M23 22H48V29H23Z"/>',
  '<path d="M8 24L24 16L50 24V32L24 25L8 32ZM22 15L39 7L64 15V23L39 16L22 23Z"/>',
];
function icon(i) {
  if (i < 6)
    return '<img alt="" draggable="false" src="' + scene.portraits[i] + '">';
  return (
    '<svg viewBox="0 0 72 50" aria-hidden="true"><ellipse cx="36" cy="43" rx="32" ry="4" fill="#15212a80"/><g fill="#e5d3ab" stroke="#172831" stroke-width=".8">' +
    icons[i - 6] +
    "</g></svg>"
  );
}
let runtime,
  scene,
  view,
  units = [],
  selected = new Set(),
  mode = "",
  paused = true,
  begun = false,
  result = 0,
  elapsed = 0,
  wave = 0,
  credits = 0;
let follow = false,
  ghost,
  marker,
  drag,
  lastUI = "",
  lastNotice,
  clock = 0,
  acc = 0,
  groups = {},
  keys = new Set(),
  sound;
const mobile = (u) => [1, 2, 5].includes(u.k),
  fighter = (u) => u.k === 2 || u.k === 5;
const own = () => units.filter((u) => !u.side),
  active = () => own().filter((u) => selected.has(u.id));
const time = (t) =>
  String(Math.floor(t / 60)).padStart(2, "0") +
  ":" +
  String(Math.floor(t % 60)).padStart(2, "0");
function beep(f = 520, d = 0.09) {
  if (!sound) return;
  const o = sound.createOscillator(),
    g = sound.createGain();
  o.frequency.value = f;
  g.gain.value = 0.055;
  g.gain.exponentialRampToValueAtTime(0.001, sound.currentTime + d);
  o.connect(g);
  g.connect(sound.destination);
  o.start();
  o.stop(sound.currentTime + d);
}
function message(text) {
  $("notice").textContent = text;
  clearTimeout(lastNotice);
  lastNotice = setTimeout(() => ($("notice").textContent = ""), 4000);
}
function snapshot() {
  const a = runtime.HEAPF32,
    i = runtime._tc_state() >>> 2;
  credits = a[i];
  elapsed = a[i + 1];
  wave = a[i + 2];
  result = a[i + 3];
  const prev = new Map(units.map((u) => [u.id, u]));
  units = [];
  for (let n = 0; n < a[i + 5]; n++) {
    const p = i + 6 + 16 * n;
    const [
      id,
      side,
      k,
      x,
      z,
      hp,
      yaw,
      aim,
      shots,
      progress,
      queue,
      work,
      ordered,
      dx,
      dz,
      target,
    ] = a.subarray(p, p + 16);
    units.push({
      id,
      side,
      k,
      x,
      z,
      hp,
      yaw,
      aim,
      shots,
      progress,
      queue,
      work,
      ordered,
      dx,
      dz,
      target,
      screen: prev.get(id)?.screen,
    });
    if (prev.get(id)?.shots < shots) beep(63, 0.19);
    if (!side && progress === 1 && prev.get(id)?.progress < 1) {
      message("Factory ready. Select it to produce armor.");
      beep(830);
    }
    if (!side && !prev.has(id) && elapsed > 0 && fighter({ k }))
      message("Reinforcement deployed. Press F to select all armor.");
  }
  for (const id of selected)
    if (!units.some((u) => u.id === id)) selected.delete(id);
}
function focus(x, z) {
  view.x = clamp(x, -38, 38);
  view.z = clamp(z, -23, 23);
}
function cancel() {
  mode = "";
  ghost = null;
  drag = null;
  $("drag").style.display = "none";
  delete root.dataset.intent;
  root.style.cursor = "default";
  lastUI = "";
}
function select(list, center = false) {
  follow = false;
  cancel();
  groundClick = null;
  selected = new Set(list.map((u) => u.id));
  if (center && list.length) focus(list[0].x, list[0].z);
  beep();
}
function armor() {
  select(own().filter(fighter));
  if (!selected.size)
    message("No armor available. Select the factory to train units.");
}
function order(id, cmd, x = 0, z = 0, arg = 0) {
  return runtime._tc_order(id, cmd, x, z, arg);
}
function action(key) {
  const s = active(),
    u = s[0];
  if (key === "army") {
    armor();
    return;
  }
  if (key === "base") {
    select(
      own().filter((v) => v.k === 0),
      true,
    );
    return;
  }
  if (key === "dozer") {
    select(
      own()
        .filter((v) => v.k === 1)
        .slice(0, 1),
      true,
    );
    return;
  }
  if (!u) return;
  cancel();
  if (key === "build") {
    if (credits < 700) {
      message("Factory requires $700");
      return;
    }
    mode = "build";
    root.style.cursor = "crosshair";
    message("Place the factory on clear ground near your HQ. Esc cancels.");
  } else if (key === "halt") {
    s.forEach((v) => order(v.id, 4));
    message("Holding position");
  } else if (key === "attack" || key === "rally") {
    mode = key;
    root.style.cursor = "crosshair";
    message(
      key === "attack"
        ? "Choose an attack-move destination."
        : "Choose a rally point.",
    );
  } else if (key === "rush") {
    follow = true;
    s.forEach((v) => order(v.id, 1, 0, 0, 2));
    message("Attack order confirmed • Red HQ");
    beep(280);
  } else if (key === "train1" || key === "train2" || key === "train5") {
    if (order(u.id, 3, 0, 0, Number(key.at(-1)))) {
      message("Production started");
      beep(700);
    } else message("Check credits and current production.");
  }
  snapshot();
  panel();
}
function panel() {
  const s = active(),
    u = s[0];
  $("timer").textContent = time(elapsed);
  $("wave").textContent = "Wave in " + Math.ceil(wave) + "s";
  $("money").textContent = "$" + credits.toLocaleString("en-US");
  const enemy = units.find((v) => v.id === 2);
  $("intel").textContent =
    "Red HQ  " +
    Math.ceil((enemy?.hp || 0) * 100) +
    "%  /  Armor  " +
    own().filter(fighter).length;
  $("info").textContent = !u
    ? "Click a blue unit"
    : u.progress < 1
      ? "Building " + Math.floor(u.progress * 100) + "%"
      : u.queue
        ? "Training " + Math.floor(u.work * 100) + "%"
        : u.k === 4
          ? "Auto supply • $250"
          : u.target
            ? "Order active"
            : u.ordered
              ? mobile(u)
                ? "Moving"
                : "Rally point set"
              : "Ready";
  const health = u ? s.reduce((n, v) => n + v.hp, 0) / s.length : 0;
  $("hp").style.width = 100 * health + "%";
  $("hp").style.background =
    health > 0.55 ? "#95e693" : health > 0.25 ? "#ffce54" : "#fa6753";
  const key = ["ui", ...selected, mode, u?.queue, u?.progress === 1].join("/");
  if (lastUI === key) return;
  lastUI = key;
  $("label").textContent = (
    s.length > 1 ? s.length + " selected" : names[u?.k] || "Field command"
  ).toUpperCase();
  $("photo").innerHTML = icon(u?.k ?? 8);
  const actions = $("actions");
  actions.replaceChildren();
  function button(id, i, label, hint) {
    const b = document.createElement("button");
    b.dataset.order = id;
    b.innerHTML = icon(i) + label + "<span>" + hint + "</span>";
    b.onclick = () => action(id);
    b.classList.toggle("active", mode === id);
    actions.append(b);
  }
  if (!u || u.k === 4 || u.progress < 1) {
    button("dozer", 1, "Dozer", "DZR");
    button("army", 8, "All armor", "F");
    button("base", 0, "Base", "H");
  } else if (u.k === 0 || u.k === 3) {
    if (u.k === 0) button("train1", 1, "Dozer", "$300");
    else {
      button("train2", 2, "Armor", "$500");
      button("train5", 5, "Scout", "$250");
    }
    button("rally", 6, "Rally", "Set point");
  } else if (u.k === 1) {
    button("build", 3, "Factory", "$700");
    button("halt", 7, "Stop", "X");
    button("army", 8, "All armor", "F");
  } else {
    button("rush", 8, "Strike HQ", "Q");
    button("attack", 6, "Advance", "A-MOVE");
    button("halt", 7, "Stop", "X");
  }
}
function radar() {
  ctx.drawImage(scene.terrainMap, 288, 304, 1472, 928, 0, 0, 368, 232);
  ctx.fillStyle = "#0c222ac4";
  ctx.fillRect(0, 0, 368, 232);
  ctx.strokeStyle = "#9dc5bc39";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 368; x += 29) {
    ctx.strokeRect(x, 0, 29, 232);
    ctx.strokeRect(0, x, 368, 29);
  }
  for (const v of units) {
    const w = v.k === 0 ? 20 : v.k === 3 ? 15 : 10;
    ctx.fillStyle = v.side
      ? "#ff6750"
      : selected.has(v.id)
        ? "#fff"
        : "#50cafe";
    ctx.fillRect(184 + 4 * v.x - w / 2, 116 + 4 * v.z - w / 2, w, w);
  }
  ctx.strokeStyle = "#ffda89";
  ctx.lineWidth = 2;
  ctx.beginPath();
  const w = root.clientWidth,
    h = root.clientHeight;
  for (const [x, y] of [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ]) {
    const p = scene.point(x, y);
    ctx.lineTo(184 + p.x * 4, 116 + p.z * 4);
  }
  ctx.closePath();
  ctx.stroke();
}
function hit(x, y) {
  const id = scene.pick(x, y);
  return units.find((u) => u.id === id);
}
function command(p, v) {
  follow = false;
  const s = active();
  if (!s.length) {
    message("Select your blue units first.");
    return;
  }
  let ok = 0;
  s.forEach((u, i) => {
    if (v?.side || (u.k === 1 && v?.k === 3 && v.progress < 1))
      ok += order(u.id, 1, 0, 0, v.id);
    else {
      const cols = Math.ceil(Math.sqrt(s.length));
      ok += order(
        u.id,
        mode === "attack" ? 5 : 0,
        p.x + 3 * ((i % cols) - (cols - 1) / 2),
        p.z + 3 * (Math.floor(i / cols) - (Math.ceil(s.length / cols) - 1) / 2),
      );
    }
  });
  if (ok) {
    marker = { ...p, t: 1 };
    beep(320);
  } else message("This selection cannot take that order.");
  cancel();
}
function place(p) {
  const builder = active()[0];
  if (builder && order(builder.id, 2, p.x, p.z)) {
    cancel();
    message("Factory ordered. The dozer will build on site.");
    beep(700);
  } else message("Site blocked. Use clear ground within 21 units of your HQ.");
}
const layout = $("layout"),
  hints = $("hints");
let pointer,
  lastClick,
  zoomGoal,
  edgeX = 0,
  edgeY = 0;
const alternate = () => layout.value === "alternate";
try {
  if (localStorage.getItem("ridge.mouse") === "alternate")
    layout.value = "alternate";
} catch {}
function explain() {
  hints.innerHTML = alternate()
    ? "<b>Left / right</b> Select / give orders<br><b>Map left / right</b> Jump / give orders"
    : "<b>Left click</b> Select, move or attack<br><b>Right click</b> Cancel or deselect<br><b>Map left / right</b> Give orders / jump";
}
const doubleMove = $("doubleMove");
try {
  doubleMove.checked = localStorage.getItem("ridge.doubleMove") === "yes";
} catch {}
doubleMove.onchange = () => {
  try {
    localStorage.setItem("ridge.doubleMove", doubleMove.checked ? "yes" : "no");
  } catch {}
};
let groundClick;
layout.onchange = () => {
  explain();
  try {
    localStorage.setItem("ridge.mouse", layout.value);
  } catch {}
};
explain();
function resetPointer() {
  groundClick = pointer = lastClick = null;
  edgeX = edgeY = 0;
}
window.addEventListener("pointermove", (e) => {
  if (paused || e.pointerType !== "mouse") return;
  const edge = (n, max) => (n < 3 ? -1 : n >= max - 3 ? 1 : 0);
  edgeX = edge(e.clientX, innerWidth);
  edgeY = edge(e.clientY, innerHeight);
});
document.documentElement.onpointerleave = resetPointer;
function pan(dt) {
  const held = (a, b) => Number(keys.has(a) || keys.has(b));
  let x = held("d", "arrowright") - held("a", "arrowleft"),
    z = held("s", "arrowdown") - held("w", "arrowup");
  if (!drag) {
    x += edgeX;
    z += edgeY;
  }
  if (drag?.moved && drag.button === 2 && pointer) {
    // Rapid scroll is a velocity relative to the press, normalized to 800x600.
    const dx = pointer.x - drag.x,
      dy = pointer.y - drag.y;
    const gain = (1 + 0.25 / Math.max(1, Math.hypot(dx, dy))) / 50;
    x = ((dx * 800) / innerWidth) * gain;
    z = ((dy * 600) / innerHeight) * gain;
  }
  if (x || z) {
    follow = false;
    const a = view.angle,
      s = Math.sin(a),
      c = Math.cos(a),
      step = (dt * 26 * view.zoom) / 33;
    focus(view.x + step * (c * x + s * z), view.z + step * (c * z - s * x));
  }
  if (zoomGoal !== undefined && view.zoom !== zoomGoal) {
    view.zoom += (zoomGoal - view.zoom) * (1 - Math.exp(-15 * dt));
    if (Math.abs(zoomGoal - view.zoom) < 0.03) view.zoom = zoomGoal;
    scene.resize();
  }
}
function hover() {
  if (!pointer) return;
  const { x, y } = pointer;
  if (mode === "build") {
    const p = scene.point(x, y);
    ghost = {
      x: p.x,
      z: p.z,
      valid: !!order(active()[0]?.id || 0, 6, p.x, p.z),
    };
  }
  const v = hit(x, y);
  const s = active(),
    leader = s[0];
  const intent =
    drag?.moved && drag.button !== 0
      ? "scroll"
      : mode === "build"
        ? ghost.valid
          ? "build"
          : "invalid"
        : mode === "attack"
          ? "attack"
          : mode === "rally"
            ? "rally"
            : v?.side
              ? s.some(fighter)
                ? "attack"
                : "invalid"
              : v?.k === 3 && v.progress < 1 && leader?.k === 1
                ? "build"
                : v
                  ? "select"
                  : !leader
                    ? "idle"
                    : leader.k === 4
                      ? "invalid"
                      : mobile(leader)
                        ? "move"
                        : "rally";
  if (root.dataset.intent !== intent) {
    root.dataset.intent = intent;
    root.style.cursor = cursors[intent];
  }
}
function cursor(color, path) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path stroke="#07101d" stroke-width="5" fill="none" d="' +
    path +
    '"/><path stroke="' +
    color +
    '" stroke-width="2" fill="none" d="' +
    path +
    '"/></svg>';
  return (
    'url("data:image/svg+xml,' + encodeURIComponent(svg) + '") 16 16, crosshair'
  );
}
const cursors = {
  idle: "default",
  scroll: "grabbing",
  move: cursor("#86ff83", "M5 15L16 5L27 15M5 24L16 14L27 24"),
  select: cursor(
    "#87eaff",
    "M5 13V5H13M19 5H27V13M27 19V27H19M13 27H5V19M14 16H18",
  ),
  attack: cursor(
    "#ff6549",
    "M16 6A10 10 0 1 0 16.01 6M16 2V12M16 20V30M2 16H12M20 16H30",
  ),
  invalid: cursor("#ff6549", "M16 5A11 11 0 1 0 16.01 5M8 8L24 24"),
  build: cursor("#adff90", "M4 15L16 5L28 15M7 14V26H25V14M16 13V23M11 18H21"),
  rally: cursor("#ffda78", "M11 28V4L25 10L11 16M5 28H17"),
};
root.oncontextmenu = map.oncontextmenu = (e) => e.preventDefault();
root.onpointerleave = () => {
  if (!drag) {
    pointer = null;
    ghost = null;
  }
};
root.onpointerdown = (e) => {
  if (paused || drag || e.button > 2) return;
  e.preventDefault();
  root.setPointerCapture(e.pointerId);
  pointer = { x: e.clientX, y: e.clientY };
  drag = {
    ...pointer,
    id: e.pointerId,
    button: e.button,
    time: e.timeStamp,
    angle: view.angle,
    anchor: scene.point(pointer.x, pointer.y),
    touch: e.pointerType === "touch",
  };
};
root.onpointermove = (e) => {
  if (paused || (drag && drag.id !== e.pointerId)) return;
  const x = e.clientX,
    y = e.clientY;
  pointer = { x, y };
  if (!drag) return;
  const dx = x - drag.x,
    dy = y - drag.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > (drag.touch ? 6 : 4))
    drag.moved = true;
  if (!drag.moved) return;
  if (drag.touch) {
    follow = false;
    const p = scene.point(x, y);
    focus(view.x + drag.anchor.x - p.x, view.z + drag.anchor.z - p.z);
  } else if (drag.button === 1) view.angle = drag.angle + dx * 0.01;
  else if (drag.button === 0 && !mode)
    Object.assign($("drag").style, {
      display: "block",
      left: Math.min(x, drag.x) + "px",
      top: Math.min(y, drag.y) + "px",
      width: Math.abs(dx) + "px",
      height: Math.abs(dy) + "px",
    });
};
function boxSelect(d, x, y, add) {
  const list = own().filter(
    (u) =>
      u.screen &&
      (u.screen.x - x) * (u.screen.x - d.x) <= 0 &&
      (u.screen.y - y) * (u.screen.y - d.y) <= 0,
  );
  const movers = list.filter(mobile);
  if (movers.length)
    select([...(add ? active().filter(mobile) : []), ...movers]);
  else if (list.length === 1 && !add) select(list);
}
function pick(v, e) {
  const twice =
    !e.ctrlKey &&
    e.shiftKey === lastClick?.shift &&
    lastClick?.id === v.id &&
    e.timeStamp - lastClick.time < 500;
  lastClick = twice ? null : { id: v.id, time: e.timeStamp, shift: e.shiftKey };
  if (!mobile(v)) {
    select([v]);
    return;
  }
  const s = e.shiftKey ? active().filter(mobile) : [];
  if (twice) {
    select([
      ...s,
      ...own().filter(
        (u) =>
          u.k === v.k &&
          (e.altKey ||
            (u.screen &&
              u.screen.x >= 0 &&
              u.screen.x < root.clientWidth &&
              u.screen.y >= 0 &&
              u.screen.y < root.clientHeight)),
      ),
    ]);
  } else
    select(
      e.shiftKey && selected.has(v.id)
        ? s.filter((u) => u.id !== v.id)
        : [...s, v],
    );
}
root.onpointercancel = () => {
  cancel();
  resetPointer();
};
root.onpointerup = (e) => {
  if (!drag || drag.id !== e.pointerId || paused) return;
  const d = drag;
  drag = null;
  $("drag").style.display = "none";
  const x = e.clientX,
    y = e.clientY,
    p = scene.point(x, y),
    v = hit(x, y);
  if (d.moved || d.button === 1) {
    lastClick = null;
    if (!d.touch && d.button === 0 && !mode) boxSelect(d, x, y, e.shiftKey);
    if (d.button === 1 && !d.moved && e.timeStamp - d.time < 167) {
      view.angle = 0;
      zoomGoal = defaultZoom();
    }
    return;
  }
  const classic = d.touch || !alternate();
  if (d.button === 2 && (mode || classic)) {
    lastClick = null;
    if (mode) cancel();
    else select([]);
    return;
  }
  const orders = classic || d.button === 2;
  const resume =
    orders && v?.k === 3 && v.progress < 1 && active().some((u) => u.k === 1);
  if (!mode && d.button === 0 && v && !v.side && (!resume || e.shiftKey)) {
    pick(v, e);
    return;
  }
  lastClick = null;
  const ground =
    orders && !mode && !v && doubleMove.checked && active().some(fighter);
  if (
    ground &&
    groundClick &&
    e.timeStamp - groundClick.time < 500 &&
    Math.max(Math.abs(x - groundClick.x), Math.abs(y - groundClick.y)) <= 4
  ) {
    mode = "attack";
    groundClick = null;
  } else groundClick = ground ? { x, y, time: e.timeStamp } : null;
  if (mode === "build") place(p);
  else if (mode || (orders && selected.size)) command(p, v);
  else if (!e.shiftKey) select([]);
};
const defaultZoom = () => (innerWidth < 650 ? 43 : 33);
root.onwheel = (e) => {
  if (paused) return;
  e.preventDefault();
  zoomGoal = clamp(
    (zoomGoal ?? view.zoom) *
      Math.exp(e.deltaY * (e.deltaMode ? 0.035 : 0.001)),
    18,
    62,
  );
};
map.onpointerdown = (e) => {
  if (paused || e.button === 1) return;
  e.preventDefault();
  follow = false;
  const r = map.getBoundingClientRect(),
    x = 92 * ((e.clientX - r.left) / r.width - 0.5),
    z = 58 * ((e.clientY - r.top) / r.height - 0.5);
  if (mode && e.button === 2) cancel();
  else if (mode === "build") return;
  else if (
    mode ||
    (selected.size &&
      e.pointerType !== "touch" &&
      e.button === (alternate() ? 2 : 0))
  )
    command({ x, z });
  else focus(x, z);
};
$("home").onclick = () => action("base");
$("army").onclick = armor;
function showMenu() {
  paused = true;
  resetPointer();
  cancel();
  keys.clear();
  menu.hidden = false;
  $("title").textContent =
    result > 0 ? "VICTORY" : result < 0 ? "DEFEAT" : "PAUSED";
  $("objective").textContent = result
    ? "Ridge Line  /  " + time(elapsed)
    : "Destroy the red headquarters. Protect yours.";
  $("brief").textContent =
    result > 0
      ? "Red headquarters destroyed. The ridge is yours."
      : result < 0
        ? "Blue headquarters lost. Build a factory early and send four vehicles together."
        : "Press F to select all combat vehicles, then Q to strike the enemy HQ. Right-drag or use WASD to pan. Double-click a unit to select its type. Shift-click toggles membership.";
  start.textContent = result ? "Play again" : "Resume";
  $("restart").hidden = !!result;
}
function begin(reset = false) {
  if (!runtime) return;
  if (!sound && window.AudioContext) sound = new AudioContext();
  document.body.classList.remove("cover");
  sound?.resume();
  menu.hidden = true;
  paused = false;
  acc = 0;
  if (reset || !begun || result) {
    scene.reset();
    units = [];
    runtime._tc_begin();
    snapshot();
    groups = {};
    begun = true;
    marker = null;
    view.angle = 0;
    view.zoom = zoomGoal = defaultZoom();
    scene.resize();
    focus(-25, 5);
    select(own().filter((u) => u.k === 1));
    message("Dozer selected. Build a factory to the right of your base.");
  }
  panel();
}
start.onclick = () => begin();
$("pause").onclick = showMenu;
$("restart").onclick = () => begin(true);
window.onkeydown = (e) => {
  if (!runtime || e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === " " || k === "escape") {
    e.preventDefault();
    if (mode) cancel();
    else if (!paused) showMenu();
    else if (begun && !result) begin();
    return;
  }
  if (paused) return;
  if (/^[1-9]$/.test(k)) {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) groups[k] = new Set(selected);
    else select(own().filter((u) => groups[k]?.has(u.id)));
    return;
  }
  keys.add(k);
  if (k === "f") armor();
  if (k === "h") action("base");
  if (k === "x") action("halt");
  if (k === "q" && active().some(fighter)) action("rush");
};
window.onkeyup = (e) => keys.delete(e.key.toLowerCase());
window.onblur = () => {
  keys.clear();
  if (!paused) showMenu();
};
function frame(now) {
  const dt = Math.min(0.2, (now - clock) / 1000);
  clock = now;
  if (!paused) {
    acc += dt;
    while (acc >= 0.05) {
      runtime._tc_tick();
      acc -= 0.05;
    }
    snapshot();
    pan(dt);
    if (follow) {
      const lead = active().find(fighter);
      if (lead) focus(lead.x + 5, lead.z);
      else follow = false;
    }
    if (marker && (marker.t -= dt) < 0) marker = null;
    if (result) {
      showMenu();
      beep(result > 0 ? 800 : 120, 0.6);
    }
  }
  if (!paused || !begun || result) {
    scene.draw(units, selected, dt, ghost, marker, !begun);
    if (!paused) hover();
    radar();
    panel();
  }
  requestAnimationFrame(frame);
}
async function boot() {
  if (!crossOriginIsolated) return;
  const build = await (
    await fetch("./harness/build-info.json", { cache: "no-store" })
  ).json();
  const url = (name) =>
    new URL(
      "./dist-threaded-release/" + name + "?v=" + build.git.commit,
      location.href,
    ).href;
  const main = url("cnc-port.js");
  const { default: create } = await import(main);
  scene = field(root);
  view = scene.view;
  runtime = await create({
    mainScriptUrlOrBlob: main,
    locateFile: url,
    noInitialRun: true,
  });
  runtime._tc_begin();
  snapshot();
  focus(-36, 5);
  view.angle = 0.83;
  view.zoom = 21;
  scene.resize();
  start.disabled = false;
  start.textContent = "Start skirmish  ›";
  if (matchMedia("(pointer:coarse)").matches)
    document.querySelector(".keys").textContent =
      "Tap a unit to select. Tap open ground to move or a red target to attack. Drag to pan. Landscape recommended.";
  requestAnimationFrame(frame);
}
boot().catch((error) => {
  console.error(error);
  $("brief").textContent =
    "Unable to load the battlefield. Use a current browser with WebGL 2 and shared memory. " +
    error.message;
  start.textContent = "Reload";
  start.disabled = false;
  start.onclick = () => location.reload();
});
