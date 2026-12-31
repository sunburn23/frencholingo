test("words come in the day's order", () => {
  equal(nextWord(list, {}).fr, "a");
});

test("a missed word returns after the rest of the day's words", () => {
  equal(nextWord(list, { a: MISSED }).fr, "b");
  equal(nextWord(list, { a: MISSED, b: KNOWN, c: KNOWN }).fr, "a");
});

test("the word missed longest ago returns first", () => {
  const at = (marked) => ({ known: false, marked });
  equal(nextWord(list, { a: at(NOW + 2), b: at(NOW + 1), c: at(NOW + 3) }).fr, "b");
});

test("a word known today does not return, one known on another day does", () => {
  equal(nextWord(list, { a: KNOWN, b: KNOWN, c: KNOWN }), undefined);
  equal(nextWord(list, { a: KNOWN, b: { known: true }, c: KNOWN }).fr, "b");
});

test("a skipped word is gone", () => {
  const progress = { a: { skipped: true }, b: { known: true, skipped: true } };
  equal(withoutSkipped(list, progress), [list[2]]);
});

test("knowing a word adds to its streak, missing it starts over", () => {
  const streaks = [];
  let entry;
  for (const known of [true, true, false, true]) {
    entry = mark(entry, known, NOW);
    streaks.push(entry.streak);
  }
  equal(streaks, [1, 2, 0, 1]);
  equal(mark({ known: true }, true, NOW).streak, 2); // Saved before streaks existed.
});

test("while practicing, each word returns once, a missed one until it is known", () => {
  const again = NOW + 9;
  const progress = { ...allKnown };
  const seen = [];
  for (let now = again + 1, word; (word = nextWord(list, progress, again)); now++) {
    progress[word.fr] = mark(progress[word.fr], seen.length !== 0, now); // Misses the first card.
    seen.push(word.fr);
  }
  equal(seen, ["a", "b", "c", "a"]);
});
