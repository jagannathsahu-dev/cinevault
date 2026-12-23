// app.js
// main javascript file for the cinevault website
// handles movies/series data, search, filters, watchlist, requests etc.

"use strict";

// DATA (Replace with Express/MongoDB API calls)
const MOVIES = [
  {
    id: 1, type: "movie",
    title: "Dune: Part Two",
    year: 2024, rating: 8.8,
    genre: ["sci-fi","action"],
    genreLabel: "Sci-Fi · Epic",
    duration: "2h 46m",
    poster: "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
    desc: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
    cast: "Timothée Chalamet, Zendaya, Rebecca Ferguson",
    badge: "NEW",
    trending: true, topRated: true
  },
  {
    id: 2, type: "movie",
    title: "Oppenheimer",
    year: 2023, rating: 8.9,
    genre: ["drama","thriller"],
    genreLabel: "Drama · History",
    duration: "3h 0m",
    poster: "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg",
    desc: "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II.",
    cast: "Cillian Murphy, Emily Blunt, Matt Damon",
    badge: "TOP",
    trending: true, topRated: true
  },
  {
    id: 3, type: "movie",
    title: "Poor Things",
    year: 2023, rating: 8.1,
    genre: ["drama","comedy"],
    genreLabel: "Drama · Fantasy",
    duration: "2h 21m",
    poster: "Posters/Poor Things.jpg",
    backdrop: "Posters/Poor Thing (T).jpeg",
    desc: "A young woman revived by an eccentric scientist goes on a fantastical journey of self-discovery.",
    cast: "Emma Stone, Mark Ruffalo, Willem Dafoe",
    badge: null,
    trending: false, topRated: true
  },
  {
    id: 4, type: "movie",
    title: "Killers of the Flower Moon",
    year: 2023, rating: 7.7,
    genre: ["drama","thriller"],
    genreLabel: "Crime · Drama",
    duration: "3h 26m",
    poster: "Posters/Killers of the Flower Moon.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/1X7vow16X7CnCoexXh4H4F2yDJv.jpg",
    desc: "Members of the Osage Nation are murdered under mysterious circumstances in 1920s Oklahoma, sparking a nascent FBI investigation.",
    cast: "Leonardo DiCaprio, Lily Gladstone, Robert De Niro",
    badge: null,
    trending: true, topRated: false
  },
  {
    id: 5, type: "movie",
    title: "The Zone of Interest",
    year: 2023, rating: 7.5,
    genre: ["drama"],
    genreLabel: "Drama · War",
    duration: "1h 45m",
    poster: "Posters/The Zone of Interest.jpg",
    backdrop: "Posters/The Zone Of Interest (T).webp",
    desc: "The commandant of Auschwitz and his wife try to build a dream life for their family next to the camp.",
    cast: "Christian Friedel, Sandra Hüller",
    badge: null,
    trending: false, topRated: true
  },
  {
    id: 6, type: "movie",
    title: "Alien: Romulus",
    year: 2024, rating: 7.4,
    genre: ["sci-fi","horror"],
    genreLabel: "Sci-Fi · Horror",
    duration: "1h 59m",
    poster: "https://image.tmdb.org/t/p/w500/b33nnKl1GSFbao4l3fZDDqsMx0F.jpg",
    backdrop: "Posters/Alien Romulus (T).jpg",
    desc: "While scavenging the deep ends of a derelict space station, a group of young colonists come face to face with the most terrifying life form in the universe.",
    cast: "Cailee Spaeny, David Jonsson, Archie Renaux",
    badge: "NEW",
    trending: true, topRated: false
  },
  {
    id: 7, type: "movie",
    title: "Inside Out 2",
    year: 2024, rating: 7.8,
    genre: ["animation","comedy"],
    genreLabel: "Animation · Comedy",
    duration: "1h 40m",
    poster: "https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/xg27NrXi7VXCGUr7MG75UqLl6Vg.jpg",
    desc: "Teenager Riley's mind headquarters is experiencing a sudden demolition to make room for something entirely unexpected: new Emotions.",
    cast: "Amy Poehler, Maya Hawke, Kensington Tallman",
    badge: "TOP",
    trending: true, topRated: true
  },
  {
    id: 8, type: "movie",
    title: "Deadpool & Wolverine",
    year: 2024, rating: 7.9,
    genre: ["action","comedy"],
    genreLabel: "Action · Comedy",
    duration: "2h 7m",
    poster: "https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/yDHYTfA3R0jFYba16jBB1ef8oIt.jpg",
    desc: "Deadpool is recruited by the Time Variance Authority to help protect the existence of the Marvel Multiverse.",
    cast: "Ryan Reynolds, Hugh Jackman, Emma Corrin",
    badge: "NEW",
    trending: true, topRated: false
  },
  {
    id: 11, type: "movie",
    title: "Captain America: Brave New World",
    year: 2025, rating: 6.3,
    genre: ["action","sci-fi"],
    genreLabel: "Action · Sci-Fi",
    duration: "1h 58m",
    poster: "Posters/Captain America Brave New World.jpg",
    backdrop: "Posters/Captain America Brave New World (T).jpg",
    desc: "Sam Wilson steps up as the new Captain America and finds himself in a conspiracy threatening to put the world at risk.",
    cast: "Anthony Mackie, Harrison Ford, Danny Ramirez",
    badge: "NEW",
    trending: true, topRated: false
  },
  {
    id: 14, type: "movie",
    title: "Thunderbolts*",
    year: 2025, rating: 7.4,
    genre: ["action","sci-fi"],
    genreLabel: "Action · Superhero",
    duration: "2h 7m",
    poster: "Posters/Thunderbolts.jpg",
    backdrop: "Posters/Thunderbolts (T).jpg",
    desc: "A group of antiheroes are sent on a dangerous mission that forces them to confront the darker sides of their pasts.",
    cast: "Florence Pugh, Sebastian Stan, David Harbour",
    badge: "NEW",
    trending: true, topRated: false
  },
  {
    id: 15, type: "movie",
    title: "Lilo & Stitch",
    year: 2025, rating: 7.1,
    genre: ["animation","comedy"],
    genreLabel: "Animation · Family",
    duration: "1h 48m",
    poster: "Posters/Lilo & Stitch.jpg",
    backdrop: "Posters/Lilo & Stitch (T).jpg",
    desc: "A lonely Hawaiian girl befriends a runaway alien experiment, discovering that family means nobody gets left behind — or forgotten.",
    cast: "Maia Kealoha, Sydney Agudong, Chris Sanders",
    badge: null,
    trending: true, topRated: false
  },
  {
    id: 17, type: "movie",
    title: "F1",
    year: 2025, rating: 7.6,
    genre: ["action","drama"],
    genreLabel: "Sports · Drama",
    duration: "2h 35m",
    poster: "Posters/F1.jpg",
    backdrop: "Posters/F1 (T).jpg",
    desc: "A Formula 1 driver comes out of retirement to mentor and partner with a younger teammate at a struggling team fighting for survival.",
    cast: "Brad Pitt, Damson Idris, Kerry Condon",
    badge: "NEW",
    trending: true, topRated: true
  },
  {
    id: 18, type: "movie",
    title: "Superman",
    year: 2025, rating: 7.3,
    genre: ["action","sci-fi"],
    genreLabel: "Action · Superhero",
    duration: "2h 9m",
    poster: "https://upload.wikimedia.org/wikipedia/en/3/32/Superman_%282025_film%29_poster.jpg",
    backdrop: "https://placehold.co/1280x720/080b10/f5a623?text=Superman&font=playfair-display",
    desc: "Superman navigates his Kryptonian heritage and human upbringing as the embodiment of truth, justice, and the American way.",
    cast: "David Corenswet, Rachel Brosnahan, Nicholas Hoult",
    badge: "NEW",
    trending: true, topRated: true
  },
  {
    id: 19, type: "movie",
    title: "Sinners",
    year: 2025, rating: 7.8,
    genre: ["horror","drama"],
    genreLabel: "Horror · Period Drama",
    duration: "2h 17m",
    poster: "Posters/Sinners.jpg",
    backdrop: "https://placehold.co/1280x720/080b10/f5a623?text=Sinners&font=playfair-display",
    desc: "Trying to leave their troubled lives behind, twin brothers return to their hometown to start again, only to find a new danger waiting for them.",
    cast: "Michael B. Jordan, Miles Caton, Hailee Steinfeld",
    badge: "NEW",
    trending: true, topRated: true
  },
  {
    id: 20, type: "movie",
    title: "The Fantastic Four: First Steps",
    year: 2025, rating: 7.4,
    genre: ["action","sci-fi"],
    genreLabel: "Action · Superhero",
    duration: "1h 55m",
    poster: "Posters/The Fantastic Four First Steps.jpg",
    backdrop: "https://placehold.co/1280x720/080b10/f5a623?text=The%20Fantastic%20Four%3A%20First%20Steps&font=playfair-display",
    desc: "Marvel's First Family faces its most daunting challenge yet in a retro-futuristic world, forced to balance their roles as heroes with the strength of their family bond.",
    cast: "Pedro Pascal, Vanessa Kirby, Joseph Quinn",
    badge: null,
    trending: true, topRated: false
  },
  {
    id: 21, type: "movie",
    title: "Mission: Impossible – The Final Reckoning",
    year: 2025, rating: 7.5,
    genre: ["action","thriller"],
    genreLabel: "Action · Thriller",
    duration: "2h 49m",
    poster: "Posters/Mission Impossible The Final Reckoning.jpg",
    backdrop: "https://placehold.co/1280x720/080b10/f5a623?text=Mission%3A%20Impossible%20%E2%80%93%20The%20Final%20Reckoning&font=playfair-display",
    desc: "Ethan Hunt and the IMF team race against time after a mysterious rogue AI infiltrates global intelligence systems everywhere.",
    cast: "Tom Cruise, Hayley Atwell, Ving Rhames",
    badge: null,
    trending: true, topRated: true
  },
  {
    id: 22, type: "movie",
    title: "Wicked: For Good",
    year: 2025, rating: 7.7,
    genre: ["romance","drama"],
    genreLabel: "Musical · Fantasy",
    duration: "2h 18m",
    poster: "Posters/Wicked For Good.jpg",
    backdrop: "https://placehold.co/1280x720/080b10/f5a623?text=Wicked%3A%20For%20Good&font=playfair-display",
    desc: "The continuation of the untold story of the witches of Oz, as Elphaba and Glinda's fates diverge in the shadow of a falling regime.",
    cast: "Cynthia Erivo, Ariana Grande, Jonathan Bailey",
    badge: "NEW",
    trending: true, topRated: false
  },
  {
    id: 25, type: "movie",
    title: "28 Years Later",
    year: 2025, rating: 7.1,
    genre: ["horror"],
    genreLabel: "Horror · Post-Apocalyptic",
    duration: "1h 55m",
    poster: "Posters/28 Years Later.jpg",
    backdrop: "https://placehold.co/1280x720/080b10/f5a623?text=28%20Years%20Later&font=playfair-display",
    desc: "Decades after the rage virus escaped a biological weapons lab, a group of survivors live on a small isolated island connected by a single, heavily-defended causeway.",
    cast: "Jodie Comer, Aaron Taylor-Johnson, Ralph Fiennes",
    badge: "NEW",
    trending: true, topRated: true
  },
  {
    id: 26, type: "movie",
    title: "One Battle After Another",
    year: 2025, rating: 8.1,
    genre: ["thriller","drama"],
    genreLabel: "Thriller · Drama",
    duration: "2h 42m",
    poster: "Posters/One Battle After Another.jpg",
    backdrop: "https://placehold.co/1280x720/080b10/f5a623?text=One%20Battle%20After%20Another&font=playfair-display",
    desc: "A group of former revolutionaries reunite when a thought-dead nemesis resurfaces after 16 years, forcing a father to protect his daughter.",
    cast: "Leonardo DiCaprio, Sean Penn, Teyana Taylor",
    badge: "TOP",
    trending: true, topRated: true
  },
  {
    id: 31, type: "movie",
    title: "Avatar: Fire and Ash",
    year: 2025, rating: 7.9,
    genre: ["sci-fi","action"],
    genreLabel: "Sci-Fi · Epic",
    duration: "3h 15m",
    poster: "Posters/Avatar Fire and Ash.jpg",
    backdrop: "https://placehold.co/1280x720/080b10/f5a623?text=Avatar%3A%20Fire%20and%20Ash&font=playfair-display",
    desc: "Jake Sully and Neytiri's family confront a fierce and brutal new Na'vi tribe, the Ash People, led by the fire-scarred warlord Varang.",
    cast: "Sam Worthington, Zoe Saldaña, Stephen Lang",
    badge: "NEW",
    trending: true, topRated: true
  },
  {
    id: 34, type: "movie",
    title: "Scream 7",
    year: 2026, rating: 6.7,
    genre: ["horror","thriller"],
    genreLabel: "Horror · Slasher",
    duration: "1h 51m",
    poster: "Posters/Scream 7.jpg",
    backdrop: "Posters/Scream 7 (T).jpg",
    desc: "Ghostface returns to Woodsboro one more time, forcing original survivor Sidney Prescott back into a fight she thought was long over.",
    cast: "Neve Campbell, Courteney Cox, Scott Foley",
    badge: "NEW",
    trending: true, topRated: false
  },
  {
    id: 36, type: "movie",
    title: "Project Hail Mary",
    year: 2026, rating: 7.8,
    genre: ["sci-fi","drama"],
    genreLabel: "Sci-Fi · Adventure",
    duration: "2h 20m",
    poster: "Posters/Project Hail Mary.jpg",
    backdrop: "https://placehold.co/1280x720/080b10/f5a623?text=Project%20Hail%20Mary&font=playfair-display",
    desc: "A lone astronaut wakes up on a spacecraft with no memory, tasked with saving humanity from an extinction-level threat — if he can remember how.",
    cast: "Ryan Gosling, Sandra Hüller",
    badge: "NEW",
    trending: true, topRated: true
  },
  {
    id: 38, type: "movie",
    title: "Avengers: Doomsday",
    year: 2026, rating: 8,
    genre: ["action","sci-fi"],
    genreLabel: "Action · Superhero",
    duration: "2h 35m",
    poster: "Posters/Avengers Doomsday.jpg",
    backdrop: "Posters/Avengers Doomsday (T).jpg",
    desc: "Coming Soon — Earth's mightiest heroes assemble once more to face their most formidable threat yet, as multiversal forces converge on a single battlefield.",
    cast: "Robert Downey Jr., ensemble cast",
    badge: "COMING SOON",
    trending: true, topRated: true
  },
  {
    id: 39, type: "movie",
    title: "Toy Story 5",
    year: 2026, rating: 7.3,
    genre: ["animation","comedy"],
    genreLabel: "Animation · Family",
    duration: "1h 42m",
    poster: "Posters/Toy Story 5.jpg",
    backdrop: "Posters/Toy Story 5 (T).jpg",
    desc: "Woody, Buzz, and the gang face their strangest challenge yet when a new screen-obsessed toy arrives and threatens to replace them all.",
    cast: "Tom Hanks, Tim Allen, Annie Potts",
    badge: null,
    trending: true, topRated: false
  },
  {
    id: 41, type: "movie",
    title: "Spider-Man: Brand New Day",
    year: 2026, rating: 7.4,
    genre: ["action","sci-fi"],
    genreLabel: "Action · Superhero",
    duration: "2h 12m",
    poster: "Posters/Spider Man Brand New Day.jpg",
    backdrop: "Posters/Spider Man Brand New Day (T).jpg",
    desc: "With his identity public and his life upended, Peter Parker must navigate a world that now knows exactly who's under the mask.",
    cast: "Tom Holland, Zendaya, Sadie Sink",
    badge: "NEW",
    trending: true, topRated: false
  }
];

