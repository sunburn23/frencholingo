// What the learner knows, and which word comes next.
//
// `progress` maps a French word to { known, streak, marked, failed, skipped }. `streak` is how many times
// in a row the word was known. `marked` is when the word was last marked, in milliseconds, and `failed`
// whether it was missed that day; a new day clears both. A word with `skipped` is gone for good.
//
// Marks from before `again`, when the learner began to practice the day's words again, do not count as
// done any more.

function withoutSkipped(words, progress) {
  return words.filter((word) => !progress[word.fr]?.skipped);
}

// A word's entry once the learner has said whether they knew it.
function mark(entry, known, now) {
  const before = entry?.streak ?? (entry?.known ? 1 : 0);
  return { known, streak: known ? before + 1 : 0, marked: now, failed: !known || Boolean(entry?.failed) };
}

// When a word was marked, or 0 if that was not today or not since practicing began.
function markedAt(word, progress, again = 0) {
  const marked = progress[word.fr]?.marked ?? 0;
  return marked > again ? marked : 0;
}

function isDone(word, progress, again) {
  return Boolean(progress[word.fr]?.known && markedAt(word, progress, again));
}

// Words not marked yet come first, in the order given, then the missed ones, the oldest first.
function nextWord(words, progress, again) {
  return words
    .filter((word) => !isDone(word, progress, again))
    .sort((a, b) => markedAt(a, progress, again) - markedAt(b, progress, again))[0];
}
