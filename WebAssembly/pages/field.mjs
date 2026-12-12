// SPDX-License-Identifier: GPL-3.0-or-later
import * as T from "./three.module.min.js";

const V = T.Vector3,
  pi = Math.PI;
const box = new T.BoxGeometry(),
  cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 12);
const stone = new T.DodecahedronGeometry(0.5),
  cone = new T.CylinderGeometry(0.15, 0.5, 1, 7);
const materials = new Map();
function part(parent, color, x, y, z, w, h, d, geometry = box) {
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshStandardMaterial({ color, roughness: 0.83, flatShading: true }),
    );
  const o = new T.Mesh(geometry, materials.get(color));
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
// Batch repeating rock, chassis and architecture pieces by geometry.
function batch(g) {
  const buckets = new Map();
  for (const child of [...g.children])
    if (child.isMesh) {
      const list = buckets.get(child.geometry) ?? [];
      list.push(child);
      buckets.set(child.geometry, list);
      g.remove(child);
    }
  for (const [geometry, items] of buckets) {
    const mesh = new T.InstancedMesh(
      geometry,
      materials.get(0xffffff),
      items.length,
    );
    items.forEach((o, i) => {
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, o.material.color);
    });
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
  }
}
materials.set(
  0xffffff,
  new T.MeshStandardMaterial({ roughness: 0.86, flatShading: true }),
);
let seed = 7512;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const sample = (a) => a[Math.floor(random() * a.length)];
const sand = 0xcab189,
  dark = 0x29363b,
  steel = 0x566364,
  glass = 0x214253,
  ice = 0x80dce6;
