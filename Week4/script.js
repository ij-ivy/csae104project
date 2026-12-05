// 2-second splash screen
const splash = document.getElementById("splashScreen");
const skipSplashBtn = document.getElementById("skipSplashBtn");

function hideSplash() {
  if (splash) splash.classList.add("hidden");
}

const splashTimer = setTimeout(hideSplash, 2000);

if (skipSplashBtn) {
  skipSplashBtn.addEventListener("click", () => {
    clearTimeout(splashTimer);
    hideSplash();
  });
}

// Filtering, category pills, sorting, and result counter
const noticeSearch = document.getElementById("noticeSearch");
const noticeSort = document.getElementById("noticeSort");
const filterPills = Array.from(document.querySelectorAll(".filter-pill"));
const noticesContainer = document.getElementById("noticesList");
const noticeCount = document.getElementById("noticeCount");
const emptyState = document.getElementById("emptyState");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const emptyResetBtn = document.getElementById("emptyResetBtn");

let activeCategory = "all";

function getCards() {
  return Array.from(noticesContainer.querySelectorAll(".notice"));
}

function updateBoard() {
  const query = noticeSearch ? noticeSearch.value.trim().toLowerCase() : "";
  const sortOrder = noticeSort ? noticeSort.value : "newest";
  const cards = getCards();

  // Sort cards by ISO date attribute
  cards.sort((a, b) => {
    const dateA = a.dataset.date || "";
    const dateB = b.dataset.date || "";
    return sortOrder === "newest"
      ? dateB.localeCompare(dateA)
      : dateA.localeCompare(dateB);
  });
  cards.forEach((card) => noticesContainer.appendChild(card));

  let visibleCount = 0;

  cards.forEach((card) => {
    const category = card.dataset.category || "";
    const isSaved = card.dataset.saved === "true";
    const text = card.textContent.toLowerCase();

    const matchesCategory =
      activeCategory === "all" ||
      (activeCategory === "Saved" ? isSaved : category === activeCategory);
    const matchesSearch = !query || text.includes(query);

    const show = matchesCategory && matchesSearch;
    card.style.display = show ? "" : "none";
    if (show) visibleCount += 1;
  });

  if (noticeCount) {
    noticeCount.textContent = `Showing ${visibleCount} of ${cards.length} notices`;
  }

  const hasActiveFilter = activeCategory !== "all" || Boolean(query);
  if (resetFiltersBtn) resetFiltersBtn.hidden = !hasActiveFilter;
  if (emptyState) emptyState.hidden = visibleCount > 0;
}

function resetAllFilters() {
  activeCategory = "all";
  if (noticeSearch) noticeSearch.value = "";
  filterPills.forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.category === "all");
  });
  updateBoard();
}

filterPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    activeCategory = pill.dataset.category;
    filterPills.forEach((p) => p.classList.toggle("active", p === pill));
    updateBoard();
  });
});

if (noticeSearch) {
  noticeSearch.addEventListener("input", updateBoard);
}

if (noticeSort) {
  noticeSort.addEventListener("change", updateBoard);
}

if (resetFiltersBtn) {
  resetFiltersBtn.addEventListener("click", resetAllFilters);
}

if (emptyResetBtn) {
  emptyResetBtn.addEventListener("click", resetAllFilters);
}

// Save / Pin button delegation
function bindPinButton(btn) {
  btn.addEventListener("click", () => {
    const card = btn.closest(".notice");
    const nextSaved = card.dataset.saved !== "true";
    card.dataset.saved = String(nextSaved);
    btn.setAttribute("aria-pressed", String(nextSaved));
    btn.textContent = nextSaved ? "★ Saved" : "☆ Save";
    if (activeCategory === "Saved") updateBoard();
  });
}

document.querySelectorAll(".pin-btn").forEach(bindPinButton);

// Post a new notice dynamically
const postNoticeForm = document.getElementById("postNoticeForm");
const noticeAlert = document.getElementById("noticeAlert");

