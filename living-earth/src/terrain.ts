export type Point = { x: number; z: number };
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(x, b));
export function random(seed: number) {
  return () =>
    ((seed = (Math.imul(1664525, seed) + 1013904223) | 0) >>> 0) / 4294967296;
}
export function river(z: number, s: number) {
  return 28 + 8 * Math.sin(z * 0.062 + (s % 6)) + 14 * Math.sin(z * 0.022);
}
export function height(x: number, z: number, s: number) {
  let d = Math.abs(x - river(z, s)),
    r = Math.hypot(x, z),
    p = s % 13;
  let ridge =
    Math.sin(x * 0.026 + p) * Math.cos(z * 0.024) +
    0.5 * Math.sin(z * 0.062 + x * 0.032) +
    0.17 * Math.cos(x * 0.1 - z * 0.1);
  return (
    -1.2 +
    clamp((d - 5) / 5) *
      (2.35 +
        0.22 * Math.sin(x * 0.23) * Math.cos(z * 0.16) +
        0.22 * Math.sin(z * 0.11) +
        clamp((r - 20) / 85) *
          Math.min(1, d / 22) *
          (13 + 10 * ridge + clamp((r - 120) / 250) * 35))
  );
}
export function forest(x: number, z: number, s: number) {
  return (
    Math.hypot(x, z) > 18 &&
    Math.abs(x - river(z, s)) > 10 &&
    Math.sin(x * 0.093 + s) +
      Math.sin(z * 0.105) +
      Math.sin(0.156 * x - 0.053 * z) +
      0.55 * Math.sin(x * 0.38 + z * 0.32) >
      -0.6
  );
}
export function trees(s: number) {
  const rnd = random(s),
    list = [];
  for (let i = 0; i < 48000; i++) {
    const range = i < 6800 ? 125 : 1000,
      x = (rnd() * 2 - 1) * range,
      z = (rnd() * 2 - 1) * range;
    if (forest(x, z, s))
      list.push({ x, z, h: 5 + rnd() * 11, type: Math.floor(rnd() * 3) });
  }
  return list;
}
