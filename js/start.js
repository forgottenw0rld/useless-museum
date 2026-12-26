// The lights go on. This file is the last one, when everything else is ready.

if (state.fish === null) state.fish = HALLS.filter(hallSeen).length;   // a fish for every stamp, also for the old ones
storeGifts();
showDirector();
if (allDone() && !state.director) appoint();
if (HALLS.every((hall) => hall.secret || hall.below || hall.id === "web" || hallSeen(hall))) state.open = true;   // it was open before the homepage was built
if (!ALL[state.at] || !isOpen(ALL[state.at].hall)) state.at = 0;
if (!secretOpen()) state.finished = false;              // new halls were built since the last visit
if (midnight()) $("#entrance .late").textContent = "It is after midnight. Please do not mind the exhibits.";
for (const node of document.querySelectorAll(".count")) node.textContent = COLLECTION.filter((exhibit) => !exhibit.hall.below).length;
pen($("#cap").getContext("2d")).sprite(ART.cap, 0, 0);
setVolume(state.volume);
setLamp(state.lamp);
showForbidden();
showPlaque();
showHalls();
requestAnimationFrame(frame);