const SERIES = [
  {
    id: 101, type: "series",
    title: "The Last of Us",
    year: 2023, rating: 8.8,
    genre: ["drama","thriller"],
    genreLabel: "Drama · Post-Apocalyptic",
    duration: "2 Seasons",
    poster: "https://image.tmdb.org/t/p/w500/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg",
    backdrop: "Posters/The Last of Us (T).avif",
    desc: "Joel and Ellie must survive in a post-apocalyptic world overrun by a fungal infection that turns humans into aggressive creatures.",
    cast: "Pedro Pascal, Bella Ramsey, Gabriel Luna",
    badge: "S2",
    trending: true, topRated: true,
    seasons: 2, episodesPerSeason: 9
  },
  {
    id: 102, type: "series",
    title: "House of the Dragon",
    year: 2022, rating: 8.5,
    genre: ["drama","action"],
    genreLabel: "Fantasy · Drama",
    duration: "2 Seasons",
    poster: "https://image.tmdb.org/t/p/w500/t9XkeE7HzOsdQcDDDapDYh8Rrmt.jpg",
    backdrop: "Posters/House of the Dragon (T).jpg",
    desc: "The story of House Targaryen set 200 years before the events of Game of Thrones — a civil war about the Iron Throne.",
    cast: "Paddy Considine, Emma D'Arcy, Matt Smith",
    badge: "S2",
    trending: true, topRated: true,
    seasons: 2, episodesPerSeason: 8
  }
];

