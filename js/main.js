// Walking through the museum: what is shown, what the buttons do and what the guard thinks about it.
const $ = (selector) => document.querySelector(selector);
const canvas = $("#scene"), p = pen(canvas.getContext("2d"));
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const SAVE = "useless-museum";

// "id" stays the same even when the socks change places
const COLLECTION = HALLS.flatMap((hall) => hall.exhibits.map((exhibit) => ({ ...exhibit, id: exhibit.art, hall })));
let ALL = COLLECTION;                                   // plus the donated things, see extras.js
const state = Object.assign({ at: 0, seen: [], touches: 0, pets: 0, finished: false, sound: true, volume: 100,
  letters: [], gifts: [], guide: 0, cap: false, receipt: false,
  open: false, below: false, digits: [], smudges: {}, backs: [], log: [], awards: {}, did: {}, visits: 0, last: 0, felt: [], time: 0, party: "",
  lamp: true, presses: 0, gone: "", returned: false, calls: 0, name: "", fish: null, fishDay: "", hints: [], director: "", number: 100 + Math.floor(Math.random() * 90000) }, load());
let inside = false, backs = {}, glows = {}, wobble = 0, awake = 0, hearts = 0, light = 1, busy = false, bubbleTimer = 0;

function load() {
  try { return JSON.parse(localStorage.getItem(SAVE)) || {}; } catch { return {}; }
}
function save() {
  try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch { /* the museum works without memory too */ }
}

const hallSeen = (hall) => !hall.yours && !hall.director && hall.exhibits.every((exhibit) => state.seen.includes(exhibit.art));
const secretOpen = () => state.open || HALLS.filter((hall) => !hall.secret && !hall.below).every(hallSeen);
const isOpen = (hall) => hall.secret ? secretOpen() : hall.below ? state.below : true;
const LAST = COLLECTION.findLastIndex((exhibit) => exhibit.hall.secret);   // the certificate waits here
const now = () => {
  const exhibit = ALL[state.at], after = REUNION[exhibit.id];
  return after && reunited() ? { ...exhibit, ...after } : exhibit;
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// --- drawing

function layer(id) {
  if (!backs[id]) {
    const back = document.createElement("canvas");
    back.width = W; back.height = H;
    SCENES[id].back(pen(back.getContext("2d")));
    backs[id] = back;
    glows[id] = SCENES[id].glow ? SCENES[id].glow() : null;
  }
  return backs[id];
}

function draw(t) {
  const { hall, art, colors } = now(), scene = SCENES[hall.id], picture = ART[art], late = midnight();
  moveCat(scene, hall.id, t); moveGuest(hall.id, t);
  p.ctx.drawImage(layer(hall.id), 0, 0);
  const still = calm.matches ? 2 : t;                  // no rain or flicker for people who asked for less motion
  scene.live(p, still);
  if (scene.painting) {
    const [x, y] = scene.painting, blink = still % 6.3 > 6.05;
    p.sprite(ART.portrait, x, y);
    if (blink) p.rect(x + 4, y + 5, 6, 2, COLORS.g);
    else if (still % 19 > 14) { p.rect(x + 4, y + 5, 2, 2, "#ffffff"); p.rect(x + 8, y + 5, 2, 2, "#ffffff"); p.rect(x + 4, y + 5, 1, 2, COLORS.k); p.rect(x + 8, y + 5, 1, 2, COLORS.k); }   // it looks at you now
  }
  if (scene.stare && still % 11 > 8.5) {                 // somebody in the frame of the Silent Wing
    p.rect(17, 17, 28, 28, "#f3efe4");
    if (still % 11 % 1.7 > 0.15) for (const x of [21, 33]) { p.oval(x + 4, 30, 4, 3, "#1b1b26"); p.oval(x + 4, 30, 3, 2, "#f3efe4"); p.rect(x + 3, 29, 2, 3, "#1b1b26"); }
    else for (const x of [21, 33]) p.rect(x, 30, 9, 1, "#1b1b26");
  }
  if (hall.id === "office") drawPhone(t);
  drawDigit(scene);
  drawGuest(scene, t);
  const shake = wobble > t ? Math.round(Math.sin(t * 45) * 2) : 0;
  const float = late ? 3 + Math.round(Math.sin(still * 1.3) * 2) : 0, turned = late && still % 13 > 9;
  const left = scene.x - Math.floor(picture[0].length / 2) + shake, top = scene.y - picture.length - float;
  p.sprite(turned ? [...picture].reverse() : picture, left, top, colors);
  if (late && still % 13 < 4 && still % 1.9 > 0.14) {    // after midnight the exhibits look back
    const y = top + Math.floor(picture.length / 2) - 1;
    for (const x of [scene.x - 4, scene.x + 2]) { p.rect(x, y, 3, 3, "#ffffff"); p.dot(x + 1 + Math.round(Math.sin(still)), y + 1, "#1b1b26"); }
  }
  drawSmudges(scene, hall.id);
  const glow = glows[hall.id];
  if (glow) {
    p.ctx.globalAlpha = scene.flicker ? 0.82 + Math.sin(still * 9) * 0.07 + Math.sin(still * 23) * 0.05 : 1;
    p.ctx.drawImage(glow, 0, 0);
    p.ctx.globalAlpha = 1;
  }
  if (late && hall.id !== "silent") { p.ctx.globalAlpha = 0.34; p.rect(0, 0, W, H, "#0d0b3a"); p.ctx.globalAlpha = 1; }
  if (scene.letter && !state.letters.includes(hall.id)) p.sprite(ART.envelope, scene.letter[0], scene.letter[1] - (still % 5 > 4.6 ? 1 : 0));
  const run = mouse(t);
  if (run !== null) p.sprite(ART.mouse, run, 102 + (Math.floor(t * 9) % 2));
  drawCat(scene, t);
  scene.front(p, still);
  drawGarland(scene, t);
  drawSparks(t);
  drawWalls(scene, t);
  if (!state.lamp || (effect.name === "dark" && effect.until > t)) drawDark(scene, t);
  if (light < 1) {                                      // the lamp goes out in dots
    p.ctx.fillStyle = "#14112a";
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2)
      if (BAYER[((y / 2) % 4) * 4 + ((x / 2) % 4)] / 16 >= light) p.ctx.fillRect(x, y, 2, 2);
  }
}

