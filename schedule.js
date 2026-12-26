// Which word comes next, and when it returns. Nothing here touches the page or saved data.
//
// `progress` maps a French word to { known, due, skipped }. Times are in milliseconds, waits in
// minutes.

const WAITS = [1, 5, 60, 1440];
const KNOWN_FACTOR = 10; // A known word waits this many times longer than a missed one.

function mark(known, wait, now) {
  const minutes = known ? wait * KNOWN_FACTOR : wait;
  return { known, due: now + minutes * 60_000 };
}

function skip(entry, now) {
  return { ...entry, skipped: now };
}

// A new list in random order (Fisher-Yates).
function shuffle(words) {
  const mixed = [...words];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}

// Due words first, longest-waiting first; then new words in the order given; then skipped words.
function nextWord(words, progress, now) {
  const skipped = (word) => progress[word.fr]?.skipped ?? 0;
  const due = (word) => progress[word.fr]?.due;
  const isWaiting = (word) => due(word) > now;
  const newWordsLast = (word) => due(word) ?? now + 1;

  return words
    .filter((word) => !isWaiting(word))
    .sort((a, b) => skipped(a) - skipped(b) || newWordsLast(a) - newWordsLast(b))[0];
}

function nextDue(words, progress) {
  return Math.min(...words.map((word) => progress[word.fr]?.due ?? Infinity));
}

function formatWait(minutes) {
  const [amount, unit] =
    minutes < 1 ? [minutes * 60, "second"] :
    minutes < 60 ? [minutes, "min"] :
    minutes < 1440 ? [minutes / 60, "hour"] :
    [minutes / 1440, "day"];
  const count = Math.ceil(amount);
  return `${count} ${unit}${count === 1 || unit === "min" ? "" : "s"}`;
}
