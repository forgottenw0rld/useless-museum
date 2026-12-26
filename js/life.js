// Life in the halls: the guard walks around, visitors come and go, glass gets dirty, and in winter there are lights.

const SEASON = (() => { const day = new Date(), date = day.getDate(); return day.getMonth() === 11 ? date >= 15 : day.getMonth() === 0 && date <= 10; })();
const mirrors = new Map();
function mirror(rows) {
  if (!mirrors.has(rows)) mirrors.set(rows, rows.map((row) => [...row].reverse().join("")));
  return mirrors.get(rows);
}

// --- the guard: sleeps, stretches, walks to the exhibit, sits there, goes back

const cat = { hall: "", pose: "sleep", x: 0, y: 0, right: false, plan: [], until: 0, last: 0 };
function catHome(scene, id, t) {
  Object.assign(cat, { hall: id, pose: "sleep", x: scene.cat[0], y: scene.cat[1], right: false, plan: [], until: t + 14 + Math.random() * 14, last: t });
}
function moveCat(scene, id, t) {
  if (cat.hall !== id || calm.matches || !inside) { catHome(scene, id, t); return; }
  const pause = Math.min(0.2, t - cat.last), [homeX, homeY] = scene.cat, floor = scene.floor || homeY + 11;
  cat.last = t;
  if (scene.float) {                                    // under water and on the Moon nobody walks
    const hop = t % 12;
    cat.x = homeX + (scene.float === "swim" ? Math.sin(t * 0.25) * 9 : 0);
    cat.y = homeY - (scene.float === "swim" ? Math.sin(t * 0.4) * 5 + 2 : hop < 3 ? Math.sin((hop / 3) * Math.PI) * 17 : 0);
    return;
  }
  if (squeeze > t) { Object.assign(cat, { pose: "walk", x: wall(t) - 1, y: floor - 11, right: false, plan: [], until: t + 9 }); return; }
  if (hearts > t) return;                               // nobody walks away from being petted
  if (!cat.plan.length) {
    if (t < cat.until) { if (cat.pose !== "sleep") catHome(scene, id, t); return; }
    const near = scene.x - 47, spots = [near, near, 4, 34].filter((x) => Math.abs(x - homeX) > 8), spot = spots[Math.floor(Math.random() * spots.length)];
    cat.plan = [{ pose: "stretch", time: 1.6 }, { to: spot },
      Math.random() < 0.75 ? { pose: "sit", time: 9 + Math.random() * 8, right: true } : { pose: "nap", time: 20 }, { to: homeX }, { pose: "sit", time: 1.5 }];
  }
  const step = cat.plan[0];
  let over = false;
  if (step.to !== undefined) {
    const way = step.to - cat.x;
    cat.right = way > 0;
    cat.pose = Math.floor(t * 5) % 2 ? "walk" : "step";
    cat.x += Math.sign(way) * Math.min(Math.abs(way), pause * 11);
    over = Math.abs(way) < 0.5;
  } else {
    step.end ||= t + step.time;
    cat.pose = step.pose === "nap" ? "sleep" : step.pose;
    if (step.right !== undefined) cat.right = step.right;
    over = t > step.end;
  }
  cat.y = floor - (cat.pose === "sit" ? 17 : 11);
  if (over) { cat.plan.shift(); if (!cat.plan.length) catHome(scene, id, t); }
}