const ALL_CONTENT = [...MOVIES, ...SERIES];

// STATE
const state = {
  watchlist: JSON.parse(localStorage.getItem("cv_watchlist") || "[]"),
  selectedQuality: "1080p",
  activeGenre: "all",
  currentContent: null
};

// UTILS
function saveWatchlist() {
  localStorage.setItem("cv_watchlist", JSON.stringify(state.watchlist));
}

// BACKEND (optional)
// When config.js has a backend address, signed-in users get their watchlist and requests
// saved to the database. Signed out (or no backend), everything stays in this browser.
const API = window.CineVaultAPI || { enabled: false, isLoggedIn: () => false, onAuthChange() {} };
const useServer = () => API.enabled && API.isLoggedIn();

// Anything that came from a user or a server must be escaped before it goes into innerHTML.
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

const isInWatchlist = (item) => state.watchlist.some(w => w.id === item.id && w.type === item.type);

function addToWatchlist(item) {
  if (isInWatchlist(item)) return;
  state.watchlist.push({ id: item.id, title: item.title, type: item.type });
  saveWatchlist();
  if (useServer()) {
    API.request("POST", "/api/watchlist", { contentType: item.type, contentId: item.id }, { timeout: 20000 })
      .catch(err => showToast("Saved on this device, but couldn't sync to your account: " + err.message, "warning"));
  }
}

function removeFromWatchlist(item) {
  const idx = state.watchlist.findIndex(w => w.id === item.id && w.type === item.type);
  if (idx === -1) return;
  state.watchlist.splice(idx, 1);
  saveWatchlist();
  if (useServer()) {
    API.request("DELETE", `/api/watchlist/${encodeURIComponent(item.type)}/${encodeURIComponent(item.id)}`, undefined, { timeout: 20000 })
      .catch(err => showToast("Removed here, but couldn't sync to your account: " + err.message, "warning"));
  }
}

// On sign-in: merge this browser's list with the account's list, so nothing is lost either way.
async function syncWatchlistWithServer() {
  if (!useServer()) return;
  try {
    const remote = await API.request("GET", "/api/watchlist", undefined, { timeout: 20000 });
    const remoteKeys = new Set(remote.map(r => `${r.contentType}:${r.contentId}`));
    const localKeys = new Set(state.watchlist.map(w => `${w.type}:${w.id}`));

    // saved only on this device -> upload it (anything that fails is retried at the next sign-in)
    await Promise.allSettled(
      state.watchlist
        .filter(w => !remoteKeys.has(`${w.type}:${w.id}`))
        .map(w => API.request("POST", "/api/watchlist", { contentType: w.type, contentId: w.id }, { timeout: 20000 }))
    );

    // saved only on the account -> bring it in
    remote.forEach(r => {
      if (localKeys.has(`${r.contentType}:${r.contentId}`)) return;
      const t = ALL_CONTENT.find(x => x.id === r.contentId && x.type === r.contentType);
      if (t) state.watchlist.push({ id: t.id, title: t.title, type: t.type });
    });
    saveWatchlist();
    refreshWatchlistUi();
  } catch (err) {
    // server asleep or offline: keep using the list on this device
  }
}

function refreshWatchlistUi() {
  if (document.getElementById("watchlistOverlay").classList.contains("open")) renderWatchlistModal();
  if (document.getElementById("modalOverlay").classList.contains("open") && state.currentContent) openModal(state.currentContent);
}

function showToast(msg, type = "info") {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = `toast show ${type}`;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.className = "toast"; }, 3200);
}

function createCard(item) {
  const div = document.createElement("div");
  div.className = "media-card";
  div.dataset.id = item.id;

  const posterEl = item.poster
    ? `<img class="card-poster" src="${item.poster}" alt="${item.title}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">`
    : "";
  const fallback = `<div class="card-poster-placeholder" style="display:${item.poster ? "none" : "flex"}"><i class="fa-solid fa-film"></i></div>`;
  const badge = item.badge
    ? `<span class="card-badge ${item.type === "series" ? "series" : item.badge === "TOP" ? "top" : ""}">${item.badge}</span>`
    : "";

  div.innerHTML = `
    ${badge}
    ${posterEl}${fallback}
    <div class="card-overlay">
      <div class="card-hover-btns">
        <button class="card-play-btn" title="Watch Now"><i class="fa-solid fa-play"></i></button>
        <button class="card-dl-btn" title="Download"><i class="fa-solid fa-download"></i></button>
      </div>
    </div>
    <div class="card-info">
      <div class="card-title">${item.title}</div>
      <div class="card-meta">
        <span class="card-year">${item.year}</span>
        <span class="card-rating"><i class="fa-solid fa-star"></i> ${item.rating}</span>
      </div>
      <div class="card-genre-tag">${item.genreLabel}</div>
    </div>
  `;

  div.addEventListener("click", (e) => {
    if (e.target.closest(".card-play-btn")) { openPlayer(item); return; }
    if (e.target.closest(".card-dl-btn")) { triggerDownload(item); return; }
    openModal(item);
  });

  return div;
}

function renderRow(containerId, items) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";
  items.forEach(item => container.appendChild(createCard(item)));
}

// RENDER ALL SECTIONS
function renderAll() {
  renderRow("trendingRow", ALL_CONTENT.filter(i => i.trending));
  renderRow("moviesRow", MOVIES);
  renderRow("seriesRow", SERIES);
  renderRow("topRatedRow", ALL_CONTENT.filter(i => i.topRated));
}

// HERO
function setHero(item) {
  const bg = document.getElementById("heroBg");
  const title = document.getElementById("heroTitle");
  const desc = document.getElementById("heroDesc");
  const playBtn = document.getElementById("heroPlayBtn");

  bg.style.backgroundImage = `url('${item.backdrop || item.poster}')`;
  title.textContent = item.title;
  desc.textContent = item.desc;

  playBtn.onclick = () => openPlayer(item);
  document.querySelector(".hero-dl").onclick = () => triggerDownload(item);
  document.querySelector(".btn-info").onclick = () => openModal(item);
}

