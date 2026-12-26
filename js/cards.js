// Pictures that a visitor can save: a donated thing, the verdict of the guard and a ticket.

// Writes lines of text and cuts them to the width. parts: [text, size and font, step, colour, gap after]
function layout(g, parts, width) {
  const rows = parts.map(([text, font, step, color, gap]) => {
    g.font = font;
    const lines = [""];
    for (let word of text.split(" ")) {
      while (g.measureText(word).width > width) {        // a very long word is cut
        let n = word.length;
        while (n > 1 && g.measureText(word.slice(0, n) + "-").width > width) n--;
        if (lines[lines.length - 1]) lines.push("");
        lines[lines.length - 1] = word.slice(0, n) + "-"; lines.push(""); word = word.slice(n);
      }
      const line = lines[lines.length - 1], longer = line ? line + " " + word : word;
      if (g.measureText(longer).width > width) lines.push(word); else lines[lines.length - 1] = longer;
    }
    return { lines, font, step, color, gap };
  });
  return { rows, height: rows.reduce((sum, row) => sum + row.lines.length * row.step + row.gap, 0) };
}
function write(g, { rows }, x, y) {
  g.textBaseline = "top";
  for (const { lines, font, step, color, gap } of rows) { g.font = font; g.fillStyle = color; for (const line of lines) { g.fillText(line, x, y); y += step; } y += gap; }
}
function framed(g, parts, x, w, [paper, , frame], tall) {   // a plaque in the middle of the height
  const text = layout(g, parts, w - 68), height = text.height + 68, y = Math.round((tall - height) / 2);
  g.fillStyle = frame; g.fillRect(x, y, w, height); g.fillStyle = paper; g.fillRect(x + 8, y + 8, w - 16, height - 16);
  write(g, text, x + 34, y + 34);
}
async function sheet(w, h) {
  await Promise.all(['64px "Terminal"', '20px "Press"'].map((font) => document.fonts.load(font))).catch(() => {});
  const big = document.createElement("canvas");
  big.width = w; big.height = h;
  const g = big.getContext("2d");
  g.imageSmoothingEnabled = false;
  return { big, g, done: () => new Promise((ready) => big.toBlob(ready, "image/png")) };
}
function small(w, h, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  paint(pen(canvas.getContext("2d")));
  return canvas;
}
const NAME = "Museum of Useless Things";
const dateWords = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

// a donated thing: the pedestal on the left, the plaque on the right
async function postcard(exhibit, number) {
  const { g, done } = await sheet(1152, 648), scene = SCENES.yours, picture = ART[exhibit.art];
  const hall = small(W, H, (s) => {
    scene.back(s);
    s.sprite(picture, scene.x - Math.floor(picture[0].length / 2), scene.y - picture.length, exhibit.colors);
    s.ctx.drawImage(scene.glow(), 0, 0);
    s.sprite(CAT, ...scene.cat, scene.fur);
  });
  g.drawImage(hall, -108, 0, 1152, 648);
  g.drawImage(hall, 132, 0, 18, H, 1044, 0, 108, 648);  // a little more wall on the right
  const [, ink, , accent] = scene.paper;
  framed(g, [[`No. ${String(number).padStart(3, "0")}`, '18px "Press"', 24, accent, 16], [exhibit.title, '56px "Terminal"', 48, ink, 10], [exhibit.made, '28px "Terminal"', 28, ink, 22],
    [exhibit.text, '34px "Terminal"', 35, ink, 26], [NAME, '15px "Press"', 20, accent, 0]], 640, 472, scene.paper, 648);
  return done();
}

// the verdict of the guard, with his portrait
async function verdictCard(name, words) {
  const { g, done } = await sheet(1152, 648), scene = SCENES.night, [, ink, , accent] = scene.paper;
  g.drawImage(small(W, H, (s) => { s.rect(0, 0, W, H, "#2a2f5e"); for (let x = 0; x < W; x += 12) s.rect(x, 0, 1, H, "#262a56"); s.rect(0, 86, W, 22, "#5a3a45"); }), 0, 0, 1152, 648);
  g.drawImage(small(14, 15, (s) => s.sprite(ART.portrait, 0, 0)), 70, 84, 392, 420);
  g.font = '26px "Terminal"'; g.fillStyle = "#f4efe0"; g.textBaseline = "top";
  g.fillText("The guard. He signed this with his paw.", 70, 536);
  const stats = `Touched ${state.touches}. Petted ${state.pets}. Read ${count(state.backs.length, "sign")} from behind. Useless achievements: ${Object.keys(state.awards).length}.`;
  framed(g, [["Security report", '18px "Press"', 24, accent, 18], [`Subject is ${name}`, '58px "Terminal"', 50, ink, 16], [words, '33px "Terminal"', 34, ink, 20],
    [stats, '26px "Terminal"', 27, ink, 22], [dateWords(), '26px "Terminal"', 27, accent, 12], [NAME, '15px "Press"', 20, accent, 0]], 520, 562, scene.paper, 648);
  return done();
}