function drawCat(scene, t) {
  const pose = cat.pose, asleep = pose === "sleep", rows = asleep ? CAT : POSES[pose], right = cat.right && !asleep;
  const x = Math.round(cat.x), y = Math.round(cat.y), breath = asleep && Math.sin(t * 1.6) > 0.3 ? 1 : 0;
  (right ? mirror(rows) : rows).forEach((row, j) => {
    if (breath && j === 7) return;                      // the back sinks by one pixel
    p.sprite([row], x, y + j + (breath && j < 7 ? 1 : 0), scene.fur);
  });
  // where the head is: the same place in every pose
  const hx = right ? x + rows[0].length - 13 : x, hy = y + (pose === "stretch" ? 4 : 0);
  cat.head = [hx, hy + breath];
  if (awake > t || (!asleep && pose !== "stretch" && t % 4.7 > 0.18)) {
    const eye = scene.fur === FUR.ink ? "#f3efe4" : "#ffe08a", dy = hy + 3 + breath, both = !asleep || state.touches % 100 > 1 || hearts > t;
    for (const ex of both ? [3, 8] : [3]) { p.rect(hx + ex, dy, 3, 2, eye); p.dot(hx + ex + 1, dy, "#1b1b26"); p.dot(hx + ex + 1, dy + 1, "#1b1b26"); }
  } else if (asleep) {
    [[0, 0, 3], [5, -7, 4], [11, -15, 5]].forEach(([dx, dy, n], i) => {
      if (Math.floor(t * 1.2) % 4 <= i - 1) return;
      const zx = x + 27 + dx, zy = y - 6 + dy;
      p.rect(zx, zy, n, 1, scene.zzz); p.rect(zx, zy + n - 1, n, 1, scene.zzz);
      for (let j = 0; j < n; j++) p.dot(zx + n - 1 - j, zy + j, scene.zzz);
    });
  }
  scene.wear?.(p, hx, hy + breath, calm.matches ? 2 : t);
  if (SEASON) p.sprite(ART.partyhat, hx + 3, hy + breath - 5, scene.fur === FUR.ink ? { r: "#1b1b26", W: "#f3efe4" } : COLORS);
  if (hearts > t) {
    const up = Math.round((1 - (hearts - t) / 1.6) * 12), color = scene.fur === FUR.ink ? "#1b1b26" : "#f2688a";
    p.sprite([".a.a.", "aaaaa", ".aaa.", "..a.."], hx + 14, hy - 5 - up, { a: color });
  }
}

// --- visitors: one at a time, from the left, a look at the exhibit, and home again

const GUESTS_IN = {                                     // who comes to which hall, where they stop, what they say when you talk to them
  night: ["lady", 40, "“I only came in to get warm. That was in 1996.”"], attic: ["kid", 46, "“Is this the future? It is very dusty.”"],
  fire: ["ghost", 30, "“I lived here. You have moved my chair.”"], rain: ["umbrella", 56, "“It is not raining in here. Suspicious.”"],
  moon: ["astronaut", 50, "“One small step. Then a queue.”"], egypt: ["mummy", 50, "“I was told there would be a password.”"],
  sea: ["fish", 54, "“Finally. My bicycle.”"], cellar: ["knight", 52, "“I have come about the sword. I will come again.”"],
  office: ["clerk", 44, "“I finished work an hour ago. I do not know how to leave.”"], dino: ["young", 52, "“My mother says not to look at the sky. Why?”"],
  web: ["smile", 48, "“I meant it in a friendly way. Nobody can tell any more.”"], silent: ["gentleman", 48, "( he lifts his hat )"],
  minus: ["clerk", 48, "“Do you have a spoon? Upstairs they only have useless ones.”"], director: ["clerk", 56, "“Director? I only came to ask where the exit is.”"], yours: ["lady", 44, "“Lovely thing. What is it for? No, do not tell me.”"],
};
const STRANGE = [                                       // about one visitor in fifty is one of these
  ["double", 46, "( he says exactly what I say, only a little earlier )"], ["legSock", 46, "“I am on holiday. Please do not tell the drawer.”"],
  ["legButton", 46, "“Do not. Even here. Please.”"], ["door", 46, "“A button wrote to me. It wants to be me. I do not know what to answer.”"],
  ["arrow", 46, "“I have been following you all day. You are very hard to click.”"], ["coat", 46, "“I am one ordinary visitor. We all are.”"],
];
let strangeNext = false;                                // the secret word “strange” sends one in
const guestIs = () => guest.strange || GUESTS_IN[guest.hall];
const DOUBLE = { g: "#3b2f6b", G: "#241b4a", w: "#8fdcb0", k: "#8fdcb0", p: "#8fdcb0" };   // almost the guard
const guest = { strange: null, hall: "", x: -20, state: "away", until: 0, last: 0 };
function moveGuest(id, t) {
  if (guest.hall !== id) Object.assign(guest, { hall: id, strange: null, x: -18, state: "away", until: t + 10 + Math.random() * 16, last: t });
  const pause = Math.min(0.2, t - guest.last), stop = guestIs()[1];
  guest.last = t;
  if (calm.matches || !inside) return;
  if (guest.state === "away" && (t > guest.until || strangeNext)) {
    guest.state = "in";
    guest.strange = strangeNext || Math.random() < 0.02 ? STRANGE[Math.floor(Math.random() * STRANGE.length)] : null;
    strangeNext = false;
    if (guest.strange) { note("Something came in. It had a ticket. I am not going to ask."); setTimeout(() => remark("strange"), 4500); }
  }
  if (guest.state === "in") { guest.x += pause * 11; if (guest.x >= stop) Object.assign(guest, { x: stop, state: "look", until: t + 9 + Math.random() * 6 }); }
  if (guest.state === "look" && t > guest.until) guest.state = "out";
  if (guest.state === "out") { guest.x -= pause * 11; if (guest.x < -18) Object.assign(guest, { state: "away", until: t + 35 + Math.random() * 40 }); }
}
function guestBox(scene, t) {
  if (guest.state === "away") return null;
  const name = guestIs()[0], x = Math.round(guest.x), moving = guest.state !== "look";
  const rows = name === "double" ? (moving ? POSES[Math.floor(t * 5) % 2 ? "walk" : "step"] : POSES.sit) : GUESTS_ART[name];
  let foot = scene.y + 35;
  if (guest.hall === "moon") foot = 197 - 112 * Math.sqrt(1 - ((x + 5 - 96) / 150) ** 2);
  if (name === "fish") foot = 56 + Math.sin(t * 1.3) * 3;
  if (name === "ghost") foot = 94 + Math.sin(t * 1.7) * 2;
  else if (moving && name !== "fish" && Math.floor(t * 5) % 2) foot -= 1;
  return { name, rows, x, y: Math.round(foot) - rows.length, moving };
}
function drawGuest(scene, t) {
  const box = guestBox(scene, t);
  if (!box) return;
  const { name, rows, x, y, moving } = box, leftward = guest.state === "out", drawnLeft = ["fish", "knight", "double"].includes(name);
  if (name === "ghost") p.ctx.globalAlpha = 0.72;
  p.sprite(leftward !== drawnLeft ? mirror(rows) : rows, x, y, guest.strange ? (name === "double" ? DOUBLE : COLORS) : scene.fur === FUR.ink ? { k: "#1b1b26", W: "#f3efe4" } : COLORS);
  p.ctx.globalAlpha = 1;
  if (!moving && t % 6 < 2.6) {                          // thinking
    const ink = scene.fur === FUR.ink ? "#1b1b26" : "#2b2540";
    p.rect(x + 8, y - 8, 11, 6, "#ffffff"); p.dot(x + 8, y - 2, "#ffffff");
    for (let i = 0; i < 3; i++) if (t % 6 > i * 0.5) p.rect(x + 10 + i * 3, y - 5, 1, 1, ink);
  }
}

