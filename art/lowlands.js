// The big mill's rotating sails are a separate layer on the site.
function polder(a, time = "dusk", bakeSails = false) {
  const night = time === "night",
    dawn = time === "dawn";
  const c = a.getContext("2d"),
    W = 1200,
    H = 650,
    D = 1.6;
  a.width = W * D;
  a.height = H * D;
  c.scale(D, D);
  let seed = 476;
  function R() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function q(x, y, w, h, t) {
    c.fillStyle = t;
    c.fillRect(x, y, w, h);
  }
  function line(x, y, x1, y1, t, w = 1) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x1, y1);
    c.lineWidth = w;
    c.strokeStyle = t;
    c.stroke();
  }
  function dot(x, y, r, t, v = r) {
    c.beginPath();
    c.ellipse(x, y, r, v, 0, 0, 7);
    c.fillStyle = t;
    c.fill();
  }
  function poly(t, ...p) {
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    c.fillStyle = t;
    c.fill();
  }
  function grad(g, arr) {
    arr.forEach((v, i) => g.addColorStop(i / (arr.length - 1), v));
    return g;
  }
  let base = grad(
    c.createLinearGradient(0, 0, 0, H),
    night
      ? ["#151514", "#1a181e", "#312936", "#53414a", "#a76c56", "#3b302b", "#181716"]
      : dawn
        ? ["#151514", "#413834", "#826352", "#e4ae82", "#f7ca90", "#81543d", "#191918"]
        : ["#151514", "#1e1e1b", "#34302b", "#605346", "#aa7960", "#372f28", "#1a1a18"],
  );
  q(0, 0, W, H, base);
  let halo = grad(
    c.createRadialGradient(904, 364, 4, 904, 364, 465),
    night
      ? ["#e9b69840", "#bc82582a", "#9c624317", "#9c624300"]
      : ["#ea946dda", "#de805c55", "#e49a6a11", "#e49a6a00"],
  );
  q(0, 0, W, H, halo);
  for (let j = 0; j < 175; j++)
    dot(500 + R() * 700, 32 + R() * 260, 0.25 + R() * 0.8, "rgba(255,235,201," + (0.18 + R() * 0.45) + ")");
  let sun = grad(c.createLinearGradient(0, 170, 0, 427), ["#f5cb91", "#efac79", "#da7954", "#b35a45"]);
  if (night) {
    const saved = seed;
    for (let i = 0; i < 230; i++)
      dot(575 + R() * 625, 70 + R() * 275, 0.2 + R() * 0.94, "rgba(255,235,202," + (0.3 + R() * 0.58) + ")");
    for (const [x, y] of [
      [1045, 153],
      [717, 179],
      [786, 128],
      [1106, 298],
      [959, 111],
    ]) {
      line(x - 3, y, x + 3, y, "#ffe7c0", 0.9);
      line(x, y - 4, x, y + 4, "#ffe7c0", 0.9);
    }
    seed = saved;
    const glow = c.createRadialGradient(844, 221, 28, 844, 221, 177);
    glow.addColorStop(0, "#ffdc9d42");
    glow.addColorStop(1, "#e8c59000");
    q(600, 60, 480, 360, glow);
    c.beginPath();
    c.arc(844, 221, 46, 0, Math.PI * 2);
    c.save();
    c.clip();
    c.beginPath();
    c.rect(790, 167, 108, 108);
    c.arc(861, 203, 44, 0, 2 * Math.PI);
    c.fillStyle = "#ffdea0";
    c.fill("evenodd");
    c.restore();
  } else if (dawn) {
    dot(1033, 339, 79, grad(c.createLinearGradient(0, 259, 0, 419), ["#fff3c6", "#ffdf98", "#e9ab6e"]));
  } else dot(917, 309, 138, sun);
  for (let j = 0; j < 75; j++) {
    let y = 210 + R() * 185,
      x = 600 + R() * 610,
      r = 30 + R() * 125;
    let t = j % 3 ? "#3e322b12" : "#ebc4a115";
    dot(x, y, r, t, R() * 1.8);
    if (j % 2)
      for (let k = 0; k < 4; k++) dot(x + (R() - 0.5) * r * 1.6, y - R() * 5, r * R() * 0.65, t, R() * 2.9);
  }
  for (let j = 0; j < 52; j++) {
    let x = R() * 1250,
      y = 265 + R() * 190;
    line(x, y, x + 12 + R() * 95, y, "#fcd69823", R() * 1.3);
  }
  function bird(x, y, w, alpha) {
    c.save();
    c.translate(x, y);
    c.scale(w, w);
    c.rotate(R() * 0.52 - 0.28);
    c.fillStyle = alpha;
    c.beginPath();
    c.moveTo(-12, -4);
    c.quadraticCurveTo(-5, -4, 0, 0);
    c.quadraticCurveTo(3, -5, 12, -7);
    c.quadraticCurveTo(4, -4, 0, 3);
    c.quadraticCurveTo(-5, -2, -12, -4);
    c.fill();
    c.restore();
  }
  [
    [727, 245, 0.94],
    [753, 221, 0.59],
    [761, 265, 0.52],
    [796, 229, 0.76],
    [779, 245, 0.36],
    [861, 176, 0.44],
    [880, 163, 0.63],
  ].forEach((v) => bird(...v, "#211d19"));
  function tree(x, y, h, t, r = 0.19) {
    let w = h * r;
    line(x, y, x - 1, y - h * 0.8, t, h * 0.048);
    for (let n = 0; n < 30; n++) {
      let u = R() * 0.88,
        b = (1 - (u - 0.5) ** 2 * 4) ** 0.65;
      let px = x + (R() - 0.5) * w * 1.5 * b,
        py = y - h * (u + 0.115);
      dot(px, py, w * (0.1 + R() * 0.49) * b, t, h * (0.04 + R() * 0.08));
      for (let j = 0; j < 7; j++)
        dot(px + (R() - 0.5) * w * b * 1.35, py + (R() - 0.5) * h * 0.16, (0.2 + R()) * h * 0.035, t);
    }
  }
  function hedge(x1, x2, y, t, h) {
    for (let x = x1; x < x2; x += 1 + R() * 3) {
      let z = h * (0.1 + R() * 0.24 + 0.32 * (1 + Math.sin(x * 0.05) * Math.cos(x * 0.023)));
      dot(x, y - z * 0.4, z * 0.68, t, z * 0.68);
      for (let i = 0; i < 5; i++) dot(x + R() * z * 0.85, y - z * 0.8 - R() * 3, R() * z * 0.25, t);
    }
  }
  function home(x, y, w, h, t, lights) {
    q(x, y - h, w, h, t);
    poly(t, x - 3, y - h, x + w * 0.17, y - h * 1.72, x + w * 0.84, y - h * 1.72, x + w + 3, y - h);
    q(x + 0.65 * w, y - h * 1.94, w * 0.07, h * 0.54, t);
    if (lights)
      for (let j = 0; j < 3; j++)
        if (R() < 0.79) q(x + w * (j * 0.25 + 0.16), y - h * 0.68, w * 0.09, h * 0.32, "#f3bb75");
  }
  function mill(x, y, s, t, lite) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    poly(t, -35, 0, -18, -111, 18, -111, 35, 0);
    q(-25, -101, 50, 5, t);
    poly(t, -24, -108, -16, -124, 0, -131, 11, -128, 21, -118, 23, -107);
    q(-46, -44, 92, 5, t);
    for (let i = -45; i <= 45; i += 7.5) q(i, -55, 1.8, 13, t);
    q(-46, -55, 92, 2, t);
    line(-44, -40, -28, -14, t, 3);
    line(44, -40, 28, -14, t, 3);
    if (lite) {
      q(-9, -87, 5, 8, "#fcbe76");
      q(5, -69, 5, 7, "#c9875f");
      q(-14, -29, 6, 9, "#ffb666");
      q(7, -22, 9, 22, "#604536");
      line(-20, -97, -26, -55, "#664636", 1.8);
    }
    if (lite && !bakeSails) {
      c.restore();
      return;
    }
    c.translate(-1, -114);
    c.rotate(-0.63);
    for (let j = 0; j < 4; j++) {
      c.rotate(Math.PI / 2);
      q(-2, -125, 4.5, 125, t);
      q(2, -125, 2.4, 88, t);
      q(15.5, -124, 1.7, 87, t);
      q(4, -119, 11, 75, lite ? "#36231c" : "#574035");
      for (let i = 0; i < 17; i++) q(1, -125 + i * 5.4, 17, 1.5, t);
      q(10, -125, 1.2, 90, t);
    }
    dot(0, 0, 6, t);
    c.restore();
  }
  hedge(0, 1220, 424, "#90654e", 27);
  for (let j = 0; j < 62; j++) tree(450 + R() * 750, 424, 10 + R() * 31, "#89614c", 0.26);
  q(0, 424, 1200, 19, "#89614c");
  q(0, 427, 1200, 4, "#c58a63");
  for (let j = 0; j < 27; j++) home(490 + R() * 730, 430, 10 + R() * 28, 4 + R() * 10, "#604838", false);
  mill(710, 428, 0.37, "#614636", false);
  hedge(0, 1230, 436, "#594031", 23);
  q(0, 434, 1200, 9, "#5b4133");
  q(0, 440, 1200, 5, "#b77954");
  for (const [x, h] of [
    [612, 70],
    [632, 57],
    [654, 48],
    [757, 39],
    [778, 52],
    [798, 29],
    [1025, 52],
    [1041, 68],
    [1051, 60],
    [1110, 92],
    [1131, 122],
    [1175, 130],
    [1198, 99],
  ])
    tree(x, 450, h, "#332b22", 0.14);
  home(808, 447, 52, 22, "#312821", true);
  home(990, 447, 53, 18, "#2c261f", true);
  home(1040, 448, 42, 14, "#2c261f", true);
  mill(931, 450, 1.045, "#201e1a", true);
  home(872, 448, 47, 19, "#201e1a", true);
  home(953, 450, 39, 13, "#201e1a", true);
  hedge(0, 1220, 452, "#211f1a", 16);
  q(0, 451, W, 9, "#211f1a");
  let level = 459;
  c.save();
  c.beginPath();
  c.rect(0, level, W, H - level);
  c.clip();
  c.translate(0, level * 2);
  c.scale(1, -1);
  c.drawImage(a, 0, 0, W, H, 0, 0, W, H);
  c.restore();
  q(
    0,
    level,
    W,
    200,
    grad(c.createLinearGradient(0, level, 0, 650), ["#c3805938", "#4b392cb0", "#151514fa"]),
  );
  for (let j = 0; j < 2100; j++) {
    let x = R() * 1220,
      y = level + R() * 184;
    let f = (y - level) / 180;
    let z = Math.sin(f * 12) * 10;
    let ok = Math.abs(x - (night ? 847 : dawn ? 982 : 890) - z) < R() * (75 + 50 * f);
    let t =
      ok && R() < 0.52
        ? night
          ? "#ecad707a"
          : dawn
            ? "#ffdc9bc2"
            : "#f9ab6dc2"
        : R() < 0.48
          ? "#120f0c77"
          : "#f1ae733d";
    dot(x, y, 1 + R() * (3 + f * 26), t, 0.3 + R() * 0.75);
  }
  for (let j = 0; j < 26; j++) {
    let y = 458 + R() * 70;
    line(735 + R() * 140, y, 830 + R() * 130, y, "#ffbf853d", 0.5 + R());
  }
  poly(
    "#171715",
    0,
    424,
    473,
    436,
    576,
    455,
    741,
    465,
    623,
    478,
    461,
    476,
    541,
    488,
    701,
    496,
    846,
    536,
    593,
    552,
    785,
    575,
    760,
    661,
    0,
    670,
  );
  hedge(0, 540, 451, "#191a16", 46);
  for (let j = 0; j < 14; j++) tree(410 + R() * 175, 454, 20 + R() * 65, "#191a16", 0.25);
  poly(
    "#151514",
    1200,
    430,
    1137,
    451,
    1066,
    474,
    1200,
    465,
    1200,
    491,
    1000,
    540,
    1087,
    552,
    906,
    618,
    896,
    660,
    1200,
    660,
  );
  function reeds(x, y, h) {
    for (let j = 0; j < 28; j++) {
      let x0 = x + R() * 28,
        x1 = x0 + (R() - 0.52) * h * 0.82,
        y1 = y - R() * h;
      c.beginPath();
      c.moveTo(x0 - 1.6, y);
      c.quadraticCurveTo(x0, y1 + 4, x1, y1);
      c.lineTo(x0 + 1.6, y);
      c.fillStyle = "#151514";
      c.fill();
      if (j % 5 == 1) line(x1, y1, x1 + (x1 - x0) * 0.24, y1 - h * 0.15, "#151514", 2.3);
    }
  }
  for (let j = 0; j < 42; j++) {
    let x = R() * 410 + 329;
    reeds(x, 520 + (x - 440) * 0.23, 10 + R() * 54);
  }
  for (let j = 0; j < 23; j++) {
    let x = 1010 + R() * 196;
    reeds(x, 568 - (x - 1010) * 0.24, 21 + R() * 80);
  }
  let veil = c.createLinearGradient(0, 0, 855, 0);
  veil.addColorStop(0, "#151514");
  veil.addColorStop(0.29, "#151514fc");
  veil.addColorStop(0.59, "#151514e6");
  veil.addColorStop(0.87, "#1515143b");
  veil.addColorStop(1, "#15151400");
  q(0, 0, W, H, veil);
  q(0, 0, W, 192, grad(c.createLinearGradient(0, 0, 0, 192), ["#151514", "#15151436", "#15151400"]));
  q(0, 540, W, 110, grad(c.createLinearGradient(0, 540, 0, H), ["#15151400", "#151514b0", "#151514"]));
  if (!bakeSails) return;
  let px = c.getImageData(0, 0, a.width, a.height),
    z = px.data;
  for (let i = 0; i < z.length; i += 4) {
    let m = (R() + R() - 1) * Math.min(z[i] * 0.19, 29);
    z[i] += m;
    z[i + 1] += m;
    z[i + 2] += m;
  }
  c.putImageData(px, 0, 0);
}
