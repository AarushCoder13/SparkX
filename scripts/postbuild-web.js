const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const webAssets = path.join(root, "assets", "web");
const templatePath = path.join(root, "web", "service-worker.template.js");

if (!fs.existsSync(dist)) {
  throw new Error("dist/ does not exist. Run expo export --platform web first.");
}

function walk(directory, prefix = "") {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...walk(path.join(directory, entry.name), relative));
    } else {
      files.push(relative);
    }
  }

  return files;
}

function copyIfPresent(source, destination) {
  if (fs.existsSync(source)) {
    fs.copyFileSync(source, destination);
    return true;
  }
  return false;
}

const copiedIcons = [];
for (const icon of [
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
]) {
  if (copyIfPresent(path.join(webAssets, icon), path.join(dist, icon))) {
    copiedIcons.push(icon);
  }
}

const manifest = {
  name: "Nexus — offline message safety",
  short_name: "Nexus",
  description:
    "Private, offline tools to check a message, rewrite it kindly, find support, and learn about online safety.",
  id: "/",
  start_url: "/",
  scope: "/",
  display: "standalone",
  orientation: "portrait",
  background_color: "#FFFFFF",
  theme_color: "#78A8D6",
  icons: [
    {
      src: "/icon-192.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "any",
    },
    {
      src: "/icon-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "any maskable",
    },
  ],
};

fs.writeFileSync(
  path.join(dist, "manifest.webmanifest"),
  `${JSON.stringify(manifest, null, 2)}\n`
);

const indexPath = path.join(dist, "index.html");
if (!fs.existsSync(indexPath)) {
  throw new Error("dist/index.html was not generated.");
}

let html = fs.readFileSync(indexPath, "utf8");
const additions = [];

if (!/rel=["']manifest["']/i.test(html)) {
  additions.push('<link rel="manifest" href="/manifest.webmanifest" />');
}
if (!/name=["']theme-color["']/i.test(html)) {
  additions.push('<meta name="theme-color" content="#78A8D6" />');
}
if (!/rel=["']apple-touch-icon["']/i.test(html)) {
  additions.push(
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png" />'
  );
}
if (!/name=["']apple-mobile-web-app-capable["']/i.test(html)) {
  additions.push(
    '<meta name="apple-mobile-web-app-capable" content="yes" />'
  );
}
if (!/name=["']apple-mobile-web-app-title["']/i.test(html)) {
  additions.push(
    '<meta name="apple-mobile-web-app-title" content="Nexus" />'
  );
}
if (!/name=["']description["']/i.test(html)) {
  additions.push(
    '<meta name="description" content="Private, offline tools to check a message, rewrite it kindly, find support, and learn about online safety." />'
  );
}

if (additions.length > 0) {
  html = html.replace("</head>", `    ${additions.join("\n    ")}\n  </head>`);
  fs.writeFileSync(indexPath, html);
}

const files = walk(dist)
  .filter((file) => file !== "service-worker.js")
  .filter((file) => !file.endsWith(".map"))
  .sort();

const precache = Array.from(
  new Set([
    "/index.html",
    ...files.map((file) => `/${file}`),
    ...copiedIcons.map((file) => `/${file}`),
    "/manifest.webmanifest",
  ])
).sort();

const hash = crypto
  .createHash("sha256")
  .update(
    files
      .map((file) => {
        const stats = fs.statSync(path.join(dist, file));
        return `${file}:${stats.size}`;
      })
      .join("|")
  )
  .digest("hex")
  .slice(0, 16);

let template = fs.readFileSync(templatePath, "utf8");
template = template.replace("__CACHE_VERSION__", hash);
template = template.replace(
  "__PRECACHE_ASSETS__",
  JSON.stringify(precache, null, 2)
);

fs.writeFileSync(path.join(dist, "service-worker.js"), template);

console.log(
  `Web build prepared: ${precache.length} files precached, service worker ${hash}.`
);