let last = 0;
function frame(ms) {
  if (ms - last > 45) { last = ms; draw(ms / 1000); }   // about 20 frames a second is enough for pixels
  requestAnimationFrame(frame);
}
const seconds = () => performance.now() / 1000;

// --- the plaque, the halls and the guard's words

function showPlaque() {
  const exhibit = now(), paper = SCENES[exhibit.hall.id].paper, plaque = $("#plaque");
  ["--paper", "--ink", "--frame", "--accent"].forEach((name, i) => document.body.style.setProperty(name, paper[i]));
  plaque.querySelector(".number").textContent = `No. ${String(state.at + 1).padStart(3, "0")}`;
  plaque.querySelector("h2").textContent = exhibit.title;
  plaque.querySelector(".made").textContent = exhibit.made;
  plaque.querySelector(".text").textContent = exhibit.text;
  const from = plaque.querySelector(".from");
  from.textContent = exhibit.from + ".";
  from.classList.remove("felt");
  plaque.scrollTop = 0;
  canvas.setAttribute("aria-label", `${exhibit.hall.name}. On display: ${exhibit.title}. A cat in the corner is on guard.`);
  $("#mine").hidden = !exhibit.hall.yours && !exhibit.hall.director;
  $("#take-back").hidden = !exhibit.hall.yours; $("#rename").hidden = !exhibit.hall.director;
  turnPlaque(false); showWipe(); showPhone();
}

function showHalls() {
  const nav = $("#halls");
  const halls = [...HALLS, ...YOURS.exhibits.length ? [YOURS] : [], ...state.director ? [OFFICE] : []];
  nav.replaceChildren(...halls.map((hall, i) => {
    const button = document.createElement("button"), closed = hall.secret && !secretOpen();
    button.textContent = closed ? "?" : hall.yours ? "+" : hall.director ? "D" : hall.below ? "\u22121" : i + 1;
    button.disabled = closed;
    button.className = hallSeen(hall) ? "stamped" : "";
    if (hall.below && !state.below) {                   // the lift goes there, but the door wants a code
      button.title = "The lift"; button.setAttribute("aria-label", "The lift to floor minus one"); button.onclick = () => { if (!busy) showLift(); };
      return button;
    }
    button.title = closed ? "Closed. Collect the stamps of the other halls" : hall.name;
    button.setAttribute("aria-label", closed ? "Closed hall" : hall.name + (hallSeen(hall) ? ", stamped" : ""));
    if (hall === now().hall) button.setAttribute("aria-current", "true");
    button.onclick = () => go(ALL.findIndex((exhibit) => exhibit.hall === hall));
    return button;
  }));
  showEnvelope();
  $("#cap").hidden = !state.cap;
  $("#open-duty").hidden = !state.cap;
}

function say(text, time = 2600) {
  const bubble = $("#bubble");
  clearTimeout(bubbleTimer);
  bubble.textContent = text;
  bubble.hidden = false;
  bubbleTimer = setTimeout(() => { bubble.hidden = true; }, time);
}

async function dim(from, to) {
  if (calm.matches) { light = to; return; }
  for (let i = 1; i <= 6; i++) { light = from + ((to - from) * i) / 6; await wait(38); }
}

