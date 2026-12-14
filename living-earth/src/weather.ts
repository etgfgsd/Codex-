import * as T from "three";
import { height } from "./terrain";
import type { World } from "./simulation";
export function atmosphere(scene: T.Scene, w: World) {
  const cloud = document.createElement("canvas");
  cloud.height = cloud.width = 96;
  const ctx = cloud.getContext("2d")!,
    gr = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  gr.addColorStop(0, "#ffffffaa");
  gr.addColorStop(0.54, "#ffffff58");
  gr.addColorStop(1, "#ffffff00");
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 96, 96);
  const smoke = new T.CanvasTexture(cloud);
  const plumes = Array.from({ length: 24 }, () => {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({ map: smoke, depthWrite: false, color: 0xe5dfd5 }),
    );
    scene.add(sprite);
    return sprite;
  });
  const lights = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ color: 0xffbc63 }),
    256,
  );
  lights.frustumCulled = false;
  scene.add(lights);
  const obj = new T.Object3D();
  const sky = new T.Mesh(
    new T.SphereGeometry(1100, 32, 24),
    new T.ShaderMaterial({
      uniforms: {
        zenith: { value: new T.Color() },
        horizon: { value: new T.Color() },
      },
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        "varying float h; void main(){h=position.y/1100.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying float h;uniform vec3 zenith,horizon;
 void main(){gl_FragColor=vec4(mix(horizon,zenith,smoothstep(0.,.64,h)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    }),
  );
  scene.add(sky);
  return (time: number, cam: T.Camera, color: T.Color, light: number) => {
    sky.position.copy(cam.position);
    sky.material.uniforms.horizon.value.copy(color);
    sky.material.uniforms.zenith.value
      .set(0x619ac4)
      .multiplyScalar(0.05 + 0.95 * light);
    plumes.forEach((s, i) => {
      let t = (time * 0.16 + i / 24) % 1;
      s.position.set(
        1.54 + t * t * 3 + Math.sin(time * 0.74 + t * 4) * t * 0.56,
        height(0, -1.8, w.seed) + 5.4 + t * 8,
        -2.58 + t * 0.8,
      );
      s.scale.setScalar(0.61 + 3 * t);
      s.material.opacity = (1 - t) * 0.27;
    });
    lights.count = 0;
    for (let b of w.sites) {
      if (
        light > 0.42 ||
        b.progress < 1 ||
        ["Well", "Road", "Farm", "Tent", "Market"].includes(b.type)
      )
        continue;
      for (let dx of [-1.8, 1.8]) {
        obj.position.set(b.x + dx, height(b.x, b.z, w.seed) + 1.45, b.z + 2.2);
        obj.scale.set(0.61, 0.87, 1);
        obj.updateMatrix();
        lights.setMatrixAt(lights.count++, obj.matrix);
      }
    }
    lights.instanceMatrix.needsUpdate = true;
  };
}