function formatReadableDate(isoDate) {
  if (!isoDate) {
    return new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

if (postNoticeForm) {
  postNoticeForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const category = document.getElementById("category").value;
    const rawDate = document.getElementById("date").value;
    const message = document.getElementById("message").value.trim();
    const email = document.getElementById("email").value.trim();

    if (!title || !message) return;

    const isoDate = rawDate || new Date().toISOString().slice(0, 10);
    const displayDate = formatReadableDate(isoDate);
    const author = email.includes("@") ? email.split("@")[0] : "Campus Member";

    const article = document.createElement("article");
    article.className = "notice";
    article.dataset.category = category;
    article.dataset.date = isoDate;
    article.dataset.saved = "false";

    const topRow = document.createElement("div");
    topRow.className = "notice-top";

    const tag = document.createElement("span");
    const catKey = category.toLowerCase();
    tag.className = `tag${["event", "arts", "general"].includes(catKey) ? ` tag-${catKey}` : ""}`;
    tag.textContent = category;

    const pinBtn = document.createElement("button");
    pinBtn.type = "button";
    pinBtn.className = "pin-btn";
    pinBtn.setAttribute("aria-pressed", "false");
    pinBtn.title = "Save notice";
    pinBtn.textContent = "☆ Save";
    bindPinButton(pinBtn);

    topRow.append(tag, pinBtn);

    const heading = document.createElement("h3");
    heading.textContent = title;

    const meta = document.createElement("p");
    meta.className = "meta";
    const timeEl = document.createElement("time");
    timeEl.setAttribute("datetime", isoDate);
    timeEl.textContent = displayDate;
    meta.append(timeEl, ` · ${author}`);

    const body = document.createElement("p");
    body.textContent = message;

    article.append(topRow, heading, meta, body);
    noticesContainer.prepend(article);

    updateBoard();
    postNoticeForm.reset();

    if (noticeAlert) {
      noticeAlert.textContent = `Published "${title}" under ${category}.`;
      noticeAlert.hidden = false;
    }
  });
}

// Add deadline reminder in sidebar
const deadlineForm = document.getElementById("deadlineForm");
const deadlinesBody = document.getElementById("deadlinesBody");

if (deadlineForm && deadlinesBody) {
  deadlineForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const activity = document.getElementById("deadlineActivity").value.trim();
    const dateText = document.getElementById("deadlineDate").value.trim();
    if (!activity || !dateText) return;

    const tr = document.createElement("tr");
    const tdAct = document.createElement("td");
    tdAct.textContent = activity;
    const tdDate = document.createElement("td");
    tdDate.textContent = dateText;
    tr.append(tdAct, tdDate);
    deadlinesBody.appendChild(tr);

    deadlineForm.reset();
  });
}

// Log in / Create Account standalone popup view
const authModal = document.getElementById("authModal");
const loginBtn = document.getElementById("loginBtn");
const registerBtn = document.getElementById("registerBtn");
const backHomeBtn = document.getElementById("backHomeBtn");
const showLoginTab = document.getElementById("showLoginTab");
const showCreateTab = document.getElementById("showCreateTab");
const loginForm = document.getElementById("loginForm");
const createForm = document.getElementById("createForm");
const authFeedback = document.getElementById("authFeedback");
const userBadge = document.getElementById("userBadge");

function setAuthFeedback(message) {
  if (!authFeedback) return;
  authFeedback.textContent = message;
  authFeedback.hidden = !message;
}

function openLogin() {
  showLoginTab.classList.add("active");
  showCreateTab.classList.remove("active");
  loginForm.style.display = "flex";
  createForm.style.display = "none";
  setAuthFeedback("");
  authModal.classList.add("open");
  document.body.classList.add("modal-only");
}

function openCreate() {
  showCreateTab.classList.add("active");
  showLoginTab.classList.remove("active");
  createForm.style.display = "flex";
  loginForm.style.display = "none";
  setAuthFeedback("");
  authModal.classList.add("open");
  document.body.classList.add("modal-only");
}

function closeModal() {
  authModal.classList.remove("open");
  document.body.classList.remove("modal-only");
  setAuthFeedback("");
}

loginBtn.addEventListener("click", openLogin);
registerBtn.addEventListener("click", openCreate);
showLoginTab.addEventListener("click", openLogin);
showCreateTab.addEventListener("click", openCreate);
backHomeBtn.addEventListener("click", closeModal);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && authModal.classList.contains("open")) {
    closeModal();
  }
});

document.querySelectorAll(".toggle-pass").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.target);
    if (!input) return;
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    btn.textContent = isPassword ? "Hide" : "Show";
  });
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const userVal = document.getElementById("loginUser").value.trim();
  const displayName = userVal.includes("@") ? userVal.split("@")[0] : userVal;
  if (userBadge) {
    userBadge.textContent = `Signed in: ${displayName}`;
    userBadge.hidden = false;
  }
  setAuthFeedback("Logged in! Returning to Campus Notices...");
  loginForm.reset();
  setTimeout(closeModal, 600);
});

createForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fullName = document.getElementById("createName").value.trim();
  createForm.reset();
  openLogin();
  setAuthFeedback(`Account created for ${fullName}. Please log in.`);
});

// Dark mode toggle
const root = document.documentElement;
const toggle = document.querySelector("#themeToggle");

const setTheme = (name) => {
  const dark = name === "dark";
  root.dataset.theme = name;
  toggle.textContent = dark ? "Light" : "Dark";
  localStorage.setItem("theme", name);
};

const systemDark = matchMedia("(prefers-color-scheme: dark)").matches;
const saved = localStorage.getItem("theme");
setTheme(saved ?? (systemDark ? "dark" : "light"));

toggle.onclick = () => {
  const dark = root.dataset.theme === "dark";
  setTheme(dark ? "light" : "dark");
};

// Initial sort & counter sync
updateBoard();