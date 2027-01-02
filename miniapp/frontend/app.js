const API_BASE = window.VIDEO_HUB_API_BASE || "http://localhost:4000";
const tg = window.Telegram?.WebApp;
const $ = (selector) => document.querySelector(selector);
const state = { category: "", query: "", favoritesOnly: false, videos: [], favorites: new Set(), initData: tg?.initData || "" };

function headers() {
  return state.initData ? { Authorization: "tma " + state.initData } : {};
}
async function api(path) {
  const response = await fetch(API_BASE + path, { headers: headers() });
  if (!response.ok) throw new Error("API so‘rovi bajarilmadi: " + response.status);
  return response.json();
}
function toast(message) {
  const el = $("#toast"); el.textContent = message; el.classList.add("show");
  window.setTimeout(() => el.classList.remove("show"), 2200);
}
function render() {
  const query = state.query.toLocaleLowerCase("uz");
  const list = state.videos.filter(video =>
    (!state.category || video.category === state.category) &&
    (!state.favoritesOnly || state.favorites.has(video.id)) &&
    (!query || (video.title + " " + video.description).toLocaleLowerCase("uz").includes(query))
  );
  $("#grid").replaceChildren();
  $("#total").textContent = list.length + " ta video";
  $("#empty").hidden = list.length > 0;
  for (const video of list) {
    const card = document.createElement("article"); card.className = "card"; card.tabIndex = 0; card.setAttribute("role", "button");
    const poster = document.createElement("div"); poster.className = "poster";
    poster.style.setProperty("--a", video.colorA || "#80502c"); poster.style.setProperty("--b", video.colorB || "#191919");
    const label = document.createElement("span"); label.textContent = video.category.toUpperCase();
    const save = document.createElement("button"); save.className = "save"; save.type = "button";
    save.textContent = state.favorites.has(video.id) ? "♥" : "♡"; save.setAttribute("aria-pressed", String(state.favorites.has(video.id)));
    save.setAttribute("aria-label", "Saqlanganlarga qo‘shish yoki olib tashlash");
    save.addEventListener("click", async event => {
      event.stopPropagation();
      try {
        const method = state.favorites.has(video.id) ? "DELETE" : "PUT";
        const response = await fetch(API_BASE + "/api/me/favorites/" + encodeURIComponent(video.id), { method, headers: headers() });
        if (!response.ok) throw new Error();
        if (method === "PUT") state.favorites.add(video.id); else state.favorites.delete(video.id);
        render();
      } catch { toast("Saqlash uchun Telegram orqali oching va API ulanishini tekshiring."); }
    });
    poster.append(label, save);
    const meta = document.createElement("div"); meta.className = "meta";
    const title = document.createElement("h3"); title.textContent = video.title;
    const description = document.createElement("p"); description.textContent = video.year + " · " + video.durationLabel;
    meta.append(title, description); card.append(poster, meta);
    const open = () => showDetails(video);
    card.addEventListener("click", open);
    card.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } });
    $("#grid").append(card);
  }
}
function showDetails(video) {
  $("#detail-category").textContent = video.category + " · " + video.year;
  $("#detail-title").textContent = video.title;
  $("#detail-description").textContent = video.description;
  $("#detail-art").style.background = "linear-gradient(135deg," + (video.colorA || "#80502c") + "," + (video.colorB || "#191919") + ")";
  $("#details").showModal();
}
async function load() {
  try {
    const data = await api("/api/videos");
    state.videos = data.items;
    if (state.initData) {
      const fav = await api("/api/me/favorites");
      state.favorites = new Set(fav.items.map(item => item.videoId));
      $("#connection").textContent = "Telegram ulandi";
    } else {
      $("#connection").textContent = "Brauzer demo";
    }
  } catch {
    $("#connection").textContent = "API ulanmagan";
    state.videos = [];
    toast("Backend ishga tushirilmagan yoki Telegram Mini App ichida ochilmagan.");
  }
  render();
}
$("#query").addEventListener("input", event => { state.query = event.target.value; render(); });
$("#categories").addEventListener("click", event => {
  const button = event.target.closest("[data-category]"); if (!button) return;
  state.category = button.dataset.category; state.favoritesOnly = false;
  document.querySelectorAll(".chip").forEach(chip => chip.classList.toggle("active", chip === button));
  $("#favorites-tab").classList.remove("active"); $("#catalog-tab").classList.add("active"); render();
});
$("#catalog-tab").addEventListener("click", () => { state.favoritesOnly = false; $("#catalog-tab").classList.add("active"); $("#favorites-tab").classList.remove("active"); render(); });
$("#favorites-tab").addEventListener("click", () => { state.favoritesOnly = true; $("#favorites-tab").classList.add("active"); $("#catalog-tab").classList.remove("active"); render(); });
$("#close-details").addEventListener("click", () => $("#details").close());
$("#details").addEventListener("click", event => { if (event.target === $("#details")) $("#details").close(); });
if (tg) { tg.ready(); tg.expand(); }
load();