// change: something to do while the lamp is out
async function go(index, welcome = false, change = null) {
  if (busy || !isOpen(ALL[index].hall)) return;
  busy = true;
  quiet();
  const before = now().hall, wasOpen = secretOpen();
  $("#bubble").hidden = true;
  Sound.play("lamp", mute());
  await dim(1, 0);
  if (change) change();
  state.at = index;
  const { hall, id } = now(), fresh = !hall.yours && !hall.director && !state.seen.includes(id), entered = hall !== before || welcome;
  if (fresh) state.seen.push(id);
  if (secretOpen()) state.open = true;                  // once open, it stays open
  arrived = seconds();
  save();
  if (entered) {
    note(`Subject entered ${hall.name}.`);
    if (state.sound) Sound.on(hall.id);
    const curtain = $("#curtain");
    curtain.querySelector("b").textContent = hall.name;
    curtain.querySelector("span").textContent = hall.era;
    curtain.hidden = false;
    showPlaque(); showHalls();
    await wait(1500);
    curtain.hidden = true;
  } else { showPlaque(); showHalls(); }
  await dim(0, 1);
  busy = false;
  const stamp = fresh && !hall.secret && !hall.below && hallSeen(hall);
  if (stamp) giveFish();
  tireNext();
  guide(stamp || entered ? 4600 : 700);
  if (stamp) {
    Sound.play("stamp", mute());
    say(!wasOpen && secretOpen() ? "That was the last stamp. I heard a door open." : "Here is your stamp for this hall. And a fish. Keep it, I may want it back.", 4200);
  }
  else if (entered && !greet()) say(midnight() && !hall.secret && Math.random() < 0.4 ? any(GUARD.late) : GUARD.halls[hall.id]);
}

const any = (list) => list[Math.floor(Math.random() * list.length)];

function next(step) {
  if (busy) return;
  if (step > 0 && state.at === LAST && !state.finished) { state.finished = true; save(); finish(); return; }
  let at = state.at;
  do at = (at + step + ALL.length) % ALL.length; while (!isOpen(ALL[at].hall));
  go(at);
}

function finish() {
  $("#touches").textContent = times() + (state.touches ? "" : ". Suspicious");
  openWindow("#ending");
}

function touch() {
  if (busy) return;
  state.touches++;
  save();
  const t = seconds(), from = $("#plaque .from");
  Sound.play("touch", mute(), state.at);
  if (!calm.matches) wobble = t + 0.5;
  awake = t + 2.8;
  from.textContent = now().touch;
  from.classList.add("felt");
  turnPlaque(false);
  smudge();
  note(`Subject touched ${now().title}.`);
  if (!state.felt.includes(now().id)) state.felt.push(now().id);
  if (COLLECTION.every((exhibit) => exhibit.hall.below || state.felt.includes(exhibit.id))) award("touchAll");
  const words = GUARD.touch[state.touches];
  if (knock()) return;
  if (words) say(words);
  else if (state.touches > 15 && state.touches % 10 === 0) say(`That is ${state.touches} times.`);
}

function pet() {
  if (busy) return;
  const t = seconds();
  Sound.play("purr", mute());
  hearts = t + 1.6; awake = t + 2.4;
  const own = GUARD.petHalls[now().hall.id], lines = own ? [...own, ...GUARD.pet] : GUARD.pet;
  state.pets++;
  note(state.pets === 1 ? "Subject petted the guard. The guard allowed it." : `Subject petted the guard. ${state.pets} times in all.`, "pet");
  if (state.pets >= 50 && !state.cap) {                 // the cat gives away his cap
    state.cap = true;
    award("cap"); note("I gave my cap to the subject. This is not a weakness.");
    showHalls();
    Sound.play("stamp", mute());
    say("Fifty. Nobody has ever done that. Here, take my cap. You are on duty now.", 6500);
  }
  else say({ 25: "Twenty-five. I am not counting.", 40: "Ten more and I will have to do something official.", 49: "One more. I mean, stop." }[state.pets] || lines[(state.pets - 1) % lines.length]);
  save();
}

const mute = () => !state.sound || now().hall.secret;
function setSound(on) {
  state.sound = on;
  save();
  const button = $("#sound");
  button.textContent = `Sound: ${on ? "on" : "off"}`;
  button.setAttribute("aria-pressed", on);
  if (on && inside) Sound.on(now().hall.id); else Sound.off();
}
// moving the slider also turns the sound on, because that is what people expect
function setVolume(value) {
  state.volume = value;
  save();
  Sound.volume(value / 100);
  $("#volume").value = value;
  $("#volume").style.setProperty("--full", value + "%");
}

// --- two quick taps are two taps. Some telephones zoom the page anyway, so the second one is taken from the browser and pressed by hand

