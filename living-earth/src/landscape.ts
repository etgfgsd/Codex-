import * as T from "three";
import { maps } from "./assets";
import { height, river, clamp, random, dist } from "./terrain";
import type { World } from "./simulation";
export function landscape(scene: T.Scene, w: World) {
  const n = 396,
    g = new T.PlaneGeometry(1, 1, n, n),
    pos = g.attributes.position;
  const coord = (i: number) =>
    Math.sign(i) *
    (Math.min(110, Math.abs(i)) * 0.72 +
      Math.pow(Math.max(0, Math.abs(i) - 110), 1.53));
  const colors = [];
  for (let i = 0; i < pos.count; i++) {
    let x = coord((i % (n + 1)) - n / 2),
      z = coord(Math.floor(i / (n + 1)) - n / 2),
      y = height(x, z, w.seed);
    pos.setXYZ(i, x, y, z);
    g.attributes.uv.setXY(i, x / 8, z / 8);
    const a =
      0.5 +
      0.25 * Math.sin(x * 0.26 + z * 0.2) +
      0.25 * Math.sin(z * 0.41 - x * 0.11);
    colors.push(0.52 + a * 0.7, 0.87 + a * 0.24, 0.52 + a * 0.18);
  }
  g.computeVertexNormals();
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d")!,
    path = new T.CanvasTexture(canvas);
  path.flipY = false;
  function repaint() {
    ctx.save();
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.translate(512, 512);
    ctx.scale(4, 4);
    const circle = (x: number, z: number, r: number, a: number) => {
      let grad = ctx.createRadialGradient(x, z, r * 0.3, x, z, r);
      grad.addColorStop(0, "rgba(255,255,255," + a + ")");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(x - r, z - r, r * 2, r * 2);
    };
    for (let z = -100; z < 100; z += 0.65)
      circle(Math.sin(z * 0.12) * 2.6, z, 2.3, 0.81);
    for (let b of w.sites) circle(b.x, b.z, b.type === "Road" ? 1 : 5, 0.96);
    circle(0, 1, 9, 0.96);
    for (const k in w.trails) {
      let [x, z] = k.split(",").map(Number);
      circle(x, z, 1.12, clamp(w.trails[k] / 18));
    }
    ctx.restore();
    path.needsUpdate = true;
  }
  repaint();
  let m = new T.MeshStandardMaterial({
    map: maps.grass_ground,
    vertexColors: true,
  });
  const snow = { value: 0 };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      dirt: { value: maps.grass_path_2 },
      path: { value: path },
      snow,
    });
    s.fragmentShader =
      "uniform sampler2D dirt,path; uniform float snow;\n" +
      s.fragmentShader.replace(
        "#include <map_fragment>",
        `
 vec4 grass=texture2D(map,vMapUv);
 float wear=texture2D(path,vMapUv/32.+.5).r;
 vec3 soil=texture2D(dirt,vMapUv*.65).rgb*vec3(1.16,.91,.66);
 diffuseColor.rgb=mix(mix(grass.rgb*vec3(1.05,1.68,.71),vec3(.72,.75,.75),snow),soil,smoothstep(.07,.86,wear+grass.g*.45));
 `,
      );
  };
  const land = new T.Mesh(g, m);
  land.receiveShadow = true;
  scene.add(land);
  const waterMat = new T.MeshStandardMaterial({
    color: 0x528582,
    roughness: 0.3,
  });
  const clock = { value: 0 };
  waterMat.onBeforeCompile = (s) => {
    s.uniforms.clock = clock;
    s.fragmentShader =
      "uniform float clock;\n" +
      s.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `vec2 q=vViewPosition.xz;
 float rip=sin(q.x*7.+q.y*14.+clock*1.3+sin(q.x*6.))+sin(q.x*2.+q.y*26.-clock);
 normal=normalize(normal+vec3(.06*rip,0.,.11*rip));
 diffuseColor.rgb+=vec3(.11,.16,.19)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
 `,
      );
  };
  const wg = new T.PlaneGeometry(1, 1, 1, 1000);
  for (let i = 0; i < wg.attributes.position.count; i++) {
    let z = Math.floor(i / 2) * 2 - 1000;
    wg.attributes.position.setXYZ(
      i,
      river(z, w.seed) + (i % 2 ? 10 : -10),
      0,
      z,
    );
  }
  wg.computeVertexNormals();
  const water = new T.Mesh(wg, waterMat);
  water.receiveShadow = true;
  scene.add(water);
  const rnd = random(w.seed),
    dummy = new T.Object3D(),
    stone = new T.InstancedMesh(
      new T.DodecahedronGeometry(1, 1),
      new T.MeshStandardMaterial({ color: 0x918778 }),
      520,
    );
  for (let i = 0; i < 520; i++) {
    let z = i < 24 ? -9 + rnd() * 4 - 2 : rnd() * 180 - 90,
      x =
        i < 24
          ? -15 + rnd() * 4 - 2
          : river(z, w.seed) + (i % 2 ? -1 : 1) * (6.5 + rnd() * 2),
      s = i < 24 ? 1.6 * rnd() : 0.65 * rnd();
    dummy.position.set(x, height(x, z, w.seed) - 0.12, z);
    dummy.scale.set(s, s * 0.75, s * 0.9);
    dummy.rotation.set(rnd(), rnd(), rnd());
    dummy.updateMatrix();
    stone.setMatrixAt(i, dummy.matrix);
  }
  stone.castShadow = stone.receiveShadow = true;
  scene.add(stone);
  return {
    land,
    repaint,
    update: (t: number) => {
      clock.value = t;
      snow.value = w.season === 3 ? 0.72 : 0;
    },
  };
}
