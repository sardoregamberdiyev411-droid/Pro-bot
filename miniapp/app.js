const videos = [
  { id: 1, title: "Koinot sari", category: "Ta’lim", year: "2026", duration: "12 daqiqa", description: "Quyosh tizimi va koinot haqidagi qisqa, ommabop ilmiy lavha.", symbol: "✦", a: "#284b70", b: "#101b2d" },
  { id: 2, title: "Yashil sayyora", category: "Multfilm", year: "2025", duration: "24 daqiqa", description: "Tabiatni asrash haqida oilaviy tomosha uchun mo‘ljallangan animatsion hikoya.", symbol: "🌿", a: "#32734d", b: "#132d25" },
  { id: 3, title: "Eski shahar", category: "Film", year: "2026", duration: "1 soat 32 daqiqa", description: "Tarixiy shaharning me’morchiligi va kundalik hayoti haqida badiiy hikoya.", symbol: "⌂", a: "#9a633a", b: "#342116" },
  { id: 4, title: "Robot do‘stlar", category: "Multfilm", year: "2026", duration: "18 daqiqa", description: "Jamoaviylik va muammolarni ijodiy hal qilish haqidagi animatsiya.", symbol: "◈", a: "#6c4c9b", b: "#241b39" },
  { id: 5, title: "Kodlash asoslari", category: "Ta’lim", year: "2026", duration: "16 daqiqa", description: "Dasturlash tushunchalariga kirish uchun sodda dars.", symbol: "</>", a: "#28716d", b: "#122b2b" },
  { id: 6, title: "Sayohat kundaligi", category: "Film", year: "2025", duration: "48 daqiqa", description: "Tog‘lar va tabiat manzaralari aks etgan sayohat lavhasi.", symbol: "△", a: "#8b7940", b: "#292719" }
];

const grid = document.querySelector("#video-grid");
const search = document.querySelector("#search");
const count = document.querySelector("#result-count");
const empty = document.querySelector("#empty-state");
const dialog = document.querySelector("#video-dialog");
const toast = document.querySelector("#toast");
const savedButton = document.querySelector("#saved-button");
const tg = window.Telegram?.WebApp;

let category = "Barchasi";
let savedOnly = false;
let saved = loadSaved();
let toastTimer;

function loadSaved() {
  try {
    const parsed = JSON.parse(localStorage.getItem("video-hub:saved") || "[]");
    return new Set(Array.isArray(parsed) ? parsed.filter(Number.isInteger) : []);
  } catch {
    return new Set();
  }
}

function persistSaved() {
  try {
    localStorage.setItem("video-hub:saved", JSON.stringify([...saved]));
  } catch {
    notify("Saqlash uchun brauzer xotirasi mavjud emas.");
  }
}

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function setSavedView(active) {
  savedOnly = active;
  savedButton.classList.toggle("selected", active);
  savedButton.setAttribute("aria-pressed", String(active));
  savedButton.querySelector("small").textContent = active ? "Saqlangan ✓" : "Saqlangan";
}

function render() {
  const q = search.value.trim().toLocaleLowerCase("uz");
  const list = videos.filter(video =>
    (category === "Barchasi" || video.category === category) &&
    (!savedOnly || saved.has(video.id)) &&
    (!q || [video.title, video.category, video.description].join(" ").toLocaleLowerCase("uz").includes(q))
  );

  grid.replaceChildren();
  count.textContent = list.length + " ta video";
  empty.hidden = list.length !== 0;
  empty.textContent = savedOnly && list.length === 0
    ? "Hozircha saqlangan video yo‘q."
    : "Qidiruv bo‘yicha video topilmadi.";

  for (const video of list) {
    const card = document.createElement("article");
    card.className = "video-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", video.title + " haqida");

    const poster = document.createElement("div");
    poster.className = "poster";
    poster.style.setProperty("--tone-a", video.a);
    poster.style.setProperty("--tone-b", video.b);

    const symbol = document.createElement("span");
    symbol.className = "poster-symbol";
    symbol.textContent = video.symbol;

    const label = document.createElement("span");
    label.className = "poster-label";
    label.textContent = video.category.toUpperCase();

    const save = document.createElement("button");
    save.type = "button";
    save.className = "save-video";
    save.textContent = saved.has(video.id) ? "♥" : "♡";
    save.setAttribute("aria-label", saved.has(video.id) ? "Saqlanganlardan olib tashlash" : "Saqlanganlarga qo‘shish");
    save.setAttribute("aria-pressed", String(saved.has(video.id)));
    save.addEventListener("click", event => {
      event.stopPropagation();
      toggleSaved(video.id);
    });

    poster.append(symbol, label, save);

    const meta = document.createElement("div");
    meta.className = "video-meta";
    const title = document.createElement("h3");
    title.textContent = video.title;
    const info = document.createElement("p");
    info.textContent = video.year + " · " + video.duration;
    meta.append(title, info);

    card.append(poster, meta);
    card.addEventListener("click", () => openVideo(video));
    card.addEventListener("keydown", event => {
      if (event.target !== card) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openVideo(video);
      }
    });
    grid.append(card);
  }
}

function toggleSaved(id) {
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  persistSaved();
  render();
  notify(saved.has(id) ? "Saqlanganlarga qo‘shildi." : "Saqlanganlardan olib tashlandi.");
}

function openVideo(video) {
  document.querySelector("#dialog-category").textContent = video.category + " · " + video.year;
  document.querySelector("#dialog-title").textContent = video.title;
  document.querySelector("#dialog-description").textContent = video.description;
  document.querySelector("#dialog-art").style.background = "linear-gradient(135deg," + video.a + "," + video.b + ")";
  dialog.showModal();
}

if (tg) {
  tg.ready();
  tg.expand();
  document.querySelector("#platform-status").textContent = "Telegram";
}

document.querySelector("#filters").addEventListener("click", event => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;
  category = button.dataset.category;
  setSavedView(false);
  document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
  render();
});

search.addEventListener("input", render);
document.querySelector("#dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

savedButton.addEventListener("click", () => {
  setSavedView(!savedOnly);
  category = "Barchasi";
  document.querySelectorAll(".filter").forEach((item, index) => item.classList.toggle("active", index === 0));
  render();
});

document.querySelector("#about-button").addEventListener("click", () => {
  notify("Video Hub — umumiy auditoriya uchun video katalog namunasi.");
});

render();
