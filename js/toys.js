// Things that behave strangely, and small games that lead nowhere.

// --- the button that should not be pressed

let effect = { name: "", until: 0 };
function disturb(name, time) {
  effect = { name, until: seconds() + time };
  if (["flip", "grey", "shake"].includes(name) && !(name === "shake" && calm.matches)) {
    $("#stage").classList.add(name);
    setTimeout(() => $("#stage").classList.remove(name), time * 1000);
  }
}
function showForbidden() {
  const button = $("#forbidden"), n = state.presses;
  button.hidden = !!state.gone;
  $("#left").hidden = !state.gone;
  button.textContent = n >= 25 ? "Please" : "Do not press";
  button.classList.toggle("small", n >= 12 && n < 20);
}
$("#forbidden").onclick = async () => {
  if (busy || state.gone) return;
  if (state.returned) { state.returned = false; save(); say(REMARKS.back[0]); voice("back"); return; }
  const n = state.presses++, [text, action] = PRESSES[n];
  save();
  awake = seconds() + 3;
  say(text, 2800 + text.length * 40);
  voice("press" + (n + 1));
  if (n === 0) note("Subject found the button. I put a sign on it. The sign is on the button."); else if (n % 5 === 4) note(`Subject has pressed the button ${n + 1} times.`);
  if (action === "dark") disturb("dark", 2.6);
  if (action === "flip" || action === "grey") disturb(action, 4);
  if (action === "shake") disturb("shake", 0.7);
  if (action !== "leave") { showForbidden(); return; }
  $("#forbidden").classList.add("leaving");
  await wait(calm.matches ? 0 : 2600);
  $("#forbidden").classList.remove("leaving");
  state.gone = today(); state.presses = 0; save();
  note("The button has left the museum. I walked it to the door."); award("press");
  showForbidden();
};
if (state.gone && state.gone !== today()) { state.gone = ""; state.returned = true; }   // it comes back the next day

// --- "Next" is sometimes tired of its work. It can always be pressed

let prank = "", steps = 0;
function calmNext() {
  prank = ""; steps = 0;
  $("#next").classList.remove("asleep");
  $("#next").style.translate = "";
  $("#next").replaceChildren("Next", make("span", " exhibit", "long"), " \u2192");
}
function tireNext(kind = Math.random() < 0.09 && state.seen.length > 6 ? (Math.random() < 0.5 ? "sleep" : "crawl") : "") {
  calmNext();
  if (calm.matches || !kind) return;
  prank = kind;
  if (kind === "sleep") { $("#next").classList.add("asleep"); $("#next").replaceChildren("Zzz"); }
}
$("#next").addEventListener("click", () => {
  if (prank === "sleep") { note("Subject woke up the button."); setTimeout(() => say("It was asleep. Now it is only sad."), 900); }
  calmNext();
}, true);
addEventListener("pointermove", (event) => {
  if (prank !== "crawl" || event.pointerType !== "mouse" || covered()) return;
  const box = $("#next").getBoundingClientRect(), dx = event.clientX - (box.left + box.width / 2), dy = event.clientY - (box.top + box.height / 2);
  if (Math.abs(dx) > box.width / 2 + 34 || Math.abs(dy) > 60) return;
  steps++;
  if (steps > 3) { prank = ""; $("#next").style.translate = ""; say("It is tired. You can press it now."); note("Subject chased a button. The button lost."); return; }
  $("#next").style.translate = `${[46, 92, 130][steps - 1]}px ${[0, 8, -4][steps - 1]}px`;
}, { passive: true });

// --- the letters of the name can be torn off

