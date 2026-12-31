// Runs the tests, and holds the examples that several of them use.

let failures = 0;

function test(name, check) {
  let problem = "";
  try { check(); } catch (error) { problem = error.message; failures++; }
  const line = document.createElement("li");
  line.textContent = problem ? `${name}: ${problem}` : name;
  line.className = problem ? "failed" : "";
  results.append(line);
}

function equal(actual, expected) {
  const [a, b] = [actual, expected].map((value) => JSON.stringify(value));
  if (a !== b) throw new Error(`expected ${b}, got ${a}`);
}

const NOW = 1_000_000_000_000;
const KNOWN = { known: true, marked: NOW };
const MISSED = { known: false, marked: NOW };
const list = [{ fr: "a" }, { fr: "b" }, { fr: "c" }];
const allKnown = Object.fromEntries(list.map(({ fr }, i) => [fr, { known: true, marked: NOW + i }]));