// MODAL
function openModal(item) {
  state.currentContent = item;
  const overlay = document.getElementById("modalOverlay");
  const hero = document.getElementById("modalHero");
  const title = document.getElementById("modalTitle");
  const meta = document.getElementById("modalMeta");
  const desc = document.getElementById("modalDesc");
  const cast = document.getElementById("modalCast");
  const seasons = document.getElementById("modalSeasons");

  hero.style.backgroundImage = `url('${item.backdrop || item.poster}')`;
  title.textContent = item.title;
  desc.textContent = item.desc;
  cast.innerHTML = `<strong>Cast:</strong> ${item.cast}`;

  meta.innerHTML = `
    <span class="badge-year">${item.year}</span>
    <span class="badge-rating"><i class="fa-solid fa-star"></i> ${item.rating}</span>
    <span class="badge-genre">${item.genreLabel}</span>
    <span class="badge-duration"><i class="fa-regular fa-clock"></i> ${item.duration}</span>
  `;

  // Seasons (if series)
  if (item.type === "series" && item.seasons) {
    let html = `<h4>Seasons & Episodes</h4><div class="season-list">`;
    for (let s = 1; s <= item.seasons; s++) {
      html += `<div class="season-item">
        <span>Season ${s} — ${item.episodesPerSeason || 8} Episodes</span>
        <i class="fa-solid fa-chevron-right"></i>
      </div>`;
    }
    html += `</div>`;
    seasons.innerHTML = html;
    seasons.querySelectorAll(".season-item").forEach((el, i) => {
      el.addEventListener("click", () => {
        openPlayer(item, i + 1);
      });
    });
  } else {
    seasons.innerHTML = "";
  }

  // Watchlist button
  const wBtn = document.getElementById("watchlistBtn");
  const inList = state.watchlist.some(w => w.id === item.id);
  wBtn.innerHTML = inList
    ? `<i class="fa-solid fa-bookmark"></i> In Watchlist`
    : `<i class="fa-regular fa-bookmark"></i> Add to Watchlist`;
  wBtn.className = "btn-watchlist-add" + (inList ? " added" : "");

  // Modal play/download
  document.getElementById("modalPlayBtn").onclick = () => openPlayer(item);
  document.getElementById("downloadBtn").onclick = () => triggerDownload(item);

  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  document.getElementById("modalOverlay").classList.remove("open");
  document.body.style.overflow = "";
}

document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("modalOverlay").addEventListener("click", (e) => {
  if (e.target === e.currentTarget) closeModal();
});

// Quality selection
document.querySelectorAll(".quality-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".quality-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.selectedQuality = btn.dataset.quality;
    showToast(`Quality set to ${state.selectedQuality}`, "info");
  });
});

// Watchlist
document.getElementById("watchlistBtn").addEventListener("click", () => {
  const item = state.currentContent;
  if (!item) return;
  if (isInWatchlist(item)) {
    removeFromWatchlist(item);
    showToast(`"${item.title}" removed from Watchlist`, "warning");
  } else {
    addToWatchlist(item);
    showToast(`"${item.title}" added to Watchlist ✓`, "success");
  }
  openModal(item); // re-render state
});

