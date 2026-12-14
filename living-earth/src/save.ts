import { World } from "./simulation.ts";
export function encode(w: World) {
  const { woods, near, blocks, ...state } = w;
  return JSON.stringify(state);
}
export function decode(data: string) {
  const state = JSON.parse(data),
    w = Object.assign(new World(state.seed), state);
  w.refresh();
  return w as World;
}
export function save(w: World) {
  try {
    localStorage.earth = encode(w);
    return true;
  } catch {
    return false;
  }
}
export function start() {
  try {
    if (localStorage.earth) return decode(localStorage.earth);
  } catch {}
  return new World();
}
