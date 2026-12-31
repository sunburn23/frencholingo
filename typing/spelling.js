// Whether a typed answer is right.

const LETTERS_PER_TYPO = 5; // One typo is fine for every five letters.

// Capitals and spaces do not matter.
function plain(text) {
  return text.normalize().toLowerCase().replaceAll("’", "'").replace(/\s+/g, " ").trim();
}

function withoutAccents(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l").replaceAll("œ", "oe");
}

// The whole answer, then each of its meanings, because one of them is enough.
function meanings(answer) {
  return [answer, ...answer.split(", ")];
}

// Whether the answer is exact, accents included.
function isRight(typed, answer) {
  return meanings(answer).map(plain).includes(plain(typed));
}

// The meaning the learner typed with small typos, or undefined. Another word of the vocabulary, such as
// "la douceur" for "la douleur", is not a typo.
function almostRight(typed, answer, vocabulary) {
  if (vocabulary.some((other) => isRight(typed, other))) return undefined;
  return meanings(answer).find((meaning) => isTypo(typed, meaning));
}

// A wrong article means a wrong gender, and a wrong first letter often means another word, such as
// "différent" for "indifférent". Neither is a typo. Accents are not counted.
function isTypo(typed, answer) {
  const split = (text) => withoutAccents(plain(text)).match(/^(le |la |les |un |une |)(.*)$/);
  const [, typedArticle, typedWord] = split(typed);
  const [, article, word] = split(answer);
  return typedArticle === article && typedWord[0] === word[0] &&
    countTypos(typedWord, word) <= Math.floor(word.length / LETTERS_PER_TYPO);
}

// How many letters to add, remove, replace or swap with their neighbour to get from one text to the other
// (Damerau-Levenshtein). typos[i][j] compares the first i letters of `a` with the first j letters of `b`.
function countTypos(a, b) {
  const typos = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= a.length; i++) {
    typos[i] = [i];
    for (let j = 1; j <= b.length; j++) {
      const swapped = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      typos[i][j] = Math.min(
        typos[i - 1][j] + 1,
        typos[i][j - 1] + 1,
        typos[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        swapped ? typos[i - 2][j - 2] + 1 : Infinity,
      );
    }
  }
  return typos[a.length][b.length];
}
