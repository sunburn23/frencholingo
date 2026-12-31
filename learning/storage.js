// Keeps the learner's progress in the browser.

const STORAGE_KEY = "frencholingo"; // Changing it starts everyone's progress over.

function load() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? { progress: {} };
}

function save(saved) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
}