// My Watchlist popup (the Watchlist button in the navbar)
function renderWatchlistModal() {
  const list = document.getElementById("watchlistList");
  const sub = document.getElementById("watchlistSub");
  const count = state.watchlist.length;
  sub.textContent = count === 0 ? "" :
    `${count} saved title${count === 1 ? "" : "s"}` + (useServer() ? " · synced to your account" : "");

  if (count === 0) {
    list.innerHTML = `<div class="wl-empty"><i class="fa-regular fa-bookmark"></i>
      Nothing saved yet. Open any title and press "Add to Watchlist".</div>`;
    return;
  }
  list.innerHTML = [...state.watchlist].reverse().map(w => {
    const t = ALL_CONTENT.find(x => x.id === w.id && x.type === w.type);
    const thumb = t && t.poster
      ? `<img class="wl-thumb" src="${escapeHtml(t.poster)}" alt="" loading="lazy">`
      : `<div class="wl-thumb wl-thumb-empty"><i class="fa-solid fa-film"></i></div>`;
    return `
      <div class="wl-row" data-id="${escapeHtml(w.id)}" data-type="${escapeHtml(w.type)}">
        ${thumb}
        <div class="wl-info">
          <div class="wl-name">${escapeHtml(t ? t.title : w.title)}</div>
          <div class="wl-meta">${w.type === "series" ? "Series" : "Movie"}${t ? " · " + escapeHtml(t.year) : ""}</div>
        </div>
        <div class="wl-actions">
          <button class="btn-info wl-open">Open</button>
          <button class="btn-info wl-remove" title="Remove"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      </div>`;
  }).join("");

  list.querySelectorAll(".wl-row").forEach(row => {
    const id = Number(row.dataset.id);
    const type = row.dataset.type;
    const item = ALL_CONTENT.find(x => x.id === id && x.type === type);
    row.querySelector(".wl-open").addEventListener("click", () => {
      if (!item) { showToast("That title isn't in the catalog any more.", "warning"); return; }
      closeWatchlistModal();
      openModal(item);
    });
    row.querySelector(".wl-remove").addEventListener("click", () => {
      removeFromWatchlist({ id, type });
      renderWatchlistModal();
    });
  });
}
function openWatchlistModal() {
  renderWatchlistModal();
  document.getElementById("watchlistOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeWatchlistModal() {
  const overlay = document.getElementById("watchlistOverlay");
  if (!overlay.classList.contains("open")) return;
  overlay.classList.remove("open");
  document.body.style.overflow = "";
}
document.getElementById("navWatchlistBtn").addEventListener("click", openWatchlistModal);
document.getElementById("watchlistClose").addEventListener("click", closeWatchlistModal);
document.getElementById("watchlistOverlay").addEventListener("click", (e) => {
  if (e.target === e.currentTarget) closeWatchlistModal();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeWatchlistModal(); });

// VIDEO PLAYER
// DEMO VIDEO
// This site has no real movie files. Every title plays the same short demo clip, which is
// included in the project (media/demo.mp4) so it works offline and never depends on another
// website being online. To use a different clip, replace that file and keep the name.
const DEMO_VIDEO_URL = "media/demo.mp4";
const DEMO_CREDIT = "Demo clip";

// Everything can be played except titles marked "Coming Soon".
const isPlayable = (item) => item.badge !== "COMING SOON";

function formatTime(sec) {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const mm = String(m).padStart(h ? 2 : 1, "0");
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2,"0")}:${ss}` : `${mm}:${ss}`;
}

function openPlayer(item, season = null) {
  const overlay = document.getElementById("playerOverlay");
  const titleBar = document.getElementById("playerTitleBar");
  const subtitle = document.getElementById("playerSubtitle");
  const video = document.getElementById("playerVideo");
  const placeholder = document.getElementById("playerPlaceholder");
  const placeholderText = document.getElementById("playerPlaceholderText");

  const seasonLabel = season ? ` — Season ${season}` : "";
  titleBar.textContent = item.title + seasonLabel;
  subtitle.textContent = isPlayable(item)
    ? `${item.year} · ${item.genreLabel} · ${DEMO_CREDIT}`
    : `${item.year} · ${item.genreLabel}`;

  overlay.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  closeModal();

  if (isPlayable(item)) {
    placeholder.classList.add("hidden");
    video.classList.remove("hidden");
    video.src = DEMO_VIDEO_URL;
    video.currentTime = 0;
    video.play().catch(() => {
      // Autoplay can be blocked by the browser — not an error, just wait for the user to hit play.
    });
    showToast(`Now playing: ${item.title} (demo clip)`, "success");
  } else {
    video.classList.add("hidden");
    video.pause();
    video.removeAttribute("src");
    placeholder.classList.remove("hidden");
    placeholderText.textContent = "Coming soon — this title isn't available to watch yet.";
    showToast(`"${item.title}" is coming soon`, "info");
  }

  updatePlayPauseIcon();
  document.getElementById("progressFill").style.width = "0%";
  document.getElementById("timeDisplay").textContent = "00:00 / 00:00";

  // Reset per-video state so a setting from the last title doesn't silently carry over
  video.playbackRate = 1;
  document.getElementById("ccBtn").classList.remove("active");
  document.getElementById("settingsMenu").classList.add("hidden");
  document.querySelectorAll(".settings-menu-item").forEach((b) => b.classList.remove("active"));
  document.querySelector('.settings-menu-item[data-speed="1"]').classList.add("active");
}

function closePlayer() {
  const video = document.getElementById("playerVideo");
  document.getElementById("playerOverlay").classList.add("hidden");
  document.body.style.overflow = "";
  video.pause();
  video.removeAttribute("src");
  video.load();
  document.getElementById("progressFill").style.width = "0%";
}

document.getElementById("playerClose").addEventListener("click", closePlayer);

const playerVideo = document.getElementById("playerVideo");

function updatePlayPauseIcon() {
  const icon = document.querySelector("#playPauseBtn i");
  icon.className = playerVideo.paused ? "fa-solid fa-play" : "fa-solid fa-pause";
}

document.getElementById("playPauseBtn").addEventListener("click", () => {
  if (!playerVideo.src) return; // nothing loaded (placeholder state) — button does nothing
  if (playerVideo.paused) playerVideo.play(); else playerVideo.pause();
});
playerVideo.addEventListener("play", updatePlayPauseIcon);
playerVideo.addEventListener("pause", updatePlayPauseIcon);

playerVideo.addEventListener("timeupdate", () => {
  if (!playerVideo.duration) return;
  const pct = (playerVideo.currentTime / playerVideo.duration) * 100;
  document.getElementById("progressFill").style.width = pct + "%";
  document.getElementById("timeDisplay").textContent =
    `${formatTime(playerVideo.currentTime)} / ${formatTime(playerVideo.duration)}`;
});
playerVideo.addEventListener("loadedmetadata", () => {
  document.getElementById("timeDisplay").textContent = `00:00 / ${formatTime(playerVideo.duration)}`;
});
playerVideo.addEventListener("ended", updatePlayPauseIcon);
playerVideo.addEventListener("error", () => {
  // closePlayer() clears the src, which can fire a harmless error — ignore that case.
  if (!playerVideo.getAttribute("src")) return;
  showToast('Couldn\'t load the demo video. Make sure the "media" folder (with demo.mp4) is in the same folder as index.html.', "warning");
});

// Click anywhere on the progress bar to seek
document.getElementById("progressBar").addEventListener("click", (e) => {
  if (!playerVideo.duration) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  playerVideo.currentTime = ratio * playerVideo.duration;
});

document.getElementById("skipBackBtn").addEventListener("click", () => {
  if (playerVideo.duration) playerVideo.currentTime = Math.max(0, playerVideo.currentTime - 10);
});
document.getElementById("skipFwdBtn").addEventListener("click", () => {
  if (playerVideo.duration) playerVideo.currentTime = Math.min(playerVideo.duration, playerVideo.currentTime + 10);
});
document.getElementById("muteBtn").addEventListener("click", () => {
  playerVideo.muted = !playerVideo.muted;
  const icon = document.querySelector("#muteBtn i");
  icon.className = playerVideo.muted ? "fa-solid fa-volume-xmark" : "fa-solid fa-volume-high";
});

document.getElementById("fullscreenBtn").addEventListener("click", () => {
  const pc = document.getElementById("playerOverlay");
  if (!document.fullscreenElement) {
    pc.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen();
  }
});

// CLOSED CAPTIONS — real subtitles only work if the video file itself has an embedded
// subtitle track (common in some MKV rips, not in most MP4s). There's no separate
// .srt/.vtt file system here, so this toggles whatever track the browser actually finds
// in the file rather than faking a captions UI that wouldn't show real text.
document.getElementById("ccBtn").addEventListener("click", () => {
  const tracks = playerVideo.textTracks;
  if (!tracks || tracks.length === 0) {
    showToast("This video file has no subtitles embedded in it.", "warning");
    return;
  }
  const track = tracks[0];
  const turningOn = track.mode !== "showing";
  track.mode = turningOn ? "showing" : "hidden";
  document.getElementById("ccBtn").classList.toggle("active", turningOn);
  showToast(turningOn ? "Subtitles on" : "Subtitles off", "info");
});

// SETTINGS (PLAYBACK SPEED) — a real, reliable control on any video. True audio-language
// switching would need either multiple audio tracks embedded in the file (inconsistently
// exposed by browsers for local MKV/MP4 playback) or a separate file per language, neither
// of which exists here, so this intentionally offers speed control instead of a fake
// language picker that wouldn't actually change anything.
const settingsBtn = document.getElementById("settingsBtn");
const settingsMenu = document.getElementById("settingsMenu");
settingsBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  settingsMenu.classList.toggle("hidden");
});
document.querySelectorAll(".settings-menu-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    const speed = parseFloat(btn.dataset.speed);
    playerVideo.playbackRate = speed;
    document.querySelectorAll(".settings-menu-item").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    settingsMenu.classList.add("hidden");
    showToast(`Playback speed: ${btn.textContent}`, "info");
  });
});
document.addEventListener("click", (e) => {
  if (!settingsMenu.classList.contains("hidden") && !settingsMenu.contains(e.target) && e.target !== settingsBtn) {
    settingsMenu.classList.add("hidden");
  }
});

// DOWNLOAD
function triggerDownload(item) {
  // This site is a demo with no real movie files, so there is nothing to download.
  showToast("Downloads are turned off in this demo.", "info");
}

// GENRE FILTER
document.querySelectorAll(".genre-pill").forEach(pill => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".genre-pill").forEach(p => p.classList.remove("active"));
    pill.classList.add("active");
    state.activeGenre = pill.dataset.genre;
    filterByGenre(state.activeGenre);
  });
});

function filterByGenre(genre) {
  const filter = genre === "all"
    ? (i) => true
    : (i) => i.genre.includes(genre);

  renderRow("trendingRow", ALL_CONTENT.filter(i => i.trending && filter(i)));
  renderRow("moviesRow", MOVIES.filter(filter));
  renderRow("seriesRow", SERIES.filter(filter));
  renderRow("topRatedRow", ALL_CONTENT.filter(i => i.topRated && filter(i)));
}

// SEARCH
const searchInput = document.getElementById("searchInput");
let searchTimer;

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    const q = searchInput.value.trim().toLowerCase();
    if (q.length < 2) {
      document.getElementById("searchSection").classList.add("hidden");
      document.getElementById("trendingSection").classList.remove("hidden");
      document.getElementById("moviesSection").classList.remove("hidden");
      document.getElementById("seriesSection").classList.remove("hidden");
      document.getElementById("topRatedSection").classList.remove("hidden");
      return;
    }
    const results = ALL_CONTENT.filter(i =>
      i.title.toLowerCase().includes(q) ||
      i.genreLabel.toLowerCase().includes(q) ||
      i.cast.toLowerCase().includes(q)
    );
    document.getElementById("trendingSection").classList.add("hidden");
    document.getElementById("moviesSection").classList.add("hidden");
    document.getElementById("seriesSection").classList.add("hidden");
    document.getElementById("topRatedSection").classList.add("hidden");

    const s = document.getElementById("searchSection");
    s.classList.remove("hidden");
    const grid = document.getElementById("searchResults");
    grid.innerHTML = "";
    if (results.length === 0) {
      grid.innerHTML = `<p style="color:var(--text-muted);grid-column:1/-1;text-align:center;padding:40px 0">No results found for "<strong style="color:var(--text-primary)">${q}</strong>"</p>`;
    } else {
      results.forEach(item => grid.appendChild(createCard(item)));
    }
  }, 300);
});

// NAVBAR SCROLL
window.addEventListener("scroll", () => {
  const nb = document.getElementById("navbar");
  nb.classList.toggle("scrolled", window.scrollY > 20);
});

// HAMBURGER
document.getElementById("hamburger").addEventListener("click", () => {
  const menu = document.getElementById("mobileMenu");
  menu.classList.toggle("open");
});

// KEYBOARD ESC
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!document.getElementById("playerOverlay").classList.contains("hidden")) closePlayer();
    else if (document.getElementById("modalOverlay").classList.contains("open")) closeModal();
  }
});

// HERO BANNER ROTATE
let heroIdx = 0;
// Only titles with a REAL backdrop image are eligible for the hero banner. Placeholder
// backdrops have the title drawn into the image itself, which visually clashes with the
// hero's own title text layered on top (looks like doubled/ghosted text) — so those are
// excluded here until a real backdrop replaces the placeholder.
const isHeroEligible = (i) => i.backdrop && !i.backdrop.includes("placehold.co");
const heroItems = ALL_CONTENT.filter(isHeroEligible);
setHero(heroItems[0]);
setInterval(() => {
  heroIdx = (heroIdx + 1) % heroItems.length;
  setHero(heroItems[heroIdx]);
}, 8000);

// INIT
renderAll();

// If a backend is configured, refresh the catalog from the database in the background.
// The page has already drawn from the built-in list above, so this never slows loading
// (important when a free server is asleep), and any failure is simply ignored.
const catalogFingerprint = (list) =>
  list.map(t => [t.id, t.title, t.poster, t.backdrop, t.badge, t.rating].join("|")).join("\n");

async function refreshCatalogFromServer() {
  if (!API.enabled) return;
  try {
    const [movies, series] = await Promise.all([API.request("GET", "/api/movies"), API.request("GET", "/api/series")]);
    if (!movies.length || !series.length) return; // empty / not seeded yet: keep the built-in list
    if (catalogFingerprint(movies) === catalogFingerprint(MOVIES) &&
        catalogFingerprint(series) === catalogFingerprint(SERIES)) return; // identical: nothing to do
    MOVIES.splice(0, MOVIES.length, ...movies);
    SERIES.splice(0, SERIES.length, ...series);
    ALL_CONTENT.splice(0, ALL_CONTENT.length, ...MOVIES, ...SERIES);
    heroItems.splice(0, heroItems.length, ...ALL_CONTENT.filter(isHeroEligible));
    if (heroIdx >= heroItems.length) heroIdx = 0;
    filterByGenre(state.activeGenre);
  } catch (err) {
    // backend asleep or offline: the built-in catalog is already on screen
  }
}

API.onAuthChange(user => {
  if (user) {
    syncWatchlistWithServer();
    loadServerRequests();
  } else {
    // Signed out (or the session expired): don't leave the last person's data on this device.
    state.watchlist = [];
    saveWatchlist();
    requestState.remote = [];
    refreshWatchlistUi();
    if (document.getElementById("requestOverlay").classList.contains("open")) renderRequestList();
  }
});
if (useServer()) {
  syncWatchlistWithServer();
  loadServerRequests();
}
refreshCatalogFromServer();

console.log("CineVault v1.1.0");

// request content feature (below)

const requestState = {
  type: "movie",
  priority: "normal",
  quality: "720p",
  requests: JSON.parse(localStorage.getItem("cv_requests") || "[]"),
  remote: []   // the signed-in user's requests, loaded from the server
};

function saveRequests() {
  localStorage.setItem("cv_requests", JSON.stringify(requestState.requests));
}

// Signed in -> the account's requests (from the server). Otherwise -> this browser's own list.
const currentRequests = () => (useServer() ? requestState.remote : requestState.requests);

async function loadServerRequests() {
  if (!useServer()) return;
  try {
    requestState.remote = await API.request("GET", "/api/requests", undefined, { timeout: 20000 });
  } catch (err) {
    return; // server asleep or offline: leave the list as it was
  }
  if (document.getElementById("requestOverlay").classList.contains("open")) renderRequestList();
}

// Open / Close Request Modal
function openRequestModal() {
  document.getElementById("requestOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
  renderRequestList();
}
function closeRequestModal() {
  document.getElementById("requestOverlay").classList.remove("open");
  document.body.style.overflow = "";
}

document.getElementById("openRequestBtn").addEventListener("click", openRequestModal);
document.getElementById("openRequestBanner").addEventListener("click", openRequestModal);
document.getElementById("requestModalClose").addEventListener("click", closeRequestModal);
document.getElementById("requestOverlay").addEventListener("click", (e) => {
  if (e.target === e.currentTarget) closeRequestModal();
});

// Tabs
document.querySelectorAll(".req-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".req-tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".req-tab-content").forEach(c => c.classList.remove("active"));
    tab.classList.add("active");
    const target = tab.dataset.tab;
    document.getElementById(
      target === "form" ? "reqTabForm" : target === "imdb" ? "reqTabImdb" : "reqTabList"
    ).classList.add("active");
    if (target === "list") renderRequestList();
  });
});

// Content Type Toggle
document.querySelectorAll(".type-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".type-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    requestState.type = btn.dataset.type;
  });
});

// Priority Toggle
document.querySelectorAll(".priority-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".priority-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    requestState.priority = btn.dataset.p;
  });
});

// Quality (in request form)
document.querySelectorAll("#reqTabForm .quality-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#reqTabForm .quality-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    requestState.quality = btn.dataset.quality;
  });
});

// Submit Request
document.getElementById("submitRequestBtn").addEventListener("click", async () => {
  const title  = document.getElementById("reqTitle").value.trim();
  const year   = document.getElementById("reqYear").value.trim();
  const imdbId = document.getElementById("reqImdbId").value.trim();
  const notes  = document.getElementById("reqNotes").value.trim();

  if (!title) {
    showToast("Please enter a title for your request.", "warning");
    document.getElementById("reqTitle").focus();
    return;
  }

  // Check for duplicates
  const exists = currentRequests().find(r => r.title.toLowerCase() === title.toLowerCase());
  if (exists) {
    showToast(`"${title}" is already in your requests!`, "warning");
    return;
  }

  const details = {
    title,
    type: requestState.type,
    year: year || null,
    imdbId: imdbId || null,
    quality: requestState.quality,
    priority: requestState.priority,
    notes: notes || null
  };

  if (useServer()) {
    // Signed in: saved to the database. If that fails the form stays filled in, so nothing is lost.
    const submitBtn = document.getElementById("submitRequestBtn");
    submitBtn.disabled = true;
    try {
      const saved = await API.request("POST", "/api/requests", details);
      requestState.remote.unshift(saved);
    } catch (err) {
      showToast(err.message, "warning");
      return;
    } finally {
      submitBtn.disabled = false;
    }
  } else {
    // Not signed in: kept in this browser only
    requestState.requests.unshift({ id: Date.now(), ...details, status: "pending", submittedAt: new Date().toISOString() });
    saveRequests();
  }

  // Clear form
  document.getElementById("reqTitle").value = "";
  document.getElementById("reqYear").value = "";
  document.getElementById("reqImdbId").value = "";
  document.getElementById("reqNotes").value = "";

  showToast(`✅ Request for "${title}" submitted successfully!`, "success");

  // Switch to list tab
  setTimeout(() => {
    document.querySelectorAll(".req-tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".req-tab-content").forEach(c => c.classList.remove("active"));
    document.querySelector(".req-tab[data-tab='list']").classList.add("active");
    document.getElementById("reqTabList").classList.add("active");
    renderRequestList();
  }, 800);
});

// Clear Form
document.getElementById("clearRequestBtn").addEventListener("click", () => {
  document.getElementById("reqTitle").value = "";
  document.getElementById("reqYear").value = "";
  document.getElementById("reqImdbId").value = "";
  document.getElementById("reqNotes").value = "";
  showToast("Form cleared.", "info");
});

// Render Request List
function renderRequestList() {
  const container = document.getElementById("reqListContainer");
  const requests = currentRequests();
  const guestNote = API.enabled && !API.isLoggedIn()
    ? `<div class="req-guest-note"><i class="fa-regular fa-user"></i> Sign in to save your requests to your account and see when they're approved.</div>`
    : "";

  if (requests.length === 0) {
    container.innerHTML = guestNote + `
      <div class="req-empty-state">
        <i class="fa-solid fa-inbox"></i>
        <p>No requests yet. Submit your first request!</p>
      </div>`;
    return;
  }

  const statusMap = {
    pending:    { label: "⏳ Pending",    cls: "pending" },
    processing: { label: "⚙️ Processing", cls: "processing" },
    done:       { label: "✅ Done",        cls: "done" },
    rejected:   { label: "❌ Rejected",    cls: "rejected" }
  };

  container.innerHTML = guestNote + requests.map(r => {
    const s = statusMap[r.status] || statusMap.pending;
    const kind = r.type === "series" ? "series" : "movie";
    const date = new Date(r.submittedAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" });
    return `
      <div class="req-list-item" data-req-id="${escapeHtml(r.id)}">
        <div class="req-item-left">
          <div class="req-item-title">${escapeHtml(r.title)}${r.year ? ` <span style="color:var(--text-dim);font-weight:400">(${escapeHtml(r.year)})</span>` : ""}</div>
          <div class="req-item-meta">
            <span class="req-item-type ${kind}">${kind === "movie" ? "🎬 Movie" : "📺 Series"}</span>
            <span class="req-item-quality">${escapeHtml(r.quality)}</span>
            ${r.imdbId ? `<span class="req-item-quality" style="color:#f5c518">IMDb: ${escapeHtml(r.imdbId)}</span>` : ""}
            <span class="req-item-date">${date}</span>
            <span class="req-item-quality" style="text-transform:capitalize">🚦 ${escapeHtml(r.priority)}</span>
          </div>
          ${r.notes ? `<div class="req-item-notes">"${escapeHtml(r.notes)}"</div>` : ""}
          ${r.adminNote ? `<div class="req-item-notes">Reply: ${escapeHtml(r.adminNote)}</div>` : ""}
        </div>
        <span class="req-status-badge ${s.cls}">${s.label}</span>
        <button class="req-item-delete" data-id="${escapeHtml(r.id)}" title="Remove"><i class="fa-solid fa-trash-can"></i></button>
      </div>`;
  }).join("");

  // Delete handlers
  container.querySelectorAll(".req-item-delete").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      if (useServer()) {
        try {
          await API.request("DELETE", `/api/requests/${encodeURIComponent(id)}`);
        } catch (err) {
          showToast(err.message, "warning");
          return;
        }
        requestState.remote = requestState.remote.filter(r => String(r.id) !== id);
      } else {
        requestState.requests = requestState.requests.filter(r => String(r.id) !== id);
        saveRequests();
      }
      renderRequestList();
      showToast("Request removed.", "info");
    });
  });
}

