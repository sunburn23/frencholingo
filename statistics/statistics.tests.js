test("learned counts every day, left and failed only today", () => {
  const progress = { a: mark(undefined, true, NOW), b: mark(undefined, false, NOW), old: { known: true } };
  equal(countWords([...list, { fr: "old" }], list, progress), { learned: 2, left: 2, failed: 1 });
});

test("a word failed twice, then known, counts as failed once", () => {
  let entry;
  for (const known of [false, false, true]) entry = mark(entry, known, NOW);
  equal(countWords(list, list, { a: entry }), { learned: 1, left: 2, failed: 1 });
});

test("a skipped word counts in none of the numbers", () => {
  const progress = { a: { ...KNOWN, failed: true, skipped: true }, b: { ...MISSED, failed: true, skipped: true } };
  equal(countWords(list, list, progress), { learned: 0, left: 1, failed: 0 });
});

test("while practicing, a missed word counts as failed, and none is left", () => {
  const progress = { ...allKnown, a: mark(allKnown.a, false, NOW + 10) };
  equal(countWords(list, list, progress, NOW + 9), { learned: 2, left: 0, failed: 1 });
});
