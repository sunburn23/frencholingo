test("every word has French and Polish", () => {
  equal(WORDS.filter((word) => !word.fr?.trim() || !word.pl?.trim()), []);
});

test("no Polish meaning appears twice, so a Polish question has one answer", () => {
  const meanings = WORDS.flatMap(({ pl }) => pl.split(", "));
  equal(meanings.filter((meaning, i) => meanings.indexOf(meaning) !== i), []);
});

test("no French word appears twice", () => {
  const all = WORDS.map((word) => word.fr);
  equal(all.filter((fr, index) => all.indexOf(fr) !== index), []);
});

test("shuffling mixes the subjects without losing a word", () => {
  const mixed = shuffle(WORDS);
  equal(mixed.map((word) => word.fr).sort(), WORDS.map((word) => word.fr).sort());
  equal(new Set(mixed.slice(0, 30).map((word) => word.theme)).size > 3, true);
});
