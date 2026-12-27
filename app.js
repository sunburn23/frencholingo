// Draws the page, handles clicks and saves progress. The rules are in schedule.js.

const STORAGE_KEY = "rue-ulica"; // The app's first name. Changing it would lose everyone's progress.
const GOODBYE = { fr: "à bientôt", pl: "do zobaczenia", theme: { fr: "Pause", pl: "Przerwa" } };

const LANGUAGE = { fr: "French", pl: "Polish" };

let saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? { wait: 5, progress: {} };
saved.cardsToType ??= countDown();
let today; // The words of the day.
let word; // The word on the card, or undefined when none is due.
let asked = "fr"; // The language the card asks in, "fr" or "pl".
let typing = false; // Whether the card asks to type the answer.
let turned = false; // Whether the answer is showing.

const $ = (selector) => document.querySelector(selector);

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
}

function openDay() {
  const date = new Date().toDateString();
  if (saved.day?.date !== date) {
    saved = startDay(WORDS, saved, date);
    save();
  }
  today = saved.day.words.flatMap((fr) => WORDS.find((word) => word.fr === fr) ?? []);
}

function showNext() {
  openDay();
  const next = nextWord(today, saved.progress, Date.now());
  const toType = next && saved.cardsToType === 1 && wordToType(today, saved.progress, word);
  typing = Boolean(toType);
  word = toType || next;
  asked = word ? shuffle(["fr", "pl"])[0] : "fr";
  turned = false;
  $("#typed").value = "";
  $("#card").classList.add("instant"); // Turning back slowly would reveal the next answer.
  draw();
}

function turn() {
  if (!word) return;
  typing = false;
  turned = !turned;
  $("#card").classList.remove("instant");
  draw();
}

function moveOn(entry, direction) {
  throwCard(direction);
  saved.progress[word.fr] = entry;
  saved.cardsToType = countDown(saved.cardsToType);
  save();
  showNext();
}

function answer(known) {
  if (known) cheer();
  moveOn(mark(known, saved.wait, Date.now()), known ? 1 : -1);
}

function skipWord(direction) {
  const before = word;
  moveOn(skip(saved.progress[word.fr], Date.now()), direction);
  if (word === before) $("#notice").textContent = "This is the only word to review right now.";
}

// A right answer counts as known at once. For any other, the learner sees the answer and decides.
function checkTyped(event) {
  event.preventDefault();
  const typed = $("#typed").value;
  if (isRight(typed, word[otherLanguage()])) return answer(true);
  turn();
  $("#notice").textContent = `Not quite. You typed “${typed.trim()}”.`;
}

function otherLanguage() {
  return asked === "fr" ? "pl" : "fr";
}

// Long words get smaller letters. The size is based on the longest line once the text is split
// over two lines in the most even way (or left on one line).
function writeWord(element, text) {
  const parts = text.split(" ");
  const longestLine = (split) =>
    Math.max(parts.slice(0, split).join(" ").length, parts.slice(split).join(" ").length);
  element.style.setProperty("--longest", Math.min(...parts.map((_, i) => longestLine(i + 1))));
  element.textContent = text;
}

// Swiping. A drag to the right is positive, to the left negative.

const SWIPE_DISTANCE = 80; // In pixels. After a shorter drag, the card goes back.
const TAP_DISTANCE = 10; // A finger moves a little when it taps.
const noMotion = matchMedia("(prefers-reduced-motion: reduce)");

let dragStart; // Where the finger went down, or undefined when the card is not held.
let dragged = 0;

const pulled = (x) => ({ translate: `${x}px`, rotate: `${x / 40}deg` });

// A copy of the card flies away, so that the next word is ready at once.
function throwCard(direction) {
  const card = $("#card");
  if (!noMotion.matches) {
    const copy = card.cloneNode(true);
    copy.removeAttribute("id");
    card.after(copy);
    copy.animate(pulled(direction * innerWidth), { duration: 350, easing: "ease-in" })
      .onfinish = () => copy.remove();
    card.animate({ scale: [0.9, 1] }, { duration: 350, easing: "ease-out" });
  }
  Object.assign(card.style, pulled(0));
}

function startDrag(event) {
  dragged = 0;
  if (!word || !event.isPrimary || event.button !== 0) return;
  dragStart = event.clientX;
  $("#card").setPointerCapture(event.pointerId);
}