// Clear All Requests
document.getElementById("clearAllRequests").addEventListener("click", async () => {
  if (currentRequests().length === 0) return;
  if (!confirm("Clear all your requests? This can't be undone.")) return;
  if (useServer()) {
    try {
      await API.request("DELETE", "/api/requests");
    } catch (err) {
      showToast(err.message, "warning");
      return;
    }
    requestState.remote = [];
  } else {
    requestState.requests = [];
    saveRequests();
  }
  renderRequestList();
  showToast("All requests cleared.", "info");
});

// imdb id search stuff

// IMDB mock data for demo (in production: fetch from OMDB API or your backend)
const IMDB_MOCK = {
  "tt0816692": {
    title: "Interstellar", year: "2014", rated: "PG-13",
    runtime: "169 min", genre: "Adventure, Drama, Sci-Fi",
    director: "Christopher Nolan",
    cast: "Matthew McConaughey, Anne Hathaway, Jessica Chastain",
    plot: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    imdbRating: "8.7", imdbId: "tt0816692", type: "movie"
  },
  "tt0903747": {
    title: "Breaking Bad", year: "2008–2013", rated: "TV-MA",
    runtime: "45 min", genre: "Crime, Drama, Thriller",
    director: "Vince Gilligan",
    cast: "Bryan Cranston, Aaron Paul, Anna Gunn",
    plot: "A chemistry teacher diagnosed with cancer teams with a former student to manufacture and sell methamphetamine.",
    poster: "https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg",
    imdbRating: "9.5", imdbId: "tt0903747", type: "series"
  },
  "tt1375666": {
    title: "Inception", year: "2010", rated: "PG-13",
    runtime: "148 min", genre: "Action, Adventure, Sci-Fi",
    director: "Christopher Nolan",
    cast: "Leonardo DiCaprio, Joseph Gordon-Levitt, Elliot Page",
    plot: "A thief who steals corporate secrets through the use of dream-sharing technology is given the task of planting an idea into the mind of a C.E.O.",
    poster: "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    imdbRating: "8.8", imdbId: "tt1375666", type: "movie"
  },
  "tt4154796": {
    title: "Avengers: Endgame", year: "2019", rated: "PG-13",
    runtime: "181 min", genre: "Action, Adventure, Drama",
    director: "Anthony Russo, Joe Russo",
    cast: "Robert Downey Jr., Chris Evans, Mark Ruffalo",
    plot: "After the devastating events of Infinity War, the Avengers assemble once more in order to reverse Thanos' actions and restore balance.",
    poster: "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
    imdbRating: "8.4", imdbId: "tt4154796", type: "movie"
  },
  "tt5180504": {
    title: "The Witcher", year: "2019–", rated: "TV-MA",
    runtime: "60 min", genre: "Action, Adventure, Fantasy",
    director: "Lauren Schmidt Hissrich",
    cast: "Henry Cavill, Freya Allan, Anya Chalotra",
    plot: "Geralt of Rivia, a solitary monster hunter, struggles to find his place in a world where people often prove more wicked than beasts.",
    poster: "https://image.tmdb.org/t/p/w500/cZ0d3rtvXPVvAGCZICU1HD7cLcA.jpg",
    imdbRating: "8.2", imdbId: "tt5180504", type: "series"
  }
};

