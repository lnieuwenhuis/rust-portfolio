// Run locally in a browser. Only the exported artwork goes to visitors.
function resize(source, width, height = Math.round((source.height * width) / source.width)) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, width, height);
  return canvas;
}

function socialCard(background, title) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(background, 0, -10, 1200, 650);
  ctx.fillStyle = "#eceae4";
  const lines = title.split("|");
  ctx.font = "96px Georgia, serif";
  lines.forEach((text, i) => ctx.fillText(text, 70, 260 + i * 94, 605));
  ctx.font = "32px system-ui, sans-serif";
  ctx.fillStyle = "#dfa586";
  ctx.fillText(title === "Lars|Nieuwenhuis" ? "Full-stack developer" : "Lars Nieuwenhuis", 74, 417);
  return canvas;
}

function save(canvas, name, quality = 0.86) {
  const format = name.endsWith(".jpg") ? "image/jpeg" : "image/webp";
  const url = canvas.toDataURL(format, quality);
  if (!url.startsWith("data:" + format + ";")) throw Error("Use a browser with WebP encoding support");
  const link = document.createElement("a");
  link.download = name;
  link.href = url;
  const preview = document.createElement("img");
  preview.alt = "";
  preview.src = url;
  link.append(preview, name);
  document.querySelector("main").append(link);
}

// Grain costs more bytes than the drawing if baked into every image.
function paperGrain() {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 156;
  const ctx = tile.getContext("2d");
  const noise = ctx.createImageData(tile.width, tile.height);
  let seed = 217;
  for (let i = 0; i < noise.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = seed >>> 24;
    noise.data[i + 3] = 255;
  }
  ctx.putImageData(noise, 0, 0);
  return tile;
}
save(paperGrain(), "grain.webp", 0.78);
const surface = document.createElement("canvas");
for (const time of ["dusk", "dawn", "night"]) {
  polder(surface, time);
  save(surface, "lowlands-" + time + ".webp", 0.87);
  save(resize(surface, 960), "lowlands-" + time + "-small.webp", 0.85);
  poster(surface, "aether", time);
  save(surface, time === "dusk" ? "aether.webp" : "aether-" + time + ".webp");
}
for (const name of ["motor", "macro"]) {
  poster(surface, name);
  save(surface, name + ".webp");
}
pizza(surface);
save(surface, "pizza.webp", 0.83);
polder(surface, "dusk", true);
for (const [slug, title] of Object.entries({
  portfolio: "Lars|Nieuwenhuis",
  "macro-tracker": "Macro|Tracker",
  "motortheorie-a": "MotorTheorie|A",
  "echoes-of-aether": "Echoes of|Aether",
  "t3-code": "T3|Code",
  "rust-portfolio": "Rust|Portfolio",
}))
  save(socialCard(surface, title), "share-" + slug + ".jpg", 0.82);