// --- the glass gets dirty from touching

function drawSmudges(scene, id) {
  const count = state.smudges[id] || 0;
  if (!count) return;
  const next = seeded(77), white = scene.fur === FUR.ink ? "#1b1b26" : "#ffffff";
  if (now().hall.id !== "night") {                       // the other halls have glass too, it was only very clean
    p.ctx.globalAlpha = 0.3;
    for (const line of [[-19, -36, 38, 1], [-19, -36, 1, 36], [18, -36, 1, 36]]) p.rect(scene.x + line[0], scene.y + line[1], line[2], line[3], white);
  }
  p.ctx.globalAlpha = scene.fur === FUR.ink ? 0.8 : 0.5;
  for (let i = 0; i < count; i++) {
    const x = scene.x - 15 + Math.floor(next() * 27), y = scene.y - 32 + Math.floor(next() * 25);
    for (const [dx, dy, w] of [[1, 0, 2], [0, 1, 1], [3, 1, 1], [1, 2, 2], [0, 3, 1], [3, 3, 1], [1, 4, 2]]) p.rect(x + dx, y + dy, w, 1, white);
  }
  p.ctx.globalAlpha = 1;
}
function smudge() {
  const id = now().id, before = state.smudges[id] || 0;
  state.smudges[id] = Math.min(12, before + 1);
  if (state.smudges[id] === 3 && !state.did.glass) { did("glass"); remark("glass"); }
  showWipe();
}
function wipe(all) {
  const id = now().id;
  if (!state.smudges[id]) return;
  state.smudges[id] = all ? 0 : state.smudges[id] - 1;
  if (state.smudges[id]) return;
  delete state.smudges[id];
  Sound.play("wipe", mute());
  save(); showWipe();
  note(`Subject wiped the glass of ${now().title}.`);
  award("wipe"); remark("wiped");
}
const showWipe = () => { $("#wipe").hidden = (state.smudges[now().id] || 0) < 3; };
$("#wipe").onclick = () => wipe(true);