let tapStart = null, lastTap = { at: 0, x: 0, y: 0 };
document.addEventListener("touchstart", (event) => {
  tapStart = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY, button: event.target.closest("button, label") } : null;   // two fingers may zoom
}, { passive: true });
document.addEventListener("touchend", (event) => {
  const touch = event.changedTouches[0], from = tapStart;
  tapStart = null;
  if (!from || event.touches.length || Math.hypot(touch.clientX - from.x, touch.clientY - from.y) > 12) return;   // it was a scroll
  const quick = event.timeStamp - lastTap.at < 400 && Math.hypot(touch.clientX - lastTap.x, touch.clientY - lastTap.y) < 60;
  lastTap = { at: event.timeStamp, x: touch.clientX, y: touch.clientY };
  if (!quick || !event.cancelable || event.target.closest("input:not([type=radio])")) return;
  event.preventDefault();
  const under = document.elementFromPoint(touch.clientX, touch.clientY);
  if (under && (from.button ? under.closest("button, label") === from.button : under === event.target))
    under.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: touch.clientX, clientY: touch.clientY }));
}, { passive: false });

// --- buttons, keys and clicks on the picture

$("#next").onclick = () => next(1);
$("#previous").onclick = () => next(-1);
$("#touch").onclick = touch;
$("#pet").onclick = pet;
function enter(sound) {
  $("#entrance").hidden = true;
  inside = true;
  remember();
  setSound(sound);
  go(state.at, true);
  $("#next").focus({ preventScroll: true });
}
$("#enter").onclick = () => enter(true);
$("#enter-quiet").onclick = () => enter(false);
$("#sound").onclick = () => setSound(!state.sound);
$("#volume").oninput = (event) => { setVolume(+event.target.value); if (!state.sound && state.volume && inside) setSound(true); };
document.addEventListener("visibilitychange", () => Sound.sleep(document.hidden));
for (const name of ["touchend", "click"]) addEventListener(name, () => Sound.wake(), { passive: true });   // after a call or a locked screen a telephone keeps the sound off until the next tap
$("#again").onclick = () => {
  Object.assign(state, { at: 0, seen: [], touches: 0, pets: 0, finished: false, letters: [], guide: 0, cap: false, receipt: false, open: false, below: false, digits: [], smudges: {},
    backs: [], log: [], awards: {}, did: {}, felt: [], fish: 0, hints: [], director: "", presses: 0, gone: "", returned: false, calls: 0 });   // the sound and the donated things stay
  showForbidden(); storeGifts(); showDirector();
  save(); $("#ending").hidden = true; go(0, true);
};

function place(event) {                                  // where on the picture
  const box = canvas.getBoundingClientRect();
  return [((event.clientX - box.left) / box.width) * W, ((event.clientY - box.top) / box.height) * H];
}
const onExhibit = ([x, y]) => { const scene = SCENES[now().hall.id]; return Math.abs(x - scene.x) < 20 && y > scene.y - 36 && y < scene.y + 4; };
function under(event, look = false) {
  const [x, y] = place(event), scene = SCENES[now().hall.id], t = seconds();
  const height = cat.pose === "sit" ? 20 : 15;
  if (x > cat.x - 4 && x < cat.x + 27 && y > cat.y - 5 && y < cat.y + height) return pet;
  const box = guestBox(scene, t);
  if (box && x > box.x - 1 && x < box.x + box.rows[0].length + 1 && y > box.y - 2 && y < box.y + box.rows.length) return () => say(guestIs()[2], 4200);
  const words = (look ? "" : digitAt(x, y)) || secret(x, y);
  if (words) return () => say(words, 3600);
  return onExhibit([x, y]) ? touch : null;
}
let rub = null;                                         // rubbing the glass with the button held down cleans it
canvas.onpointerdown = (event) => { rub = onExhibit(place(event)) ? { x: event.clientX, y: event.clientY, way: 0 } : null; };
canvas.onpointermove = (event) => {
  if (event.pointerType === "mouse") canvas.style.cursor = under(event, true) ? "pointer" : "default";
  sparkle(...place(event), seconds());
  if (!rub || !event.buttons) return;
  rub.way += Math.hypot(event.clientX - rub.x, event.clientY - rub.y); rub.x = event.clientX; rub.y = event.clientY;
  while (rub.way > 60 && onExhibit(place(event)) && state.smudges[now().id]) { rub.way -= 45; rub.wiped = true; wipe(); }
};
canvas.onclick = (event) => {
  if (busy || rub?.wiped || rub?.way > 40) { rub = null; return; }
  const action = under(event);
  if (action) action(); else say(GUARD.nothing[misses++ % GUARD.nothing.length]);
};

addEventListener("keydown", (event) => {
  if (covered() || event.target.id === "volume" || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === "ArrowRight") next(1);
  if (event.key === "ArrowLeft") next(-1);
});