async function fetchByImdbId(imdbId) {
  // Normalize input
  const id = imdbId.trim().toLowerCase();
  const normalizedId = id.startsWith("tt") ? id : `tt${id}`;

  // Check local data first
  if (IMDB_MOCK[normalizedId]) return IMDB_MOCK[normalizedId];

  // In production: call OMDB API
  // const res = await fetch(`http://www.omdbapi.com/?i=${normalizedId}&apikey=YOUR_KEY`);
  // return res.json();

  // Also check our own library
  const local = ALL_CONTENT.find(c => c.imdbId === normalizedId);
  if (local) return {
    title: local.title, year: String(local.year), rated: "N/A",
    runtime: local.duration, genre: local.genreLabel,
    director: "N/A", cast: local.cast, plot: local.desc,
    poster: local.poster, imdbRating: String(local.rating),
    imdbId: normalizedId, type: local.type
  };

  return null;
}

function renderImdbCard(data, container) {
  container.classList.remove("hidden");
  container.innerHTML = `
    <div class="imdb-result-card">
      <img class="imdb-result-poster" src="${data.poster || ''}"
        onerror="this.src=''" alt="${data.title}"/>
      <div class="imdb-result-info">
        <h3>${data.title}</h3>
        <div class="imdb-result-meta">
          <span class="imdb-badge">IMDb</span>
          <span class="badge-year">${data.year}</span>
          <span class="badge-rating"><i class="fa-solid fa-star"></i> ${data.imdbRating}</span>
          <span class="badge-genre">${data.genre}</span>
          <span class="badge-duration"><i class="fa-regular fa-clock"></i> ${data.runtime}</span>
        </div>
        <p class="imdb-result-desc">${data.plot}</p>
        <div style="font-size:12px;color:var(--text-muted);margin-bottom:12px">
          <strong style="color:var(--text-primary)">Director:</strong> ${data.director} &nbsp;
          <strong style="color:var(--text-primary)">Cast:</strong> ${data.cast}
        </div>
        <div class="imdb-result-actions">
          <button class="btn-play" onclick="showToast('Playing ${data.title}…','success')">
            <i class="fa-solid fa-play"></i> Watch Now
          </button>
          <button class="btn-download" onclick="showToast('Downloading ${data.title}…','info')">
            <i class="fa-solid fa-download"></i> Download
          </button>
          <button class="btn-info" onclick="prefillRequestFromImdb('${data.imdbId}','${data.title.replace(/'/g,"\\'")}','${data.type}')">
            <i class="fa-solid fa-circle-plus"></i> Request This
          </button>
        </div>
      </div>
    </div>`;
}

