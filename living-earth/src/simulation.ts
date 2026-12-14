import { type Point, trees, clamp, dist, river, random } from "./terrain.ts";
import { type Goods, recipes, stock, add, sum, has } from "./economy.ts";
import { type Person, citizen } from "./citizens.ts";
import { building, door, solid } from "./construction.ts";
import { route } from "./navigation.ts";
const depot = { x: 0, z: 1 },
  day = 240;
const plan = [
  "Logging camp",
  "Well",
  "Farm",
  "Woodcutter",
  "Sawmill",
  "House",
  "Mill",
  "Bakery",
  "Granary",
  "Hunting lodge",
  "Storehouse",
  "Workshop",
  "Blacksmith",
  "Market",
  "Tavern",
  "Church",
];
export class World {
  time = 81;
  auto = true;
  produced: Goods = {};
  used: Goods = {};
  goods = { ...stock };
  logs = ["The settlers have arrived."];
  trails: Goods = {};
  next = 12;
  cut: Goods = {};
  sites = [
    building("Tent", -8, 0),
    building("Tent", -3, -7),
    building("Tent", 5, -7),
    building("Tent", 9, 1),
    building("Camp", 0, -1.8),
  ];
  people = Array.from({ length: 12 }, (_, i) =>
    citizen(i, Math.floor(i / 3), 18 + i * 1.4),
  );
  woods: ReturnType<typeof trees>;
  near: number[];
  blocks: Point[] = [];
  seed: number;
  constructor(seed = 42) {
    this.seed = seed;
    this.woods = trees(seed);
    this.near = this.woods
      .map((_, i) => i)
      .filter(
        (i) =>
          dist(depot, this.woods[i]) < 140 &&
          this.woods[i].x < river(this.woods[i].z, seed) - 8,
      )
      .sort((a, b) => dist(this.woods[a], depot) - dist(this.woods[b], depot));
    this.refresh();
  }
  refresh() {
    this.blocks = this.sites.filter(solid);
  }
  get season() {
    return Math.floor(this.time / day / 4) % 4;
  }
  get hour() {
    return ((this.time / day) * 24) % 24;
  }
  get weather() {
    let n = random(this.seed * 391 + Math.floor(this.time / 130) * 9781)();
    return n < 0.14 ? "Rain" : n < 0.25 ? "Mist" : "Clear";
  }
  get capacity() {
    return (
      260 +
      this.sites.filter(
        (b) => ["Granary", "Storehouse"].includes(b.type) && b.progress >= 1,
      ).length *
        150
    );
  }
  get beds() {
    return this.sites.reduce(
      (n, b) =>
        n +
        (b.progress < 1
          ? 0
          : b.type === "House"
            ? 6
            : b.type === "Tent"
              ? 3
              : 0),
      0,
    );
  }
  get food() {
    return this.goods.berries + this.goods.bread + this.goods.meat;
  }
  note(m: string) {
    this.logs.unshift(m);
    this.logs.length = Math.min(this.logs.length, 25);
  }
  valid(type: string, x: number, z: number) {
    return (
      Math.hypot(x, z) > 5 &&
      Math.hypot(x + 15, z + 9) > 5 &&
      Math.hypot(x + 14, z - 9) > 5 &&
      Math.hypot(x, z) < 125 &&
      x < river(z, this.seed) - 11 &&
      this.sites.every(
        (b) =>
          Math.abs(x - b.x) >=
            (b.type === "Road" || type === "Road" ? 3.5 : 7) ||
          Math.abs(z - b.z) >= (b.type === "Road" || type === "Road" ? 3 : 7),
      ) &&
      (!solid(building(type, x, z)) ||
        this.people.every((p) =>
          [p, ...p.path].every(
            (q) => Math.abs(q.x - x) > 3.2 || Math.abs(q.z - z) > 2.7,
          ),
        ))
    );
  }
  place(type: string, x: number, z: number) {
    if (!this.valid(type, x, z)) return false;
    this.sites.push(building(type, x, z, false));
    this.refresh();
    for (const p of this.people)
      if (p.path.length) {
        const path = route(p, p.path.at(-1)!, this.blocks, this.seed);
        if (path.length) p.path = path;
      }
    this.note(type + " construction ordered");
    return true;
  }
  govern() {
    if (
      !this.people.length ||
      !this.auto ||
      this.sites.some((b) => b.progress < 1)
    )
      return;
    let type = plan.find((t) => !this.sites.some((b) => b.type === t));
    if (
      !type &&
      this.food < 12 &&
      this.people.length > 20 &&
      this.sites.filter((b) => b.type === "Farm").length <
        Math.ceil(this.people.length / 18)
    )
      type = "Farm";
    if (
      !type &&
      this.beds <= this.people.length &&
      this.food > 18 &&
      this.people.length < 200
    )
      type = "House";
    if (!type) return;
    for (let i = 1; i < 800; i++) {
      const a = i * 2.4 + this.seed,
        r = 8 + Math.sqrt(i) * 4.3;
      if (
        this.place(
          type,
          Math.round(Math.cos(a) * r),
          Math.round(Math.sin(a) * r),
        )
      )
        break;
    }
  }
  consume(g: Goods) {
    add(this.goods, g, -1);
    add(this.used, g);
  }
  choose(p: Person) {
    let g = this.goods;
    const go = (task: string, to: Point, t: number) => {
      if (to === depot)
        to = {
          x: ((p.id % 6) - 2.5) * 0.58,
          z: 1.1 + Math.floor((p.id % 18) / 6) * 0.39,
        };
      else if (
        task === "Sleeping" ||
        task === "Building" ||
        (task === "Talking" && to.z > 4)
      ) {
        const pos = { x: to.x + ((p.id % 4) - 1.5) * 0.83, z: to.z };
        if (
          pos.x < river(pos.z, this.seed) - 6 &&
          !this.blocks.some(
            (b) => Math.abs(b.x - pos.x) < 3.1 && Math.abs(b.z - pos.z) < 2.7,
          )
        )
          to = pos;
      }

      let path = route(p, to, this.blocks, this.seed);
      if (!path.length) return false;
      p.path = path;
      p.task = task;
      p.wait = t;
      return true;
    };
    if (p.task === "Sleeping" && (this.hour >= 21 || this.hour < 5)) {
      p.wait = 2;
      return;
    }
    if (sum(p.bag) && p.task !== "Delivering") {
      go("Delivering", depot, 0.6);
      return;
    }
    p.work = -1;
    p.node = -1;
    p.task = "Idle";
    if (this.hour >= 21 || this.hour < 5) {
      go("Sleeping", door(this.sites[p.home]), 3);
      return;
    }
    if (dist(p, depot) > 1.8) {
      go("Returning", depot, 0.1);
      return;
    }
    if (p.hunger > 32 && this.food) {
      const k = g.bread ? "bread" : g.meat ? "meat" : "berries";
      this.consume({ [k]: 1 });
      go("Eating", depot, 3);
      return;
    }
    if (p.age < 14) {
      go("Playing", door(this.sites[p.home]), 10);
      return;
    }
    const active = (t: string) =>
      this.people.filter((q) => q.task === t).length;
    function work(
      t: string,
      to: Point,
      out: Goods,
      duration: number,
      job: string,
    ) {
      if (!go(t, to, duration)) return false;
      p.job = job;
      p.output = out;
      p.wait *= g.tools ? 1 : 1.5;
      p.wait /= 1 + Math.min(0.5, (p.skills[job] || 0) / 80);
      return true;
    }
    const water = () =>
      work(
        "Fetching water",
        { x: river(4, this.seed) - 6.5, z: 4 },
        { water: 7 },
        3,
        "Water carrier",
      );
    const forage = () =>
      work(
        "Gathering",
        { x: -14, z: 7 + (p.id % 4) },
        { berries: this.season === 3 ? 1 : 5 },
        5,
        "Forager",
      );
    if (
      g.water < 6 &&
      !active("Fetching water") &&
      !active("Drawing water") &&
      water()
    )
      return;
    if (
      this.food < 18 &&
      active("Gathering") < (this.food < 5 ? 4 : 2) &&
      forage()
    )
      return;
    for (const [i, b] of this.sites.entries()) {
      if (b.progress >= 1) continue;
      const key = Object.keys(b.need).find((k) => b.need[k] > 0 && g[k] > 0);
      if (key && active("Building") < 4 && go("Building", door(b), 6)) {
        p.work = i;
        p.job = "Builder";
        p.bag = { [key]: 1 };
        this.consume(p.bag);
        b.need[key]--;
        return;
      }
    }
    const gather = () => {
      for (const i of this.near) {
        if (
          this.cut[i] ||
          this.people.some((q) => q.node === i) ||
          this.sites.some((b) => dist(b, this.woods[i]) < 5)
        )
          continue;
        if (
          work(
            "Chopping",
            this.woods[i],
            {
              timber: this.sites.some(
                (b) => b.type === "Logging camp" && b.progress >= 1,
              )
                ? 4
                : 2,
            },
            9,
            "Lumberjack",
          )
        ) {
          p.node = i;
          p.work = this.sites.findIndex((b) => b.type === "Logging camp");
          return true;
        }
      }
      return false;
    };
    if (g.timber < 9 && active("Chopping") < 2 && gather()) return;
    if (
      g.stone < 8 &&
      !active("Quarrying") &&
      work("Quarrying", { x: -15, z: -9 }, { stone: 5, iron: 2 }, 7, "Mason")
    )
      return;
    for (const [i, b] of this.sites.entries()) {
      const recipe = recipes[b.type];
      if (
        !recipe ||
        b.progress < 1 ||
        b.type === "Logging camp" ||
        this.people.some((q) => q.work === i)
      )
        continue;
      const [input, out, t] = recipe;
      if (
        b.type === "Farm" &&
        b.crop === 0 &&
        this.season !== 3 &&
        has(g, input)
      ) {
        if (work("Sowing", door(b), {}, 6, "Farmer")) {
          p.work = i;
          return;
        }
      }
      if (
        !has(g, input) ||
        (b.type === "Farm" && b.crop < 1) ||
        Object.keys(out).some(
          (k) =>
            g[k] >
              (
                {
                  water: 30,
                  bread: 35,
                  meat: 15,
                  clothing: 5,
                  tools: 6,
                } as Goods
              )[k] || g[k] >= 22,
        ) ||
        (!sum(out) && this.food < 15)
      )
        continue;
      if (
        work(
          t,
          door(b),
          out,
          8,
          b.type === "Farm" ? "Farmer" : b.type + " worker",
        )
      ) {
        this.consume(input);
        p.bag = { ...input };
        p.work = i;
        return;
      }
    }
    if (this.food < 32 && active("Gathering") < 2 && forage()) return;
    if (g.timber < 19 && !active("Chopping") && gather()) return;
    const market = this.sites.find(
      (b) => b.type === "Market" && b.progress === 1,
    );
    go(
      "Talking",
      market ? door(market) : { x: (p.id % 7) - 3, z: 3 + (p.id % 3) },
      6,
    );
  }
  step(dt: number) {
    const old = this.time;
    this.time += dt;
    if (Math.floor(old / 4) !== Math.floor(this.time / 4)) this.govern();
    if (Math.floor(old / day) !== Math.floor(this.time / day)) {
      const heat = this.season === 3 ? Math.ceil(this.people.length / 3) : 1;
      let cold = this.goods.firewood < heat;
      this.consume({ firewood: Math.min(heat, this.goods.firewood) });
      for (const p of this.people) {
        p.age += 1 / 16;
        if (cold && this.season === 3) p.health -= 14;
        if (p.age >= 66 + (p.id % 16)) p.health = 0;
      }
      if (
        this.beds > this.people.length &&
        this.food >= 14 &&
        this.people.length >= 2
      ) {
        const h = this.sites.findIndex(
          (b, i) =>
            b.progress === 1 &&
            b.type === "House" &&
            this.people.filter((p) => p.home === i).length < 6,
        );
        if (h >= 0) {
          const p = citizen(this.next++, h, 0);
          Object.assign(p, door(this.sites[h]));
          this.people.push(p);
          this.note(p.name + " was born");
        }
      }
      if (cold) this.note("Firewood shortage");
    }
    for (const b of this.sites)
      if (
        b.type === "Farm" &&
        b.progress >= 1 &&
        b.crop > 0 &&
        this.season !== 3
      )
        b.crop = clamp(b.crop + dt / (this.weather === "Rain" ? 35 : 60));
    for (const p of this.people) {
      p.hunger = clamp(p.hunger + dt * 0.32, 0, 100);
      p.energy = clamp(
        p.energy + (p.task === "Sleeping" ? 1.6 : -0.38) * dt,
        0,
        100,
      );
      p.joy = clamp(
        98 -
          p.hunger * 0.6 -
          (100 - p.energy) * 0.25 +
          (this.goods.clothing ? 5 : 0),
        0,
        100,
      );
      p.health = clamp(
        p.health +
          (p.health === 0
            ? 0
            : p.hunger >= 99 || !this.goods.water
              ? -0.38
              : 0.06) *
            dt,
        0,
        100,
      );
      if (!p.health) {
        this.note(p.name + " has died");
        if (p.task === "Building") add(this.sites[p.work].need, p.bag);
        continue;
      }
      if (p.path.length) {
        const q = p.path[0],
          d = dist(p, q),
          key = Math.round(p.x) + "," + Math.round(p.z);
        const l = Math.min(
          d,
          dt *
            (p.energy < 15 ? 0.95 : 1.55) *
            (this.trails[key] >= 30 ? 1.23 : 1),
        );
        if (d) {
          p.angle = Math.atan2(q.x - p.x, q.z - p.z);
          p.x += Math.sin(p.angle) * l;
          p.z += Math.cos(p.angle) * l;
          p.walk += l;
          this.trails[key] = Math.min(60, (this.trails[key] || 0) + l);
        }
        if (l >= d) p.path.shift();
        continue;
      }
      if ((p.wait -= dt) > 0) continue;
      if (p.task === "Building") {
        let b = this.sites[p.work];
        b.progress = Math.min(1, b.progress + 1 / b.units + 0.000001);
        p.bag = {};
        if (b.progress === 1) {
          this.note(b.type + " completed");
          if (b.type === "Road")
            for (let i = -3; i <= 3; i++) this.trails[b.x + i + "," + b.z] = 60;
        }
      } else if (p.task === "Sowing") {
        this.sites[p.work].crop = 0.01;
        add(p.skills, { Farmer: 1 });
      } else if (p.task === "Delivering") {
        for (const k in p.bag) {
          let n = Math.min(
            p.bag[k],
            Math.max(0, this.capacity - sum(this.goods)),
          );
          this.goods[k] += n;
          add(this.produced, { [k]: n });
        }
        p.bag = {};
      } else if (p.task === "Eating") {
        p.hunger = 0;
        if (this.goods.water) this.consume({ water: 1 });
      } else if (sum(p.output)) {
        if (p.node >= 0) this.cut[p.node] = 1;
        if (p.task === "Harvesting") this.sites[p.work].crop = 0;
        p.bag = p.output;
        p.output = {};
        add(p.skills, { [p.job]: 1 });
        if (this.goods.tools && sum(p.skills) % 12 === 0)
          this.consume({ tools: 1 });
      }
      this.choose(p);
    }
    this.people = this.people.filter((p) => p.health > 0);
  }
}