function model(parent, kind, side) {
  const g = group(parent),
    hull = group(g),
    head = group(g);
  const team = side ? 0xd3452a : 0x247ac1,
    paint = side ? 0x9d785f : 0xb4b49a;
  const b = (...a) => part(hull, ...a),
    t = (...a) => part(head, ...a);
  if (kind === 0 || kind === 3) {
    b(0x746f60, 0, 0.09, 0, 7.8, 0.18, 6.1);
    for (let i = -3; i <= 3; i++) b(0xd4b56b, i, 0.2, 2.8, 0.55, 0.025, 0.16);
    b(steel, 0, 0.48, 0, 6.7, 0.8, 4.65);
    b(paint, 0, 1.42, 0, 6.3, 1.55, 4.3);
    b(team, 0, 1.89, 0, 6.48, 0.41, 4.54);
    b(dark, 0, 2.21, 0, 6.68, 0.22, 4.63);
    b(paint, 0, 2.38, 0, 6.38, 0.17, 4.44);
    for (const a of [-1, 1]) {
      for (let i = -2; i <= 2; i++)
        b(steel, a * 3.22, 1.24, i, 0.26, 2.32, 0.18);
      b(dark, a * 2.85, 1.3, 2.22, 0.38, 2.2, 0.46);
      b(ice, a * 2.85, 2.02, 2.47, 0.24, 0.18, 0.09);
    }
    if (kind === 0) {
      b(steel, -1.25, 2.91, -0.25, 3, 1.15, 2.95);
      b(glass, -1.25, 3.56, -0.25, 3.3, 0.78, 3.15);
      b(sand, -1.25, 4.02, -0.25, 3.7, 0.22, 3.5);
      for (let i = -1; i <= 1; i++)
        b(steel, -1.25 + i, 3.55, 1.36, 0.1, 0.7, 0.09);
      b(dark, -2.5, 5.1, -1, 0.09, 2.3, 0.09);
      b(team, -1.92, 5.84, -1, 1.15, 0.65, 0.09);
      b(dark, 1.75, 2.79, 0, 1.42, 0.76, 1.42, cylinder);
      head.position.set(1.75, 3.24, 0);
      t(steel, 0, 0.2, 0, 0.22, 1, 0.22);
      t(0xd5d7ca, 0, 0.8, 0, 2.35, 0.38, 2.35, cone).rotation.x = -0.89;
      t(dark, 0, 1.19, -0.61, 0.18, 0.16, 1.2).rotation.x = 0.65;
      b(glass, 0, 1.31, 2.2, 4.9, 0.65, 0.12);
      for (let i = -2; i <= 2; i++) b(steel, i, 1.31, 2.3, 0.1, 0.76, 0.12);
      b(team, 0, 0.36, 2.53, 1.8, 0.44, 0.85);
    } else {
      b(dark, 0, 1.24, 2.24, 4.6, 2.1, 0.22);
      for (let i = 0; i < 6; i++)
        b(steel, 0, 0.44 + i * 0.29, 2.39, 4.35, 0.23, 0.09);
      for (let i = -3; i <= 3; i++) b(steel, i, 2.58, 0, 0.16, 0.16, 4.45);
      for (let i = 0; i < 2; i++) {
        b(dark, 2.4, 3.39, -1 + i * 1.35, 0.73, 2, 0.73, cylinder);
        b(team, 2.4, 4, -1 + i * 1.35, 0.75, 0.4, 0.75, cylinder);
      }
      b(team, 0, 2.54, 2.36, 3.5, 0.27, 0.4);
    }
  } else {
    const scout = kind === 5,
      truck = kind === 4,
      blade = kind === 1;
    const skin = blade ? 0xe8a437 : paint;
    for (const a of [-1, 1]) {
      if (!scout && !truck) b(0x282d2d, a * 0.93, 0.5, 0, 0.54, 0.83, 3.49);
      for (let i = -1; i <= 1; i++) {
        b(
          0x20282a,
          a * 0.94,
          0.48,
          i * 1.16,
          0.58,
          0.89,
          0.89,
          cylinder,
        ).rotation.z = pi / 2;
        b(
          steel,
          a * 1.245,
          0.48,
          i * 1.16,
          0.04,
          0.48,
          0.48,
          cylinder,
        ).rotation.z = pi / 2;
      }
      b(skin, a * 0.97, 0.97, 0, 0.62, 0.17, 3.5);
      b(team, a * 0.98, 1.07, 1.15, 0.6, 0.06, 0.46);
    }
    b(skin, 0, 0.86, 0, 1.86, 0.76, 3.36);
    b(dark, 0, 0.79, -1.71, 1.55, 0.42, 0.13);
    if (truck || blade) {
      b(skin, 0, 1.34, 0.82, 1.75, 1.22, 1.32);
      b(glass, 0, 1.65, 0.84, 1.82, 0.57, 1.38);
      b(team, 0, 2, 0.82, 1.91, 0.17, 1.51);
      if (blade) {
        b(0xd59129, 0, 0.63, 1.99, 3, 1.25, 0.32).rotation.x = -0.21;
        b(steel, 0, 0.13, 2.24, 3.12, 0.22, 0.3);
        for (let i = -2; i <= 2; i++)
          b(dark, i * 0.6, 0.79, 2.15, 0.2, 0.72, 0.07).rotation.z = -0.45;
      } else {
        b(0x626848, 0, 1.52, -0.9, 1.88, 1.06, 1.9);
        for (let i = -1; i <= 1; i++)
          b(dark, 0, 1.56, -0.9 + i * 0.75, 1.94, 1.13, 0.07);
      }
    } else {
      b(skin, 0, 1.08, 1.36, 1.86, 0.44, 1).rotation.x = 0.36;
      b(steel, 0, 1.25, -1.21, 1.44, 0.1, 0.64);
      for (let i = -2; i <= 2; i++)
        b(dark, i * 0.26, 1.31, -1.21, 0.1, 0.06, 0.56);
      t(dark, 0, 1.34, 0, 1.7, 0.26, 1.7, cylinder);
      t(skin, 0, 1.64, 0, 2.33, 0.67, 2.36, cone);
      t(skin, 0, 1.58, -0.54, 1.68, 0.5, 1.28);
      t(team, 0, 1.85, -0.48, 1.61, 0.13, 0.57);
      t(steel, 0.32, 2, -0.24, 0.64, 0.19, 0.64, cylinder);
      t(glass, -0.34, 2.04, 0.32, 0.44, 0.2, 0.28);
      t(dark, 0.7, 2.36, -0.91, 0.04, 1.38, 0.04);
      t(steel, 0, 1.65, 1.88, 0.19, 0.19, 3, cylinder).rotation.x = pi / 2;
      t(skin, 0, 1.65, 1.23, 0.34, 0.33, 1.3);
      t(dark, 0, 1.65, 3.29, 0.29, 0.29, 0.45);
      if (scout) {
        hull.scale.setScalar(0.8);
        head.scale.setScalar(0.78);
      }
    }
    for (const a of [-1, 1])
      b(0xffe7a4, a * 0.71, 0.93, 1.74, 0.24, 0.15, 0.12);
  }
  batch(hull);
  batch(head);
  return { g, hull, head };
}
function terrain(scene) {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1536;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#c4aa7c";
  ctx.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 48000; i++) {
    ctx.fillStyle = sample([
      "#66422610",
      "#fff4c411",
      "#70532b0d",
      "#ffddab15",
    ]);
    const r = random() ** 4 * 56 + 1;
    ctx.beginPath();
    ctx.ellipse(
      random() * 2048,
      random() * 1536,
      r,
      r * 0.53,
      random(),
      0,
      pi * 2,
    );
    ctx.fill();
  }
  // Tile a road-free version outside the playable sector for wide displays.
  const outskirts = document.createElement("canvas");
  outskirts.width = 1024;
  outskirts.height = 768;
  outskirts.getContext("2d").drawImage(c, 0, 0, 1024, 768);
  const dune = new T.CanvasTexture(outskirts);
  dune.colorSpace = T.SRGBColorSpace;
  dune.wrapS = dune.wrapT = T.MirroredRepeatWrapping;
  dune.repeat.set(7, 3);
  const desert = new T.Mesh(
    new T.PlaneGeometry(896, 288),
    new T.MeshStandardMaterial({ map: dune }),
  );
  desert.rotation.x = -pi / 2;
  desert.position.y = -0.05;
  scene.add(desert);
  ctx.save();
  ctx.translate(1024, 768);
  ctx.scale(16, 16);
  function road(points) {
    for (const [width, col] of [
      [5.6, "#876d5040"],
      [4.8, "#efd09c99"],
      [3.6, "#b4976e80"],
      [3, "#e6c593b0"],
      [2.65, "#bea17d"],
      [2.1, "#e1bd8f"],
    ]) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const p of points.slice(1)) ctx.lineTo(...p);
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
  }
  road([
    [-60, 10],
    [-31, 6],
    [-13, 6],
    [8, -5],
    [32, -6],
    [62, -17],
  ]);
  road([
    [-41, -40],
    [-38, -12],
    [-32, 6],
    [-14, 35],
  ]);
  road([
    [30, -38],
    [32, -6],
    [23, 17],
    [26, 40],
  ]);
  ctx.setLineDash([0.8, 0.7]);
  ctx.strokeStyle = "#f3e0a8";
  ctx.lineWidth = 0.16;
  ctx.strokeRect(-45, -28, 90, 56);
  ctx.restore();
  const pixels = ctx.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const q = random() * 18 - 9;
    for (let j = 0; j < 3; j++) pixels.data[i + j] += q;
  }
  ctx.putImageData(pixels, 0, 0);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const ground = new T.Mesh(
    new T.PlaneGeometry(128, 96),
    new T.MeshStandardMaterial({ map }),
  );
  ground.rotation.x = -pi / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const props = group(scene);
  const rock = [0xa57e58, 0x8e6548, 0xb88c62, 0x986849, 0xbe996f];
  for (let i = 0; i < 560; i++) {
    let x = random() * 120 - 60,
      z = random() * 90 - 45;
    const outer = Math.abs(x) > 48 || Math.abs(z) > 31;
    if (!outer && ((Math.abs(x) < 43 && Math.abs(z) < 23) || random() < 0.8))
      continue;
    const r = outer ? 2 + random() * 8 : 0.5 + random();
    part(
      props,
      sample(rock),
      x,
      0,
      z,
      r,
      r * (0.7 + random()),
      r,
      stone,
    ).rotation.y = random() * pi;
  }
  for (let i = 0; i < 550; i++) {
    const x = random() * 90 - 45,
      z = random() * 56 - 28;
    const r = 0.06 + random() * 0.43;
    part(props, sample(rock), x, 0.02, z, r, r * 0.45, r * 0.83, stone);
  }
  for (const [x, z] of [
    [-41, -15],
    [-40, 17],
    [-28, -16],
    [-9, -9],
    [-6, 18],
    [10, 12],
    [13, -15],
    [37, 9],
    [40, -19],
    [-17, 23],
  ]) {
    for (let i = 0; i < 15; i++) {
      const r = 0.35 + random() * 1.4;
      part(
        props,
        sample([0x878044, 0x6a743e, 0x8e8f4f]),
        x + random() * 5 - 2,
        0.12,
        z + random() * 3 - 1,
        r,
        r * 0.72,
        r,
        stone,
      );
    }
    for (let i = 0; i < 2; i++) {
      const tree = group(props, x + i * 2, 0, z + i * 1.45);
      const h = 2.5 + random() * 2;
      part(tree, 0x795639, 0, h / 2, 0, 0.25, h, 0.25, cylinder);
      for (let k = 0; k < 8; k++) {
        let a = (k * pi) / 4;
        const leaf = part(
          tree,
          sample([0x637440, 0x526238, 0x909643]),
          Math.sin(a) * 0.86,
          h,
          Math.cos(a) * 0.86,
          0.64,
          0.2,
          2.05,
          stone,
        );
        leaf.rotation.order = "YXZ";
        leaf.rotation.y = a;
        leaf.rotation.x = random() * 0.6 - 0.3;
      }
      while (tree.children.length) props.attach(tree.children[0]);
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = -39 + (i % 3) * 1.4,
      z = -13 + Math.floor(i / 3) * 1.4;
    part(props, 0x71744e, x, 0.55, z, 1.3, 1.1, 1.35);
    part(props, 0xc5b186, x, 0.56, z, 0.14, 1.15, 1.39);
  }
  for (let i = 0; i < 260; i++) {
    const x = random() * 256 - 128;
    const z = random() * 148 - 74;
    if (Math.abs(x) < 62 && Math.abs(z) < 46) continue;
    const r = 3 + random() * 12;
    part(props, sample(rock), x, 0, z, r, r * 0.75, r, stone);
  }
  batch(props);
}
export function field(root) {
  const renderer = new T.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  root.append(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 250);
  scene.background = new T.Color(0xb6b8a8);
  scene.add(new T.HemisphereLight(0xfff5e5, 0xb4a68b, 1.85));
  const sun = new T.DirectionalLight(0xffeed5, 2.4);
  sun.position.set(-33, 49, 27);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -61,
    right: 61,
    bottom: -53,
    top: 53,
    far: 160,
  });
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.0003;
  scene.add(sun);
  terrain(scene);
  const view = { x: -31, z: 5, zoom: 31 },
    ray = new T.Raycaster(),
    plane = new T.Plane(new V(0, 1, 0), 0);
  const objects = new Map(),
    fx = [];
  const width = () => root.clientWidth,
    height = () => root.clientHeight;
  function resize() {
    const h = view.zoom / 2,
      w = (h * width()) / height();
    Object.assign(camera, { left: -w, right: w, top: h, bottom: -h });
    camera.updateProjectionMatrix();
    renderer.setSize(width(), height());
  }
  resize();
  new ResizeObserver(resize).observe(root);
  function position() {
    camera.position.set(view.x, 55, view.z + 55);
    camera.lookAt(view.x, 0, view.z);
    camera.updateMatrixWorld();
  }
  function project(x, z, y = 0) {
    const v = new V(x, y, z).project(camera);
    return { x: ((1 + v.x) * width()) / 2, y: ((1 - v.y) * height()) / 2 };
  }
  function point(x, y) {
    ray.setFromCamera(
      new T.Vector2((x * 2) / width() - 1, 1 - (y * 2) / height()),
      camera,
    );
    return ray.ray.intersectPlane(plane, new V());
  }
  const overlay = document.createElement("canvas");
  overlay.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  root.append(overlay);
  const ctx = overlay.getContext("2d");
  const shell = new T.MeshBasicMaterial({ color: 0xffe6a1 });
  function spark(x, z, burst) {
    for (let i = 0; i < (burst ? 13 : 2); i++) {
      const m = new T.Mesh(stone, shell);
      scene.add(m);
      m.position.set(x, 1.5, z);
      fx.push({
        m,
        t: 0,
        burst,
        v: new V((random() - 0.5) * 6, random() * 6, (random() - 0.5) * 6),
      });
    }
  }
  function remove(o) {
    scene.remove(o.g);
    o.g.traverse((m) => {
      if (m.isInstancedMesh) m.dispose();
    });
  }
  function draw(units, selected, dt, ghost, mark, cover) {
    position();
    if (overlay.width !== width() || overlay.height !== height()) {
      overlay.width = width();
      overlay.height = height();
    }
    ctx.clearRect(0, 0, width(), height());
    for (const [id, o] of objects)
      if (!units.some((u) => u.id === id)) {
        spark(o.g.position.x, o.g.position.z, true);
        remove(o);
        objects.delete(id);
      }
    const scale = height() / view.zoom;
    function ring(x, z, r, color) {
      const p = project(x, z);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, r * scale, r * scale * 0.707, 0, 0, pi * 2);
      ctx.stroke();
    }
    for (const u of units) {
      let o = objects.get(u.id);
      if (!o) {
        o = model(scene, u.k, u.side);
        objects.set(u.id, o);
        o.shots = 0;
      }
      o.g.position.set(u.x, 0, u.z);
      o.g.scale.y = Math.max(0.12, u.progress);
      o.hull.rotation.y = u.k === 0 || u.k === 3 ? 0.32 : u.yaw;
      if (u.k === 0) o.head.rotation.y += dt * 0.8;
      else o.head.rotation.y = u.aim;
      if (o.shots !== u.shots) {
        const target = units
          .filter((v) => v.side !== u.side)
          .sort(
            (a, b) =>
              Math.hypot(a.x - u.x, a.z - u.z) -
              Math.hypot(b.x - u.x, b.z - u.z),
          )
          .find(
            (v) => Math.cos(u.aim - Math.atan2(v.x - u.x, v.z - u.z)) > 0.998,
          );
        if (target) {
          const m = new T.Mesh(box, shell);
          m.position.set(u.x, 1.65, u.z);
          m.rotation.y = u.aim;
          scene.add(m);
          fx.push({
            m,
            t: 0,
            trail: true,
            v: new V(target.x - u.x, 0, target.z - u.z).multiplyScalar(6),
          });
        }
        spark(u.x + Math.sin(u.aim) * 3.4, u.z + Math.cos(u.aim) * 3.4, false);
        o.shots = u.shots;
      }
      if (cover) continue;
      const building = u.k === 0 || u.k === 3;
      const p = project(u.x, u.z, building ? 5 : 3);
      u.screen = project(u.x, u.z, building ? 1.7 : 1);
      if (selected.has(u.id)) ring(u.x, u.z, building ? 4.75 : 2.18, "#a5fffa");
      const w = building ? 58 : 34;
      ctx.fillStyle = "#142027e0";
      ctx.fillRect(p.x - w / 2 - 2, p.y - 2, w + 4, 8);
      ctx.fillStyle =
        u.hp > 0.55 ? "#95e693" : u.hp > 0.28 ? "#ffce54" : "#fa6753";
      ctx.fillRect(p.x - w / 2, p.y, w * u.hp, 4);
      ctx.fillStyle = u.side ? "#fe4938" : "#43cfff";
      ctx.fillRect(p.x - w / 2 - 2, p.y - 5, w + 4, 3);
      if (u.progress < 1 || u.queue) {
        ctx.fillStyle = "#ffd670";
        ctx.fillRect(
          p.x - w / 2,
          p.y + 7,
          w * (u.queue ? u.work : u.progress),
          3,
        );
      }
      if (building) {
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        const text = u.k === 3 ? "FACTORY" : u.side ? "RED HQ" : "BLUE HQ";
        ctx.fillStyle = "#10202bed";
        ctx.fillRect(p.x - 31, p.y - 22, 62, 17);
        ctx.fillStyle = "#fff";
        ctx.fillText(text, p.x, p.y - 10);
      }
    }
    if (ghost) ring(ghost.x, ghost.z, 4, ghost.valid ? "#91ff9e" : "#ff5848");
    if (mark) ring(mark.x, mark.z, mark.t * 2 + 0.4, "#ffea93");
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.t += dt;
      f.m.position.addScaledVector(f.v, dt);
      f.v.y -= 12 * dt;
      const size =
        (f.burst ? 1.35 : 0.86) * (1 - f.t / (f.burst ? 0.65 : 0.18));
      if (size <= 0) {
        scene.remove(f.m);
        fx.splice(i, 1);
      } else if (f.trail) f.m.scale.set(0.11, 0.12, 1.8);
      else f.m.scale.setScalar(size);
    }
    renderer.render(scene, camera);
  }
  position();
  return {
    draw,
    point,
    view,
    resize,
    reset() {
      objects.forEach(remove);
      objects.clear();
      for (const f of fx) scene.remove(f.m);
      fx.length = 0;
    },
  };
}
