import { river, dist, type Point } from "./terrain.ts";
export function route(from: Point, to: Point, blocks: Point[], seed: number) {
  const free = (x: number, z: number) =>
    x < river(z, seed) - 6 &&
    !blocks.some((b) => Math.abs(x - b.x) < 3.05 && Math.abs(z - b.z) < 2.6);
  function direct(a: Point, b: Point) {
    const n = Math.ceil(dist(a, b) * 3);
    for (let i = 1; i <= n; i++)
      if (!free(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n))
        return false;
    return true;
  }
  if (!free(to.x, to.z)) return [];
  if (direct(from, to)) return [to];
  type Node = Point & { parent?: Node; cost: number };
  const open: Node[] = [
      { x: Math.round(from.x), z: Math.round(from.z), cost: 0 },
    ],
    seen = new Set<number>();
  for (let i = 0; i < 4000 && open.length; i++) {
    let p = open.pop()!;
    if (direct(p, to)) {
      const path = [to];
      while (p.parent) {
        path.unshift({ x: p.x, z: p.z });
        p = p.parent;
      }
      return path;
    }
    for (const [u, v] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const x = p.x + u,
        z = p.z + v,
        key = x * 5000 + z;
      if (seen.has(key) || !free(x, z)) continue;
      seen.add(key);
      open.push({ x, z, parent: p, cost: dist({ x, z }, to) });
    }
    open.sort((a, b) => b.cost - a.cost);
  }
  return [];
}