(() => {
  const title = $("#name"), words = title.textContent.split(" ");
  title.setAttribute("aria-label", title.textContent);
  title.replaceChildren(...words.flatMap((word, i) => {
    const group = make("span", "", "word");
    group.setAttribute("aria-hidden", "true");
    group.append(...[...word].map((letter) => make("i", letter)));
    return i ? [" ", group] : [group];
  }));
  title.querySelectorAll("i").forEach((letter) => {
    let from = null, turn = 0;
    letter.onpointerdown = (event) => { if (letter.classList.contains("falling")) return; from = [event.clientX, event.clientY]; letter.setPointerCapture(event.pointerId); letter.classList.add("held"); event.preventDefault(); };
    letter.onpointermove = (event) => { if (from) letter.style.transform = `translate(${event.clientX - from[0]}px, ${event.clientY - from[1]}px) rotate(${turn}deg)`; };
    letter.onpointerup = letter.onpointercancel = async (event) => {
      if (!from) return;
      const dx = event.clientX - from[0], dy = event.clientY - from[1];
      from = null; letter.classList.remove("held");
      if (Math.hypot(dx, dy) < 24) { letter.style.transform = `rotate(${turn}deg)`; return; }
      letter.classList.add("falling");
      const floor = innerHeight - letter.getBoundingClientRect().bottom - 6;
      letter.style.transform = `translate(${dx}px, ${dy + Math.max(0, floor)}px) rotate(${90 + Math.random() * 120}deg)`;
      note(`Subject tore off a letter. It was a good “${letter.textContent}”.`); award("letter");
      await wait(3200);
      turn = (Math.random() < 0.5 ? -1 : 1) * (9 + Math.random() * 12);   // the guard is not very good at this
      letter.style.transform = `translate(0, ${Math.round(Math.random() * 6 - 3)}px) rotate(${turn}deg)`;
      await wait(700);
      letter.classList.remove("falling");
      remark("letter");
    };
  });
})();

// --- the lamp

function setLamp(on) {
  state.lamp = on; save();
  $("#lamp").textContent = `Lights: ${on ? "on" : "off"}`;
  $("#lamp").setAttribute("aria-pressed", !on);
}
$("#lamp").onclick = () => {
  setLamp(!state.lamp);
  Sound.play("lamp", mute());
  if (!state.lamp) { did("dark"); award("dark"); note("Subject switched off the lamp. I can see in the dark. Can you?"); }
  remark(state.lamp ? "light" : "dark");
};

// --- the other side of the plaque

let turned = false;
function turnPlaque(back) {
  turned = back;
  const exhibit = now();
  $("#plaque").classList.toggle("back", back);
  $("#plaque .behind").textContent = BACKS[exhibit.art] || exhibit.back || "";
  $("#turn").textContent = back ? "Turn it back" : "Turn it over";
}
$("#turn").onclick = async () => {
  if (busy) return;
  Sound.play("paper", mute());
  const plaque = $("#plaque"), next = !turned;
  if (!calm.matches) { plaque.classList.add("turning"); await wait(130); }
  turnPlaque(next);
  plaque.classList.remove("turning");
  const id = now().id;
  if (!next || state.backs.includes(id)) return;
  state.backs.push(id); save();
  if (state.backs.length === 1) note("Subject read the other side of a sign. That side is private.");
  if (state.backs.length >= 10) award("backs");
};

// --- the telephone in the office

let rings = 0, nextRing = 0;
function ringing(t) {                                    // called once a second
  if (now().hall.id !== "office") { rings = 0; nextRing = t + 9; return; }
  if (state.calls >= CALLS.length || t < nextRing) return;
  rings++; ringsUntil = t + 1.9; nextRing = t + (rings % 5 ? 4 : 40);
  Sound.play("ring", mute());
}
let ringsUntil = 0;
function drawPhone(t) { p.sprite(ART.telephone, 63 + (ringsUntil > t && !calm.matches ? Math.round(Math.sin(t * 60)) : 0), 72); }
$("#telephone").onclick = async () => {
  if (busy) return;
  const live = rings > 0 && state.calls < CALLS.length, n = state.calls;
  rings = 0; ringsUntil = 0; nextRing = seconds() + 45;
  if (!live) { say(state.calls >= CALLS.length ? "The line is busy. It has been busy since 1969." : "Only the dialling tone. It is a nice one."); return; }
  state.calls++; save();
  note("Subject answered the telephone. It was for nobody."); award("phone");
  $("#call .words").textContent = CALLS[n];
  openWindow("#call");
  voice("call" + (n + 1), "phone");
};
function showPhone() { $("#telephone").hidden = now().hall.id !== "office"; }

// --- the lift, the code and the storage

