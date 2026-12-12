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
  '<path d="M9 43V23H63V43ZM17 23V9H45V23Z"/><path fill="#233e4b" d="M19 12H43V18H19ZM14 28H58V34H14Z"/><path d="M29 10V2H43V7H29"/>',
  '<path d="M12 35V22H25V9H46V22L55 25V35Z"/><path fill="#213e49" d="M28 12H43V21H28Z"/><path fill="#edb253" d="M58 17L63 18L67 42H53L58 38Z"/>',
  '<path d="M6 32L13 24H46L58 32V36H6ZM20 24L24 15H40L46 24ZM39 17H69V20H39Z"/><path fill="#4dc1ed" d="M26 18H35V21H26Z"/>',
  '<path d="M6 44V19L34 8L64 19V44ZM50 12V4H58V15Z"/><path fill="#26303c" d="M18 44V23H52V44Z"/><path stroke="#a3a993" stroke-width="2" d="M19 28H51M19 34H51"/>',
  '<path d="M4 33V11H39V33ZM42 33V17H56L66 27V33Z"/><circle cx="15" cy="37" r="6"/><circle cx="53" cy="37" r="6"/>',
  '<path d="M8 33L13 17H41L49 24L62 27V35H8Z"/><path fill="#203c42" d="M28 19H40L45 25H28Z"/>',
  '<path d="M11 21H45L34 10H44L62 25L44 40H34L45 29H11Z"/>',
  '<path d="M24 8H47L56 17V34L47 43H24L15 34V17Z" fill="#dc815c"/><path fill="#26313b" d="M23 22H48V29H23Z"/>',
  '<path d="M8 24L24 16L50 24V32L24 25L8 32ZM22 15L39 7L64 15V23L39 16L22 23Z"/>',
];
function icon(i) {
  const tracks = [1, 2, 5].includes(i)
    ? '<rect x="9" y="32" width="46" height="10" rx="5" fill="#111e24"/><path stroke="#89989a" stroke-width="5" stroke-dasharray="5 3" d="M14 37H52"/>'
    : "";
  return (
    '<svg viewBox="0 0 72 50" aria-hidden="true"><ellipse cx="36" cy="43" rx="32" ry="4" fill="#15212a80"/><g fill="#e5d3ab" stroke="#172831" stroke-width=".8">' +
    icons[i] +
    tracks +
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
  root.style.cursor = "default";
  lastUI = "";
}
function select(list, center = false) {
  follow = false;
  cancel();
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
  ctx.fillStyle = "#203435";
  ctx.fillRect(0, 0, 368, 232);
  ctx.strokeStyle = "#405556";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 368; x += 29) {
    ctx.strokeRect(x, 0, 29, 232);
    ctx.strokeRect(0, x, 368, 29);
  }
  ctx.strokeStyle = "#867653";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 148);
  ctx.lineTo(132, 140);
  ctx.lineTo(216, 96);
  ctx.lineTo(368, 85);
  ctx.stroke();
  for (const v of units) {
    const w = v.k === 0 ? 20 : v.k === 3 ? 15 : 10;
    ctx.fillStyle = v.side
      ? "#ff6750"
      : selected.has(v.id)
        ? "#fff"
        : "#50cafe";
    ctx.fillRect(184 + 4 * v.x - w / 2, 116 + 4 * v.z - w / 2, w, w);
  }
  const a = scene.point(0, 0),
    b = scene.point(root.clientWidth, root.clientHeight);
  ctx.strokeStyle = "#ffda89";
  ctx.lineWidth = 2;
  ctx.strokeRect(
    184 + a.x * 4,
    116 + a.z * 4,
    4 * (b.x - a.x),
    4 * (b.z - a.z),
  );
}
function hit(x, y) {
  const size = root.clientHeight / view.zoom;
  return units
    .filter((u) => u.screen)
    .map((u) => ({
      u,
      r:
        Math.hypot(u.screen.x - x, u.screen.y - y) /
        Math.max(13, size * ([0, 3].includes(u.k) ? 3.45 : 1.75)),
    }))
    .sort((a, b) => a.r - b.r)
    .find((o) => o.r < 1)?.u;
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
root.oncontextmenu = map.oncontextmenu = (e) => e.preventDefault();
root.onpointerdown = (e) => {
  if (paused) return;
  root.setPointerCapture(e.pointerId);
  drag = {
    x: e.clientX,
    y: e.clientY,
    button: e.button,
    cx: view.x,
    cz: view.z,
    touch: e.pointerType === "touch",
  };
};
root.onpointermove = (e) => {
  if (paused) return;
  const x = e.clientX,
    y = e.clientY,
    p = scene.point(x, y);
  if (mode === "build")
    ghost = {
      x: p.x,
      z: p.z,
      valid: !!order(active()[0]?.id || 0, 6, p.x, p.z),
    };
  const v = hit(x, y);
  root.style.cursor = mode || v?.side ? "crosshair" : v ? "pointer" : "default";
  if (!drag) return;
  const dx = x - drag.x,
    dy = y - drag.y;
  if (Math.hypot(dx, dy) > 6) drag.moved = true;
  if (!drag.moved) return;
  if (drag.touch || drag.button !== 0) {
    follow = false;
    const a = scene.point(drag.x, drag.y);
    focus(drag.cx + a.x - p.x, drag.cz + a.z - p.z);
  } else
    Object.assign($("drag").style, {
      display: "block",
      left: Math.min(x, drag.x) + "px",
      top: Math.min(y, drag.y) + "px",
      width: Math.abs(dx) + "px",
      height: Math.abs(dy) + "px",
    });
};
root.onpointercancel = cancel;
root.onpointerup = (e) => {
  if (!drag || paused) return;
  const d = drag;
  drag = null;
  $("drag").style.display = "none";
  const x = e.clientX,
    y = e.clientY,
    p = scene.point(x, y),
    v = hit(x, y);
  if (d.moved) {
    if (!d.touch && d.button === 0) {
      const list = own().filter(
        (u) =>
          mobile(u) &&
          u.screen &&
          (u.screen.x - x) * (u.screen.x - d.x) <= 0 &&
          (u.screen.y - y) * (u.screen.y - d.y) <= 0,
      );
      select(list.some(fighter) ? list.filter(fighter) : list);
    }
    return;
  }
  if (d.button === 2 && mode) {
    cancel();
    return;
  }
  if (mode === "build") {
    place(p);
    return;
  }
  if (mode || d.button === 2 || v?.side || (d.touch && !v)) command(p, v);
  else if (v)
    select(e.shiftKey && fighter(v) ? [...active().filter(fighter), v] : [v]);
  else select([]);
};
root.onwheel = (e) => {
  if (paused) return;
  e.preventDefault();
  view.zoom = clamp(view.zoom * Math.exp(e.deltaY * 0.001), 18, 62);
  scene.resize();
};
map.onpointerdown = (e) => {
  follow = false;
  const r = map.getBoundingClientRect(),
    x = 92 * ((e.clientX - r.left) / r.width - 0.5),
    z = 58 * ((e.clientY - r.top) / r.height - 0.5);
  if (e.button === 2) command({ x, z });
  else focus(x, z);
};
$("home").onclick = () => action("base");
$("army").onclick = armor;
function showMenu() {
  paused = true;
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
        : "Press F to select all combat vehicles, then Q to strike the enemy HQ. Right-drag or use WASD to pan. Click the map to jump.";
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
    view.zoom = innerWidth < 650 ? 43 : 33;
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
    const held = (a, b) => Number(keys.has(a) || keys.has(b));
    focus(
      view.x + dt * 26 * (held("d", "arrowright") - held("a", "arrowleft")),
      view.z + dt * 26 * (held("s", "arrowdown") - held("w", "arrowup")),
    );
    if (keys.size) follow = false;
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
  focus(-35, 5);
  view.zoom = 24;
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
