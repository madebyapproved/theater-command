// Theater Command, Ridge Line. Original scenario rules, independent of legacy
// assets. SPDX-License-Identifier: GPL-3.0-or-later
#include <algorithm>
#include <cmath>
#ifdef __EMSCRIPTEN__
#include <emscripten/emscripten.h>
#define TC_API extern "C" EMSCRIPTEN_KEEPALIVE
#else
#define TC_API extern "C"
#endif

namespace ridge {
enum Kind { HQ, Dozer, Armor, Factory, Hauler, Scout };
constexpr int capacity = 80;
constexpr float health[] = {1600, 250, 360, 650, 210, 175};
constexpr float speed[] = {0, 4.2f, 4.7f, 0, 5, 7};
constexpr int prices[] = {0, 300, 500, 700, 0, 250};
struct Unit {
  int id, side, kind, target, queue, shots;
  float x, z, dx, dz, hp, yaw, aim, cooldown, progress, work;
  bool ordered, cargo, assault;
  bool live() const { return hp > 0; }
  bool mobile() const { return speed[kind] > 0; }
};
Unit units[capacity];
int serial, credits, result, waves;
float elapsed, wave, income;
float distance(float x, float z) { return std::sqrt(x * x + z * z); }
float dist(const Unit &a, const Unit &b) {
  return distance(a.x - b.x, a.z - b.z);
}
Unit *find(int id) {
  for (auto &u : units)
    if (u.live() && u.id == id)
      return &u;
  return nullptr;
}
Unit *spawn(int side, int kind, float x, float z) {
  for (auto &u : units)
    if (!u.live()) {
      u = {};
      u.id = ++serial;
      u.side = side;
      u.kind = kind;
      u.hp = health[kind];
      u.x = u.dx = x;
      u.z = u.dz = z;
      u.progress = 1;
      u.yaw = u.aim = side ? -1.57f : 1.57f;
      return &u;
    }
  return nullptr;
}
void move(Unit &u, float x, float z) {
  float dx = x - u.x, dz = z - u.z, d = distance(dx, dz);
  if (d < 0.15f)
    return;
  float step = (std::min)(speed[u.kind] * 0.05f, d);
  u.yaw = std::atan2(dx, dz);
  u.x += step * dx / d;
  u.z += step * dz / d;
}
bool site(float x, float z) {
  if (std::abs(x) > 42 || std::abs(z) > 25 || distance(x + 32, z - 6) > 21 ||
      distance(x + 38, z + 12) < 5)
    return false;
  for (auto &u : units)
    if (u.live() && distance(x - u.x, z - u.z) < (u.mobile() ? 4 : 8))
      return false;
  return true;
}
void update(Unit &u) {
  if (u.progress < 1)
    return;
  if (!u.mobile()) {
    if (u.queue && (u.work += 0.05f) >= 5) {
      if (auto *v = spawn(0, u.queue, u.x + 4, u.z + 3)) {
        v->ordered = true;
        v->dx = u.ordered ? u.dx : u.x + 8;
        v->dz = u.ordered ? u.dz : u.z + 3;
        u.queue = 0;
        u.work = 0;
      }
    }
    return;
  }
  if (u.kind == Hauler) {
    float x = u.cargo ? -32 : -38, z = u.cargo ? 6 : -12;
    if (distance(u.x - x, u.z - z) < (u.cargo ? 4.5f : 2.f)) {
      if (u.cargo)
        credits += 250;
      u.cargo = !u.cargo;
    } else
      move(u, x, z);
    return;
  }
  auto *target = find(u.target);
  if (u.kind == Dozer) {
    if (target && target->kind == Factory && target->progress < 1) {
      if (dist(u, *target) > 4.6f)
        move(u, target->x, target->z);
      else {
        target->progress = (std::min)(1.f, target->progress + 0.01f);
        target->hp = (std::min)(health[Factory], target->hp + 5.5f);
        if (target->progress >= 1)
          u.target = 0;
      }
      return;
    }
  } else {
    u.cooldown -= 0.05f;
    const float reach = u.kind == Scout ? 8 : 12;
    Unit *near = nullptr;
    float best = reach;
    for (auto &v : units)
      if (v.live() && v.side != u.side) {
        const float d = dist(u, v);
        if (d <= best) {
          near = &v;
          best = d;
        }
      }
    if (target && dist(u, *target) <= reach)
      near = target;
    if (near) {
      u.aim = std::atan2(near->x - u.x, near->z - u.z);
      if (u.cooldown <= 0) {
        near->hp -= u.kind == Scout ? 19 : 54;
        u.cooldown = u.kind == Scout ? 0.65f : 1.4f;
        ++u.shots;
        if (!near->live() && near->kind == HQ)
          result = near->side ? 1 : -1;
      }
      if (!u.ordered || u.assault || target)
        return;
    }
    if (target) {
      move(u, target->x, target->z);
      return;
    }
    u.target = 0;
  }
  if (u.ordered) {
    move(u, u.dx, u.dz);
    if (distance(u.x - u.dx, u.z - u.dz) < 0.4f)
      u.ordered = false;
  }
  u.aim = u.yaw;
}
void tick() {
  if (result)
    return;
  elapsed += 0.05f;
  income += 0.05f;
  if (income >= 1) {
    credits += 10;
    income -= 1;
  }
  if ((wave -= 0.05f) <= 0) {
    ++waves;
    wave = (std::max)(18, 36 - waves * 2);
    for (int i = 0; i < (std::min)(6, 1 + waves); i++) {
      if (auto *v =
              spawn(1, (i + waves) % 3 == 0 ? Scout : Armor, 27, -9 + i * 3))
        v->target = 1;
    }
  }
  for (auto &u : units)
    if (u.live()) {
      update(u);
      if (result)
        return;
      if (!u.mobile())
        continue;
      // Keep mobile silhouettes apart and steer around building footprints.
      for (auto &v : units)
        if (v.live() && &u != &v) {
          float d = dist(u, v), r = v.mobile() ? 2.65f : 4.1f;
          if (d >= r)
            continue;
          float dx = d > 0.001f ? (u.x - v.x) / d : 1,
                dz = d > 0.001f ? (u.z - v.z) / d : 0;
          float push = (r - d) * (v.mobile() ? 0.38f : 1.f);
          u.x += push * dx;
          u.z += push * dz;
          if (!v.mobile() && (u.ordered || u.target)) {
            u.x -= dz * 0.14f;
            u.z += dx * 0.14f;
          }
        }
      u.x = std::clamp(u.x, -44.f, 44.f);
      u.z = std::clamp(u.z, -27.f, 27.f);
    }
}
} // namespace ridge
TC_API void tc_begin() {
  using namespace ridge;
  for (auto &u : units)
    u = {};
  serial = result = waves = 0;
  elapsed = income = 0;
  wave = 38;
  credits = 1700;
  spawn(0, HQ, -32, 6);
  spawn(1, HQ, 32, -6);
  spawn(0, Dozer, -25, 10);
  spawn(0, Armor, -21, 2);
  spawn(0, Armor, -22, -2);
  spawn(0, Hauler, -36, 1);
  spawn(1, Armor, 23, -9);
  spawn(1, Armor, 24, -2);
  spawn(1, Scout, 17, 1);
}
TC_API void tc_tick() { ridge::tick(); }
// Commands: 0 move/rally, 1 focus or resume construction, 2 build, 3 train,
// 4 halt, 5 attack-move, 6 check placement. Positive return means accepted.
TC_API int tc_order(int id, int cmd, float x, float z, int arg) {
  using namespace ridge;
  auto *u = find(id);
  if (result || !u || u->side || u->kind == Hauler || u->progress < 1 ||
      !std::isfinite(x) || !std::isfinite(z))
    return 0;
  if (cmd == 2 || cmd == 6) {
    if (u->kind != Dozer || !site(x, z) || credits < prices[Factory])
      return 0;
    if (cmd == 6)
      return 1;
    auto *v = spawn(0, Factory, x, z);
    if (!v)
      return 0;
    v->progress = 0;
    v->hp = 100;
    u->target = v->id;
    u->ordered = false;
    credits -= prices[Factory];
    return v->id;
  }
  if (cmd == 3) {
    if (u->queue ||
        !(u->kind == HQ
              ? arg == Dozer
              : u->kind == Factory && (arg == Scout || arg == Armor)) ||
        credits < prices[arg])
      return 0;
    u->queue = arg;
    credits -= prices[arg];
    return 1;
  }
  if (cmd == 1) {
    auto *v = find(arg);
    if (!u->mobile() || !v ||
        (u->kind == Dozer ? v->side || v->kind != Factory || v->progress >= 1
                          : !v->side))
      return 0;
    u->target = arg;
    u->ordered = false;
    return 1;
  }
  if (cmd != 0 && cmd != 4 && cmd != 5)
    return 0;
  u->target = 0;
  u->ordered = cmd != 4;
  u->assault = cmd == 5;
  u->dx = std::clamp(x, -44.f, 44.f);
  u->dz = std::clamp(z, -27.f, 27.f);
  return 1;
}
// Flat float snapshot, stable across wasm and native test builds.
TC_API const float *tc_state() {
  using namespace ridge;
  static float data[6 + 16 * capacity];
  data[0] = credits;
  data[1] = elapsed;
  data[2] = wave;
  data[3] = result;
  data[4] = waves;
  int n = 0;
  for (auto &u : units)
    if (u.live()) {
      float *s = data + 6 + 16 * n++;
      s[0] = u.id;
      s[1] = u.side;
      s[2] = u.kind;
      s[3] = u.x;
      s[4] = u.z;
      s[5] = u.hp / health[u.kind];
      s[6] = u.yaw;
      s[7] = u.aim;
      s[8] = u.shots;
      s[9] = u.progress;
      s[10] = u.queue;
      s[11] = u.work / 5;
      s[12] = u.ordered;
      s[13] = u.dx;
      s[14] = u.dz;
      s[15] = u.target;
    }
  data[5] = n;
  return data;
}
