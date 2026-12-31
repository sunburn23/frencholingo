// Connects the parts: keeps what is on the page now, and reacts to the learner. The rules and the drawing
// are in the folders.

const LANGUAGE = { fr: "French", pl: "Polish" };

let saved = load();
saved.cardsToType ??= countDown();
let today; // The words of the day, without the skipped ones.
let word; // The word on the card, or undefined when none is left today.
let asked = "fr"; // The language the card asks in, "fr" or "pl".
let typing = false; // Whether the card asks to type the answer.
let turned = false; // Whether the answer is showing.
let skippedWord; // The last word skipped, as long as it can be undone.

function isNewDay() {
  return saved.day?.date !== new Date().toDateString();
}

function openDay() {
  if (isNewDay()) {
    saved = startDay(WORDS, saved, new Date().toDateString());
    save(saved);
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
  save(saved);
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
  save(saved);
  openDay();
  show(back, false);
}

function practice() {
  skippedWord = undefined;
  saved.day = practiceAgain(saved.day, Date.now());
  save(saved);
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

function draw() {
  const focused = document.activeElement;
  drawCard(word, turned ? otherLanguage() : asked);
  drawControls();
  const numbers = countWords(WORDS, today, saved.progress, saved.day.again);
  drawStatistics(numbers);
  drawJourney(numbers.left, today.length);
  if (focused.closest("[hidden]")) $("main :is(input, button):not([hidden], [hidden] *)")?.focus();
}

function drawControls() {
  const other = otherLanguage();
  $("#typing").hidden = !typing;
  // Repeats the word, because a phone's keyboard can push the card out of view.
  $("#typing label").textContent = typing ? `“${word[asked]}” in ${LANGUAGE[other]}` : "";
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
}

listenToCard({
  canDrag: () => Boolean(word),
  label: (direction) => !turned ? "Skip" : direction > 0 ? "I knew it" : "I didn't know it",
  onSwipe: (direction) => turned ? answer(direction > 0) : skipWord(direction),
  onTap: () => typing ? $("#typed").focus() : turn(),
});
$("#typing").addEventListener("submit", checkTyped);
$("#turn").addEventListener("click", turn);
$("#missed").addEventListener("click", () => answer(false));
$("#known").addEventListener("click", () => answer(true));
$("#skip").addEventListener("click", () => skipWord(-1));
$("#again").addEventListener("click", practice);
$("#undo").addEventListener("click", undoSkip);

setInterval(() => { if (!word && isNewDay()) showNext(); }, 1000);
showNext();