// Fetch button inside modal IMDB tab
document.getElementById("imdbFetchBtn").addEventListener("click", async () => {
  const val = document.getElementById("imdbIdInput").value.trim();
  if (!val) { showToast("Please enter an IMDB ID (e.g. tt0816692)", "warning"); return; }

  const result = document.getElementById("imdbFetchResult");
  result.classList.remove("hidden");
  result.innerHTML = `<div class="imdb-loading"><i class="fa-solid fa-compact-disc"></i>Fetching from IMDB…</div>`;

  await new Promise(r => setTimeout(r, 900)); // Simulate network

  const data = await fetchByImdbId(val);
  if (!data) {
    result.innerHTML = `
      <div class="imdb-error">
        <i class="fa-solid fa-triangle-exclamation"></i>
        <strong>Not Found</strong><br>
        No content found for <code style="color:#f5c518">${val}</code>.<br>
        <small>Check the IMDB ID or try searching by title.</small>
      </div>`;
    return;
  }
  renderImdbCard(data, result);
});

// Enter key on IMDB input
document.getElementById("imdbIdInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") document.getElementById("imdbFetchBtn").click();
});

// Pre-fill request form from IMDB result
window.prefillRequestFromImdb = function(imdbId, title, type) {
  // Switch to form tab
  document.querySelectorAll(".req-tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".req-tab-content").forEach(c => c.classList.remove("active"));
  document.querySelector(".req-tab[data-tab='form']").classList.add("active");
  document.getElementById("reqTabForm").classList.add("active");

  document.getElementById("reqTitle").value = title;
  document.getElementById("reqImdbId").value = imdbId;

  // Set type button
  document.querySelectorAll(".type-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.type === type);
  });
  requestState.type = type;

  showToast(`Form pre-filled with "${title}"`, "info");
};

// IMDB toggle button (navbar → opens IMDB tab in modal)
document.getElementById("imdbToggleBtn").addEventListener("click", () => {
  openRequestModal();
  // Activate IMDB tab
  setTimeout(() => {
    document.querySelectorAll(".req-tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".req-tab-content").forEach(c => c.classList.remove("active"));
    document.querySelector(".req-tab[data-tab='imdb']").classList.add("active");
    document.getElementById("reqTabImdb").classList.add("active");
    document.getElementById("imdbIdInput").focus();
  }, 50);
});

// IMDB section in main page (from search)
document.getElementById("clearImdbBtn").addEventListener("click", () => {
  document.getElementById("imdbSection").classList.add("hidden");
  document.getElementById("trendingSection").classList.remove("hidden");
  document.getElementById("moviesSection").classList.remove("hidden");
  document.getElementById("seriesSection").classList.remove("hidden");
  document.getElementById("topRatedSection").classList.remove("hidden");
  document.getElementById("searchInput").value = "";
});

// Detect IMDB ID typed directly in main search bar
const origSearchInput = document.getElementById("searchInput");
origSearchInput.addEventListener("input", () => {
  const q = origSearchInput.value.trim();
  // If looks like IMDB ID (tt followed by numbers)
  if (/^tt\d{5,10}$/i.test(q)) {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(async () => {
      // Show IMDB section
      document.getElementById("trendingSection").classList.add("hidden");
      document.getElementById("moviesSection").classList.add("hidden");
      document.getElementById("seriesSection").classList.add("hidden");
      document.getElementById("topRatedSection").classList.add("hidden");
      document.getElementById("searchSection").classList.add("hidden");

      const imdbSec = document.getElementById("imdbSection");
      const imdbRes = document.getElementById("imdbResult");
      imdbSec.classList.remove("hidden");
      imdbRes.innerHTML = `<div class="imdb-loading" style="padding:40px"><i class="fa-solid fa-compact-disc"></i>Looking up IMDB ID <strong style="color:#f5c518">${q}</strong>…</div>`;

      await new Promise(r => setTimeout(r, 1000));
      const data = await fetchByImdbId(q);

      if (!data) {
        imdbRes.innerHTML = `
          <div class="imdb-error" style="max-width:500px;margin:0 auto">
            <i class="fa-solid fa-triangle-exclamation"></i>
            <strong>Not Found</strong><br>
            No content found for <code style="color:#f5c518">${q}</code>
          </div>`;
        return;
      }

      imdbRes.innerHTML = `
        <div class="imdb-main-result">
          <img class="imdb-main-poster" src="${data.poster}" onerror="this.src=''" alt="${data.title}"/>
          <div class="imdb-main-info">
            <h2>${data.title}</h2>
            <div class="hero-meta" style="margin-bottom:14px">
              <span class="imdb-badge" style="padding:4px 10px;font-size:11px">IMDb</span>
              <span class="badge-year">${data.year}</span>
              <span class="badge-rating"><i class="fa-solid fa-star"></i> ${data.imdbRating}</span>
              <span class="badge-genre">${data.genre}</span>
              <span class="badge-duration"><i class="fa-regular fa-clock"></i> ${data.runtime}</span>
            </div>
            <p style="font-size:14px;line-height:1.7;color:rgba(240,240,240,0.7);margin-bottom:12px">${data.plot}</p>
            <p style="font-size:13px;color:var(--text-muted)"><strong style="color:var(--text-primary)">Director:</strong> ${data.director}</p>
            <p style="font-size:13px;color:var(--text-muted);margin-bottom:4px"><strong style="color:var(--text-primary)">Cast:</strong> ${data.cast}</p>
            <div class="imdb-main-actions">
              <button class="btn-play" onclick="showToast('Playing ${data.title}…','success')"><i class="fa-solid fa-play"></i> Watch Now</button>
              <button class="btn-download" onclick="showToast('Downloading ${data.title}…','info')"><i class="fa-solid fa-download"></i> Download</button>
              <button class="btn-info" onclick="prefillRequestFromImdb('${data.imdbId}','${data.title.replace(/'/g,"\\'")}','${data.type}');openRequestModal()">
                <i class="fa-solid fa-circle-plus"></i> Request
              </button>
            </div>
          </div>
        </div>`;
    }, 400);
  }
});
