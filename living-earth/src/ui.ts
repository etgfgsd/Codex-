import {
  createElement,
  Users,
  TreePine,
  Wheat,
  Hammer,
  BookOpen,
  Settings,
  House,
  Sun,
  Pause,
  Play,
  Mountain,
  Logs,
  Anvil,
  Droplets,
  Volume2,
  VolumeX,
  ScrollText,
  Eye,
  Compass,
  X,
  Leaf,
  CloudRain,
  CloudFog,
  Landmark,
  Castle,
  MapPin,
  Flame,
  ChevronsUp,
  type IconNode,
} from "lucide";
import { World } from "./simulation";
import { save } from "./save";
import { Sound } from "./audio";
import { height, river, forest } from "./terrain";
import { costs, sum, recipes, type Goods } from "./economy";
import type { render } from "./render";
import type { Person } from "./citizens";
import type { Site } from "./construction";
const icon = (i: IconNode) => createElement(i).outerHTML;
const button = (id: string, txt: string, i?: IconNode, hide = false) =>
  `<button data-id="${id}" title="${txt}" aria-label="${txt}">${i ? icon(i) : ""}${hide ? "" : "<span>" + txt + "</span>"}</button>`;
const list = (g: Goods) =>
  Object.entries(g)
    .map(([k, v]) => v + " " + k)
    .join(" · ") || "None";