// --- walls that follow the window

let squeeze = 0;
const wall = (t) => Math.round(Math.sin(Math.min(1, (squeeze - t) / 2.8) * Math.PI) * 13);
function drawWalls(scene, t) {
  if (squeeze <= t) return;
  const w = wall(t), shake = Math.floor(t * 20) % 2, [paper, , frame] = scene.paper;
  for (const x of [w - 16, W - w]) {
    p.rect(x, 0, 16, H, frame);
    for (let y = shake; y < H; y += 9) { p.rect(x, y, 16, 1, paper); p.rect(x + ((y - shake) / 9 % 2 ? 4 : 11), y, 1, 9, paper); }
  }
}

// --- winter

function drawGarland(scene, t) {
  if (!SEASON) return;
  const ink = scene.fur === FUR.ink, bulbs = ink ? ["#1b1b26", "#f3efe4"] : ["#e2583e", "#ffd866", "#8fdcb0", "#5b8ad6", "#f29bb0"];
  const sag = (x) => 2 + Math.round(Math.abs(Math.sin((x / 48) * Math.PI)) * 6);
  for (let x = 0; x < W; x++) p.dot(x, sag(x), ink ? "#1b1b26" : "#2f5a43");
  for (let i = 0; i * 8 < W; i++) {
    const x = i * 8 + 3, on = calm.matches || (Math.floor(t * 1.4) + i) % 3, y = sag(x) + 1;
    p.rect(x, y, 2, 3, on ? bulbs[i % bulbs.length] : ink ? "#8a8a8a" : "#4a4660");
    if (on && !ink) { p.ctx.globalAlpha = 0.22; p.rect(x - 1, y - 1, 4, 5, bulbs[i % bulbs.length]); p.ctx.globalAlpha = 1; }
  }
}

// --- without the lamp only eyes are left

function drawDark(scene, t) {
  p.rect(0, 0, W, H, "#0a0818");
  const eyes = (x, y, color, gap = 5, blink = 0) => { if ((t + blink) % 4.3 > 0.2) for (const dx of [0, gap]) { p.rect(x + dx, y, 3, 2, color); p.dot(x + dx + 1, y, "#0a0818"); p.dot(x + dx + 1, y + 1, "#0a0818"); } };
  eyes(cat.head[0] + 3, cat.head[1] + 3, "#ffe08a");
  eyes(scene.x - 4, scene.y - 10, "#ffffff", 5, 1.3);
  if (scene.painting) eyes(scene.painting[0] + 3, scene.painting[1] + 5, "#8fdcb0", 5, 2.1);
  const box = guestBox(scene, t);
  if (box) eyes(box.x + 3, box.y + 3, "#cfe6ff", 4, 0.7);
  const run = mouse(t); if (run !== null) p.dot(run + 6, 104, "#ffffff");
  [[8, 14, 0.2], [50, 40, 1.9], [104, 22, 3.1]].forEach(([x, y, shift], i) => { if ((t * 0.21 + i * 0.4) % 1 > 0.45) eyes(x, y, ["#e2583e", "#b59fd8", "#8fdcb0"][i], 4 + i, shift); });
}

// --- stars that follow the pointer on the homepage

const sparks = [];
function sparkle(x, y, t) {
  if (calm.matches || now().hall.id !== "web") return;
  sparks.push([x + Math.random() * 4 - 2, y + Math.random() * 4 - 2, t, ["#ffff5a", "#ff8ad0", "#7dff9a", "#ffffff"][Math.floor(Math.random() * 4)]]);
  if (sparks.length > 40) sparks.shift();
}
function drawSparks(t) {
  while (sparks.length && t - sparks[0][2] > 0.9) sparks.shift();
  for (const [x, y, born, color] of sparks) {
    const age = t - born, dy = age * 12;
    p.dot(x, y + dy, color); if (age < 0.45) { p.dot(x - 1, y + dy, color); p.dot(x + 1, y + dy, color); p.dot(x, y + dy - 1, color); p.dot(x, y + dy + 1, color); }
  }
}
