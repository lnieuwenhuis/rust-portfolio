function poster(canvas, key, time = "dusk") {
  const D = 2,
    c = canvas.getContext("2d", { willReadFrequently: true });
  canvas.width = 400 * D;
  canvas.height = 460 * D;
  c.scale(D, D);
  let z = 182,
    rand = () => {
      z = (Math.imul(z, 1664525) + 1013904223) >>> 0;
      return z / 4294967296;
    },
    R = (n) => n * rand();
  const ink = "#201f1b",
    coal = "#2b2924",
    milk = "#f7e9c9",
    clay = "#c75b37",
    sand = "#e9d8b7";
  function shape(fill, d, stroke, w) {
    let path = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(path);
    }
    if (stroke) {
      c.lineWidth = w;
      c.strokeStyle = stroke;
      c.stroke(path);
    }
  }
  function spot(x, y, r, col, yr = r, ang = 0) {
    c.beginPath();
    c.ellipse(x, y, r, yr, ang, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  }
  function q(x, y, w, h, t) {
    c.fillStyle = t;
    c.fillRect(x, y, w, h);
  }
  function ray(x, y, x1, y1, t, w = 1) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x1, y1);
    c.lineWidth = w;
    c.strokeStyle = t;
    c.stroke();
  }
  function star(x, y, r, t) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    shape(t, "M0 -1Q.08 -.08 .76 0Q.06 .09 0 1Q-.06 .09 -.76 0Q-.08 -.08 0 -1");
    c.restore();
  }
  if (key === "motor") {
    q(0, 0, 400, 460, "#cc5e39");
    c.save();
    c.translate(200, 218);
    c.rotate(-0.16);
    c.translate(-200, -218);
    for (let j = 0; j < 20; j++) {
      let y = 120 + j * 14;
      q(-60, y, 98 + R(120), 0.8 + R(2), "#f8bc8299");
    }
    for (let j = 0; j < 6; j++) {
      let y = 153 + j * 35;
      q(-60, y, 162 + R(55), 5 + (j % 3) * 2, "#f3d09b");
    }
    shape(
      ink,
      "M88 285Q54 229 84 162C114 87 213 68 275 110Q306 132 320 178L331 224L304 251L347 294L340 328Q331 359 302 377L238 363L152 315L93 303Z",
    );
    shape(
      milk,
      "M78 246C58 140 156 66 242 98Q287 107 311 168L279 167L250 180L232 200L245 254L303 257L346 297L330 326L289 343L152 300L90 288Z",
    );
    shape(
      "#d5b484",
      "M89 279Q144 288 194 268C202 263 246 230 246 230L253 258L303 260L340 292L313 308L249 323L168 305L93 299Z",
    );
    shape(ink, "M96 287Q84 282 81 267Q115 203 161 147Q207 97 231 94L247 99Q199 124 163 174Q121 224 106 284Z");
    shape(clay, "M75 240C97 188 164 112 217 93L225 95C177 118 106 195 79 255Z");
    shape(clay, "M116 290C133 232 218 124 257 104L271 116C216 152 165 217 134 294Z");
    shape(ink, "M166 300Q209 279 230 261L254 269L234 292L304 326L333 318L317 349L296 366L249 355Z");
    shape(milk, "M98 290Q176 295 291 348L288 359L230 345L149 309L96 302Z");
    shape(ink, "M104 311L228 354Q291 380 309 367L300 383Q243 381 201 358L99 318Z");
    shape(ink, "M211 183Q216 164 251 158Q285 152 316 158Q337 178 347 229L332 243L341 264L264 251L244 238Z");
    shape("#393831", "M246 173Q298 157 314 165L335 208L324 228L265 217Z");
    shape("#686258", "M272 165L292 164L326 222L311 220Z");
    shape("#b8ab93", "M299 166L305 166L330 211L326 211Z");
    shape(null, "M245 172Q265 155 313 162L318 171", milk, 3.8);
    shape(ink, "M218 226L276 258L238 255Z");
    spot(222, 198, 28, ink);
    spot(222, 198, 20, "#aaa28a");
    spot(222, 198, 16, coal);
    spot(222, 198, 8, sand);
    ray(219, 192, 226, 204, ink, 3);
    shape(ink, "M287 277L328 275L339 287L300 305Z");
    for (let j = 0; j < 3; j++) ray(300 + j * 8, 281, 307 + j * 7, 294 - j * 3, "#ebcc91", 3);
    shape(milk, "M169 157Q201 115 236 107Q193 129 169 157Z");
    for (let k = 0; k < 8; k++) spot(139 + 7 * k, 289 + 2 * k, 2.1, ink);
    c.restore();
    star(67, 107, 21, milk);
    star(319, 79, 12, milk);
    star(345, 355, 23, milk);
  } else if (key === "macro") {
    q(0, 0, 400, 460, "#242622");
    c.save();
    c.translate(192, 225);
    c.rotate(-0.24);
    c.translate(-192, -225);
    shape("#87916b", "M218 163Q204 31 353 56Q343 138 218 163");
    shape("#55604a", "M218 163Q261 88 353 56Q346 139 218 163");
    for (let j = 0; j < 75; j++) {
      let u = R(1),
        x = 225 + 118 * u,
        y = 149 - 90 * u - 14 * Math.sin(Math.PI * u);
      ray(
        x,
        y,
        x + 16 * Math.sin(u * 3.14),
        y - 32 * Math.sin(u * 3.14),
        j % 2 ? "#e7d8a633" : "#30382f66",
        R(2),
      );
    }
    shape("#d9cc92", "M210 155Q239 93 346 59Q246 99 216 160Z");
    shape("#637154", "M198 153Q169 39 61 85Q101 174 198 153Z");
    shape("#98a277", "M198 153Q145 90 61 85Q98 88 134 116L198 153");
    shape(null, "M203 157Q194 92 174 78", "#c8ae77", 7);
    spot(201, 254, 134, "#9b4127", 132);
    spot(193, 250, 134, "#df6232", 130);
    spot(190, 245, 123, "#ffb866", 123);
    spot(190, 245, 119, "#f9e3b1", 119);
    let count = 10;
    for (let j = 0; j < count; j++) {
      c.save();
      c.translate(190, 245);
      c.rotate((j / count) * 2 * Math.PI);
      let r = 102 + R(10),
        w = 30.5;
      shape(
        ["#e76a32", "#ed8037", "#e6672c"][j % 3],
        "M 10 -1 Q 6 -4 17 -7 L " +
          (r - 11) +
          " -" +
          w +
          " Q " +
          (r + 14) +
          " -34 " +
          (r + 2) +
          " 22 Q " +
          (r + 1) +
          " 34 " +
          (r - 8) +
          " 30 L 14 5Z",
      );
      for (let n = 0; n < 150; n++) {
        let a = R(0.515) - 0.257,
          rr = 12 + Math.sqrt(rand()) * (r - 17);
        spot(
          rr * Math.cos(a),
          rr * Math.sin(a),
          1 + R(7),
          ["#ffb353c9", "#facf818c", "#b9402055", "#f8c0718a", "#aa351815"][n % 5],
          0.25 + R(1.7),
          a + R(0.25),
        );
      }
      if (j % 3 == 0) spot(37, 6, 9, milk, 2.7, 0.1);
      c.restore();
    }
    for (let j = 0; j < 2100; j++) {
      let a = R(6.283),
        r = 121 + R(11);
      spot(190 + r * Math.cos(a) + 2, 245 + r * Math.sin(a) + 2, R(1.35), "#79280e65");
    }
    spot(190, 245, 11, "#f7ddb3");
    c.restore();
    star(69, 325, 20, milk);
    star(312, 137, 19, milk);
    star(335, 121, 7, milk);
    star(320, 372, 12, milk);
  } else {
    const night = time === "night",
      day = time === "dawn",
      sky = c.createLinearGradient(0, 20, 0, 250);
    sky.addColorStop(0, night ? "#19171f" : "#e5af92");
    sky.addColorStop(1, night ? "#836051" : "#ffedbe");
    q(0, 0, 400, 460, time === "dusk" ? "#e7d6b7" : sky);
    if (night) {
      let bak = z;
      for (let j = 0; j < 175; j++) spot(R(400), R(220), R(1.05), "#ffedda");
      z = bak;
      spot(103, 120, 31, "#ffdea2");
      spot(116, 110, 28, "#393038");
      star(275, 114, 4.2, milk);
      star(170, 69, 3.8, milk);
    } else if (day) spot(311, 167, 42, "#fff5ce");
    else spot(220, 178, 127, "#c55d3b");
    for (let j = 0; j < 85; j++) {
      let x = R(400),
        y = 100 + R(165);
      spot(x, y, R(90), night ? "#f5d6b00b" : j % 2 ? "#e8d5b845" : "#a9533615", 0.15 + R(1.6));
    }
    function mountain(x, y, ext, h, col) {
      if (night) col = y < 182 ? "#503c3b" : y < 237 ? "#372c30" : y < 260 ? "#251f22" : "#17161b";
      if (day) col = y < 182 ? "#dca585" : y < 237 ? "#ba8465" : y < 260 ? "#795644" : "#46362b";
      c.beginPath();
      c.moveTo(x - ext, 460);
      let v = 0;
      for (let j = -ext; j <= ext; j++) {
        v = 0.85 * v + R(4) - 2;
        c.lineTo(x + j, y + (Math.abs(j) * h) / ext + v + 6 * Math.sin(j / 9) + 3 * Math.sin(j / 4));
      }
      c.lineTo(x + ext, 460);
      c.fillStyle = col;
      c.fill();
    }
    mountain(23, 176, 226, 163, "#b58664");
    mountain(337, 156, 132, 165, "#b58664");
    mountain(355, 202, 198, 135, "#876652");
    mountain(61, 221, 202, 121, "#926d52");
    mountain(306, 256, 203, 89, "#664d3c");
    function tower(x, y, w, h, a, roof, flag) {
      let t = night ? "#19151b" : a ? "#302820" : "#5f4432";
      q(x - w * 0.5, y, w, h, t);
      q(x - w * 0.5, y, w * 0.2, h, night ? "#3f302e" : "#987154");
      q(x - w * 0.57, y, w * 1.14, w * 0.18, t);
      if (roof) {
        shape(
          ink,
          "M " +
            (x - w * 0.68) +
            " " +
            y +
            " L " +
            x +
            " " +
            (y - w * 1.8) +
            " L " +
            (x + w * 0.68) +
            " " +
            y +
            "Z",
        );
        shape(
          night ? "#473334" : "#674837",
          "M " +
            (x - w * 0.68) +
            " " +
            y +
            " L " +
            x +
            " " +
            (y - w * 1.8) +
            " L " +
            (x - w * 0.28) +
            " " +
            y +
            "Z",
        );
      } else for (let j = 0; j <= 4; j++) q(x - w * 0.57 + j * w * 0.25, y - 5, w * 0.135, 5, t);
      if (flag) {
        let top = y - w * 1.8 - 23;
        ray(x, top, x, y, t, 1.9);
        shape(ink, "M" + x + " " + top + "q13 6 36 -1q -14 15 -36 10Z");
      }
      for (let j = 0; j < h - 13; j += 15) {
        q(x - w * 0.08, y + 8 + j, w * 0.11, 6, night ? "#ffd18e" : j % 3 ? "#ae8859" : sand);
        if (w > 22) q(x + w * 0.21, y + 8 + j, w * 0.11, 6, j % 3 ? "#cd9b5b" : sand);
      }
    }
    tower(191, 165, 24, 113, 0, 1);
    tower(248, 168, 17, 115, 0, 1);
    tower(216, 146, 29, 116, 1, 1, 1);
    tower(176, 193, 21, 84, 1, 0);
    tower(238, 201, 23, 80, 1, 1);
    tower(145, 213, 18, 80, 1, 1);
    tower(269, 223, 13, 70, 1, 1);
    tower(207, 217, 40, 60, 1, 0);
    q(146, 243, 120, 41, ink);
    for (let j = 0; j < 23; j++) q(147 + j * 5.25, 238, 3.5, 6, ink);
    shape(sand, "M195 290L195 259Q202 244 209 259L209 290Z");
    mountain(215, 253, 127, 83, "#302920");
    mountain(152, 285, 173, 140, "#382e25");
    mountain(263, 294, 194, 88, "#2d2721");
    shape(
      night ? "#785647" : "#d4ad77",
      "M198 273C181 284 238 303 196 321C77 374 281 368 167 460H251C309 369 105 376 209 324C244 305 198 285 204 273Z",
    );
    for (let j = 0; j < 850; j++) {
      let x = R(400),
        y = 270 + R(190);
      if (Math.abs(x - 201) < 48 + Math.abs(y - 310) * 0.19) continue;
      ray(x, y, x - 5, y + R(32), "#8e77574a", 0.6 + R(2));
    }
    function fir(x, y, h, t) {
      q(x - h * 0.014, y - h, h * 0.028, h, t);
      for (let n = 0; n < 90; n++) {
        let k = rand(),
          u = (R(2) - 1) * h * 0.2 * k;
        ray(x, y - h + k * h * 0.8, x + u, y - h + k * h * 0.8 + h * 0.085, t, h * 0.024);
      }
    }
    for (let j = 0; j < 77; j++) {
      let x = R(415),
        d = Math.abs(x - 209);
      if (d > 80) fir(x, 485 - d * 0.45 + R(85), 45 + R(105), ink);
    }
    fir(16, 445, 245, ink);
    fir(375, 475, 239, ink);
    fir(94, 525, 193, ink);
    fir(338, 522, 176, ink);
    if (!night)
      for (let [x, y, w] of [
        [84, 110, 12],
        [103, 91, 9],
        [135, 102, 6],
        [281, 148, 5],
        [303, 132, 8],
      ]) {
        c.save();
        c.translate(x, y);
        c.scale(w, w);
        shape(ink, "M-1 -.5Q-.25 -.5 0 0Q.24 -.5 1 -.4Q.3 -.2 0 .28Q-.3 -.2 -1 -.5");
        c.restore();
      }
  }
}
