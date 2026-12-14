import type { Point } from "./terrain.ts";
import type { Goods } from "./economy.ts";
const names =
  "Edwin Agnes Oswin Matilda Hugh Edith Alaric Elinor Thomas Alice Roland Joan Henry Anne Godwin Mabel Martin Rose".split(
    " ",
  );
export function citizen(id: number, home: number, age: number) {
  return {
    id,
    name:
      names[id % names.length] +
      " " +
      ["Reeve", "Brook", "Ash", "Miller", "Hill", "Fox", "Stone", "Marsh"][
        Math.floor(id / 2) % 8
      ],
    home,
    age,
    health: 100,
    hunger: 10 + (id % 15),
    energy: 95,
    joy: 75,
    skills: {} as Goods,
    x: Math.sin(id * 2.4) * (0.9 + id * 0.52),
    z: 5.4 + Math.cos(id * 2.4) * (0.9 + id * 0.3),
    angle: id * 2.4 + 3.14,
    walk: 0,
    path: [] as Point[],
    task: "Idle",
    job: "Settler",
    work: -1,
    wait: 0,
    bag: {} as Goods,
    output: {} as Goods,
    node: -1,
  };
}
export type Person = ReturnType<typeof citizen>;
