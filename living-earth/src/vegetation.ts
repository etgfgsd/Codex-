import * as T from "three";
import { maps } from "./assets";
import { height, dist, random, river } from "./terrain";
import type { World } from "./simulation";
export function vegetation(scene: T.Scene, w: World) {
  const dummy = new T.Object3D(),
    rnd = random(w.seed + 2),
    wind = { value: 0 };
  const forest = ["fir_tree_01", "pine_tree_01", "tree_small_02"].map(
    (name) => {
      let map = maps[name],
        geo = new T.PlaneGeometry(
          (map.image as HTMLImageElement).width /
            (map.image as HTMLImageElement).height,
          1,
        ).translate(0, 0.49, 0);
      const m = new T.MeshLambertMaterial({
        map,
        side: T.DoubleSide,
        alphaTest: 0.39,
      });
      m.onBeforeCompile = (s) => {
        s.uniforms.wind = wind;
        s.vertexShader =
          "uniform float wind;\n" +
          s.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n transformed.x+=uv.y*.008*sin(wind+instanceMatrix[3].x);",
          );
      };
      let mesh = new T.InstancedMesh(geo, m, 18000);
      mesh.castShadow = true;
      mesh.frustumCulled = false;
      scene.add(mesh);
      return mesh;
    },
  );
  const grass = new T.InstancedMesh(
    new T.PlaneGeometry(0.04, 1).translate(0, 0.5, 0),
    new T.MeshLambertMaterial({ side: T.DoubleSide }),
    66000,
  );
  let count = 0;
  for (let i = 0; i < 10000; i++) {
    let x = rnd() * 110 - 55,
      z = rnd() * 110 - 55,
      y = height(x, z, w.seed);
    if (
      y < 0.01 ||
      Math.abs(x - Math.sin(z * 0.12) * 2.6) < 1 ||
      Math.hypot(x, z) < 6
    )
      continue;
    let h = (y < 1 ? 0.8 : 0.23) * (0.3 + rnd()),
      c = new T.Color().setHSL(0.16 + rnd() * 0.09, 0.42, 0.23 + rnd() * 0.2);
    for (let j = 0; j < 6; j++) {
      dummy.scale.set(rnd() + 0.3, h * (0.6 + rnd()), 1);
      dummy.position.set(x + rnd() * 0.38, y - 0.035, z + rnd() * 0.38);
      dummy.rotation.set(rnd() - 0.5, rnd() * 6, rnd() - 0.5);
      dummy.updateMatrix();
      grass.setMatrixAt(count, dummy.matrix);
      grass.setColorAt(
        count++,
        j === 1 && i % 10 === 1 ? new T.Color(0xffdf92) : c,
      );
    }
  }
  grass.count = count;
  grass.receiveShadow = true;
  scene.add(grass);
  const bins = new Map<string, number[]>();
  w.woods.forEach((p, i) => {
    let k = Math.floor(p.x / 64) + "," + Math.floor(p.z / 64);
    if (!bins.has(k)) bins.set(k, []);
    bins.get(k)!.push(i);
  });
  function refresh(
    target: T.Vector3,
    yaw: number,
    range: number,
    quality: number,
  ) {
    for (let f of forest) f.count = 0;
    grass.visible = quality > 0 && range < 130;
    let r = Math.min(480, 140 + range),
      u = Math.ceil(r / 64);
    for (let a = -u; a <= u; a++)
      for (let b = -u; b <= u; b++) {
        for (let i of bins.get(
          Math.floor(target.x / 64) + a + "," + (Math.floor(target.z / 64) + b),
        ) || []) {
          const t = w.woods[i],
            d = dist(t, target);
          if (
            d > r ||
            w.cut[i] ||
            (d > 90 && i % 3) ||
            (d < 90 && w.sites.some((s) => dist(s, t) < 4.8))
          )
            continue;
          const toward =
            (t.x - target.x) * Math.sin(yaw) + (t.z - target.z) * Math.cos(yaw);
          if (
            toward > 3 &&
            toward < range + 4 &&
            Math.abs(
              (t.x - target.x) * Math.cos(yaw) -
                (t.z - target.z) * Math.sin(yaw),
            ) < Math.min(13, range * 0.44)
          )
            continue;
          const mesh = forest[t.type];
          for (let j = 0; j < (d < 52 && quality ? 2 : 1); j++) {
            dummy.position.set(t.x, height(t.x, t.z, w.seed) - 0.16, t.z);
            dummy.rotation.set(0, yaw + (j ? 1.52 : 0), 0);
            dummy.scale.setScalar(t.h);
            dummy.updateMatrix();
            mesh.setMatrixAt(mesh.count++, dummy.matrix);
          }
        }
      }
    for (let f of forest) {
      f.instanceMatrix.needsUpdate = true;
      f.material.color.set(
        w.season === 2 ? 0xffb26d : w.season === 3 ? 0xb9c5cb : 0xc9dc9c,
      );
    }
  }
  return { refresh, wind };
}
