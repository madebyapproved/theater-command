// SPDX-License-Identifier: GPL-3.0-or-later
#include "../src/theater_ridge.cpp"
#include <cassert>
#include <cstdio>
int main() {
  using namespace ridge;
  tc_begin();
  assert(tc_state()[5] == 9 && credits == 1700);
  assert(!tc_order(2, 0, 0, 0, 0));
  assert(!tc_order(3, 2, -32, 6, 0) && !tc_order(3, 2, 35, 0, 0));
  int f = tc_order(3, 2, -16, 10, 0);
  assert(f && credits == 1000 && !tc_order(f, 3, 0, 0, Armor));
  for (int i = 0; i < 170; i++)
    tc_tick();
  assert(find(f)->progress == 1 && credits >= 1300);
  assert(tc_order(f, 3, 0, 0, Armor) && !tc_order(f, 3, 0, 0, Scout));
  for (int i = 0; i < 110; i++)
    tc_tick();
  assert(tc_order(f, 3, 0, 0, Armor));
  for (int i = 0; i < 110; i++)
    tc_tick();
  assert(tc_state()[5] == 12);
  for (auto &v : units)
    if (!v.side && v.kind == Armor)
      assert(tc_order(v.id, 1, 0, 0, 2));
  for (int i = 0; i < 3600 && !result; i++)
    tc_tick();
  printf("Offense %d at %.1fs\n", result, elapsed);
  assert(result == 1);
  tc_begin();
  for (int i = 0; i < 7200 && !result; i++)
    tc_tick();
  printf("Idle %d at %.1fs\n", result, elapsed);
  assert(result == -1);
  tc_begin();
  assert(tc_state()[3] == 0 && serial == 9);
}