function drag(event) {
  if (dragStart === undefined) return;
  dragged = event.clientX - dragStart;
  Object.assign($("#card").style, pulled(dragged));
  $("#deck").dataset.swipe =
    Math.abs(dragged) < SWIPE_DISTANCE ? "" :
    !turned ? "Skip" :
    dragged > 0 ? "I knew it" : "I didn't know it";
}

function endDrag(event) {
  if (dragStart === undefined) return;
  dragStart = undefined;
  $("#deck").dataset.swipe = "";

  if (event.type === "pointerup" && Math.abs(dragged) >= SWIPE_DISTANCE) {
    if (turned) answer(dragged > 0);
    else skipWord(Math.sign(dragged));
    return;
  }
  if (!noMotion.matches) {
    $("#card").animate([pulled(dragged), pulled(0)], { duration: 200, easing: "ease-out" });
  }
  Object.assign($("#card").style, pulled(0));
}

function draw() {
  const focused = document.activeElement;
  const { fr, pl, theme } = word ?? GOODBYE;
  const other = otherLanguage();
  const shown = turned ? other : asked;

  $("#card").classList.toggle("polish-up", shown === "pl");
  $(".french .theme").textContent = theme.fr;
  writeWord($(".french .word"), fr);
  $(".polish .theme").textContent = theme.pl;
  writeWord($(".polish .word"), pl);

  const spoken = shown === "pl" ? pl : fr;
  if ($("#spoken").textContent !== spoken) {
    $("#spoken").lang = shown;
    $("#spoken").textContent = spoken;
  }

  $("#typing").hidden = !typing;
  // Repeats the word, because a phone's keyboard can push the card out of view.
  $("#typing label").textContent = `“${asked === "fr" ? fr : pl}” in ${LANGUAGE[other]}`;
  $("#typed").lang = other;
  $("#turn").textContent = `Show the ${LANGUAGE[other]}`;
  $("#turn").className = typing ? "quiet" : "strong";
  $("#turn").hidden = !word || turned;
  $("#missed").hidden = $("#known").hidden = !turned;
  $("#skip").hidden = !word;
  const now = Date.now();
  const returnsToday = (known) => mark(known, saved.wait, now).due < endOfDay(now);
  $("#missed small").textContent =
    returnsToday(false) ? `Returns in ${formatWait(saved.wait)}` : "Returns tomorrow";
  $("#known small").textContent =
    returnsToday(true) ? `Returns in ${formatWait(saved.wait * KNOWN_FACTOR)}` : "Done for today";

  $("#waits").style.setProperty("--chosen", WAITS.indexOf(saved.wait));

  const isKnown = ({ fr }) => saved.progress[fr]?.known;
  const knownToday = today.filter((one) => isKnown(one) && saved.progress[one.fr].due).length;
  const known = WORDS.filter(isKnown).length;
  $("#counts").textContent = `${knownToday} of ${today.length} today, ${known} known`;
  $("#train").style.setProperty("--progress", knownToday / today.length);

  $("#notice").textContent = "";
  $("#rest").hidden = Boolean(word);
  if (!word) {
    const due = nextDue(today, saved.progress);
    const done = knownToday === today.length;
    $("#rest").textContent = [
      done ? "You know all of today's words." : "Nothing to review right now.",
      due < endOfDay(now) ? `The next one returns in ${formatWait((due - now) / 60_000)}.` : "New words come tomorrow.",
    ].join(" ");
  }

  if (focused.closest("[hidden]")) $("#actions :is(input, button):not([hidden], [hidden] *)")?.focus();
}

$("#waits").innerHTML = WAITS.map((wait) => `
  <label>
    <input type="radio" name="wait" value="${wait}" ${wait === saved.wait ? "checked" : ""}>
    <span>${formatWait(wait)}</span>
  </label>`).join("");

$("#waits").addEventListener("change", (event) => {
  saved.wait = Number(event.target.value);
  save();
  draw();
});

$("#card").addEventListener("click", () => {
  if (Math.abs(dragged) >= TAP_DISTANCE) return;
  if (typing) $("#typed").focus();
  else turn();
});
$("#card").addEventListener("pointerdown", startDrag);
$("#card").addEventListener("pointermove", drag);
$("#card").addEventListener("pointerup", endDrag);
$("#card").addEventListener("pointercancel", endDrag);
$("#typing").addEventListener("submit", checkTyped);
$("#turn").addEventListener("click", turn);
$("#missed").addEventListener("click", () => answer(false));
$("#known").addEventListener("click", () => answer(true));
$("#skip").addEventListener("click", () => skipWord(-1));

setInterval(() => { if (!word) showNext(); }, 1000);
showNext();
