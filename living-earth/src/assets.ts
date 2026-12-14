import * as T from "three";
export const maps: Record<string, T.Texture> = {};
export const head = new T.BufferGeometry();
const asset = (path: string) => (window as any).embedded?.[path] || path;
export async function load() {
  const loader = new T.TextureLoader();
  await Promise.all(
    [
      "grass_ground",
      "grass_path_2",
      "reed_roof_04",
      "grey_roof_tiles",
      "oak_wood_planks",
      "plastered_stone_wall",
      "tree_small_02",
      "fir_tree_01",
      "pine_tree_01",
    ].map(async (name) => {
      let tex = (maps[name] = await loader.loadAsync(
        asset("./assets/" + name + ".webp"),
      ));
      tex.colorSpace = T.SRGBColorSpace;
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      tex.anisotropy = 4;
    }),
  );
  const buf = await (await fetch(asset("./assets/head.bin"))).arrayBuffer(),
    n = new Uint16Array(buf)[0];
  head.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Float32Array.from(new Int16Array(buf, 2, n * 3), (x) => x * 0.00011),
      3,
    ),
  );
  head.setIndex(new T.BufferAttribute(new Uint16Array(buf, 2 + n * 6), 1));
  head.computeVertexNormals();
}
export const mats = new Map<string, T.MeshStandardMaterial>();
export function mat(color: string, map = "") {
  const key = color + map;
  if (!mats.has(key))
    mats.set(
      key,
      new T.MeshStandardMaterial({
        color,
        map: maps[map] || null,
        roughness: 0.92,
      }),
    );
  return mats.get(key)!;
}
export const box = new T.BoxGeometry(),
  post = new T.CylinderGeometry(1, 1, 1, 12),
  ball = new T.SphereGeometry(1, 12, 9);
export function part(
  p: T.Object3D,
  g: T.BufferGeometry,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  w = 1,
  h = 1,
  d = 1,
) {
  let o = new T.Mesh(g, m);
  o.scale.set(w, h, d);
  o.position.set(x, y, z);
  p.add(o);
  o.castShadow = o.receiveShadow = true;
  return o;
}
export function batch(source: T.Group) {
  const groups = new Map<T.Material, T.BufferGeometry[]>();
  source.updateMatrixWorld();
  source.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    if (!groups.has(o.material)) groups.set(o.material, []);
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    groups.get(o.material)!.push(g);
  });
  const out = new T.Group();
  for (let [m, gs] of groups) {
    const g = new T.BufferGeometry();
    for (const k of ["position", "normal", "uv"]) {
      const array = new Float32Array(
        gs.reduce((n, v) => n + v.attributes[k].array.length, 0),
      );
      let i = 0;
      for (let v of gs) {
        array.set(v.attributes[k].array, i);
        i += v.attributes[k].array.length;
      }
      g.setAttribute(k, new T.BufferAttribute(array, k === "uv" ? 2 : 3));
    }
    part(out, g, m, 0, 0, 0);
  }
  return out;
}
