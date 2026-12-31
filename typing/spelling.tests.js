test("capitals, spaces and curly apostrophes do not matter", () => {
  equal(isRight("  Le   Miroir ", "le miroir"), true);
  equal(isRight("l’eau", "l'eau"), true);
});

test("accents, articles and the word itself matter for the exact answer", () => {
  const wrong = [["noz", "nóż"], ["miroir", "le miroir"], ["la miroir", "le miroir"], ["", "nóż"]];
  equal(wrong.filter(([typed, answer]) => isRight(typed, answer)), []);
});

const almost = (typed, answer, others = []) => almostRight(typed, answer, others);

test("a letter missing, added, wrong or swapped is a typo", () => {
  const typos = ["le mirroir", "le mroir", "le mitoir", "le mirior", "  Le Mirior "];
  equal(typos.filter((typed) => almost(typed, "le miroir") !== "le miroir"), []);
});

test("missing accents are typos, even several", () => {
  const typos = [["noz", "nóż"], ["zolty", "żółty"], ["le coeur", "le cœur"], ["a l'etranger", "à l'étranger"]];
  equal(typos.filter(([typed, answer]) => almost(typed, answer) !== answer), []);
});

test("one typo is fine for every five letters, not counting the article", () => {
  const typos = [["le sel", "le sol"], ["le mirrior", "le miroir"], ["la viotrue", "la voiture"]];
  equal(typos.filter(([typed, answer]) => almost(typed, answer)), []);
  equal(almost("le ditsributeru", "le distributeur"), "le distributeur");
});

test("a wrong or missing article is not a typo", () => {
  const wrong = [["la miroir", "le miroir"], ["miroir", "le miroir"], ["une avantage", "un avantage"]];
  equal(wrong.filter(([typed, answer]) => almost(typed, answer)), []);
});

test("the first letter has to be right, so opposites are not typos", () => {
  const wrong = [["différent", "indifférent"], ["bezpieczeństwo", "niebezpieczeństwo"], ["", "nóż"]];
  equal(wrong.filter(([typed, answer]) => almost(typed, answer)), []);
});

test("another word of the vocabulary is not a typo", () => {
  equal(almost("la douceur", "la douleur", ["la douceur"]), undefined);
  equal(almost("lek", "lęk", ["lek, lekarstwo"]), undefined);
});

test("with several meanings, the typo shows the one that was typed", () => {
  equal(almost("bardizej", "więcej, bardziej"), "bardziej");
  equal(almost("wiecej, bardizej", "więcej, bardziej"), "więcej, bardziej");
});

test("one of several meanings is enough", () => {
  equal(["więcej", "bardziej", "więcej, bardziej"].map((typed) => isRight(typed, "więcej, bardziej")),
    [true, true, true]);
});

test("every word can be typed", () => {
  equal(WORDS.filter(({ fr, pl }) => !isRight(fr.toUpperCase(), fr) || !isRight(pl.toUpperCase(), pl)), []);
});
