const state = {
  data: null,
  query: ""
};

const searchInput = document.getElementById("searchInput");
const clearBtn = document.getElementById("clearBtn");
const categoriesEl = document.getElementById("categories");
const resultCountEl = document.getElementById("resultCount");
const categoryCountEl = document.getElementById("categoryCount");
const updatedAtEl = document.getElementById("updatedAt");
const emptyStateEl = document.getElementById("emptyState");

function normalize(text) {
  return (text || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\u00e4/g, "ae")
    .replace(/\u00f6/g, "oe")
    .replace(/\u00fc/g, "ue")
    .replace(/\u00df/g, "ss")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function abbreviation(text) {
  const tokens = normalize(text).split(" ").filter(Boolean);
  return tokens.map((t) => t[0]).join("");
}

function isSubsequence(needle, haystack) {
  if (!needle) return false;
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j += 1) {
    if (haystack[j] === needle[i]) i += 1;
  }
  return i === needle.length;
}

function extractAliases(label) {
  const aliases = [];
  const match = label.match(/\(([^)]+)\)/g);
  if (match) {
    match.forEach((m) => {
      const cleaned = m.replace(/[()]/g, "");
      if (cleaned) aliases.push(cleaned);
    });
  }
  const norm = normalize(label);
  if (norm.includes("k nearest neighbors")) {
    aliases.push("knn");
  }
  if (norm.includes("support vector")) {
    aliases.push("svm");
  }
  if (norm.includes("principal component analysis")) {
    aliases.push("pca");
  }
  if (norm.includes("roc")) {
    aliases.push("roc", "auc", "roc auc");
  }
  return aliases;
}

function scoreText(text, query) {
  const q = normalize(query);
  if (!q) return 0;
  const candidate = normalize(text);
  if (!candidate) return 0;

  if (candidate === q) return 100;
  if (candidate.startsWith(q)) return 90;
  if (candidate.includes(q)) return 70;

  const abbr = abbreviation(text);
  if (abbr === q) return 95;
  if (abbr.startsWith(q)) return 80;

  const compactCandidate = candidate.replace(/\s+/g, "");
  const compactQuery = q.replace(/\s+/g, "");
  if (compactCandidate.includes(compactQuery)) return 60;
  if (isSubsequence(compactQuery, compactCandidate)) return 45;

  const queryTokens = q.split(" ").filter(Boolean);
  const candidateTokens = candidate.split(" ").filter(Boolean);
  let hits = 0;
  queryTokens.forEach((token) => {
    if (candidateTokens.includes(token)) hits += 1;
  });
  if (hits > 0) return 50 + hits * 5;

  return 0;
}

function scoreItem(label, query) {
  const aliases = extractAliases(label);
  const scores = [scoreText(label, query), ...aliases.map((a) => scoreText(a, query))];
  return Math.max(0, ...scores);
}

function buildCategories(data, query) {
  if (!data) return [];
  const q = normalize(query);

  if (!q) {
    return data.categories.map((category) => ({
      ...category,
      items: category.items.map((item) => ({ ...item, score: 0 }))
    }));
  }

  return data.categories
    .map((category) => {
      const categoryScore = scoreText(category.name, q);
      let items = category.items
        .map((item) => {
          const score = scoreItem(item.label, q);
          return { ...item, score };
        })
        .filter((item) => item.score > 0 || categoryScore > 0);

      if (categoryScore > 0) {
        items = category.items.map((item) => {
          const score = Math.max(scoreItem(item.label, q), 30);
          return { ...item, score };
        });
      }

      items.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.label.localeCompare(b.label);
      });

      return {
        ...category,
        items
      };
    })
    .filter((category) => category.items.length > 0);
}

function render() {
  const data = state.data;
  if (!data) return;

  const categories = buildCategories(data, state.query);
  const totalItems = categories.reduce((sum, cat) => sum + cat.items.length, 0);

  resultCountEl.textContent = `${totalItems} Eintraege`;
  categoryCountEl.textContent = `${categories.length} Kategorien`;
  updatedAtEl.textContent = `Stand: ${data.updated}`;

  if (totalItems === 0) {
    emptyStateEl.hidden = false;
  } else {
    emptyStateEl.hidden = true;
  }

  categoriesEl.innerHTML = categories
    .map((category) => {
      const itemsHtml = category.items
        .map((item) => `<span class="item">${item.label}</span>`)
        .join("");

      return `
        <article class="card">
          <div class="card-header">
            <h3 class="card-title">${category.name}</h3>
            <span class="card-count">${category.items.length} items</span>
          </div>
          <div class="items">
            ${itemsHtml}
          </div>
        </article>
      `;
    })
    .join("");
}

function handleSearch() {
  state.query = searchInput.value;
  render();
}

clearBtn.addEventListener("click", () => {
  searchInput.value = "";
  state.query = "";
  render();
});

searchInput.addEventListener("input", handleSearch);

fetch("/api/algorithms")
  .then((res) => res.json())
  .then((data) => {
    state.data = data;
    render();
  })
  .catch(() => {
    state.data = {
      updated: "-",
      categories: []
    };
    render();
  });
