import * as T from "three";
import { box, post, mat, part, batch } from "./assets";
import type { Site } from "./construction";
const timber = mat("#765035"),
  dark = mat("#392619"),
  wood = () => mat("#c29a70", "oak_wood_planks"),
  stone = () => mat("#ffffff", "plastered_stone_wall");
export function architecture(b: Site) {
  let root = new T.Group(),
    type = b.type,
    tent = type === "Tent",
    stall = type === "Market",
    well = type === "Well",
    h = tent
      ? 0.22
      : stall || well
        ? 1.95
        : ["Tavern", "House", "Church", "Mill"].includes(type)
          ? 4.4
          : 2.55;
  function beam(
    x: number,
    y: number,
    z: number,
    w: number,
    l: number,
    d: number,
    m = timber,
  ) {
    return part(root, box, m, x, y, z, w, l, d);
  }
  function pole(
    x: number,
    y: number,
    z: number,
    len: number,
    r = 0.07,
    m = timber,
  ) {
    return part(root, post, m, x, y, z, r, len, r);
  }
  function barrel(x: number, z: number) {
    pole(x, 0.37, z, 0.8, 0.31, wood());
    for (let y of [0.1, 0.62]) pole(x, y, z, 0.055, 0.32, dark);
  }
  function fence(x: number, z: number, angle: number) {
    for (let i = -2; i <= 2; i++)
      pole(
        x + i * 1.32 * Math.cos(angle),
        0.35,
        z + i * 1.32 * Math.sin(angle),
        1.24,
      );
    for (let y of [0.38, 0.78])
      beam(x, y, z, 5.6, 0.09, 0.1).rotation.y = -angle;
  }
  const done = b.progress >= 1;
  if (type === "Road") {
    beam(0, 0, 0, 6, 0.12, 1.2, stone());
    return batch(root);
  }
  if (type === "Farm") {
    beam(0, 0.045, 0, 5.7, 0.12, 4.9, mat("#573519"));
    for (let i = 0; i < Math.ceil(b.progress * 3); i++)
      fence([0, -2.8, 2.8][i], i ? 0 : -2.5, i ? Math.PI / 2 : 0);
    if (done)
      for (let i = -8; i <= 8; i++)
        for (let j = -6; j <= 6; j++) {
          let y = 0.15 + 0.76 * b.crop;
          pole(
            i * 0.31,
            y / 2,
            j * 0.32,
            y,
            0.065,
            b.crop > 0.7 ? mat("#dbab4c") : mat("#92a03d"),
          ).rotation.z = 0.13 * Math.sin(i + j);
        }
    return batch(root);
  }
  if (well) {
    pole(0, 0.4, 0, 0.98, 0.98, stone());
    pole(0, 0.9, 0, 0.03, 0.72, dark);
  } else beam(0, 0.03, 0, 5.2, 0.44, 4.4, tent ? wood() : stone());
  if (!done)
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 3; j++)
        pole(i, 0.35 + j * 1.3, 2.4, 1.32, 0.06).visible = j <= b.progress * 4;
  if (b.progress > 0.08) {
    for (let x of [-1, 1])
      for (let z of [-1, 1])
        beam(
          x * (well ? 1 : 2.45),
          h / 2,
          z * (well ? 0.4 : 2.05),
          0.16,
          h,
          0.16,
          dark,
        );
    if (stall) {
      beam(0, 0.66, 1.88, 4.9, 1.2, 0.72, wood());
      for (let i = 0; i < 10; i++)
        pole(
          i * 0.43 - 2,
          1.35,
          1.8,
          0.22,
          0.18,
          mat(i % 2 ? "#b33b20" : "#c68c20"),
        );
    }
    if (!tent && !well && !stall && b.progress > 0.3) {
      const plaster =
        type === "Blacksmith" || type === "Church"
          ? stone()
          : [
                "Logging camp",
                "Woodcutter",
                "Sawmill",
                "Storehouse",
                "Granary",
              ].includes(type)
            ? wood()
            : mat(type === "House" ? "#efe0c4" : "#dbc9aa");
      beam(0, h / 2 + 0.08, 0, 4.91, h - 0.15, 4.09, plaster);
      for (let s of [-1, 1]) {
        for (let x of [-2.4, -1.25, 0, 1.25, 2.4])
          beam(x, h / 2, s * 2.08, 0.13, h, 0.14, dark);
        for (let y of [0.38, 2.23, h]) {
          beam(0, y, s * 2.11, 5.1, 0.16, 0.15, dark);
          beam(2.5 * s, y, 0, 0.15, 0.16, 4.26, dark);
        }
        for (let z of [-1.35, 1.35])
          beam(2.49 * s, 1.31, z, 0.11, 2.19, 0.16, dark).rotation.x =
            Math.sign(z) * 0.58;
        for (let y = 1.45; y < h; y += 2) {
          beam(2.49 * s, y, 0, 0.08, 0.99, 0.74, dark);
          for (let x of [-1.8, 1.8]) {
            beam(x, y, 2.14, 0.71, 0.95, 0.1, mat("#291e16"));
            beam(x, y, 2.23, 0.065, 0.95, 0.07);
            beam(x, y, 2.23, 0.78, 0.08, 0.07);
            beam(x, y - 0.49, 2.21, 0.88, 0.09, 0.25);
          }
        }
      }
      beam(0, 1.15, 2.18, 1.17, 2.16, 0.19, dark);
      beam(0, 1.13, 2.3, 0.92, 1.96, 0.08, wood());
      beam(0.32, 1.16, 2.36, 0.08, 0.09, 0.09, dark);
      beam(1.54, h + 1.05, -0.78, 0.71, 3.32, 0.63, stone());
      beam(1.54, h + 2.75, -0.78, 0.83, 0.18, 0.78, dark);
    }
  }
  if (b.progress > 0.67) {
    const half = well ? 1.38 : 2.89,
      rise = well ? 0.85 : stall ? 1.15 : tent ? 2.73 : 2.42,
      depth = well ? 1.9 : 5.16,
      slant = Math.hypot(half, rise);
    const roof = tent
      ? mat(b.x < 0 ? "#ecdfc4" : "#d7be96")
      : stall
        ? mat("#9f4033")
        : mat("#efe0c5", h > 3 ? "grey_roof_tiles" : "reed_roof_04");
    for (let s of [-1, 1]) {
      const a = -s * Math.atan2(rise, half);
      beam(
        (s * half) / 2,
        h + rise / 2,
        0,
        slant + 0.15,
        0.13,
        depth,
        roof,
      ).rotation.z = a;
      for (let z of [-1, 1])
        beam(
          (s * half) / 2,
          h + rise / 2,
          (z * depth) / 2,
          slant + 0.29,
          0.14,
          0.15,
          dark,
        ).rotation.z = a;
      if (tent)
        for (let z = -2; z <= 2; z += 2)
          beam(
            (s * half) / 2,
            h + rise / 2 + 0.08,
            z,
            slant + 0.2,
            0.035,
            0.065,
            timber,
          ).rotation.z = a;
    }
    beam(0, h + rise, 0, 0.18, 0.17, depth + 0.54, timber);
    if (!stall && !well)
      for (let i = 0; i < 18; i++)
        beam(
          0,
          h + (rise * (i + 0.5)) / 18,
          0,
          (tent ? 5.5 : 4.9) * (1 - i / 18),
          rise / 18 + 0.01,
          4.11,
          tent ? roof : wood(),
        );
    if (tent) {
      beam(0, 1.06, 2.07, 1.02, 1.85, 0.05, mat("#31241b"));
      for (let s of [-1, 1])
        beam(0.52 * s, 1.06, 2.13, 0.36, 2.23, 0.08, roof).rotation.z =
          s * 0.31;
    }
    if (type === "Church") {
      beam(-1.5, 4, -1, 2, 8, 2, stone());
      part(
        root,
        new T.ConeGeometry(1.85, 4, 4),
        dark,
        -1.5,
        10,
        -1,
      ).rotation.y = 0.785;
    }
  }
  if (done && !well) {
    barrel(2.1, 2.62);
    barrel(1.45, 2.66);
    if (!tent) fence(0, -2.86, 0);
    if (type === "Camp") {
      fence(-4.45, -3.28, 0);
      fence(4.45, -3.28, 0);
      for (let j = 0; j < 3; j++) {
        beam(3.14, 0.38, -1 + j * 0.83, 0.73, 0.76, 0.79, wood());
        beam(3.14, 0.44, -1 + j * 0.83, 0.78, 0.074, 0.82, dark);
      }
    }
    if (["Sawmill", "Woodcutter", "Logging camp"].includes(type)) {
      for (let k = 0; k < 9; k++)
        pole(
          2.79,
          0.25 + 0.38 * Math.floor(k / 3),
          0.45 + (k % 3) * 0.38,
          3,
          0.19,
          wood(),
        ).rotation.x = 1.57;
    }
    if (type === "Bakery" || type === "Blacksmith") {
      pole(-1.81, 0.68, 2.34, 1.4, 0.66, stone());
      beam(-1.8, 0.64, 2.96, 0.59, 0.58, 0.14, dark);
    }
    if (type === "Camp" || type === "Tavern" || (tent && b.x === -8)) {
      pole(-2.6, 2.53, 2.55, 5.3);
      beam(-2.06, 4.5, 2.55, 1.12, 1.43, 0.05, mat("#922c22"));
      beam(-2.06, 4.55, 2.59, 0.41, 0.41, 0.025, mat("#efc570")).rotation.z =
        0.785;
      beam(-2.06, 5.22, 2.55, 1.3, 0.07, 0.09);
    }
    for (let i = 0; i < 5; i++)
      pole(
        -2 + (i % 3) * 0.31,
        0.2 + Math.floor(i / 3) * 0.3,
        2.56,
        0.82,
        0.155,
        wood(),
      ).rotation.x = 1.57;
  }
  return batch(root);
}