const CODE = HALLS.filter((hall) => SCENES[hall.id].digit).sort((a, b) => ["dino", "egypt", "cellar", "attic"].indexOf(a.id) - ["dino", "egypt", "cellar", "attic"].indexOf(b.id)).map((hall) => SCENES[hall.id].digit[2]);
const CODE_HALLS = ["dino", "egypt", "cellar", "attic"];   // from the oldest to the youngest
let dialled = "";
function drawDigit(scene) {
  if (!scene.digit) return;
  const [x, y, digit, color] = scene.digit;
  DIGITS[digit].forEach((row, j) => [...row].forEach((c, i) => { if (c === "#") p.rect(x + i * 2, y + j * 2, 2, 2, color); }));
}
function digitAt(x, y) {
  const id = now().hall.id, digit = SCENES[id].digit;
  if (!digit || x < digit[0] - 2 || x > digit[0] + 8 || y < digit[1] - 2 || y > digit[1] + 12) return "";
  if (!state.digits.includes(id)) { state.digits.push(id); save(); note(`Subject found a ${digit[2]} on the wall. I had hoped nobody would.`); }
  return `Somebody has scratched a ${digit[2]} here. It was not me. I write in circles.`;
}
function showLift() {
  dialled = "";
  $("#lift .display").textContent = "- - - -";
  $("#lift .found").textContent = "Scratched on the wall: " + CODE_HALLS.map((id, i) => state.digits.includes(id) ? CODE[i] : "?").join(" ");
  $("#lift .answer").textContent = "";
  openWindow("#lift");
}
$("#lift .keys").replaceChildren(..."1234567890".split("").map((key) => {
  const button = make("button", key);
  button.type = "button";
  button.onclick = () => dial(key);
  return button;
}));
function dial(key) {
  if (dialled.length >= 4) dialled = "";
  dialled += key;
  Sound.play("key", mute(), +key);
  $("#lift .display").textContent = [...dialled.padEnd(4, "-")].join(" ");
  $("#lift .answer").textContent = "";
  if (dialled.length < 4) return;
  if (dialled !== CODE.join("")) {
    did("code"); Sound.play("no", mute());
    note(`Subject tried the code ${dialled}. Everybody has a birthday.`);
    $("#lift .answer").textContent = "The door says no.";
    voice("wrongCode");
    return;
  }
  state.below = true; save();
  award("below"); note("Subject went down to the storage. Now they know.");
  closeWindow();
  const at = COLLECTION.findIndex((exhibit) => exhibit.hall.below);
  greeting = ["below"];
  go(at, true);
}
$("#lift").addEventListener("keydown", (event) => { if (/^\d$/.test(event.key)) dial(event.key); });

// --- the map, drawn by the cat. It is wrong

const ROOMS_ON_MAP = [["fire", "WARM", 6, 12, 30, 20, -3], ["dino", "large chicken", 42, 6, 24, 17, 2], ["moon", "ball", 74, 9, 18, 24, -5], ["egypt", "finally, respect", 4, 40, 26, 16, 3],
  ["office", "nap room", 36, 30, 20, 24, -2], ["sea", "SOUP", 62, 40, 32, 15, 4], ["night", "my bed", 8, 64, 20, 18, -4], ["web", "string", 33, 62, 17, 14, 5], ["cellar", "hats", 55, 63, 18, 21, -3],
  ["attic", "mice (?)", 77, 64, 18, 17, 2], ["rain", "wet. no", 30, 82, 21, 13, -2], ["silent", "shh", 79, 86, 14, 10, 0]];
