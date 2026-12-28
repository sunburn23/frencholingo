// Draws the page, handles clicks and saves progress. The rules are in schedule.js.

const STORAGE_KEY = "frencholingo"; // Changing it starts everyone's progress over.
const GOODBYE = { fr: "à bientôt", pl: "do zobaczenia", theme: { fr: "Pause", pl: "Przerwa" } };
const LANGUAGE = { fr: "French", pl: "Polish" };

let saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? { progress: {} };
saved.cardsToType ??= countDown();
let today; // The words of the day, without the skipped ones.
let word; // The word on the card, or undefined when none is left today.
let asked = "fr"; // The language the card asks in, "fr" or "pl".
let typing = false; // Whether the card asks to type the answer.
let turned = false; // Whether the answer is showing.
let skippedWord; // The last word skipped, as long as it can be undone.

const $ = (selector) => document.querySelector(selector);

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
}

function isNewDay() {
  return saved.day?.date !== new Date().toDateString();
}

function openDay() {
  if (isNewDay()) {
    saved = startDay(WORDS, saved, new Date().toDateString());
    save();
  }
  const words = saved.day.words.flatMap((fr) => WORDS.find((word) => word.fr === fr) ?? []);
  today = withoutSkipped(words, saved.progress);
}

function showNext() {
  openDay();
  const next = nextWord(today, saved.progress, saved.day.again);
  const toType = next && saved.cardsToType === 1 && wordToType(today, saved.progress, word);
  show(toType || next, Boolean(toType));
}

function show(nextUp, toType) {
  word = nextUp;
  typing = toType;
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
  skippedWord = entry.skipped && word;
  saved.progress[word.fr] = entry;
  saved.cardsToType = countDown(saved.cardsToType);
  save();
  showNext();
}

function answer(known) {
  if (known) cheer();
  moveOn(mark(saved.progress[word.fr], known, Date.now()), known ? 1 : -1);
}

function skipWord(direction) {
  moveOn({ ...saved.progress[word.fr], skipped: true }, direction);
}

function undoSkip() {
  const back = skippedWord;
  skippedWord = undefined;
  delete saved.progress[back.fr].skipped;
  save();
  openDay();
  show(back, false);
}

function practice() {
  skippedWord = undefined;
  saved.day = practiceAgain(saved.day, Date.now());
  save();
  showNext();
}

// A right answer counts as known at once, typos included. For any other, the learner sees the answer and
// decides.
function checkTyped(event) {
  event.preventDefault();
  const typed = $("#typed").value;
  const language = otherLanguage();
  if (isRight(typed, word[language])) return answer(true);

  const meant = almostRight(typed, word[language], WORDS.map((word) => word[language]));
  if (meant) answer(true);
  else turn();
  $("#notice").textContent = meant
    ? `Right! The exact spelling is “${meant}”.`
    : `Not quite. You typed “${typed.trim()}”.`;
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
  $("#rest").hidden = Boolean(word);
  $("#again").hidden = Boolean(word) || !today.length;
  $("#skipped").hidden = !skippedWord;
  $("#skipped span").textContent = skippedWord ? `“${skippedWord.fr}” won't come back.` : "";
  $("#notice").textContent = "";

  const numbers = countWords(WORDS, today, saved.progress, saved.day.again);
  for (const name in numbers) $(`#${name}`).textContent = numbers[name];
  $("#train").style.setProperty("--progress", 1 - numbers.left / (today.length || 1));

  if (focused.closest("[hidden]")) $("main :is(input, button):not([hidden], [hidden] *)")?.focus();
}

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
$("#again").addEventListener("click", practice);
$("#undo").addEventListener("click", undoSkip);

// Like any tooltip, the numbers close with a click elsewhere or Escape.
document.addEventListener("pointerdown", (event) => {
  if (!$("#numbers").contains(event.target)) $("#numbers").open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") $("#numbers").open = false;
});

setInterval(() => { if (!word && isNewDay()) showNext(); }, 1000);
showNext();
