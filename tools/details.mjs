import sharp from "sharp";
const save = (name, w, h, v) =>
  sharp(
    Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
        w +
        '" height="' +
        h +
        '">' +
        v +
        "</svg>",
    ),
  )
    .png()
    .toFile("art/" + name + ".png");
const rect = (x, y, w, h, col) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" fill="' +
  col +
  '"/>';
const text = (x, y, s, c, t, f = "Consolas") =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" font-size="' +
  s +
  '" fill="' +
  c +
  '" font-family="' +
  f +
  '">' +
  t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;") +
  "</text>";
let seed = 337;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let waves =
  '<defs><linearGradient id="l" x1="0%" x2="100%" y1="100%" y2="30%"><stop stop-color="#462333"/><stop offset=".3" stop-color="#ae4521"/><stop offset=".68" stop-color="#ff8746"/><stop offset=".89" stop-color="#ffd396"/><stop offset="1" stop-color="#fe7434"/></linearGradient><radialGradient id="a" cx="90%" cy="70%" r="70%"><stop stop-color="#80341b"/><stop offset=".39" stop-color="#30181c"/><stop offset="1" stop-color="#0e111c"/></radialGradient></defs>' +
  rect(0, 0, 2000, 1000, "url(#a)");
for (let i = 0; i < 115; i++) {
  let t = i / 114;
  waves +=
    '<path d="M-100 ' +
    (830 + 370 * t) +
    " C 540 " +
    (1240 - 430 * t) +
    " 770 " +
    (732 + 300 * t) +
    " 1210 " +
    (840 + 125 * t) +
    " S 1670 " +
    (128 - 66 * t) +
    " 2180 " +
    (155 + t * 730) +
    '" fill="none" stroke="url(#l)" opacity="' +
    (0.86 - 0.67 * t + (rnd() - 0.5) * 0.25) +
    '" stroke-width="' +
    (1.15 + rnd() * 2.2) +
    '"/>';
}
for (let i = 0; i < 1400; i++) {
  let x = rnd() * 2000,
    y = rnd() * 1000;
  waves +=
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    rnd() * 1.7 +
    '" fill="#ffbe81" opacity="' +
    rnd() * (x > 1300 ? 0.6 : 0.13) +
    '"/>';
}
await save("desktop", 2000, 1000, waves);
let edit =
  rect(0, 0, 1600, 1000, "#121623") +
  rect(0, 0, 324, 1000, "#0d111c") +
  rect(0, 0, 1600, 55, "#24283b") +
  rect(0, 960, 1600, 40, "#284870") +
  text(724, 36, 23, "#d3dcf9", "studio   —   index.ts");
for (let i = 0; i < 3; i++)
  edit +=
    '<circle cx="' +
    (33 + i * 34) +
    '" cy="26" r="10" fill="' +
    ["#ff6444", "#ffb745", "#54d78e"][i] +
    '"/>';
let src = `import { createApp, serve } from '@studio/core'
import { Router } from './router'
import { config } from './config'

const studio = createApp({
  name: 'Sifat Ahmed',
  projects: ['Syncora', 'CogNova', 'Sifat Cloud'],
  theme: 'midnight'
})

export async function start() {
  const router = new Router(studio)
  await router.load(config.routes)

  studio.on('ready', async () => {
    console.log('Hello, world!')
    await serve(studio)
  })
}

start().catch(console.error)`;
let files = [
  "EXPLORER",
  "",
  "⌄  STUDIO",
  "  >  assets",
  "  >  public",
  "  ⌄  src",
  "    ⌄  core",
  "      TS  app.ts",
  "      TS  index.ts",
  "    >  config",
  "    >  server",
  "    TS  router.ts",
  "   {}  package.json",
  "   {}  settings.json",
  "   M  README.md",
];
files.forEach((line, i) => {
  edit += text(
    25 + line.search(/\S/) * 12,
    112 + i * 41,
    24,
    i == 8 ? "#74caff" : "#b9c0d4",
    line.trim(),
  );
});
src.split("\n").forEach((line, i) => {
  let x = 438;
  edit += text(351, 143 + i * 37, 24, "#69778b", "" + (i + 1));
  for (let t of line.split(/('[^']*'|\w+|\s+|.)/g)) {
    edit += text(
      x,
      143 + i * 37,
      30,
      /^(import|const|from|await|new|export|function|async)$/.test(t)
        ? "#e588fc"
        : t[0] == "'"
          ? "#b6e488"
          : /^(createApp|Router|serve|load|start|log|on)$/.test(t)
            ? "#ffc375"
            : /^\w/.test(t)
              ? "#72caff"
              : "#f2d9ac",
      t,
    );
    x += t.length * 16.5;
  }
  for (let j = 0; j < 5; j++)
    edit += rect(
      1440 + rnd() * 70,
      82 + (i * 5 + j) * 6,
      10 + rnd() * 65,
      3,
      j % 2 ? "#87688f" : "#6986ab",
    );
});
edit +=
  text(25, 987, 22, "white", "⑂  main") +
  text(1215, 987, 22, "white", "Ln 17     UTF-8    TypeScript");
await save("editor", 1600, 1000, edit);
await sharp("public/screens/syncaura-today.webp").png().toFile("art/phone.png");
for (let [i, lines] of [
  ["Roadmap", "——————", "☐  Ship cloud logs", "☐  Test a node", "☑  SyncAura"],
  [
    "PocketNode",
    "",
    "  Edge  →  Linux",
    "     ↓           ↓",
    "  Task  →  Done",
  ],
  ["Ideas", "—  Offline AI", "—  Bengali", "—  Local LLMs"],
  ["Build.", "Learn.", "Repeat."],
].entries()) {
  let body = rect(
    0,
    0,
    400,
    350,
    ["#ffe58a", "#e6e2cf", "#fa9a62", "#b0c5a6"][i],
  );
  lines.forEach(
    (t, j) =>
      (body += text(27, 76 + j * 53, j ? 35 : 53, "#262022", t, "Segoe Print")),
  );
  await save("memo" + i, 400, 350, body);
}
let topo =
  rect(0, 0, 500, 600, "#192635") +
  '<circle cx="312" cy="181" r="109" fill="#f6a559"/>';
for (let j = 0; j < 5; j++) {
  let d = "M0,620 ";
  for (let x = 0; x < 510; x += 4)
    d +=
      "L" +
      x +
      "," +
      (268 +
        j * 55 +
        66 * Math.sin(x / 84 + j * 0.96) +
        17 * Math.sin(x / 27 + j) +
        12 * rnd());
  topo +=
    '<path d="' +
    d +
    'L510,620Z" fill="' +
    ["#bac2b5", "#6f8789", "#415668", "#243647", "#0f1522"][j] +
    '"/>';
}
await save("print", 500, 600, topo);
