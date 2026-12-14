import test from "node:test";
import assert from "node:assert/strict";
import { World } from "../src/simulation.ts";
import { encode, decode } from "../src/save.ts";
import { dist } from "../src/terrain.ts";
import { route } from "../src/navigation.ts";
test("routing avoids a solid building", () => {
  let path = route({ x: -6, z: 0 }, { x: 6, z: 0 }, [{ x: 0, z: 0 }], 42);
  assert.ok(path.length > 1);
  for (let q of path) assert.ok(Math.abs(q.x) >= 3.05 || Math.abs(q.z) >= 2.6);
});
test("building reservations, delivery, and completion", () => {
  let w = new World();
  w.auto = false;
  assert.equal(w.place("Well", 0, 0), false);
  assert.ok(w.place("Well", -8, 14));
  const b = w.sites.at(-1)!;
  for (let i = 0; i < 90; i++) w.step(0.05);
  assert.equal(b.progress, 0);
  assert.ok(w.people.some((p) => p.task === "Building" && p.path.length));
  for (let i = 0; i < 2000; i++) w.step(0.05);
  assert.equal(b.progress, 1);
});
test("deterministic saves preserve trips and production", () => {
  const w = new World(7);
  for (let i = 0; i < 650; i++) w.step(0.05);
  const v = decode(encode(w));
  for (let i = 0; i < 2000; i++) {
    w.step(0.05);
    v.step(0.05);
  }
  assert.ok(encode(w) === encode(v));
});
for (let seed of [42, 71, 11])
  test("autonomous year " + seed, () => {
    const w = new World(seed);
    for (let i = 0; i < 80000; i++) {
      const p = w.people[i % w.people.length],
        prev = { x: p.x, z: p.z };
      w.step(0.05);
      assert.ok(dist(p, prev) < 0.1);
      if (i % 500 === 0) {
        assert.ok(Object.values(w.goods).every((n) => n >= 0));
        assert.ok(w.people.length);
      }
    }
    console.log(seed, w.people.length, w.sites.length, w.produced);
    for (let k of ["timber", "grain", "flour", "bread", "planks", "tools"])
      assert.ok(w.produced[k] > 0, k);
    assert.ok(w.people.length > 12);
  });
test("work cycle changes from walking to chopping to carrying", () => {
  const w = new World(42);
  const states = new Set<string>();
  for (let i = 0; i < 5000; i++) {
    w.step(0.05);
    for (const p of w.people) {
      if (p.task === "Chopping")
        states.add(p.path.length ? "walking" : "working");
      if (p.task === "Delivering" && p.bag.timber) states.add("carrying");
    }
  }
  assert.equal(states.size, 3);
  assert.ok(Object.keys(w.cut).length);
});
