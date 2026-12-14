import { costs, sum } from "./economy.ts";
export function building(type: string, x: number, z: number, ready = true) {
  return {
    type,
    x,
    z,
    progress: ready ? 1 : 0,
    need: ready ? {} : { ...costs[type] },
    units: sum(costs[type] || {}),
    crop: 0,
  };
}
export type Site = ReturnType<typeof building>;
export const solid = (b: Site) => !["Road", "Well", "Market"].includes(b.type);
export const door = (b: Site) => ({ x: b.x, z: b.z + (solid(b) ? 3.25 : 1.3) });