const el = (id: string) => document.getElementById(id)!;
export function ui(w: World, game: ReturnType<typeof render>) {
  const sound = new Sound(),
    { view, marker } = game;
  let menu = "",
    build = "",
    person: Person | undefined,
    site: Site | undefined,
    diag = false,
    quality = innerWidth < 700 ? 1 : 2;
  const state = { speed: 1, fps: 0, ms: 0 };
  const res = [Users, Wheat, Logs, Mountain, Anvil, Droplets],
    labels = ["Population", "Food", "Timber", "Stone", "Tools", "Water"];
  el("ui").innerHTML = `
 <header><div id="brand"><div id="flag"><svg viewBox="0 0 60 66" fill="none" stroke="currentColor" stroke-width="2"><path d="M30 56V13M29 49L9 34M31 49L51 34M30 36L14 23M30 36L46 23M30 25L22 17M30 25L38 17M19 41V30M41 41V30M22 29V19M38 29V19M14 37L7 38M46 37L53 38M30 14L26 9L30 4L34 9Z M17 55Q30 51 43 55 M23 60L30 56L37 60"/></svg></div><div>Alderwick<small id="rank"></small></div></div>
 <div id="resources">${res.map((i, n) => button(n ? "Ledger" : "People", labels[n], i, true).replace("</button>", '<b id="r' + n + '"></b></button>')).join("")}</div>
 <div id="date"><i id="sun"></i><div id="day"></div></div>${button("Settings", "Settings", Settings, true)}</header>
 <div id="notices"></div><aside hidden><div id="title"></div><section></section></aside>
 <div id="map"><canvas width="240" height="240" id="mini"></canvas><b>N</b>${button("home", "Center village", House, true)}</div>
 <nav>${button("Build", "Build", Hammer)}${button("People", "People", Users)}${button("Ledger", "Ledger", BookOpen)}${button("Council", "Council", Landmark)}${button("Chronicle", "Chronicle", ScrollText)}</nav>
 <div id="tempo"><div id="clock"></div><div class="row">${button("0", "Pause", Pause, true)}${[1, 2, 5, 20].map((n) => button(String(n), n + "×")).join("")}</div></div>
 <div id="tools">${button("cinema", "Orbit camera", Eye, true)}${button("sound", "Sound", VolumeX, true)}</div>
 <div id="order" hidden></div><pre hidden></pre>`;
  const panel = document.querySelector("aside")!,
    body = document.querySelector("section")!,
    stats = document.querySelector("pre")!;
  const mini = el("mini") as HTMLCanvasElement,
    c = mini.getContext("2d")!;
  for (let x = 0; x < 240; x++)
    for (let z = 0; z < 240; z++) {
      let a = x - 120,
        b = z - 120;
      c.fillStyle =
        Math.abs(river(b, w.seed) - a) < 7
          ? "#699695"
          : forest(a, b, w.seed)
            ? "#4e603b"
            : "#b6ae70";
      c.fillRect(x, z, 1, 1);
      c.fillStyle =
        "rgba(56,40,24," +
        (Math.random() * 0.23 + height(a, b, w.seed) * 0.009) +
        ")";
      c.fillRect(x, z, 1, 1);
    }
  const base = c.getImageData(0, 0, 240, 240);
  mini.onclick = (e) => {
    let r = mini.getBoundingClientRect();
    view.follow = undefined;
    view.target.set(
      ((e.clientX - r.left) / r.width) * 240 - 120,
      0,
      ((e.clientY - r.top) / r.height) * 240 - 120,
    );
  };
  let timer = 0;
  function notice(text: string) {
    el("notices").textContent = text;
    clearTimeout(timer);
    timer = window.setTimeout(() => (el("notices").textContent = ""), 3800);
  }
  function open(name = "") {
    menu = name;
    panel.hidden = !name;
    build = "";
    el("order").hidden = true;
    marker.visible = false;
    el("title").innerHTML = name + button("close", "Close", X, true);
    body.innerHTML = "";
    body.scrollTop = 0;
    refresh();
  }
  function contents() {
    if (menu === "Build")
      return (
        "<p>Select a plan, then tap open ground near the camp.</p>" +
        Object.entries(costs)
          .map(([k, v]) =>
            button(
              "build-" + k,
              k,
              ["Well", "Market", "Road"].includes(k) ? Hammer : House,
            ).replace("</button>", "<em>" + list(v) + "</em></button>"),
          )
          .join("")
      );
    if (menu === "People")
      return (
        w.people
          .map((p) =>
            button("p" + p.id, p.name).replace(
              "</button>",
              "<em>" + p.task + "</em></button>",
            ),
          )
          .join("") || "No survivors"
      );
    if (menu === "Ledger")
      return (
        `<p>Storage · ${sum(w.goods)} / ${w.capacity}</p><table><tr><th>Goods</th><th>Held</th><th>Made</th><th>Used</th></tr>` +
        Object.keys(w.goods)
          .map(
            (k) =>
              `<tr><td>${k}</td><td>${w.goods[k]}</td><td>${w.produced[k] || 0}</td><td>${w.used[k] || 0}</td></tr>`,
          )
          .join("") +
        "</table>"
      );
    if (menu === "Council")
      return (
        button(
          "auto",
          "Autonomous building · " + (w.auto ? "On" : "Off"),
          Landmark,
        ) +
        "<p>The council orders one project at a time. Residents manage food, fuel and deliveries independently.</p><p>Housing · " +
        w.people.length +
        " / " +
        w.beds +
        "</p>" +
        w.sites
          .map((b, i) =>
            button(
              "s" + i,
              b.type +
                (b.progress < 1
                  ? " · " + Math.floor(b.progress * 100) + "%"
                  : ""),
              MapPin,
            ),
          )
          .join("")
      );
    if (menu === "Chronicle")
      return w.logs.map((l) => "<p>" + l + "</p>").join("");
    if (menu === "Settings")
      return (
        button("save", "Save settlement") +
        button("load", "Load last save") +
        button("new", "New region · seed " + w.seed) +
        "<p>Graphics</p>" +
        ["Low", "Medium", "High", "Ultra"]
          .map((v, i) => button("q" + i, v + (quality === i ? " ✓" : "")))
          .join("") +
        button("diagnostics", "Diagnostics · " + (diag ? "On" : "Off")) +
        "<p>Drag to pan. Use the wheel or pinch to zoom. Right-drag or twist with two fingers to rotate. Move two fingers vertically to tilt. WASD moves, Q/E rotates, Space pauses.</p><small>Living Earth · 1.0</small>"
      );
    if (person) {
      const p = person;
      return (
        `<h3>${p.job} · age ${Math.floor(p.age)}</h3><p>${p.path.length ? "Walking · " : ""}${p.task}</p>` +
        button(
          "follow",
          view.follow === p ? "Stop following" : "Follow citizen",
          Eye,
        ) +
        Object.entries({
          Health: p.health,
          Hunger: p.hunger,
          Energy: p.energy,
          Happiness: p.joy,
        })
          .map(
            ([k, v]) =>
              `<p>${k} <em>${Math.round(v)}%</em><meter min="0" max="100" value="${v}"></meter></p>`,
          )
          .join("") +
        "<p>Carrying · " +
        list(p.bag) +
        "</p><p>Experience · " +
        list(p.skills) +
        "</p><p>Household · " +
        w.people
          .filter((q) => q.home === p.home && q !== p)
          .map((q) => q.name)
          .join(", ") +
        "</p>" +
        button("s" + p.home, "Home · " + w.sites[p.home].type, House) +
        (p.work >= 0
          ? button("s" + p.work, "Work · " + w.sites[p.work].type)
          : "")
      );
    }
    if (site) {
      const b = site,
        r = recipes[b.type];
      return (
        "<p>" +
        (b.progress >= 1
          ? "Complete"
          : "Construction · " +
            Math.floor(b.progress * 100) +
            "%<br>Awaiting pickup · " +
            list(
              Object.fromEntries(Object.entries(b.need).filter(([, v]) => v)),
            )) +
        "</p>" +
        (r
          ? "<p>Inputs · " +
            list(r[0]) +
            "</p><p>Output · " +
            list(r[1]) +
            "</p>"
          : "") +
        (b.type === "Farm"
          ? "<p>Growth · " + Math.floor(b.crop * 100) + "%</p>"
          : "") +
        w.people
          .filter(
            (p) =>
              p.home === w.sites.indexOf(b) || p.work === w.sites.indexOf(b),
          )
          .map((p) => button("p" + p.id, p.name))
          .join("")
      );
    }
    return "";
  }
  let last = w.logs[0],
    lastBody = "";
  function refresh() {
    if (w.logs[0] !== last) notice((last = w.logs[0]));
    const g = w.goods;
    [w.people.length, w.food, g.timber, g.stone, g.tools, g.water].forEach(
      (v, i) => (el("r" + i).textContent = String(v)),
    );
    el("rank").textContent =
      w.sites.length < 9
        ? "Encampment"
        : w.sites.length < 20
          ? "Hamlet"
          : "Village";
    el("sun").innerHTML = icon(
      w.weather === "Rain" ? CloudRain : w.weather === "Mist" ? CloudFog : Sun,
    );
    el("day").innerHTML =
      ["Spring", "Summer", "Autumn", "Winter"][w.season] +
      " <small>Day " +
      ((Math.floor(w.time / 240) % 4) + 1) +
      " · Year " +
      (Math.floor(w.time / 3840) + 1) +
      "</small>";
    el("clock").textContent =
      [Math.floor(w.hour), Math.floor(w.hour * 60) % 60]
        .map((n) => String(n).padStart(2, "0"))
        .join(":") +
      "  ·  " +
      (state.speed ? w.weather : "Paused");
    document.querySelectorAll("button[data-id]").forEach((b) => {
      let k = b.getAttribute("data-id");
      b.classList.toggle(
        "active",
        k === String(state.speed) ||
          k === menu ||
          (k === "cinema" && view.cinema) ||
          (k === "sound" && sound.on),
      );
    });
    c.putImageData(base, 0, 0);
    for (let b of w.sites) {
      c.fillStyle = "#70331c";
      c.fillRect(117 + b.x, 118 + b.z, 6, 5);
    }
    c.save();
    c.translate(view.target.x + 120, view.target.z + 120);
    c.rotate(-view.yaw);
    c.strokeStyle = "white";
    c.lineWidth = 2;
    c.strokeRect(
      -view.range * 0.5,
      -view.range * 0.34,
      view.range,
      view.range * 0.68,
    );
    c.restore();
    if (menu && (person || site)) {
      const q = person || site!;
      marker.position.set(q.x, height(q.x, q.z, w.seed) + 0.16, q.z);
      marker.material.color.set("#f8d484");
      marker.scale.setScalar(person?.id !== undefined ? 0.52 : 3.42);
      marker.visible = true;
    }
    if (menu) {
      let html = contents();
      if (html !== lastBody || !body.innerHTML) {
        body.innerHTML = html;
        lastBody = html;
      }
    }
    if (diag) {
      let r = game.renderer.info.render;
      stats.textContent = `${state.fps} FPS  ·  ${r.calls} calls  ·  ${r.triangles} triangles\n${w.people.length} citizens  ·  ${state.ms.toFixed(2)} ms sim  ·  ${(performance as any).memory ? Math.round((performance as any).memory.usedJSHeapSize / 1048576) + " MB heap" : "heap unavailable"}`;
    }
  }
  function inspect(p?: Person, b?: Site) {
    if (!p && !b) view.follow = undefined;
    person = p;
    site = b;
    open(p?.name || b?.type || "");
    if (p || b) {
      view.follow = undefined;
      const pos = p || b!;
      view.target.set(pos.x, 0, pos.z);
    }
  }
  function action(id: string) {
    if (
      [
        "Build",
        "People",
        "Ledger",
        "Council",
        "Chronicle",
        "Settings",
      ].includes(id)
    ) {
      open(menu === id ? "" : id);
      return;
    }
    if (id === "close") open();
    if (id.startsWith("build-")) {
      open();
      build = id.slice(6);
      el("order").hidden = false;
      el("order").innerHTML =
        "Place " + build + button("close", "Cancel", X, true);
    }
    if (/^p\d/.test(id)) inspect(w.people.find((p) => p.id === +id.slice(1)));
    if (/^s\d/.test(id)) inspect(undefined, w.sites[+id.slice(1)]);
    if (id === "follow" && person) {
      view.follow = view.follow ? undefined : person;
      view.desired = undefined;
      view.range = 7;
      view.pitch = 0.31;
      if (view.follow) open();
    }
    if (id === "auto") w.auto = !w.auto;
    if (id === "cinema") view.cinema = !view.cinema;
    if (id === "home") {
      view.follow = undefined;
      view.target.set(0, 1, 0);
      view.desired = undefined;
      view.range = 37;
      view.pitch = 0.54;
    }
    if (id === "sound") {
      sound.toggle();
      document.querySelector("[data-id=sound]")!.innerHTML = icon(
        sound.on ? Volume2 : VolumeX,
      );
    }
    if (id === "save")
      notice(save(w) ? "Settlement saved" : "Storage unavailable");
    if (id === "load") {
      if (
        localStorage.earth &&
        confirm("Replace the current settlement with your save?")
      )
        location.reload();
      else if (!localStorage.earth) notice("No save yet");
    }
    if (id === "new") {
      const seed = prompt(
        "Replace your save with a new region? Enter a numeric seed.",
      );
      if (seed && Number.isSafeInteger(+seed) && save(new World(+seed)))
        location.reload();
    }
    if (id === "diagnostics") {
      diag = !diag;
      stats.hidden = !diag;
    }
    if (/^q\d/.test(id)) game.resize((quality = +id[1]));
    if (/^\d/.test(id)) state.speed = +id;
    refresh();
  }
  el("ui").onclick = (e) => {
    const id = (e.target as HTMLElement).closest("button")?.dataset.id;
    if (id) action(id);
  };
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      if (!e.repeat) action(state.speed ? "0" : "1");
    }
    if (e.key === "Escape") open();
  });
  function tap(x: number, y: number) {
    let { pt, person: p, site: b } = game.pick(x, y);
    if (build) {
      if (pt && w.place(build, Math.round(pt.x), Math.round(pt.z))) open();
      else notice("Site blocked · choose clear land closer to camp");
    } else inspect(p || undefined, p ? undefined : b);
  }
  el("game").onmousemove = (e) => {
    if (!build || e.buttons) return;
    let { pt } = game.pick(e.clientX, e.clientY);
    if (!pt) return;
    let x = Math.round(pt.x),
      z = Math.round(pt.z);
    marker.visible = true;
    marker.position.set(x, height(x, z, w.seed) + 0.14, z);
    marker.scale.setScalar(3);
    marker.material.color.set(w.valid(build, x, z) ? "#fff1a7" : "#e06555");
  };
  refresh();
  return { state, tap, refresh, sound };
}
