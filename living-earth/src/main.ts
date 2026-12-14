import "./style.css";
import { render } from "./render";
import { load } from "./assets";
import { start } from "./save";
import { ui } from "./ui";
async function boot() {
  await load();
  const w = start(),
    game = render(w, (x, y) => hud.tap(x, y)),
    hud = ui(w, game);
  let last = performance.now(),
    since = last,
    count = 0,
    acc = 0,
    refresh = 0;
  function frame(t: number) {
    const dt = Math.min(0.3, (t - last) / 1000);
    last = t;
    count++;
    if (t - since > 1000) {
      hud.state.fps = Math.round((count * 1000) / (t - since));
      since = t;
      count = 0;
    }
    acc += dt * hud.state.speed;
    const tick = performance.now();
    while (acc >= 0.05) {
      w.step(0.05);
      acc -= 0.05;
    }
    hud.state.ms = performance.now() - tick;
    game.draw(dt);
    if (t - refresh > 300) {
      hud.refresh();
      refresh = t;
    }
    if (hud.state.speed) hud.sound.update(w, game.view.target);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
boot().catch((e) => {
  document.querySelector("#ui")!.textContent =
    "Unable to start Living Earth · " + e.message;
  console.error(e);
});
