// Draws the page, handles clicks and saves progress. The rules are in schedule.js.

const STORAGE_KEY = "rue-ulica";
const GOODBYE = { fr: "à bientôt", pl: "do zobaczenia", theme: { fr: "Pause", pl: "Przerwa" } };

const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? { wait: 5, progress: {} };
const words = shuffle(WORDS);
let word; // The word on the card, or undefined when none is due.
let asked = "fr"; // The language the card asks in, "fr" or "pl".
let turned = false; // Whether the answer is showing.

const $ = (selector) => document.querySelector(selector);

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
}

function showNext() {
  word = nextWord(words, saved.progress, Date.now());
  asked = word ? shuffle(["fr", "pl"])[0] : "fr";
  turned = false;
  $("#card").classList.add("instant"); // Turning back slowly would reveal the next answer.
  draw();
}

function turn() {
  if (!word) return;
  turned = !turned;
  $("#card").classList.remove("instant");
  draw();
}

function answer(known) {
  throwCard(known ? 1 : -1);
  if (known) cheer();
  saved.progress[word.fr] = mark(known, saved.wait, Date.now());
  save();
  showNext();
}

function skipWord(direction) {
  const before = word;
  throwCard(direction);
  saved.progress[word.fr] = skip(saved.progress[word.fr], Date.now());
  save();
  showNext();
  if (word === before) $("#notice").textContent = "This is the only word to review right now.";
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
  const other = asked === "fr" ? "pl" : "fr";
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

  $("#turn").textContent = other === "pl" ? "Show the Polish" : "Show the French";
  $("#turn").hidden = !word || turned;
  $("#missed").hidden = $("#known").hidden = !turned;
  $("#skip").hidden = !word;
  $("#missed small").textContent = `Returns in ${formatWait(saved.wait)}`;
  $("#known small").textContent = `Returns in ${formatWait(saved.wait * KNOWN_FACTOR)}`;

  $("#waits").style.setProperty("--chosen", WAITS.indexOf(saved.wait));

  $("#notice").textContent = "";
  $("#rest").hidden = Boolean(word);
  if (!word) {
    const minutes = (nextDue(words, saved.progress) - Date.now()) / 60_000;
    $("#rest").textContent = `Nothing to review. The next word returns in ${formatWait(minutes)}.`;
  }

  const count = (known) => words.filter(({ fr }) => saved.progress[fr]?.known === known).length;
  $("#counts").textContent =
    `${count(true)} known, ${count(false)} learning, ${count(undefined)} new`;
  $("#train").style.setProperty("--progress", count(true) / words.length);

  if (focused.hidden) $("#actions button:not([hidden])")?.focus();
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

$("#card").addEventListener("click", () => { if (Math.abs(dragged) < TAP_DISTANCE) turn(); });
$("#card").addEventListener("pointerdown", startDrag);
$("#card").addEventListener("pointermove", drag);
$("#card").addEventListener("pointerup", endDrag);
$("#card").addEventListener("pointercancel", endDrag);
$("#turn").addEventListener("click", turn);
$("#missed").addEventListener("click", () => answer(false));
$("#known").addEventListener("click", () => answer(true));
$("#skip").addEventListener("click", () => skipWord(-1));

setInterval(() => { if (!word) showNext(); }, 1000);
showNext();
