const API_URL = "https://script.google.com/macros/s/AKfycby99r3kJyqmm5UTuO5j-bAtb6h1GieebKw_31KS6LUWBVRF7nyfarFJGJF1eJApvu6f/exec";

let catalog = [];
let selectedCategory = "Anime";
let currentView = "home";
let selectedShow = null;

// Main HTML elements
const homeView = document.getElementById("home-view");
const episodesView = document.getElementById("episodes-view");
const playerView = document.getElementById("player-view");

const backBtn = document.getElementById("back-btn");
const headerTitle = document.getElementById("header-title");
const videoPlayer = document.getElementById("video-player");

// =====================================
// LOAD CATALOG FROM GOOGLE DRIVE
// =====================================

function loadCatalog() {
  const callbackName = "reconCallback_" + Date.now();
  const script = document.createElement("script");

  window[callbackName] = function(data) {
    delete window[callbackName];
    script.remove();

    if (!data || !data.success) {
      console.error(
        "Catalog error:",
        data ? data.error : "Invalid response"
      );
      return;
    }

    catalog = data.catalog || [];

    console.log("Re:Con catalog loaded:", catalog);

    renderThumbnails();
  };

  script.src = API_URL + "?callback=" + callbackName;

  script.onerror = function() {
    console.error("Unable to load Re:Con catalog.");

    delete window[callbackName];
    script.remove();
  };

  document.body.appendChild(script);
}

// =====================================
// DISPLAY HOMEPAGE THUMBNAILS
// =====================================
function renderThumbnails() {
  const grid = document.getElementById("thumbnail-grid");
  
  if (!grid) return;
  
  const searchInput = document.getElementById("show-search");
  const searchTerm = searchInput ?
    searchInput.value.trim().toLowerCase() :
    "";
  
  const filteredCatalog = catalog.filter(show => {
    const category = (show.category || "Anime")
      .trim()
      .toLowerCase();
    
    const title = (show.title || "").toLowerCase();
    
    const matchesCategory =
      category === selectedCategory.toLowerCase();
    
    const matchesSearch =
      title.includes(searchTerm);
    
    return matchesCategory && matchesSearch;
  });
  
  grid.innerHTML = "";
  
  filteredCatalog.forEach(show => {
    const card = document.createElement("div");
    card.className = "card";
    
    const img = document.createElement("img");
    img.src = show.thumbnail || "assets/placeholder.jpg";
    img.alt = show.title;
    img.loading = "lazy";
    img.decoding = "async";
    
    const title = document.createElement("div");
    title.className = "card-title";
    title.textContent = show.title;
    
    card.appendChild(img);
    card.appendChild(title);
    
    card.addEventListener("click", function() {
      openShow(show.id);
    });
    
    grid.appendChild(card);
  });
  
  if (filteredCatalog.length === 0) {
    const message = document.createElement("p");
    message.className = "no-results";
    message.textContent = searchTerm ?
      "No shows match your search." :
      "No shows in this category yet.";
    
    grid.appendChild(message);
  }
}

// =====================================
// OPEN ANIME OR MOVIE
// =====================================

function openShow(showId) {
  selectedShow = catalog.find(show => show.id === showId);

  if (!selectedShow) {
    console.error("Show not found:", showId);
    return;
  }
  
  document.getElementById("search-container").style.display = "none";

  const banner = document.getElementById("show-banner");

  banner.innerHTML = "";

  const img = document.createElement("img");
  img.src = selectedShow.thumbnail || "assets/placeholder.jpg";
  img.alt = selectedShow.title;

  const info = document.createElement("div");
  info.className = "show-info";

  const title = document.createElement("h2");
  title.textContent = selectedShow.title;

  const description = document.createElement("p");
  description.textContent = selectedShow.description || "";

  info.appendChild(title);
  info.appendChild(description);

  banner.appendChild(img);
  banner.appendChild(info);
  

  const episodeList = document.getElementById("episode-list");

  episodeList.innerHTML = "";

  selectedShow.episodes.forEach((episode, index) => {
    const item = document.createElement("div");
    item.className = "episode-item";

    const details = document.createElement("div");
    details.className = "ep-details";

    const episodeTitle = document.createElement("h3");
    episodeTitle.textContent = episode.title;

    details.appendChild(episodeTitle);

    const playIcon = document.createElement("div");
    playIcon.className = "play-icon";
    playIcon.textContent = "▶";

    item.appendChild(details);
    item.appendChild(playIcon);

    item.addEventListener("click", function() {
      playEpisode(index);
    });

    episodeList.appendChild(item);
  });

  switchView("episodes", selectedShow.title);
}

function setCategory(category) {
  selectedCategory = category;
  
  document.querySelectorAll(".category-tab").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === category
    );
  });
  
  renderThumbnails();
}

// =====================================
// PLAY SELECTED EPISODE OR MOVIE
// =====================================

function playEpisode(epIndex) {
  if (!selectedShow || !selectedShow.episodes[epIndex]) {
    console.error("Episode not found.");
    return;
  }

  const episode = selectedShow.episodes[epIndex];

  document.getElementById("playing-title").textContent =
    selectedShow.title + " - " + episode.title;

  document.getElementById("playing-desc").textContent =
    selectedShow.description || "";

  videoPlayer.src =
    "https://drive.google.com/file/d/" +
    episode.videoUrl +
    "/preview";

  switchView("player", episode.title);
}

// =====================================
// BACK BUTTON
// =====================================

function goBack() {
  if (currentView === "player") {
    videoPlayer.src = "";

    switchView("episodes", selectedShow.title);

  } else if (currentView === "episodes") {
    selectedShow = null;
    
  document.getElementById("search-container").style.display = "";

    switchView("home", "Re:Con");
  }
}

// =====================================
// SWITCH BETWEEN SCREENS
// =====================================

function switchView(viewName, title = "Re:Con") {
  homeView.classList.remove("active");
  episodesView.classList.remove("active");
  playerView.classList.remove("active");

  currentView = viewName;
  headerTitle.textContent = title;

  if (viewName === "home") {
    homeView.classList.add("active");
    backBtn.style.display = "none";

  } else if (viewName === "episodes") {
    episodesView.classList.add("active");
    backBtn.style.display = "block";

  } else if (viewName === "player") {
    playerView.classList.add("active");
    backBtn.style.display = "block";
  }
}

// =====================================
// CUSTOM FULLSCREEN
// =====================================

function toggleCustomFullscreen() {
  const box = document.getElementById("player-box");

  if (
    !document.fullscreenElement &&
    !document.webkitFullscreenElement
  ) {
    if (box.requestFullscreen) {
      box.requestFullscreen();

    } else if (box.webkitRequestFullscreen) {
      box.webkitRequestFullscreen();
    }

    if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock("landscape").catch(() => {});
    }

  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();

    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  }
}

// =====================================
// START RE:CON
// =====================================

backBtn.style.display = "none";

loadCatalog();
