import * as T from "three";
import { head, box, ball, post, part, mat } from "./assets";
import { height, dist } from "./terrain";
import type { Person } from "./citizens";
import type { World } from "./simulation";
import { sum } from "./economy";
const tunic = new T.CylinderGeometry(0.17, 0.237, 0.62, 16),
  skirt = new T.CylinderGeometry(0.17, 0.32, 0.83, 16);
const leather = mat("#482c1b");
function bone(root: T.Object3D, x: number, y: number, z: number) {
  const b = new T.Bone();
  b.position.set(x, y, z);
  root.add(b);
  return b;
}
function rig(p: Person) {
  const n = p.id,
    root = new T.Group(),
    hip = bone(root, 0, 0.92, 0),
    spine = bone(hip, 0, 0, 0),
    neck = bone(spine, 0, 0.705, 0.005);
  const skin = mat(["#ce936b", "#eab792", "#b87a55"][n % 3]),
    hair = mat(["#452b1a", "#794326", "#342719", "#ad7747"][n % 4]),
    cloth = mat(
      ["#834335", "#617264", "#bd8a42", "#906344", "#405061", "#824a41"][n % 6],
    ),
    linen = mat("#e6d6b9");
  const face = bone(neck, 0, 0, 0);
  face.name = "close";
  part(face, head, skin, 0, 0, 0, 1 + (n % 3) * 0.05, 1, 1);
  part(neck, ball, hair, 0, 0.058, -0.022, 0.107, 0.101, 0.111);
  part(neck, post, skin, 0, -0.13, 0, 0.056, 0.135, 0.056);
  for (let s of [-1, 1]) {
    part(
      face,
      ball,
      mat("#332219"),
      s * 0.034,
      -0.004,
      0.097,
      0.009,
      0.004,
      0.005,
    );
    part(face, ball, hair, s * 0.034, 0.012, 0.101, 0.019, 0.004, 0.006);
    part(face, ball, hair, s * 0.079, 0.009, -0.042, 0.035, 0.092, 0.065);
  }
  part(face, ball, mat("#874b39"), 0, -0.053, 0.116, 0.02, 0.003, 0.004);
  if (n % 2) part(neck, ball, hair, 0, -0.012, -0.097, 0.078, 0.125, 0.072);
  if (n % 4 === 0)
    part(face, ball, hair, 0, -0.095, 0.064, 0.079, 0.063, 0.059);
  if (n % 3 !== 1) {
    part(
      neck,
      ball,
      n % 2 ? linen : cloth,
      0,
      0.087,
      -0.01,
      0.123,
      0.091,
      0.131,
    );
    part(
      neck,
      post,
      n % 2 ? linen : leather,
      0,
      0.066,
      0,
      n % 2 ? 0.121 : 0.194,
      0.023,
      n % 2 ? 0.121 : 0.194,
    );
  }
  part(spine, tunic, cloth, 0, 0.176, 0, 1, 1, 0.72);
  part(spine, ball, n % 3 ? cloth : linen, 0, 0.397, 0, 0.229, 0.179, 0.149);
  for (let s of [-1, 1]) {
    part(
      spine,
      box,
      cloth,
      0.073 * s,
      0.491,
      0.099,
      0.056,
      0.188,
      0.042,
    ).rotation.z = -s * 0.71;
    part(
      spine,
      box,
      leather,
      0.042 * s,
      0.36,
      0.145,
      0.008,
      0.125,
      0.009,
    ).rotation.z = s * 0.21;
  }
  part(spine, post, leather, 0, 0.155, 0, 0.216, 0.074, 0.16);
  part(spine, box, mat("#bb9353"), 0, 0.154, 0.16, 0.067, 0.052, 0.02);
  if (n % 2) {
    part(hip, skirt, cloth, 0, -0.274, 0, 1, 1, 0.86);
    part(hip, box, linen, 0, -0.175, 0.195, 0.32, 0.63, 0.025).rotation.x =
      -0.18;
  }
  const cloak = part(
    spine,
    ball,
    mat("#59453b"),
    0,
    0.24,
    -0.154,
    0.252,
    0.46,
    0.096,
  );
  const limbs = [-1, 1].map((s) => {
    const thigh = bone(hip, s * 0.109, 0, 0),
      shin = bone(thigh, 0, -0.433, 0),
      arm = bone(spine, s * 0.21, 0.443, 0),
      elbow = bone(arm, 0, -0.29, 0);
    part(thigh, ball, mat("#574534"), 0, -0.197, 0, 0.105, 0.29, 0.11);
    part(shin, post, leather, 0, -0.193, 0, 0.078, 0.409, 0.082);
    part(shin, ball, leather, 0, -0.418, 0.051, 0.085, 0.071, 0.154);
    part(arm, ball, linen, 0, -0.124, 0, 0.074, 0.207, 0.079);
    part(elbow, post, cloth, 0, -0.103, 0, 0.06, 0.24, 0.064);
    part(elbow, ball, skin, 0, -0.26, 0, 0.051, 0.093, 0.055);
    return { s, thigh, shin, arm, elbow };
  });
  const tool = bone(limbs[1].elbow, 0, -0.26, 0);
  part(tool, post, leather, 0, 0, 0.18, 0.023, 0.72, 0.023).rotation.x = 1.57;
  part(tool, box, mat("#525154"), 0, 0, 0.48, 0.09, 0.2, 0.13);
  const log = part(spine, post, leather, 0, 0.23, 0.31, 0.115, 1.34, 0.115);
  log.rotation.z = 1.57;
  const bag = part(
    spine,
    ball,
    mat("#ae9265"),
    0,
    0.22,
    0.31,
    0.255,
    0.25,
    0.21,
  );
  let gait = 0,
    action = 0,
    previous = -1;
  return (t: number, w: World, d: number) => {
    const move = p.path.length > 0,
      sleep = !move && p.task === "Sleeping",
      carry = sum(p.bag) > 0 && move,
      work =
        !move &&
        [
          "Building",
          "Chopping",
          "Splitting",
          "Quarrying",
          "Sowing",
          "Harvesting",
          "Forging",
          "Sawing",
          "Gathering",
        ].includes(p.task);
    const blend =
      previous < 0 ? 1 : 1 - Math.exp(-Math.max(0, t - previous) * 12);
    previous = t;
    gait += ((move ? 1 : 0) - gait) * blend;
    action += ((work ? 1 : 0) - action) * blend;
    const phase = p.walk * 4.44,
      a = Math.sin(phase) * gait,
      swing = Math.sin(t * 5 + n);
    root.position.set(p.x, height(p.x, p.z, w.seed), p.z);
    root.rotation.y = p.angle;
    root.scale.setScalar(
      (0.95 + (n % 5) * 0.026) * Math.min(1, 0.47 + p.age * 0.04),
    );
    hip.position.y = sleep ? 0.19 : 0.912 - 0.062 * Math.abs(a);
    hip.rotation.x = sleep ? 1.57 : 0;
    spine.rotation.x =
      0.025 + 0.02 * Math.sin(t * 2 + n) + action * (0.31 + 0.27 * swing);
    neck.rotation.y = 0.18 * Math.sin(t * 1.8 + n) * (1 - gait);
    face.visible = d < 24;
    cloak.visible = w.season === 3;
    tool.visible = work;
    log.visible = carry && !!p.bag.timber;
    bag.visible = carry && !log.visible;
    for (let { s, thigh, shin, arm, elbow } of limbs) {
      thigh.rotation.x = -s * a * 0.48;
      shin.rotation.x = -Math.max(0, s * Math.cos(phase)) * 0.61 * gait;
      arm.rotation.z = s * 0.098;
      arm.rotation.x = carry
        ? 0.81
        : s * a * 0.38 +
          0.06 +
          action * (1.31 - 0.8 * swing) +
          (p.task === "Eating" ? 0.9 : 0) +
          (p.task === "Talking" ? 0.24 * swing : 0);
      elbow.rotation.x = carry
        ? 0.81
        : p.task === "Eating"
          ? 1.7
          : 0.24 + action * 0.66;
    }
    root.updateMatrixWorld();
    return root;
  };
}
// One draw per geometry across all villagers. Bone transforms are evaluated on the CPU.
export function population(scene: T.Scene) {
  const rigs = new Map<Person, ReturnType<typeof rig>>(),
    pools = new Map<T.BufferGeometry, T.InstancedMesh>();
  return (w: World, eye: T.Vector3) => {
    for (let m of pools.values()) m.count = 0;
    for (const key of rigs.keys()) if (!key.health) rigs.delete(key);
    for (const p of w.people) {
      let d = Math.hypot(dist(eye, p), eye.y - height(p.x, p.z, w.seed));
      if (d > 155) continue;
      if (!rigs.has(p)) rigs.set(p, rig(p));
      rigs.get(p)!(w.time, w, d).traverseVisible((o) => {
        if (!(o instanceof T.Mesh)) return;
        const g = o.geometry;
        if (!pools.has(g)) {
          let m = new T.InstancedMesh(
            g,
            new T.MeshStandardMaterial(),
            g === head ? 220 : 5200,
          );
          m.count = 0;
          m.frustumCulled = false;
          m.castShadow = m.receiveShadow = true;
          pools.set(g, m);
          scene.add(m);
        }
        const m = pools.get(g)!;
        m.setMatrixAt(m.count, o.matrixWorld);
        m.setColorAt(m.count++, o.material.color);
      });
    }
    for (let m of pools.values()) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  };
}
