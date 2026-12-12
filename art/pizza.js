function pizza(canvas) {
  canvas.width = 610;
  canvas.height = 610;
  const p = canvas.getContext("2d", { willReadFrequently: true });
  p.scale(2, 2);
  p.translate(145, 154);
  let z = 9921,
    rand = () => {
      z = (Math.imul(z, 1664525) + 1013904223) >>> 0;
      return z / 4294967296;
    },
    R = (n) => n * rand();
  function spot(x, y, r, col, yr = r, t = 0) {
    p.beginPath();
    p.ellipse(x, y, r, yr, t, 0, Math.PI * 2);
    p.fillStyle = col;
    p.fill();
  }
  function rim(rad, rand, col) {
    p.beginPath();
    for (let i = 0; i < 240; i++) {
      let t = (i * Math.PI) / 120;
      let r = rad + rand * (R(0.8) + Math.sin(t * 7) + Math.cos(t * 9) * 0.7 + Math.sin(t * 15) * 0.6);
      p.lineTo(r * Math.cos(t), r * Math.sin(t));
    }
    p.closePath();
    p.fillStyle = col;
    p.fill();
  }
  function scat(radius, n, sz, colors) {
    for (let j = 0; j < n; j++) {
      let t = R(6.283),
        r = radius * Math.sqrt(rand());
      spot(r * Math.cos(t), r * Math.sin(t), R(sz), colors[j % colors.length], R(sz * 0.82), t);
    }
  }
  function leaf(x, y, t, k) {
    p.save();
    p.translate(x, y);
    p.rotate(t);
    p.scale(k, k);
    p.fillStyle = "#25221555";
    spot(0, 4, 14, "#322b0a65", 8, 0.55);
    p.beginPath();
    p.moveTo(-14, -4);
    p.bezierCurveTo(-3, -8, 13, -13, 15, 3);
    p.bezierCurveTo(3, 14, -6, 9, -14, -4);
    p.fillStyle = "#3c471e";
    p.fill();
    p.beginPath();
    p.moveTo(-14, -4);
    p.bezierCurveTo(-1, -2, 7, -2, 15, 3);
    p.bezierCurveTo(3, 14, -6, 9, -14, -4);
    p.fillStyle = "#778239";
    p.fill();
    p.beginPath();
    p.moveTo(-14, -4);
    p.quadraticCurveTo(-4, -2, 17, 3);
    p.lineWidth = 0.8;
    p.strokeStyle = "#93a34f";
    p.stroke();
    p.restore();
  }
  function cheese(x, y, r) {
    p.save();
    p.translate(x, y);
    p.rotate(R(5));
    p.scale(1, 0.77 + R(0.43));
    rim(r, 2, "#fcdfa7");
    scat(r * 0.98, 19, 3, ["#dd862e60", "#ffedc3cb", "#c9683288"]);
    p.restore();
  }
  function tomato(x, y, r) {
    p.save();
    p.translate(x, y);
    p.rotate(R(5));
    p.scale(0.94, 0.89);
    spot(0, 2, r + 1, "#a12810");
    spot(0, 0, r, "#ec4f19");
    for (let j = 0; j < 3; j++) {
      p.rotate((Math.PI * 2) / 3);
      spot(0, r * 0.45, r * 0.58, "#b52f10", r * 0.33);
      for (let n = 0; n < 4; n++) spot(R(r * 0.7) - r * 0.35, r * 0.35 + R(3), 1.2, "#ffb341", 0.7, 1);
    }
    p.restore();
  }
  p.save();
  p.shadowColor = "#080504";
  p.shadowBlur = 18;
  p.shadowOffsetY = 16;
  rim(128, 1.4, "#66361e");
  p.restore();
  rim(128, 1.4, "#8e4a22");
  rim(126, 1.5, "#db873e");
  rim(122, 1.5, "#f4b65f");
  scat(124, 3300, 3, ["#8d45126b", "#99401052", "#ffe197a5", "#ffc672df"]);
  for (let j = 0; j < 145; j++) {
    let t = R(6.283),
      r = 115 + R(9);
    spot(
      r * Math.cos(t),
      r * Math.sin(t),
      R(4.5) + 0.6,
      ["#753219", "#8f421f", "#4a2514", "#bd692b"][j % 4],
      R(2.5) + 0.2,
      t + 1.57,
    );
  }
  rim(111, 1.5, "#9b2511");
  rim(108, 2, "#df4a19");
  scat(106, 650, 5, ["#ff9627a4", "#981e068f", "#832008af", "#ec5d29", "#ef7226"]);
  for (let j = 0; j < 39; j++) {
    let t = j * 2.39,
      r = 98 * Math.sqrt(j / 39);
    cheese(r * Math.cos(t), r * Math.sin(t), 10 + R(10));
  }
  scat(105, 430, 3, ["#9e321b78", "#bb4c17b0", "#ffeed498", "#ffd17c"]);
  for (let j = 0; j < 11; j++) {
    let t = j * 2.39 + 0.6,
      r = 95 * Math.sqrt((j + 0.4) / 11);
    tomato(r * Math.cos(t), r * Math.sin(t), 10 + R(4));
  }
  scat(107, 380, 1.75, ["#411f11", "#dd7012ad", "#49401cda", "#cf5e33"]);
  for (let j = 0; j < 10; j++) {
    let t = j * 2.39 + 2.44,
      r = 96 * Math.sqrt((j + 0.54) / 10);
    let x = r * Math.cos(t),
      y = r * Math.sin(t);
    leaf(x, y, t + 0.99, 0.9 + R(0.3));
    if (j % 2) leaf(x + 12 * Math.cos(t), y + 9 * Math.sin(t), t + 3, 0.76);
  }
}
