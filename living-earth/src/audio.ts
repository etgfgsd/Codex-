import type { World } from "./simulation";
import { dist, type Point, river } from "./terrain";
export class Sound {
  ctx?: AudioContext;
  wind?: GainNode;
  last = 0;
  on = false;
  toggle() {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext()),
        buf = c.createBuffer(1, c.sampleRate * 5, c.sampleRate);
      let a = buf.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource(),
        filter = c.createBiquadFilter();
      src.buffer = buf;
      src.loop = true;
      filter.frequency.value = 870;
      this.wind = c.createGain();
      this.wind.gain.value = 0.04;
      src.connect(filter).connect(this.wind).connect(c.destination);
      src.start();
    }
    this.on = !this.on;
    if (this.on) this.ctx.resume();
    else this.ctx.suspend();
  }
  update(w: World, at: Point) {
    const c = this.ctx;
    if (!c || !this.on || c.currentTime < this.last) return;
    this.wind!.gain.value =
      w.weather === "Rain"
        ? 0.14
        : 0.027 + 0.055 / (1 + Math.abs(at.x - river(at.z, w.seed)) * 0.15);
    this.last = c.currentTime + 0.23 + Math.random() * 0.42;
    const p = w.people.find(
      (p) =>
        dist(at, p) < 11 &&
        !p.path.length &&
        ["Building", "Chopping", "Harvesting", "Talking"].includes(p.task),
    );
    const bird = Math.random() < 0.19 && w.hour > 5 && w.hour < 19;
    if (!p && !bird && !w.people.some((p) => p.path.length && dist(at, p) < 6))
      return;
    const f = bird
      ? 2450 + Math.random() * 1200
      : p?.task === "Building"
        ? 580
        : p?.task === "Talking"
          ? 185
          : 116;
    const o = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime;
    o.frequency.value = f;
    o.frequency.exponentialRampToValueAtTime(
      f * (bird ? 1.38 : 0.41),
      t + 0.13,
    );
    g.gain.value = bird ? 0.013 : 0.042;
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(t + 0.2);
  }
}
