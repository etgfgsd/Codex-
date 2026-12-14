import { readFileSync as read, writeFileSync } from "node:fs";
let page = read("dist/index.html", "utf8");
const data = (path, mime) =>
  "data:" + mime + ";base64," + read("dist/" + path).toString("base64");
const css = read(
  "dist/" + page.match(/href="\.?\/(assets\/[^"]+css)"/)[1],
  "utf8",
).replace(
  /url\((?:\.\/|\/assets\/)?([^()]+\.woff2?)\)/g,
  (_, name) =>
    "url(" + data("assets/" + name, "font/" + name.split(".").pop()) + ")",
);
let js = read("dist/" + page.match(/src="\.?\/(assets\/[^"]+js)"/)[1], "utf8");
const files = {};
for (const item of JSON.parse(read("ASSET_MANIFEST.json", "utf8"))) {
  if (!item.location.startsWith("public/")) continue;
  let path = item.location.slice(7);
  files["./" + path] = data(
    path,
    path.endsWith("webp") ? "image/webp" : "application/octet-stream",
  );
}
page = page
  .replace(/<link rel="stylesheet".*?>/, () => "<style>" + css + "</style>")
  .replace(
    /<script .*?<\/script>/,
    () =>
      '<script type="module">window.embedded=' +
      JSON.stringify(files) +
      ";\n" +
      js.replaceAll("</script", "<\\/script") +
      "</script>",
  );
const notices = ["lucide", "three", "alegreya", "cinzel"]
  .map((k) => read("public/legal/" + k + ".txt", "utf8"))
  .join("\n");
writeFileSync(
  "dist/Living-Earth.html",
  page.replace(
    "</body>",
    () => "<!--" + notices.replaceAll("--", "- -") + "--></body>",
  ),
);