// a ticket with a name
async function ticketCard(name) {
  const { g, done } = await sheet(1152, 520), ink = "#4a2330", red = "#a63a46";
  g.fillStyle = "#14112a"; g.fillRect(0, 0, 1152, 520);
  g.fillStyle = red; g.fillRect(40, 40, 1072, 440); g.fillStyle = "#f4e3c1"; g.fillRect(54, 54, 1044, 412);
  g.fillStyle = "#14112a"; for (let y = 58; y < 470; y += 26) g.fillRect(806, y, 6, 14);   // the line to tear along
  for (const y of [28, 468]) g.fillRect(794, y, 30, 24);
  write(g, layout(g, [["Admit one", '40px "Press"', 54, red, 20], [name, '78px "Terminal"', 68, ink, 16], [dateWords(), '36px "Terminal"', 40, ink, 14], ["Good for one visit, or several. Nobody checks.", '30px "Terminal"', 32, ink, 26], [NAME, '18px "Press"', 24, red, 0]], 660), 96, 96);
  g.drawImage(small(25, 17, (s) => { s.sprite(POSES.sit, 5, 0, FUR.grey); s.rect(8, 4, 3, 2, "#ffe08a"); s.rect(13, 4, 3, 2, "#ffe08a"); s.dot(9, 4, "#1b1b26"); s.dot(9, 5, "#1b1b26"); s.dot(14, 4, "#1b1b26"); s.dot(14, 5, "#1b1b26"); }), 826, 120, 250, 170);
  g.textAlign = "center"; g.font = '22px "Press"'; g.fillStyle = red; g.textBaseline = "top";
  g.fillText(`No. ${String(state.number).padStart(5, "0")}`, 952, 328);
  g.font = '28px "Terminal"'; g.fillStyle = ink; g.fillText("Please do not", 952, 374); g.fillText("wake the guard", 952, 404);
  return done();
}

// the appointment of the director
async function directorCard(name) {
  const { g, done } = await sheet(1152, 648), scene = SCENES.director, [, ink, , accent] = scene.paper;
  const hall = small(W, H, (s) => {
    scene.back(s); scene.live(s, 0);
    s.sprite(ART.nameplate, scene.x - 12, scene.y - ART.nameplate.length);
    s.ctx.drawImage(scene.glow(), 0, 0);
    s.sprite(CAT, ...scene.cat, scene.fur);
  });
  g.drawImage(hall, -30, 0, 1152, 648); g.drawImage(hall, 150, 0, 6, H, 1122, 0, 30, 648);
  framed(g, [["Appointment", '18px "Press"', 24, accent, 18], [name, '62px "Terminal"', 54, ink, 8], ["Director of the museum", '34px "Terminal"', 36, ink, 18],
    ["Did all twenty-five useless things that can be done here, although nobody had asked.", '32px "Terminal"', 33, ink, 20], [`${dateWords()}. Signed with a paw.`, '26px "Terminal"', 27, accent, 14], [NAME, '15px "Press"', 20, accent, 0]], 700, 420, scene.paper, 648);
  return done();
}

// --- the window with a finished picture

let pictureUrl = "", pictureFile = null;
function showCard(blob, name, title, alt) {
  if (!blob) return;
  if (covered()) closeWindow();
  URL.revokeObjectURL(pictureUrl);
  pictureUrl = URL.createObjectURL(blob);
  pictureFile = new File([blob], name + ".png", { type: "image/png" });
  $("#card h2").textContent = title;
  $("#card img").src = pictureUrl;
  $("#card img").alt = alt;
  $("#card .answer").textContent = "";
  $("#card-share").hidden = !navigator.canShare?.({ files: [pictureFile] });
  openWindow("#card");
}
const hosted = window.claude?.use ? window.claude.use("downloads").catch(() => null) : null;   // on claude.ai files are saved by the host
$("#card-save").onclick = async () => {
  const answer = $("#card .answer");
  if (hosted) {
    const downloads = await Promise.race([hosted, wait(4000)]);
    try { if (!downloads) throw 0; await downloads.save({ filename: pictureFile.name, data: pictureFile }); answer.textContent = ""; }
    catch { answer.textContent = "It was not saved. You can also press the picture with the right button, or hold it, and save it."; }
    return;
  }
  const link = make("a");
  link.href = pictureUrl; link.download = pictureFile.name; link.click();
};
$("#card-share").onclick = () => navigator.share({ files: [pictureFile] }).catch(() => {});