$("#paper").append(...ROOMS_ON_MAP.map(([id, label, x, y, w, h, turn], i) => {
  const room = make("button", label);
  room.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%;rotate:${turn}deg`;
  room.onclick = () => {
    const open = HALLS.filter((hall) => isOpen(hall) && !hall.below && hall.id !== id && hall !== now().hall);
    const wrong = open[(i * 5 + 3) % open.length];       // somewhere, only not there
    closeWindow();
    note(`Subject followed my map to “${label}” and arrived in ${wrong.name}. The map is right. The building is wrong.`); award("lost");
    greeting = ["map"];
    go(ALL.findIndex((exhibit) => exhibit.hall === wrong), true);
  };
  return room;
}));
(() => {                                                 // paw prints and things that are important to a cat
  const g = pen($("#doodles").getContext("2d")), ink = "#8a5a3c";
  for (const [x, y] of [[66, 34], [72, 40], [67, 47], [73, 53], [68, 60], [100, 92], [108, 96], [115, 91], [123, 95]]) { g.oval(x, y, 1, 1, ink); g.dot(x - 2, y - 2, ink); g.dot(x, y - 3, ink); g.dot(x + 2, y - 2, ink); }
  g.sprite(["...kkk....k", ".kk...kk.kk", "k.k.....k.k", ".kk...kk.kk", "...kkk....k"], 118, 26, { k: ink });
})();
$("#open-map").onclick = () => openWindow("#map");

// --- a ticket with a name

$("#open-ticket").onclick = () => { $("#visitor").value = state.name; $("#admit .answer").textContent = ""; openWindow("#admit"); };
$("#admit-form").onsubmit = async (event) => {
  event.preventDefault();
  const name = $("#visitor").value.trim().replace(/\s+/g, " "), answer = $("#admit .answer");
  const no = nameProblem(name);
  if (no) { answer.textContent = no; return; }
  state.name = name; save();
  note(`Subject says the name is ${name}. I will keep writing “subject”.`); award("ticket");
  showCard(await ticketCard(name), "ticket", "Your ticket", `A ticket to the museum for ${name}`);
};

// --- find the pair

let round = 0;
const WOOL = ["#e2583e", "#5b8ad6", "#4f9a74", "#d9973f", "#8a5bb0", "#c94f7c"], WOOL_NAMES = ["red", "blue", "green", "orange", "purple", "pink"];
const shuffled = (list) => list.map((item) => [Math.random(), item]).sort((a, b) => a[0] - b[0]).map((pair) => pair[1]);
function sockPicture([body, stripe, stripes, heel], left) {
  const canvas = make("canvas");
  canvas.width = 17; canvas.height = 17;
  const g = pen(canvas.getContext("2d")), at = (x, y, w, h, color) => g.rect(left ? x : 17 - x - w, y, w, h, color);
  at(3, 1, 7, 12, WOOL[body]); at(3, 10, 12, 5, WOOL[body]); at(14, 11, 2, 3, WOOL[body]);
  at(2, 0, 9, 2, "#fff1d6"); at(2, 10, 4, 5, WOOL[heel]); at(12, 10, 4, 5, WOOL[heel]);
  for (let i = 0; i < stripes; i++) at(3, 3 + i * 2, 7, 1, WOOL[stripe]);
  return canvas;
}
const sockWords = ([body, stripe, stripes, heel]) => `${WOOL_NAMES[body]} sock, ${stripes} ${WOOL_NAMES[stripe]} stripe${stripes > 1 ? "s" : ""}, ${WOOL_NAMES[heel]} heel`;
function dealSocks() {
  const [body, stripe, heel] = shuffled([0, 1, 2, 3, 4, 5]), lost = [body, stripe, 1 + Math.floor(Math.random() * 3), heel], others = new Map();
  while (others.size < [5, 8, 11][round]) {              // every other sock is wrong in one place only
    const sock = [...lost], place = Math.floor(Math.random() * 4);
    sock[place] = place === 2 ? 1 + Math.floor(Math.random() * 3) : Math.floor(Math.random() * 6);
    if (new Set([sock[0], sock[1]]).size === 2 && sock[0] !== sock[3] && String(sock) !== String(lost)) others.set(String(sock), sock);
  }
  $("#socks .lost").replaceChildren(sockPicture(lost, true));
  $("#socks .lost").setAttribute("aria-label", `Lost: the other one of a ${sockWords(lost)}`);
  $("#socks .drawer").replaceChildren(...shuffled([lost, ...others.values()]).map((sock) => {
    const button = make("button");
    button.type = "button"; button.setAttribute("aria-label", sockWords(sock));
    button.append(sockPicture(sock, false));
    button.onclick = () => {
      if (sock !== lost) { button.disabled = true; Sound.play("no", mute()); $("#socks .answer").textContent = any(["Close. In socks that means nothing.", "They looked at each other and said nothing.", "That one is already married.", "Almost. It has the wrong heel, or the wrong life."]); return; }
      round++; Sound.play("stamp", mute());
      if (round < 3) { $("#socks .answer").textContent = "A pair! They are pleased. Here is another one."; dealSocks(); return; }
      $("#socks .drawer").replaceChildren(); $("#socks .lost").replaceChildren(sockPicture(lost, true), sockPicture(lost, false));
      $("#socks .answer").textContent = "You found three pairs. You have won nothing. It is a very good nothing.";
      note("Subject won the sock game. The prize was nothing. Subject took it."); award("socks");
    };
    return button;
  }));
}
$("#open-socks").onclick = () => { round = 0; $("#socks .answer").textContent = ""; dealSocks(); openWindow("#socks"); };

// --- the night shift: straighten the pictures, catch the mouse

let shift = null;
const FRAMES = ["portrait", "mug", "cactus", "egg", "jar"];
$("#wallpaper").append(...FRAMES.map((art, i) => {
  const button = make("button", "", "frame"), canvas = make("canvas"), rows = ART[art];
  canvas.width = 24; canvas.height = 24;
  const g = pen(canvas.getContext("2d"));
  g.rect(0, 0, 24, 24, "#ffd866"); g.rect(2, 2, 20, 20, ["#5d3826", "#4f7f86", "#5b3f7a", "#355c58", "#2a2f5e"][i]);
  g.sprite(rows, Math.floor((24 - rows[0].length) / 2), Math.floor((24 - rows.length) / 2));
  button.type = "button"; button.append(canvas); button.setAttribute("aria-label", `Picture ${i + 1}`);
  button.onclick = () => { if (shift && shift.turns[i]) { shift.turns[i] = 0; shift.straight++; Sound.play("touch", mute(), i); showShift(); } };
  return button;
}));
$("#thief").append((() => { const canvas = make("canvas"); canvas.width = 8; canvas.height = 4; pen(canvas.getContext("2d")).sprite(ART.mouse, 0, 0); return canvas; })());
$("#thief").onclick = () => { if (!shift || shift.mouse === null) return; shift.caught++; shift.mouse = null; shift.nextMouse = shift.t + 5 + Math.random() * 5; Sound.play("stamp", mute()); showShift(); };
function showShift() {
  document.querySelectorAll("#wallpaper .frame").forEach((frame, i) => {
    frame.style.rotate = shift.turns[i] + "deg";
    frame.setAttribute("aria-label", `Picture ${i + 1}, ${shift.turns[i] ? "crooked" : "straight"}`);
  });
  $("#thief").hidden = shift.mouse === null;
  if (shift.mouse !== null) { $("#thief").style.left = shift.mouse + "%"; $("#thief").style.scale = shift.way > 0 ? "1" : "-1 1"; }
  const minutes = Math.min(360, Math.floor(shift.t * 7.2));
  $("#duty .time").textContent = `0${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
  $("#duty .score").textContent = `Pictures ${shift.straight}, mice ${shift.caught}`;
}
function startShift() {
  if (shift) clearInterval(shift.timer);
  shift = { t: 0, turns: [0, 0, 0, 0, 0], straight: 0, caught: 0, mouse: null, way: 1, nextTurn: 1, nextMouse: 5, timer: 0 };
  $("#duty .answer").textContent = "Straighten the pictures. Catch the mouse. Do not fall asleep, that is my job.";
  $("#start-shift").hidden = true;
  showShift();
  shift.timer = setInterval(() => {
    if ($("#duty").hidden) { clearInterval(shift.timer); shift = null; return; }
    if (document.hidden) return;
    shift.t += 0.1;
    if (shift.t > shift.nextTurn) {
      const straight = shift.turns.map((turn, i) => turn ? -1 : i).filter((i) => i >= 0);
      if (straight.length) shift.turns[any(straight)] = (Math.random() < 0.5 ? -1 : 1) * (9 + Math.random() * 14);
      shift.nextTurn = shift.t + Math.max(0.9, 2.4 - shift.t * 0.03);
    }
    if (shift.mouse === null && shift.t > shift.nextMouse) { shift.way = Math.random() < 0.5 ? 1 : -1; shift.mouse = shift.way > 0 ? 0 : 92; }
    else if (shift.mouse !== null) { shift.mouse += shift.way * (calm.matches ? 1.2 : 2.2); if (shift.mouse < 0 || shift.mouse > 92) { shift.mouse = null; shift.nextMouse = shift.t + 5 + Math.random() * 5; } }
    showShift();
    if (shift.t < 50) return;
    clearInterval(shift.timer);
    const { straight, caught } = shift, crooked = shift.turns.filter(Boolean).length;
    shift.mouse = null; showShift(); shift = null;
    $("#duty .answer").textContent = `Six o’clock. Pictures straightened: ${straight}. Still crooked: ${crooked}. Mice caught: ${caught}${caught > 1 ? ", all of them the same mouse" : ""}. Your pay is one fish. I have not eaten it. Be quick.`;
    $("#start-shift").hidden = false; $("#start-shift").textContent = "One more night";
    giveFish();
    Sound.play("stamp", mute());
    note(`Subject worked a night shift. ${count(straight, "picture")}, ${caught === 1 ? "1 mouse" : `${caught} mice`}. I slept very well.`); award("duty");
  }, 100);
}
$("#start-shift").onclick = startShift;
$("#open-duty").onclick = () => { $("#start-shift").hidden = false; $("#start-shift").textContent = "Start the shift"; $("#duty .answer").textContent = "From midnight to six. Two things to do and one cat to help you. The cat will not help you."; $("#duty .time").textContent = "00:00"; $("#duty .score").textContent = ""; $("#thief").hidden = true; openWindow("#duty"); };
