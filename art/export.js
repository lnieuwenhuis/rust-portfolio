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

function socialCard(background, title, print) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  if (print) {
    ctx.fillStyle = "#151514";
    ctx.fillRect(0, 0, 1200, 630);
    const artwork = document.createElement("canvas");
    poster(artwork, print);
    ctx.drawImage(artwork, 652, 0, 548, 630);
    ctx.save();
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = ctx.createPattern(paperGrain(), "repeat");
    ctx.fillRect(652, 0, 548, 630);
    ctx.restore();
  } else {
    ctx.drawImage(background, 0, -10, 1200, 650);
  }
  ctx.save();
  ctx.fillStyle = "#c7896b";
  ctx.translate(74, 64);
  ctx.scale(1.65, 1.65);
  ctx.fill(new Path2D("M7 1H14L7 24H16L14 30H0ZM23 1H29L34 17L38 1H44L37 30H31L26 14L22 30H16Z"));
  ctx.restore();
  ctx.fillStyle = "#eceae4";
  const lines = title.split("|");
  ctx.font = "96px Georgia, serif";
  ctx.letterSpacing = "-4px";
  const firstLine = lines.length === 1 ? 320 : 280;
  lines.forEach((text, i) => ctx.fillText(text, 70, firstLine + i * 94, print ? 524 : 605));
  ctx.font = "34px system-ui, sans-serif";
  ctx.letterSpacing = "-1px";
  ctx.fillStyle = "#dfa586";
  ctx.fillText(
    title === "Lars|Nieuwenhuis" ? "Full-stack developer" : "Lars Nieuwenhuis",
    74,
    lines.length === 1 ? 395 : 449,
  );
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
for (const [slug, title, print] of [
  ["portfolio", "Lars|Nieuwenhuis"],
  ["macro-tracker", "Macro|Tracker", "macro"],
  ["motortheorie-a", "Motor|Theorie A", "motor"],
  ["echoes-of-aether", "Echoes of|Aether", "aether"],
  ["rust-portfolio", "Rust|Portfolio"],
]) {
  save(socialCard(surface, title, print), "share-" + slug + ".jpg", 0.82);
}
polder(surface, "night", true);
save(socialCard(surface, "T3 Code"), "share-t3-code.jpg", 0.82);
