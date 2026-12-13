// The link cards are exported offline, outside the app and the Railway build.
const cards = [
  ["portfolio", "Lars", "Nieuwenhuis", "polder-dusk"],
  ["macro-tracker", "Macro", "Tracker", "margherita"],
  ["motortheorie-a", "MotorTheorie", "A", "country-road"],
  ["echoes-of-aether", "Echoes of", "Aether", "valley-dusk"],
  ["t3-code", "T3", "Code", "polder-night"],
  ["rust-portfolio", "Rust", "Portfolio", "polder-dusk"],
];

function paintCard([slug, first, last], image) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  const home = slug === "portfolio";
  const pizza = slug === "macro-tracker";
  const landscape = image.width / image.height > 2;
  const top = landscape ? 630 - (image.height * 1200) / image.width : 0;
  ctx.fillStyle = pizza ? "#773622" : "#161114";
  ctx.fillRect(0, 0, 1200, 630);
  if (pizza) ctx.drawImage(image, 300, 322, 600, 600);
  else ctx.drawImage(image, 0, top, 1200, landscape ? 630 - top : 750);
  const shade = ctx.createLinearGradient(0, 0, 0, landscape ? 310 : 540);
  shade.addColorStop(0, "#161114");
  shade.addColorStop(0.32, "#161114f5");
  shade.addColorStop(0.58, landscape ? "#16111480" : "#171214c4");
  shade.addColorStop(1, "#16111400");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 1200, 630);
  ctx.fillStyle = "#e5a984";
  ctx.save();
  ctx.translate(50, 37);
  ctx.fill(new Path2D("M7 1H14L7 24H16L14 30H0ZM23 1H29L34 17L38 1H44L37 30H31L26 14L22 30H16Z"));
  ctx.restore();
  ctx.fillStyle = "#fff4e7";
  ctx.font = "500 24px DM";
  ctx.letterSpacing = "-0.5px";
  ctx.fillText("safasfly.dev", 109, 60);

  const firstStyle = "470 114px DM";
  ctx.font = firstStyle;
  ctx.letterSpacing = "-7px";
  const leftWidth = ctx.measureText(first).width;
  ctx.font = "italic 128px Instrument";
  ctx.letterSpacing = "-2px";
  const left = (1200 - leftWidth - ctx.measureText(last).width - 21) / 2;
  ctx.fillStyle = "#ffceac";
  ctx.fillText(last, left + leftWidth + 21, 202);
  ctx.font = firstStyle;
  ctx.letterSpacing = "-7px";
  ctx.fillStyle = "#fff7ec";
  ctx.fillText(first, left, 202);
  ctx.font = "400 30px DM";
  ctx.letterSpacing = "-0.5px";
  ctx.textAlign = "center";
  ctx.fillText(home ? "Full-stack developer in the Netherlands" : "Lars Nieuwenhuis", 600, 265);

  const link = document.createElement("a");
  link.download = "cover-" + slug + ".jpg";
  link.href = canvas.toDataURL("image/jpeg", 0.89);
  const preview = new Image();
  preview.src = link.href;
  preview.alt = "";
  link.append(preview, link.download);
  return link;
}

const input = document.querySelector("input");
const statusLine = document.querySelector("[role=status]");
input.addEventListener("change", async () => {
  const main = document.querySelector("main");
  main.replaceChildren();
  const files = new Map(Array.from(input.files, (file) => [file.name, file]));
  function source(name) {
    if (!files.has(name)) throw new Error("Missing " + name + ". Select the static directory.");
    return files.get(name);
  }
  input.disabled = true;
  statusLine.textContent = "Drawing…";
  try {
    for (const [family, file, options] of [
      ["DM", "dm-sans-latin-wght-normal.woff2", { weight: "100 900" }],
      ["Instrument", "instrument-serif-latin-400-italic.woff2", { style: "italic" }],
    ]) {
      const font = new FontFace(family, await source(file).arrayBuffer(), options);
      document.fonts.add(await font.load());
    }
    for (const card of cards) {
      const image = await createImageBitmap(source(card[3] + ".webp"));
      main.append(paintCard(card, image));
      image.close();
    }
    statusLine.textContent = "Click each preview to save it in static/art.";
  } catch (error) {
    statusLine.textContent = error.message;
  } finally {
    input.disabled = false;
  }
});
