// 2-second splash screen
setTimeout(() => {
  const splash = document.getElementById("splashScreen");
  if (splash) splash.classList.add("hidden");
}, 2000);

// Live search filter across campus notice cards
const noticeSearch = document.getElementById("noticeSearch");
const noticesContainer = document.querySelector("#notices .notices");

if (noticeSearch && noticesContainer) {
  noticeSearch.addEventListener("input", () => {
    const query = noticeSearch.value.trim().toLowerCase();
    const cards = Array.from(noticesContainer.querySelectorAll(".notice"));
    cards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      card.style.display = text.includes(query) ? "" : "none";
    });
  });
}

// Post a notice form handler
const noticeForm = document.getElementById("noticeForm");
if (noticeForm && noticesContainer) {
  noticeForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const category = document.getElementById("category").value;
    const dateValue = document.getElementById("date").value;
    const message = document.getElementById("message").value.trim();

    if (!title || !message) return;

    const article = document.createElement("article");
    article.className = "notice";

    const h3 = document.createElement("h3");
    h3.textContent = title;

    const meta = document.createElement("p");
    meta.className = "meta";

    const timeEl = document.createElement("time");
    if (dateValue) {
      timeEl.dateTime = dateValue;
      const parsed = new Date(`${dateValue}T00:00:00`);
      timeEl.textContent = Number.isNaN(parsed.getTime())
        ? dateValue
        : parsed.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric"
          });
    } else {
      timeEl.textContent = new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
    }

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = category;

    meta.append(timeEl, " · ", tag);

    const bodyP = document.createElement("p");
    bodyP.textContent = message;

    article.append(h3, meta, bodyP);
    noticesContainer.prepend(article);
    noticeForm.reset();
  });
}

// Week 5: Fetch posts from JSONPlaceholder, show loading/errors, render cards, and filter by title
const statusEl = document.querySelector("#status");
const postsEl = document.querySelector("#posts");
const searchEl = document.querySelector("#search");
let allPosts = [];

function render(posts) {
  if (!postsEl) return;
  postsEl.innerHTML = "";

  if (!posts.length) {
    const emptyMsg = document.createElement("p");
    emptyMsg.textContent = "No matching posts found.";
    postsEl.appendChild(emptyMsg);
    return;
  }

  posts.slice(0, 10).forEach((p) => {
    const card = document.createElement("article");

    const heading = document.createElement("h3");
    heading.textContent = p.title;

    const body = document.createElement("p");
    body.textContent = p.body;

    card.append(heading, body);
    postsEl.appendChild(card);
  });
}

async function loadPosts() {
  if (!statusEl || !postsEl) return;
  statusEl.textContent = "Loading...";

  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts");
    if (!res.ok) throw new Error(`Server answered ${res.status}`);
    allPosts = await res.json();
    console.log(allPosts.length); // should print 100
    statusEl.textContent = "";
    render(allPosts);
  } catch (err) {
    console.error(err);
    statusEl.textContent = "Sorry, the posts could not be loaded. Please try again.";
  }
}

if (searchEl) {
  searchEl.addEventListener("input", () => {
    const query = searchEl.value.trim().toLowerCase();
    const filtered = allPosts.filter((p) => p.title.toLowerCase().includes(query));
    render(filtered);
  });
}

loadPosts();

// Log in / Create Account standalone popup view
const authModal = document.getElementById("authModal");
const loginBtn = document.getElementById("loginBtn");
const registerBtn = document.getElementById("registerBtn");
const backHomeBtn = document.getElementById("backHomeBtn");
const showLoginTab = document.getElementById("showLoginTab");
const showCreateTab = document.getElementById("showCreateTab");
const loginForm = document.getElementById("loginForm");
const createForm = document.getElementById("createForm");

function openLogin() {
  showLoginTab.classList.add("active");
  showCreateTab.classList.remove("active");
  loginForm.style.display = "flex";
  createForm.style.display = "none";
  authModal.classList.add("open");
  document.body.classList.add("modal-only");
}

function openCreate() {
  showCreateTab.classList.add("active");
  showLoginTab.classList.remove("active");
  createForm.style.display = "flex";
  loginForm.style.display = "none";
  authModal.classList.add("open");
  document.body.classList.add("modal-only");
}

function closeModal() {
  authModal.classList.remove("open");
  document.body.classList.remove("modal-only");
}

loginBtn.addEventListener("click", openLogin);
registerBtn.addEventListener("click", openCreate);
showLoginTab.addEventListener("click", openLogin);
showCreateTab.addEventListener("click", openCreate);
backHomeBtn.addEventListener("click", closeModal);

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  alert("Logged in!");
  loginForm.reset();
  closeModal();
});

createForm.addEventListener("submit", (event) => {
  event.preventDefault();
  alert("Account created!");
  createForm.reset();
  openLogin();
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