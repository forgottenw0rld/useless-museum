// How every hall looks. Everything is drawn on a 192 x 108 canvas and enlarged by the page.
const W = 192, H = 108;

function pen(ctx) {
  const rect = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const dot = (x, y, color) => rect(x, y, 1, 1, color);
  // shapes are filled row by row, so their edges stay sharp pixels
  const oval = (cx, cy, rx, ry, color) => {
    for (let y = -ry; y <= ry; y++) {
      const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.5)) ** 2)));
      rect(cx - half, cy + y, half * 2 + 1, 1, color);
    }
  };
  const poly = (points, color) => {
    const ys = points.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [];
      points.forEach(([x1, y1], i) => {
        const [x2, y2] = points[(i + 1) % points.length];
        if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
      });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) rect(xs[i], y, Math.round(xs[i + 1]) - Math.round(xs[i]) + 1, 1, color);
    }
  };
  const sprite = (rows, x, y, colors = COLORS) => rows.forEach((row, j) => [...row].forEach((c, i) => {
    if (c !== ".") dot(x + i, y + j, colors[c]);
  }));
  const pedestal = (x, y, front, side, top, w = 34, h = 30) => {
    rect(x - w / 2, y, w, h, front); rect(x + w / 2 - 7, y, 7, h, side);
    rect(x - w / 2 - 3, y - 4, w + 6, 5, top); rect(x - w / 2 - 3, y + h - 3, w + 6, 4, top);
  };
  return { ctx, rect, dot, oval, poly, sprite, pedestal };
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// a soft light made of a few steps with a dotted edge, drawn once and reused
function makeGlow(cx, cy, radius, color, strength, steps = 5) {
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d"), image = ctx.createImageData(W, H);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const near = Math.max(0, 1 - Math.hypot(x - cx, y - cy) / radius);
    const level = Math.floor(near * steps + (BAYER[(y % 4) * 4 + (x % 4)] / 16) * 0.9) / steps;
    image.data.set([r, g, b, Math.min(1, level) * strength * 255], (y * W + x) * 4);
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

// the same "random" numbers every time
function seeded(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
}

const drops = Array.from({ length: 42 }, seededList(2, 3));
const stars = Array.from({ length: 90 }, seededList(5, 3));
const nightStars = Array.from({ length: 22 }, seededList(9, 3));
const dust = Array.from({ length: 24 }, seededList(8, 3));
function seededList(seed, n) { const next = seeded(seed); return () => Array.from({ length: n }, next); }

function flame(p, x, y, t) {
  const h = 9 + Math.round(Math.sin(t * 9) * 1.5 + Math.sin(t * 23)), lean = Math.round(Math.sin(t * 5) * 1.3);
  p.poly([[x - 3, y], [x - 4, y - 4], [x + lean, y - h], [x + 4, y - 4], [x + 3, y]], "#f7943d");
  p.poly([[x - 2, y], [x + lean, y - h + 4], [x + 2, y]], "#ffd866");
}
function ring(p, cx, cy, rx, ry, color) {
  for (let a = 0; a < 110; a++) p.dot(cx + Math.cos(a / 17.5) * rx, cy + Math.sin(a / 17.5) * ry, color);
}

// x, y: where the exhibit stands. cat: where the guard sleeps. letter: where a letter lies. painting: a portrait that blinks.
// digit: a number of the code, its place and colour. float: the guard cannot walk here. wear: what is on the guard's head.
// back: drawn once. live: drawn every frame behind the exhibit. front: every frame before it.
const SCENES = {
  night: {
    x: 88, y: 60, cat: [17, 82], letter: [118, 86], fur: FUR.grey, zzz: "#cfe0ff",
    paper: ["#f4e3c1", "#4a2330", "#74493d", "#a63a46"],
    glow: () => makeGlow(88, 34, 60, "#ffce7a", 0.5),
    back(p) {
      p.rect(0, 0, W, H, "#2a2f5e");
      for (let x = 0; x < W; x += 12) p.rect(x, 0, 1, 78, "#262a56");
      p.rect(12, 10, 44, 48, "#5b3b36"); p.rect(15, 13, 38, 42, "#141a40");
      p.oval(42, 24, 6, 6, "#ffeeb8"); p.oval(45, 22, 5, 5, "#141a40");
      p.rect(9, 57, 50, 4, "#74493d"); p.rect(0, 74, W, 34, "#5a3a45");
      for (const y of [81, 90, 100]) p.rect(0, y, W, 1, "#4c303c");
      p.oval(88, 97, 50, 7, "#8a3b4a"); p.oval(88, 97, 44, 5, "#a84d58");
      p.pedestal(88, 64, "#c9b7a6", "#a18c80", "#e6d6c2");
      p.rect(86, 0, 4, 8, "#3a2b3a"); p.poly([[80, 14], [96, 14], [92, 8], [84, 8]], "#e0a34a");
      p.rect(12, 93, 34, 5, "#7d4f9a");
    },
    live(p, t) {
      nightStars.forEach(([a, b, c]) => { if (Math.sin(t * 1.5 + c * 40) > -0.6) p.dot(16 + a * 36, 14 + b * 38, "#cfe0ff"); });
      p.rect(33, 13, 2, 42, "#5b3b36"); p.rect(15, 33, 38, 2, "#5b3b36");
    },
    front(p) {
      p.ctx.globalAlpha = 0.14; p.rect(70, 24, 36, 36, "#cfe6ff"); p.ctx.globalAlpha = 1;
      for (const line of [[70, 24, 36, 1], [70, 24, 1, 36], [105, 24, 1, 36]]) p.rect(...line, "#cfe6ff");
      for (let i = 0; i < 9; i++) { p.dot(74 + (i >> 1), 37 - i, "#eaf4ff"); p.dot(77 + (i >> 1), 37 - i, "#eaf4ff"); }
    },
    wear(p, x, y) {
      if (state.cap) return;                            // the cap now belongs to the visitor
      p.rect(x + 4, y - 1, 5, 3, "#33448c"); p.rect(x + 3, y + 2, 8, 1, "#1f2a5c"); p.dot(x + 6, y, "#ffd866");
    },
  },
  attic: {
    x: 95, y: 72, digit: [108, 84, 3, "#4a2816"], cat: [26, 86], letter: [21, 41], fur: FUR.ginger, zzz: "#ffe9d0",
    paper: ["#fff3d6", "#4a2b1c", "#5d3826", "#b04a2c"],
    back(p) {
      p.rect(0, 0, W, H, "#8a5a3c");
      for (let y = 0; y < 80; y += 9) p.rect(0, y, W, 1, "#774a31");
      p.poly([[0, 0], [56, 0], [0, 50]], "#5d3826"); p.poly([[W, 0], [W - 56, 0], [W, 50]], "#5d3826");
      p.rect(70, 6, 26, 26, "#5d3826"); p.rect(73, 9, 20, 20, "#ffe9a8");
      p.rect(82, 9, 2, 20, "#5d3826"); p.rect(73, 18, 20, 2, "#5d3826");
      p.rect(0, 78, W, 30, "#6b4029"); for (const y of [85, 94, 103]) p.rect(0, y, W, 1, "#5a3421");
      for (const [x, y, w, h] of [[8, 60, 26, 20], [14, 46, 18, 14], [146, 64, 30, 18], [154, 50, 20, 14]]) {
        p.rect(x, y, w, h, "#c98f55"); p.rect(x, y, w, 3, "#e0ac70"); p.rect(x + w / 2 - 2, y, 4, h, "#e9d3a3");
      }
      p.rect(66, 76, 58, 22, "#a86a3c"); p.rect(66, 76, 58, 4, "#c98750"); p.rect(66, 86, 58, 2, "#7a4727");
      p.rect(92, 84, 6, 7, "#ffd866"); p.rect(78, 72, 34, 4, "#c95a68"); p.rect(78, 72, 34, 1, "#e58a8a");
    },
    live() {},
    front(p, t) {
      p.ctx.globalAlpha = 0.17 + Math.sin(t * 0.4) * 0.03;
      for (let y = 29; y < H; y++) { const a = 73 + (y - 29) * 0.12; p.rect(a, y, Math.round(20 + (y - 29) * 0.63), 1, "#ffe9a8"); }
      p.ctx.globalAlpha = 1;
      dust.forEach(([a, b, c]) => {
        const y = 32 + ((b * 66 + t * (1.5 + c * 2)) % 66);
        p.dot(78 + a * 14 + (y - 29) * 0.35 * a + Math.sin(t * 0.7 + c * 9) * 3, y, "#fff6d0");
      });
    },
  },
  fire: {
    x: 104, y: 62, cat: [58, 86], letter: [30, 21], painting: [68, 12], fur: FUR.ginger, zzz: "#ffedc9",
    paper: ["#ffedc9", "#4a1f24", "#5c2c2c", "#a03a3a"],
    glow: () => makeGlow(34, 66, 92, "#ffb050", 0.5), flicker: true,
    back(p) {
      p.rect(0, 0, W, H, "#7b3f45"); for (let x = 0; x < W; x += 16) p.rect(x, 0, 6, 76, "#85474c");
      p.rect(0, 72, W, 36, "#53322f"); for (const y of [80, 90, 100]) p.rect(0, y, W, 1, "#452826");
      p.rect(8, 30, 52, 48, "#a9695a");
      for (let j = 0; j < 8; j++) { p.rect(8, 30 + j * 6, 52, 1, "#8b5248"); for (let i = 0; i < 5; i++) p.rect(8 + (j % 2) * 5 + i * 10, 30 + j * 6, 1, 6, "#8b5248"); }
      p.rect(4, 26, 60, 5, "#6b3f2f"); p.rect(18, 46, 32, 32, "#1d1118");
      p.rect(12, 18, 8, 8, "#5fae8b"); p.rect(14, 12, 4, 6, "#7fd0a5"); p.rect(48, 17, 10, 9, "#ffd866"); p.rect(50, 19, 6, 5, "#fff1d6");
      p.oval(100, 99, 58, 7, "#355c58"); p.oval(100, 99, 51, 5, "#4a7a70");
      p.pedestal(104, 66, "#9c5f3f", "#7c4830", "#c4845a", 30, 28); p.oval(104, 63, 13, 1, "#ffd2b0");
    },
    live(p, t) {
      [["#e2583e", 11, 0], ["#f7943d", 8, 2], ["#ffd866", 4, 4]].forEach(([color, half, up], k) => {
        const s = (n) => Math.round(Math.sin(t * (7 + n) + n * 2 + k) * 2);
        p.poly([[34 - half, 76], [34 - half + 2, 62 + up + s(1)], [32, 67 + s(4)], [35, 52 + up * 2 + s(2)], [38, 66 + s(5)],
          [34 + half - 2, 60 + up + s(3)], [34 + half, 76]], color);
      });
      const spark = (t * 14) % 24; p.dot(30 + Math.sin(t * 2) * 6, 70 - spark, "#ffd866");
      p.rect(20, 75, 28, 3, "#6b3f2f");
    },
    front() {},
  },
  rain: {
    x: 102, y: 64, cat: [26, 87], letter: [36, 57], fur: FUR.black, zzz: "#fff1d6",
    paper: ["#fff6e3", "#3c3a3a", "#d9764a", "#b5533c"],
    glow: () => makeGlow(102, 48, 44, "#ffe6b0", 0.24),
    back(p) {
      p.rect(0, 0, W, H, "#4f7f86"); for (let y = 0; y < 70; y += 6) p.rect(0, y, W, 1, "#497780");
      p.rect(4, 6, 72, 58, "#f0dcc0"); p.rect(7, 9, 66, 52, "#6f9fb0");
      p.poly([[7, 61], [7, 40], [20, 30], [34, 42], [48, 26], [72, 46], [72, 61]], "#578795");
      for (const [x, y] of [[16, 48], [22, 44], [44, 40], [52, 46], [58, 40], [33, 52]]) p.rect(x, y, 3, 3, "#ffe08a");
      p.rect(0, 76, W, 32, "#a8704f"); for (const y of [84, 94]) p.rect(0, y, W, 1, "#94603f");
      p.pedestal(102, 68, "#f0c9a0", "#d2a27a", "#ffe6c4", 32, 28);
      p.oval(38, 100, 30, 5, "#e8a0a0");
    },
    live(p, t) {
      drops.forEach(([a, b, c]) => {
        const y = 9 + ((b * 48 + t * (34 + c * 26)) % 48); p.rect(7 + a * 65, y, 1, 4, "#b9dbe4");
      });
      p.rect(39, 9, 2, 52, "#f0dcc0"); p.rect(1, 62, 78, 5, "#fff1d6");
      [[10, "#5fa06a"], [62, "#7bbf7a"]].forEach(([x, green]) => { p.oval(x + 4, 49, 6, 6, green); p.rect(x, 54, 8, 8, "#d9764a"); });
    },
    front() {},
  },
  moon: {
    x: 94, y: 56, cat: [24, 80], float: "hop", letter: [116, 98], fur: FUR.moon, zzz: "#cfe9ff",
    paper: ["#221a58", "#e6e0ff", "#e6e0ff", "#ffe6a0"],
    glow: () => makeGlow(94, 50, 32, "#ffe6a0", 0.3),
    back(p) {
      p.rect(0, 0, W, H, "#161038"); p.oval(34, 24, 15, 15, "#4fb0c9"); p.oval(29, 20, 6, 4, "#7fd58f"); p.oval(41, 30, 6, 4, "#7fd58f");
      p.oval(96, 192, 150, 112, "#a79fcb");
      for (const [x, y, a, b] of [[22, 101, 9, 3], [168, 96, 12, 4], [140, 105, 7, 2]]) p.oval(x, y, a, b, "#8f86b8");
      p.oval(94, 62, 34, 34, "#4a3f94"); p.oval(94, 62, 32, 32, "#352c78"); p.rect(58, 86, 74, 22, "#a79fcb"); p.rect(60, 82, 68, 5, "#e6e0ff");
      p.pedestal(94, 60, "#d9d2f5", "#aca3d6", "#ffffff", 28, 22);
    },
    live(p, t) {
      stars.forEach(([a, b, c]) => {
        const x = a * W, y = b * 66;
        if (Math.hypot(x - 94, y - 62) < 36 || Math.hypot(x - 34, y - 24) < 17) return;
        if (Math.sin(t * (0.6 + c) + c * 50) > -0.5) p.dot(x, y, ["#ffffff", "#a99cf0", "#6f62c0"][Math.floor(c * 3)]);
      });
      const s = (t * 40) % 700; if (s < 60) for (let i = 0; i < 7; i++) p.dot(150 + s - i, 8 + s / 2 - i / 2, i < 3 ? "#ffffff" : "#6f62c0");
    },
    front(p) {
      for (const [x, y] of [[74, 40], [73, 41], [72, 43], [71, 45], [71, 46]]) p.dot(x, y, "#ffffff");
    },
    wear(p, x, y) {                                     // the helmet
      for (let a = 0; a < 64; a++) p.dot(x + 6 + Math.cos(a / 10.2) * 9, y + 4 + Math.sin(a / 10.2) * 8, "#cfe9ff");
      p.dot(x + 1, y, "#ffffff"); p.dot(x + 1, y + 1, "#ffffff");
    },
  },
  egypt: {
    x: 94, y: 62, digit: [66, 71, 0, "#8f4a24"], cat: [22, 80], letter: [70, 100], fur: FUR.gold, zzz: "#ffe9a8",
    paper: ["#fbe6b3", "#4a2c14", "#8a5522", "#a8431f"],
    glow: () => makeGlow(94, 40, 70, "#ffc860", 0.32), flicker: true,
    back(p) {
      p.rect(0, 0, W, H, "#c98d4e");
      for (let y = 0; y < 80; y += 13) { p.rect(0, y, W, 1, "#b1763b"); for (let x = (y / 13 % 2) * 12; x < W; x += 24) p.rect(x, y, 1, 13, "#b1763b"); }
      // columns with signs: an eye, water, a bird, a sun and a cat
      const signs = [[".kk.", "kWWk", ".kk."], ["k.k.k", ".k.k."], [".kk.", "kkkk", "..k.", ".kk."], [".kk.", "kyyk", ".kk."], ["k..k", "kkkk", ".kk.", ".kk."], ["kkkk", "k..k"]];
      for (const x of [4, 60, 116]) {
        p.rect(x, 0, 14, 80, "#dba765"); p.rect(x + 10, 0, 4, 80, "#bd8344"); p.rect(x - 2, 0, 18, 5, "#e8bd7e"); p.rect(x - 2, 76, 18, 5, "#e8bd7e");
        for (let i = 0; i < 9; i++) p.sprite(signs[(i + x) % 6], x + 3, 9 + i * 7, { k: "#8f4a24", W: "#fff1d6", y: "#e2583e" });
      }
      p.rect(0, 80, W, 28, "#a8743d"); for (const y of [87, 97]) p.rect(0, y, W, 1, "#966534");
      p.pedestal(94, 66, "#e3b36e", "#bb8445", "#f4d090", 34, 30);
      p.rect(84, 74, 20, 12, "#d29c57"); p.sprite(["..k....k..", "..kk..kk..", "..kkkkkk..", "..kykkyk..", "...kkkk...", ".kkkkkkkk."], 87, 77, { k: "#8f4a24", y: "#ffd866" });
      p.rect(16, 91, 38, 6, "#b53a34"); p.rect(16, 91, 38, 1, "#e2583e"); p.rect(14, 92, 2, 4, "#ffd866"); p.rect(54, 92, 2, 4, "#ffd866");
      for (const x of [36, 102 + 48]) { p.rect(x, 34, 3, 14, "#5d3826"); p.rect(x - 2, 32, 7, 3, "#3a2413"); }
    },
    live(p, t) { flame(p, 37, 32, t); flame(p, 151, 32, t + 2); },
    front() {},
    wear(p, x, y) { p.rect(x + 2, y + 6, 9, 1, "#ffd866"); p.rect(x + 3, y + 7, 7, 1, "#5b8ad6"); },
  },
  sea: {
    x: 98, y: 60, cat: [24, 72], float: "swim", letter: [62, 97], fur: FUR.wet, zzz: "#cfe6ff",
    paper: ["#e4f4ee", "#123d4a", "#e8857a", "#b3423c"],
    glow: () => makeGlow(98, 44, 46, "#a8f0e0", 0.28),
    back(p) {
      ["#1f6f86", "#1b6179", "#17546b", "#13475d", "#103b50"].forEach((color, i) => p.rect(0, i * 18, W, 20, color));
      p.ctx.globalAlpha = 0.1; for (const x of [20, 78, 130]) p.poly([[x, 0], [x + 14, 0], [x - 14, 90], [x - 44, 90]], "#d8fff4"); p.ctx.globalAlpha = 1;
      p.poly([[0, 88], [0, 60], [14, 52], [30, 66], [44, 88]], "#0f3548"); p.poly([[118, 88], [140, 60], [160, 70], [176, 54], [192, 62], [192, 88]], "#0f3548");
      p.rect(0, 88, W, 20, "#d9b98a"); p.oval(40, 90, 40, 3, "#d9b98a"); p.oval(150, 90, 46, 4, "#d9b98a"); for (let x = 3; x < W; x += 11) p.dot(x, 94 + (x * 7) % 11, "#b99763");
      p.pedestal(98, 64, "#e8857a", "#bf5f5c", "#ffb3a0", 30, 32); for (const [x, y] of [[88, 72], [94, 80], [87, 88], [104, 74]]) p.oval(x, y, 1, 1, "#ffd0c0");
      p.sprite(["..r..", ".rrr.", "rrrrr", ".rrr.", ".r.r."], 118, 98); p.rect(68, 90, 7, 4, "#fff1d6"); p.rect(69, 89, 5, 1, "#fff1d6");
    },
    live(p, t) {
      for (const [x, h, k] of [[8, 34, 0], [14, 22, 1], [62, 26, 2], [124, 38, 3], [186, 30, 5]])
        for (let i = 0; i < h; i++) p.rect(x + Math.round(Math.sin(t * 0.9 + k + i * 0.18) * (i / h) * 4), 92 - i, 2, 1, i % 6 < 3 ? "#3f9a6a" : "#5fbf80");
      drops.slice(0, 16).forEach(([a, b, c]) => { const y = 88 - ((b * 88 + t * (6 + c * 8)) % 88), x = a * W + Math.sin(t + c * 9) * 2; p.dot(x, y, "#cfe6ff"); if (c > 0.6) p.dot(x + 1, y, "#cfe6ff"); });
      [[62, 24, 0, "#f29bb0"], [140, 40, 2, "#b59fd8"]].forEach(([x, y, k, color]) => {
        const up = Math.sin(t * 0.8 + k) * 5, open = Math.sin(t * 1.6 + k) > 0 ? 1 : 0; y += up;
        p.oval(x, y, 5 + open, 3, color); p.rect(x - 6, y + 1, 13, 3, "#17546b"); for (let i = -4; i <= 4; i += 2) p.rect(x + i + Math.round(Math.sin(t * 2 + i) * 0.8), y + 1, 1, 7, color);
      });
    },
    front() {},
    wear(p, x, y, t) {                                  // the guard lives in a bubble
      ring(p, x + 12, y + 5, 17, 13, "#cfe6ff"); p.rect(x + 1, y - 4, 4, 1, "#ffffff"); p.rect(x - 1, y - 3, 2, 1, "#ffffff");
      if (Math.floor(t * 0.5) % 3 === 0) p.dot(x + 26, y - 9 - (t * 6) % 8, "#cfe6ff");
    },
  },
  cellar: {
    x: 98, y: 66, digit: [104, 38, 7, "#9a94a8"], cat: [24, 86], letter: [72, 87], painting: [66, 18], fur: FUR.grey, zzz: "#ffe9a8",
    paper: ["#efe0c0", "#33281f", "#5b4a3a", "#8f2f2a"],
    glow: () => makeGlow(36, 46, 80, "#ffa850", 0.42), flicker: true,
    back(p) {
      p.rect(0, 0, W, H, "#4c4854");
      for (let j = 0; j < 9; j++) for (let i = -1; i < 11; i++) { const x = i * 19 + (j % 2) * 9, y = j * 9; p.rect(x + 1, y + 1, 17, 7, (i * 3 + j * 5) % 4 ? "#5c5866" : "#676272"); }
      p.rect(0, 80, W, 28, "#3c3844"); for (let i = 0; i < 12; i++) p.rect(i * 18 + 3, 82 + (i % 3) * 8, 13, 6, "#47424f");
      p.rect(118, 20, 8, 22, "#1d1b26"); p.oval(122, 20, 4, 4, "#1d1b26"); p.rect(121, 17, 1, 25, "#4c4854");   // a narrow window
      for (const [x, y] of [[4, 70], [140, 68], [162, 68], [151, 50]]) { p.oval(x + 9, y + 9, 10, 9, "#8a5a3c"); p.oval(x + 9, y + 9, 7, 6, "#a86a43"); p.rect(x - 1, y + 5, 21, 1, "#3a2413"); p.rect(x - 1, y + 13, 21, 1, "#3a2413"); p.rect(x + 8, y + 9, 2, 3, "#3a2413"); }
      p.rect(80, 70, 36, 28, "#7a7686"); p.rect(108, 70, 8, 28, "#625e6e"); p.rect(77, 66, 42, 5, "#918d9e"); p.rect(77, 95, 42, 4, "#918d9e");
      p.rect(35, 48, 3, 12, "#3a2413"); p.rect(32, 47, 9, 2, "#2a2530");
      for (let i = 0; i < 8; i++) p.rect(108 + (i % 2), i * 3, 2, 2, "#2a2530");
    },
    live(p, t) {
      flame(p, 36, 47, t);
      const drip = (t * 30) % 130; if (drip < 60) p.rect(54, 20 + drip, 1, 2, "#9fc4e0"); else if (drip < 66) p.rect(52, 82, 5, 1, "#9fc4e0");
      if (Math.floor(t / 2.2) % 4 !== 0 && t % 3.1 > 0.15) { p.dot(130, 92, "#ff9a5a"); p.dot(133, 92, "#ff9a5a"); }   // somebody behind the barrels
      if (Math.sin(t * 0.7) > 0) p.dot(122, 26, "#ffffff");
    },
    front() {},
    wear(p, x, y) { p.rect(x + 3, y - 1, 8, 4, "#a9a5b8"); p.rect(x + 3, y - 1, 8, 1, "#d5d2e0"); p.rect(x + 6, y - 4, 2, 3, "#e2583e"); p.rect(x + 2, y + 2, 10, 1, "#625e6e"); },
  },
  office: {
    x: 98, y: 64, cat: [18, 84], floor: 104, letter: [40, 82], painting: [66, 10], fur: FUR.black, zzz: "#cfe6ff",
    paper: ["#f1f0ea", "#25303a", "#6a7f8c", "#b3423c"],
    back(p) {
      p.rect(0, 0, W, H, "#5f7a80"); p.rect(0, 0, W, 5, "#c9d2ce"); for (let x = 0; x < W; x += 24) p.rect(x, 0, 1, 5, "#9fada9");
      p.rect(4, 12, 54, 42, "#d9ded6"); p.rect(6, 14, 50, 38, "#1c2347");
      const next = seeded(11); for (const [x, y, w] of [[6, 32, 9], [14, 24, 8], [22, 36, 10], [31, 20, 9], [41, 30, 7], [47, 26, 9]]) { p.rect(x, y, w, 52 - y, "#2b3466"); for (let j = y + 2; j < 51; j += 3) for (let i = x + 1; i < x + w - 1; i += 2) if (next() > 0.5) p.dot(i, j, "#ffe08a"); }
      p.rect(0, 76, W, 32, "#46525f"); for (let y = 76; y < H; y += 2) for (let x = y % 4; x < W; x += 6) p.dot(x, y, "#515f6d");
      p.rect(80, 68, 36, 28, "#a8a59a"); p.rect(108, 68, 8, 28, "#878479"); p.rect(77, 64, 42, 5, "#cfccc0"); for (const y of [72, 81]) { p.rect(83, y, 22, 7, "#97948a"); p.rect(91, y + 2, 6, 1, "#5d5b54"); }   // a filing cabinet
      p.rect(136, 62, 40, 4, "#a86a43"); p.rect(139, 66, 3, 28, "#7a4b2e"); p.rect(170, 66, 3, 28, "#7a4b2e"); p.rect(148, 44, 20, 14, "#33363f"); p.rect(156, 58, 4, 4, "#33363f");
      p.rect(60, 80, 17, 3, "#a86a43"); p.rect(62, 83, 2, 13, "#7a4b2e"); p.rect(73, 83, 2, 13, "#7a4b2e");      // a small table for the telephone
      p.rect(12, 94, 38, 4, "#33363f"); p.rect(28, 98, 6, 6, "#33363f"); p.rect(20, 103, 22, 2, "#33363f");       // the guard's office chair
    },
    live(p, t) {
      const lamp = Math.sin(t * 31) > -0.9 || t % 7 > 0.5; for (const x of [16, 88, 150]) p.rect(x, 2, 26, 2, x === 88 && !lamp ? "#8f9f9b" : "#fffdf0");
      p.rect(150, 46, 16, 10, "#4a90a8"); for (let i = 0; i < 4; i++) p.rect(151, 47 + i * 2, (Math.floor(t * 3) + i * 5) % 13 + 1, 1, "#cfe6ff");
      p.rect(98, 12, 13, 13, "#f1f0ea"); p.rect(104, 15, 1, 4, "#25303a"); p.rect(104, 18, 3, 1, "#25303a"); if (Math.floor(t) % 2) p.dot(104, 22, "#b3423c");   // 17:58
    },
    front() {},
    wear(p, x, y) { p.rect(x + 6, y + 8, 2, 1, "#e2583e"); p.rect(x + 6, y + 9, 2, 2, "#b53a34"); },
  },
  dino: {
    x: 98, y: 64, digit: [94, 74, 4, "#7d7468"], cat: [24, 88], letter: [120, 100], fur: FUR.wild, zzz: "#fff1d6",
    paper: ["#fff0cf", "#4a2416", "#6e8f3e", "#b5431f"],
    back(p) {
      ["#f7b267", "#f4995a", "#ea7f55", "#d96a58"].forEach((color, i) => p.rect(0, 54 - i * 18, W, 20, color));
      p.oval(150, 44, 13, 13, "#ffe29a");
      p.poly([[14, 74], [38, 28], [48, 28], [76, 74]], "#8a4a4a"); p.poly([[38, 28], [48, 28], [46, 34], [43, 32], [40, 36]], "#ff8a4a"); p.poly([[46, 34], [48, 28], [76, 74], [58, 74]], "#743c42");
      p.poly([[0, 78], [0, 64], [30, 70], [70, 62], [120, 70], [160, 60], [192, 68], [192, 78]], "#5f7f3e");
      p.rect(0, 76, W, 32, "#6e8f3e"); for (let x = 2; x < W; x += 9) p.rect(x, 80 + (x * 5) % 24, 3, 1, "#5f7f3e");
      p.rect(82, 68, 32, 28, "#a39a8c"); p.rect(107, 68, 7, 28, "#857c70"); p.rect(79, 64, 38, 5, "#beb5a6"); p.rect(81, 94, 35, 4, "#beb5a6"); p.oval(88, 80, 2, 2, "#91887b"); p.oval(98, 88, 3, 1, "#91887b");
    },
    live(p, t) {
      for (let i = 0; i < 5; i++) { const a = (t * 0.12 + i / 5) % 1; p.ctx.globalAlpha = 0.5 * (1 - a); p.oval(43 + a * 22 + Math.sin(i * 3 + t * 0.3) * 2, 25 - a * 24, 3 + a * 5, 2 + a * 3, "#7a5560"); } p.ctx.globalAlpha = 1;
      const walk = (t * 5) % 330 - 60, hop = Math.floor(t * 2.4) % 2;           // somebody large goes by
      p.sprite(["....................kkk.", "...................kkkkk", "...................kkkk.", "..................kkk...", "..................kkk...", ".................kkk....", "......kkkkkkk...kkkk....", "....kkkkkkkkkkkkkkkk....", "..kkkkkkkkkkkkkkkkk.....", ".kkkkkkkkkkkkkkkkk......", "kk..kkkkkkkkkkkkk.......", "....kkk.kk..kkk.kk......", "....kk..kk..kk..kk......", "....kk..kk..kk..kk......"], walk, 54 - hop, { k: "#4f6b3a" });
      const wing = Math.sin(t * 6) > 0 ? -2 : 2, fly = 190 - ((t * 9) % 260); p.poly([[fly, 14], [fly + 7, 14 + wing], [fly + 14, 14], [fly + 7, 17]], "#743c42");
      const rock = (t / 240) % 1; p.oval(118 - rock * 24, 4 + rock * 12, 1 + Math.round(rock * 2), 1 + Math.round(rock * 2), "#fff6d0");           // nobody has noticed it yet
      for (const [x, h, k] of [[4, 22, 0], [70, 14, 1], [126, 18, 2], [182, 26, 3]]) for (let a = -3; a <= 3; a++) for (let i = 0; i < h; i++) { const bend = a * i * 0.16 + Math.sin(t * 0.8 + k) * i * 0.03; p.rect(x + bend, 104 - i + Math.abs(a) * i * i * 0.012, 2, 1, (i + a) % 3 ? "#3f6b35" : "#4f8040"); }
    },
    front() {},
    wear(p, x, y) { p.rect(x + 5, y + 8, 1, 3, "#ffffff"); p.rect(x + 8, y + 8, 1, 3, "#ffffff"); },
  },
  web: {
    x: 94, y: 64, cat: [20, 86], fur: FUR.web, zzz: "#7dff9a",
    paper: ["#c9c9c9", "#101060", "#3a3a8c", "#b3003a"],
    back(p) {
      p.rect(0, 0, W, H, "#0a0a3c");
      for (let y = 0; y < 82; y += 16) for (let x = 0; x < W; x += 16) { p.dot(x + 3, y + 4, "#ffffff"); p.dot(x + 11, y + 9, "#8a8aff"); p.dot(x + 7, y + 14, "#ff8ad0"); }   // the same star, everywhere
      p.rect(0, 82, W, 26, "#0f7f7f"); for (let x = 0; x < W; x += 8) p.rect(x, 82, 4, 26, "#0c7070");
      ["#e2583e", "#f7943d", "#ffd866", "#8fdcb0", "#5b8ad6", "#8a5bb0"].forEach((color, i) => p.rect(0, 78 + i, W, 1, color));   // a rainbow line
      p.rect(6, 8, 56, 42, "#c9c9c9"); p.rect(6, 8, 56, 1, "#ffffff"); p.rect(6, 8, 1, 42, "#ffffff"); p.rect(6, 49, 56, 1, "#5a5a5a"); p.rect(61, 8, 1, 42, "#5a5a5a");
      p.rect(8, 10, 52, 6, "#1a1a9c"); p.rect(54, 11, 4, 4, "#c9c9c9"); p.rect(8, 18, 52, 29, "#ffffff");
      p.rect(11, 21, 16, 12, "#5b8ad6"); p.rect(11, 28, 16, 5, "#4f9a74"); p.oval(22, 24, 2, 2, "#ffd866");
      for (const [y, w] of [[21, 26], [24, 20], [27, 24], [30, 14]]) p.rect(30, y, w, 1, "#101060"); for (const y of [36, 40, 44]) p.rect(11, y, 18 + (y % 7) * 3, 1, "#2a2aff");
      p.rect(78, 68, 32, 28, "#c9c9c9"); p.rect(103, 68, 7, 28, "#9a9a9a"); p.rect(75, 64, 38, 5, "#e6e6e6"); p.rect(75, 94, 38, 3, "#e6e6e6"); p.rect(82, 74, 18, 5, "#ffffff"); p.rect(82, 74, 18, 1, "#5a5a5a");
    },
    live(p, t) {
      const on = Math.floor(t * 2) % 2; p.sprite(["#..#.###.#...#", "##.#.#...#...#", "#.##.##..#.#.#", "#..#.#...##.##", "#..#.###.#...#"], 72, 14, { "#": on ? "#ffff5a" : "#e2583e" });   // NEW
      const word = Math.floor(t * 9) % 40; p.rect(84, 76, Math.min(14, word), 1, "#1a1a9c");                       // still loading
      for (let i = 0; i < 4; i++) { const a = t * 1.4 + i * 1.57; p.dot(78 + Math.cos(a) * 14, 40 + Math.sin(a) * 6, "#7dff9a"); }
    },
    front() {},
  },
  minus: {
    x: 94, y: 64, cat: [22, 85], painting: [66, 14], fur: FUR.ginger, zzz: "#fff1d6",
    paper: ["#e9e4d4", "#2f3a33", "#5f6f63", "#a04a2c"],
    glow: () => makeGlow(94, 26, 62, "#ffe6a8", 0.45),
    back(p) {
      p.rect(0, 0, W, H, "#4a5a50"); for (let y = 0; y < 80; y += 10) p.rect(0, y, W, 1, "#435248");
      p.rect(0, 0, W, 4, "#6f8074"); p.rect(0, 9, W, 3, "#8a9a8e"); for (let x = 14; x < W; x += 34) p.rect(x, 8, 4, 5, "#6f8074");   // pipes
      p.rect(0, 80, W, 28, "#38443c"); for (const y of [88, 98]) p.rect(0, y, W, 1, "#303a34");
      p.rect(6, 28, 48, 50, "#7a5a3c"); for (const y of [40, 54, 68]) p.rect(6, y, 48, 3, "#5d422a"); p.rect(6, 28, 3, 50, "#5d422a"); p.rect(51, 28, 3, 50, "#5d422a");
      for (const [x, y, w, h, c] of [[11, 31, 8, 9, "#e2583e"], [21, 34, 12, 6, "#c98f55"], [36, 30, 5, 10, "#8fdcb0"], [43, 33, 6, 7, "#ffd866"], [11, 46, 14, 8, "#5b8ad6"], [28, 44, 6, 10, "#d9b98a"], [37, 48, 11, 6, "#b59fd8"], [12, 60, 9, 8, "#ffd866"], [24, 58, 12, 10, "#c98f55"], [40, 61, 8, 7, "#e29abc"]]) p.rect(x, y, w, h, c);
      p.pedestal(94, 68, "#c98f55", "#a86f3c", "#e0ac70", 34, 28); p.rect(90, 68, 8, 28, "#e9d3a3"); // a crate
      p.rect(92, 12, 4, 6, "#2b2a26"); p.oval(94, 20, 4, 3, "#ffe6a8");
      p.oval(34, 97, 24, 3, "#8a5a3c");
    },
    live(p, t) { if (Math.sin(t * 13) > 0.97) p.oval(94, 20, 4, 3, "#a08a50"); },
    front() {},
  },
  director: {
    x: 94, y: 66, cat: [20, 73], fur: FUR.grey, zzz: "#ffe9a8", floor: 101,
    paper: ["#fdf3d8", "#33241c", "#b98a2f", "#8a2f3a"],
    glow: () => makeGlow(94, 30, 62, "#ffe0a0", 0.42),
    back(p) {
      p.rect(0, 0, W, H, "#2f5a4c"); for (let x = 0; x < W; x += 14) p.rect(x, 0, 7, 62, "#34634f");
      p.rect(0, 58, W, 3, "#b98a2f"); p.rect(0, 61, W, 21, "#6b3f2f"); for (let x = 4; x < W; x += 24) { p.rect(x, 64, 19, 14, "#5c3427"); p.rect(x + 1, 65, 17, 12, "#744636"); }
      p.rect(0, 82, W, 26, "#4a2c26"); for (const y of [90, 99]) p.rect(0, y, W, 1, "#3e241f");
      p.oval(94, 100, 56, 6, "#8a2f3a"); p.oval(94, 100, 50, 4, "#a63a46");
      p.rect(13, 62, 38, 34, "#8a2f3a"); p.rect(15, 60, 34, 4, "#a63a46"); p.rect(9, 74, 6, 22, "#a63a46"); p.rect(49, 74, 6, 22, "#a63a46"); p.rect(15, 84, 34, 9, "#a63a46"); for (const x of [22, 32, 42]) p.dot(x, 69, "#ffd866");   // the good chair
      p.rect(62, 66, 64, 5, "#c98750"); p.rect(65, 71, 58, 26, "#8a5a3c"); p.rect(68, 74, 16, 9, "#744636"); p.rect(68, 85, 16, 9, "#744636"); p.rect(104, 74, 16, 9, "#744636"); p.rect(104, 85, 16, 9, "#744636"); for (const [x, y] of [[75, 78], [75, 89], [111, 78], [111, 89]]) p.rect(x, y, 3, 1, "#ffd866");
      p.rect(17, 14, 26, 32, "#ffd866"); p.rect(19, 16, 22, 28, "#8fb8a8"); p.oval(30, 29, 5, 5, "#2b2540"); p.poly([[21, 44], [24, 37], [36, 37], [39, 44]], "#2b2540"); p.sprite(ART.cap, 25, 21);   // the new director, seen from very far away
      p.rect(92, 0, 4, 5, "#3a2413"); p.poly([[84, 12], [104, 12], [99, 5], [89, 5]], "#e0a34a");
    },
    live(p, t) { p.rect(112, 58, 1, 8, "#ffffff"); p.rect(108, 63, 9, 3, "#b98a2f"); p.rect(112 + Math.round(Math.sin(t * 0.8)), 55, 2, 4, "#8fdcb0"); },
    front() {},
    wear() {},
  },
  yours: {
    x: 94, y: 64, cat: [24, 84], fur: FUR.ginger, zzz: "#fff1d6",
    paper: ["#fff8ea", "#3a2f55", "#8a7ab8", "#c2486a"],
    glow: () => makeGlow(94, 42, 56, "#fff0c0", 0.35),
    back(p) {
      p.rect(0, 0, W, H, "#9a8cc4"); for (let x = 0; x < W; x += 20) p.rect(x, 0, 10, 78, "#a598cd"); p.rect(0, 74, W, 4, "#f4eefc");
      p.rect(0, 78, W, 30, "#6d5f96"); for (const y of [86, 96]) p.rect(0, y, W, 1, "#605288");
      p.rect(8, 22, 50, 34, "#6d5f96"); for (const y of [36, 54]) p.rect(6, y, 54, 3, "#fff1d6"); // a shelf for what comes next
      p.rect(12, 28, 9, 8, "#8fdcb0"); p.rect(26, 25, 6, 11, "#f29bb0"); p.rect(40, 30, 12, 6, "#ffd866"); p.rect(14, 44, 14, 10, "#c98f55"); p.rect(36, 47, 8, 7, "#5b8ad6");
      p.pedestal(94, 68, "#f4eefc", "#cfc4e8", "#ffffff"); p.rect(77, 78, 34, 5, "#c2486a"); p.oval(94, 80, 4, 4, "#e58aa4"); p.oval(94, 80, 1, 1, "#c2486a"); p.oval(38, 97, 28, 4, "#c2486a");
    },
    live() {}, front() {},
  },
  silent: {
    x: 93, y: 60, cat: [18, 84], stare: true, fur: FUR.ink, zzz: "#1b1b26",
    paper: ["#f3efe4", "#1b1b26", "#1b1b26", "#1b1b26"],
    back(p) {
      const ink = "#1b1b26", paper = "#f3efe4";
      p.rect(0, 0, W, H, paper);
      for (let y = 0; y < 72; y++) for (let x = 0; x < W; x++) if ((x < 58 || x > 128) && (x + y * 4) % 7 === 0) p.dot(x, y, ink);
      p.rect(0, 72, W, 1, ink); for (let x = 0; x < W; x += 2) p.rect(x, 73, 1, 35, ink);
      p.oval(93, 98, 34, 5, ink); p.rect(76, 60, 34, 38, paper); p.rect(76, 60, 1, 38, ink); p.rect(109, 60, 1, 38, ink);
      for (let x = 101; x < 109; x += 2) p.rect(x, 64, 1, 34, ink);
      p.rect(72, 60, 42, 5, ink); p.rect(73, 61, 40, 3, paper); p.rect(76, 97, 34, 1, ink);
      p.rect(14, 14, 34, 34, ink); p.rect(16, 16, 30, 30, paper);
      p.rect(28, 23, 6, 2, ink); p.rect(26, 25, 2, 3, ink); p.rect(34, 25, 2, 5, ink); p.rect(30, 30, 4, 2, ink); p.rect(30, 32, 2, 4, ink); p.rect(30, 38, 2, 2, ink);
      p.rect(13, 81, 36, 17, paper);
    },
    live(p, t) { if (Math.floor(t * 3) % 11 === 0) p.rect((t * 37) % W, 0, 1, 72, "#1b1b26"); }, // scratches of an old film
    front() {},
  },
};
