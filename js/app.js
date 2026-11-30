/**
 * Nexus — app.js (V2 Premium Edition)
 * Refactored using modern ES6+ (Ponytail Architecture)
 */

'use strict';

const STORAGE_KEY = 'gameTrackerData_v5';
const RAWG_API_KEY = 'dd8cbf748091445ca77bf2168ec4e34e';
const FALLBACK_COVER_SVG = "data:image/svg+xml;utf8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 215"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1e2e"/><stop offset="100%" stop-color="#313244"/></linearGradient></defs><rect width="460" height="215" fill="url(#g)"/><text x="230" y="102" fill="#74c7ec" font-family="sans-serif" font-size="22" font-weight="bold" text-anchor="middle">NEXUS</text><text x="230" y="132" fill="#a6adc8" font-family="sans-serif" font-size="13" text-anchor="middle">Cover Artwork Unavailable</text></svg>'
);
const BROKEN_COVER_URLS = new Set([
  'https://media.rawg.io/media/games/618/618c2031a07046f861f637f8c465e63e.jpg',
  'https://media.rawg.io/media/games/2ba/2bac0e87cf45e5b508f227d85e0f9252.jpg',
  'https://upload.wikimedia.org/wikipedia/en/b/b8/Fable_key_art.png',
  'https://media.rawg.io/media/games/20a/20aa03a10e7208d8599f250ba64b970c.jpg',
  'https://media.rawg.io/media/games/021/021c4e21a1824d2526f925edd63246bb.jpg',
  'https://media.rawg.io/media/games/91c/91c4f377c1e460028e5c5332f152d2f7.jpg'
]);

let games = [];
let draggedGameId = null;

// ==========================================
// Theme Logic
// ==========================================
const initTheme = () => {
  const currentTheme = localStorage.getItem('nexus_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);
  if (currentTheme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  const toggleBtn = document.getElementById('theme-toggle');
  if (!toggleBtn) return;
  
  const updateThemeIcon = (theme) => {
    const iconEl = toggleBtn.querySelector('[data-lucide]');
    if (iconEl) {
      iconEl.setAttribute('data-lucide', theme === 'light' ? 'sun' : 'moon');
      if (window.lucide) lucide.createIcons({ nodes: [iconEl] });
    }
  };
  updateThemeIcon(currentTheme);

  toggleBtn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('nexus_theme', newTheme);
    updateThemeIcon(newTheme);
  });
};

// ==========================================
// Utilities
// ==========================================
const generateId = () => `game_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

const escapeHtml = (str) => {
  if (!str && str !== 0) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const showToast = (message, isError = false) => {
  const toastEl = document.getElementById('app-toast');
  if (!toastEl) return;
  
  const textEl = document.getElementById('toast-text');
  const iconEl = document.getElementById('toast-icon');
  if (textEl) textEl.textContent = message;
  if (iconEl) {
    iconEl.setAttribute('data-lucide', isError ? 'alert-triangle' : 'check-circle');
    iconEl.className = isError
      ? 'w-5 h-5 mr-3 text-red-400'
      : 'w-5 h-5 mr-3 text-brand-400';
    if (window.lucide) lucide.createIcons({ nodes: [iconEl] });
  }

  bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3000 }).show();
};

const saveToStorage = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(games));

const logAuditEvent = (event, severity = 'Info') => {
  try {
    const logs = JSON.parse(localStorage.getItem('nexus_logs') || '[]');
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    logs.unshift({ timestamp: now, event, severity });
    localStorage.setItem('nexus_logs', JSON.stringify(logs.slice(0, 50)));
  } catch (e) {
    console.error('Audit Log Error:', e);
  }
};

const showFieldError = (field, isInvalid) => {
  if (!field) return;
  const fb = field.parentElement?.querySelector('.invalid-feedback');
  if (fb) {
    fb.classList.toggle('hidden', !isInvalid);
    fb.classList.toggle('block', isInvalid);
  }
  field.setCustomValidity(isInvalid ? 'Invalid value' : '');
};

const loadFromStorage = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    console.error('Storage Error:', e);
    return [];
  }
};

// ==========================================
// Kanban Logic (Library)
// ==========================================
const createKanbanCard = (game, index) => {
  const card = document.createElement('div');
  card.className = `kanban-card cursor-grab active:cursor-grabbing animate-fade-up delay-${Math.min((index + 1) * 100, 600)}`;
  card.setAttribute('data-id', game.id);
  card.setAttribute('draggable', 'true');
  card.setAttribute('role', 'listitem');

  card.addEventListener('dragstart', (e) => {
    draggedGameId = game.id;
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => card.style.opacity = '0.4', 0);
  });
  card.addEventListener('dragend', () => {
    draggedGameId = null;
    card.style.opacity = '1';
  });

  const coverHtml = game.cover 
    ? `<img src="${escapeHtml(game.cover)}" class="w-full h-32 object-cover object-center border-b border-zinc-800" alt="${escapeHtml(game.title)}" onerror="this.onerror=null;this.src='${FALLBACK_COVER_SVG}'">`
    : `<div class="w-full h-32 flex items-center justify-center bg-zinc-900 text-zinc-500 border-b border-zinc-800 text-xs font-mono"><i data-lucide="gamepad" class="w-6 h-6 mr-1"></i> ${escapeHtml(game.title.slice(0, 8))}</div>`;

  card.innerHTML = `
    ${coverHtml}
    <div class="p-3 bg-zinc-900/50">
      <div class="font-display font-bold text-white truncate mb-1" title="${escapeHtml(game.title)}">${escapeHtml(game.title)}</div>
      <div class="text-zinc-400 text-xs mb-2">${escapeHtml(game.platform)}</div>
      <div class="flex items-center text-brand-400 text-xs font-medium"><i data-lucide="star" class="w-3 h-3 mr-1 fill-brand-400/20"></i>${game.rating ? game.rating+'/5' : 'NR'}</div>
    </div>
  `;
  return card;
};

const renderKanban = () => {
  const lanes = {
    played: document.getElementById('lane-played'),
    backlog: document.getElementById('lane-backlog'),
    upcoming: document.getElementById('lane-upcoming'),
  };

  if (!lanes.played) return; // Not on library page

  Object.values(lanes).forEach(lane => {
    if (lane) lane.querySelectorAll('.kanban-card').forEach(cardEl => cardEl.remove());
  });

  const counts = { played: 0, backlog: 0, upcoming: 0 };
  const fragments = {
    played: document.createDocumentFragment(),
    backlog: document.createDocumentFragment(),
    upcoming: document.createDocumentFragment(),
  };

  games.forEach(game => {
    if (counts[game.status] !== undefined) {
      const idx = counts[game.status]++;
      fragments[game.status].appendChild(createKanbanCard(game, idx));
    }
  });

  ['played', 'backlog', 'upcoming'].forEach(s => {
    lanes[s]?.appendChild(fragments[s]);
    const badge = document.getElementById(`badge-${s}`);
    const hint = document.getElementById(`hint-${s}`);
    if (badge) badge.textContent = counts[s];
    if (hint) hint.classList.toggle('d-none', counts[s] > 0);
  });
  if (window.lucide) lucide.createIcons();
};

const setupDragDrop = () => {
  document.querySelectorAll('.kanban-lane').forEach(lane => {
    lane.addEventListener('dragover', (e) => {
      e.preventDefault();
      lane.style.borderColor = 'var(--accent-cyan)';
      lane.style.background = 'rgba(0, 229, 255, 0.05)';
    });
    lane.addEventListener('dragleave', () => {
      lane.style.borderColor = '';
      lane.style.background = '';
    });
    lane.addEventListener('drop', (e) => {
      e.preventDefault();
      lane.style.borderColor = '';
      lane.style.background = '';
      
      if (!draggedGameId) return;
      const laneContainer = lane.querySelector('[data-lane]') || lane;
      const newStatus = laneContainer.dataset.lane || laneContainer.id.replace('lane-', '');
      const game = games.find(g => g.id === draggedGameId);
      
      if (game && ['played', 'backlog', 'upcoming'].includes(newStatus) && game.status !== newStatus) {
        game.status = newStatus;
        saveToStorage();
        renderKanban();
      }
    });
  });
};

// ==========================================
// Core Library Methods
// ==========================================
window.addToLibrary = (title, cover, rawgId, genre = 'Other', platform = 'PC', year = null) => {
  const hasRawgMatch = rawgId !== undefined && rawgId !== null && games.some(g => g.rawgId && String(g.rawgId) === String(rawgId));
  if (hasRawgMatch || games.some(g => g.title.toLowerCase() === title.toLowerCase())) {
    showToast(`"${title}" is already in your library.`, true);
    return;
  }

  games.push({
    id: generateId(),
    rawgId: rawgId !== undefined && rawgId !== null ? String(rawgId) : null,
    title,
    platform: platform || 'PC',
    genre: genre || 'Other',
    status: 'upcoming',
    rating: null,
    year: year || null,
    hours: null,
    cover: cover || null,
    notes: '',
    addedAt: new Date().toISOString(),
    source: 'rawg'
  });

  saveToStorage();
  showToast(`Added "${title}" to your library.`);
  renderKanban();
};

// ==========================================
// API Grid Rendering
// ==========================================
const renderApiGamesGrid = (containerId, results) => {
  const grid = document.getElementById(containerId);
  if (!grid) return;
  
  if (!results || !results.length) {
    grid.innerHTML = '<p class="text-muted text-center py-5 col-span-full">No telemetry found matching criteria.</p>';
    return;
  }

  const fragment = document.createDocumentFragment();
  
  results.forEach((game, idx) => {
    const delay = Math.min((idx + 1) * 100, 600);
    const card = document.createElement('div');
    card.className = `game-card animate-fade-up delay-${delay} group`;

    const coverUrl = game.background_image || FALLBACK_COVER_SVG;
    const ratingHtml = game.rating ? game.rating + '/5' : 'NR';
    const genreText = game.genres && game.genres.length > 0 ? game.genres[0].name : 'Action';
    const platText = game.platforms && game.platforms.length > 0 ? game.platforms[0].platform.name : 'PC';
    const released = game.released ? game.released.split('-')[0] : 'N/A';

    card.innerHTML = `
      <div class="relative w-full pt-[130%] overflow-hidden">
        <img src="${escapeHtml(coverUrl)}" class="absolute top-0 left-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="${escapeHtml(game.name)}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_COVER_SVG}'">
        <div class="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent"></div>
      </div>
      <div class="p-5 flex flex-col flex-grow bg-zinc-950 relative -mt-4 rounded-t-2xl z-10">
        <h3 class="text-xl font-display font-bold text-white mb-1 truncate" title="${escapeHtml(game.name)}">${escapeHtml(game.name)}</h3>
        <div class="text-zinc-400 text-sm mb-4 font-medium">${escapeHtml(platText)} &bull; ${escapeHtml(genreText)}</div>
        <div class="flex justify-between items-center mb-5 mt-auto">
          <span class="flex items-center text-amber-400 text-sm font-bold bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20"><i data-lucide="star" class="w-4 h-4 mr-1 fill-amber-400/20"></i>${ratingHtml}</span>
          <span class="text-zinc-500 text-sm font-mono">${released}</span>
        </div>
        <button type="button" class="add-library-btn w-full bg-zinc-800 hover:bg-brand-500 text-zinc-300 hover:text-zinc-950 font-bold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2">
           <i data-lucide="plus" class="w-5 h-5"></i> Add to Library
        </button>
      </div>
    `;
    card.querySelector('.add-library-btn').addEventListener('click', () => {
      addToLibrary(game.name, coverUrl, game.id, genreText, platText, released !== 'N/A' ? released : null);
    });
    fragment.appendChild(card);
  });
  
  grid.innerHTML = '';
  grid.appendChild(fragment);
  if (window.lucide) lucide.createIcons();
};

// ==========================================
// RAWG API Fetching (Robust Fallback)
// ==========================================
const fetchDailyShowcase = async () => {
  // Fetch random high-rated games to keep catalog fresh
  const randomPage = Math.floor(Math.random() * 20) + 1;
  
  try {
    const res = await fetch(`https://api.rawg.io/api/games?metacritic=80,100&page_size=12&page=${randomPage}&ordering=-rating&key=${RAWG_API_KEY}`);
    const data = await res.json();
    
    if (data && data.results && data.results.length > 0) {
      renderShowcase(data.results);
    } else {
      throw new Error('No results from RAWG');
    }
  } catch (e) {
    console.warn('RAWG API network fallback engaged:', e);
    // Reliable Fallback Games if API key rate-limited or offline
    const fallbackResults = [
      { id: 3498, name: 'Grand Theft Auto V', rating: 4.47, released: '2013-09-17', metacritic: 92, background_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/271590/header.jpg', genres: [{name: 'Action'}], platforms: [{platform: {name: 'PC'}}] },
      { id: 3328, name: 'The Witcher 3: Wild Hunt', rating: 4.65, released: '2015-05-18', metacritic: 92, background_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/292030/header.jpg', genres: [{name: 'RPG'}], platforms: [{platform: {name: 'PC'}}] },
      { id: 4200, name: 'Portal 2', rating: 4.61, released: '2011-04-18', metacritic: 95, background_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/620/header.jpg', genres: [{name: 'Puzzle'}], platforms: [{platform: {name: 'PC'}}] },
      { id: 5286, name: 'Tomb Raider', rating: 4.05, released: '2013-03-05', metacritic: 86, background_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/203160/header.jpg', genres: [{name: 'Action'}], platforms: [{platform: {name: 'PC'}}] },
      { id: 13536, name: 'Portal', rating: 4.51, released: '2007-10-09', metacritic: 90, background_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/400/header.jpg', genres: [{name: 'Puzzle'}], platforms: [{platform: {name: 'PC'}}] },
      { id: 12020, name: 'Left 4 Dead 2', rating: 4.09, released: '2009-11-17', metacritic: 89, background_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/550/header.jpg', genres: [{name: 'Action'}], platforms: [{platform: {name: 'PC'}}] },
      { id: 58175, name: 'God of War', rating: 4.59, released: '2018-04-20', metacritic: 94, background_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1593500/header.jpg', genres: [{name: 'Action'}], platforms: [{platform: {name: 'PC'}}] },
      { id: 28, name: 'Red Dead Redemption 2', rating: 4.59, released: '2018-10-26', metacritic: 97, background_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1174180/header.jpg', genres: [{name: 'Adventure'}], platforms: [{platform: {name: 'PC'}}] },
      { id: 1030, name: 'Limbo', rating: 4.15, released: '2010-07-21', metacritic: 88, background_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/48000/header.jpg', genres: [{name: 'Puzzle'}], platforms: [{platform: {name: 'PC'}}] },
      { id: 2454, name: 'DOOM', rating: 4.38, released: '2016-05-12', metacritic: 85, background_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/379720/header.jpg', genres: [{name: 'Shooter'}], platforms: [{platform: {name: 'PC'}}] },
      { id: 278, name: 'Horizon Zero Dawn', rating: 4.31, released: '2017-02-28', metacritic: 89, background_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1151640/header.jpg', genres: [{name: 'Action'}], platforms: [{platform: {name: 'PC'}}] }
    ];
    const shuffled = fallbackResults.sort(() => 0.5 - Math.random());
    renderShowcase(shuffled.slice(0, fallbackResults.length));
  }
};

const renderShowcase = (results) => {
  renderApiGamesGrid('discovery-grid', results);
  
  if (results && results.length > 0) {
    const heroGame = [...results].sort((a,b) => (b.rating || 0) - (a.rating || 0))[0];
    
    const titleEl = document.getElementById('featured-title');
    const descEl = document.getElementById('featured-desc');
    const bgEl = document.getElementById('featured-hero-bg');
    const btnEl = document.getElementById('featured-add-btn');

    if (titleEl) titleEl.textContent = heroGame.name;
    if (descEl) {
      const released = heroGame.released ? heroGame.released.split('-')[0] : 'N/A';
      descEl.textContent = `Released: ${released} | Metacritic: ${heroGame.metacritic || '90+'}`;
    }
    if (bgEl && heroGame.background_image) {
      bgEl.style.backgroundImage = `url('${heroGame.background_image}')`;
    }
    
    if (btnEl) {
      btnEl.style.display = 'inline-flex';
      const heroGenre = heroGame.genres && heroGame.genres.length > 0 ? heroGame.genres[0].name : 'Action';
      const heroPlat = heroGame.platforms && heroGame.platforms.length > 0 ? heroGame.platforms[0].platform.name : 'PC';
      const heroYear = heroGame.released ? heroGame.released.split('-')[0] : null;
      btnEl.onclick = () => addToLibrary(heroGame.name, heroGame.background_image, heroGame.id, heroGenre, heroPlat, heroYear);
    }
  }
};

const performSearch = async (query) => {
  const grid = document.getElementById('search-results-grid');
  const heading = document.getElementById('search-results-heading');
  
  if (!grid) return;
  if (heading) heading.classList.remove('d-none');
  
  grid.innerHTML = '<div class="text-cyan py-5 w-100 text-center fs-5 col-span-full">Querying RAWG network...</div>';

  try {
    const res = await fetch(`https://api.rawg.io/api/games?search=${encodeURIComponent(query)}&page_size=20&key=${RAWG_API_KEY}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    renderApiGamesGrid('search-results-grid', data.results || []);
  } catch (e) {
    grid.innerHTML = '<p class="text-danger py-4 w-100 text-center col-span-full">Search failed. Please check network connection.</p>';
  }
};

// ==========================================
// Page Routing & Initialization (Element-based)
// ==========================================
const initPageLogic = () => {
  // Discovery / Catalog Page
  const discoveryGrid = document.getElementById('discovery-grid');
  const catalogSearchForm = document.getElementById('catalog-search-form');
  if (catalogSearchForm) {
    catalogSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('catalog-search-input')?.value.trim();
      if (q) window.location.href = `client_search.html?q=${encodeURIComponent(q)}`;
    });
  }
  if (discoveryGrid) {
    fetchDailyShowcase();
  }

  // Profile Page
  const profileTotalGames = document.getElementById('profile-total-games');
  if (profileTotalGames) {
    let session = {};
    try { session = JSON.parse(localStorage.getItem('nexus_session') || '{}'); } catch (e) {}
    const userRole = session.role === 'admin' ? 'Admin' : 'Client';
    const username = session.username || 'Operative';
    
    const avatarEl = document.getElementById('profile-avatar-char');
    const nameEl = document.getElementById('profile-display-name');
    const roleEl = document.getElementById('profile-role');
    
    if (avatarEl) avatarEl.textContent = username.charAt(0).toUpperCase();
    if (nameEl) nameEl.textContent = username;
    if (roleEl) {
      roleEl.innerHTML = `<i data-lucide="shield-check" class="w-4 h-4 mr-2 text-brand-400"></i> Clearance Level: ${escapeHtml(userRole)}`;
      if (window.lucide) lucide.createIcons({ nodes: [roleEl] });
    }
    
    let totalHours = 0;
    const genreCounts = {};
    games.forEach(g => {
      if (g.hours) totalHours += parseInt(g.hours, 10) || 0;
      if (g.genre) genreCounts[g.genre] = (genreCounts[g.genre] || 0) + 1;
    });

    const favGenre = Object.keys(genreCounts).length > 0 
      ? Object.keys(genreCounts).reduce((a, b) => genreCounts[a] > genreCounts[b] ? a : b) 
      : 'Action';

    profileTotalGames.textContent = games.length;
    document.getElementById('profile-playtime')?.replaceChildren(`${totalHours}h`);
    document.getElementById('profile-fav-genre')?.replaceChildren(favGenre);
  }

  // Search Engine Page
  const engineForm = document.getElementById('engine-search-form');
  const engineInput = document.getElementById('engine-search-input');
  if (engineForm && engineInput) {
    engineForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = engineInput.value.trim();
      if (q) {
        window.history.pushState({}, '', `?q=${encodeURIComponent(q)}`);
        performSearch(q);
      }
    });

    const q = new URLSearchParams(window.location.search).get('q');
    if (q) {
      engineInput.value = q;
      performSearch(q);
    }
  }

  // Contact Form
  const btnSubmitContact = document.getElementById('btn-submit-contact');
  if (btnSubmitContact) {
    const contactForm = document.getElementById('contact-form');
    const nameField = document.getElementById('contact-name');
    const emailField = document.getElementById('contact-email');
    const msgField = document.getElementById('contact-message');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    try {
      const session = JSON.parse(localStorage.getItem('nexus_session') || '{}');
      if (session.username && nameField && !nameField.value) {
        nameField.value = session.username;
      }
    } catch (e) {}

    [nameField, emailField, msgField].forEach(el => {
      el?.addEventListener('input', () => showFieldError(el, false));
    });

    btnSubmitContact.addEventListener('click', () => {
      if (!contactForm) return;
      const nameVal = (nameField?.value || '').trim();
      const emailVal = (emailField?.value || '').trim();
      const msgVal = (msgField?.value || '').trim();

      const badName = nameVal.length < 2;
      const badEmail = !emailPattern.test(emailVal);
      const badMsg = msgVal.length < 10;

      showFieldError(nameField, badName);
      showFieldError(emailField, badEmail);
      showFieldError(msgField, badMsg);
      contactForm.classList.add('was-validated');

      if (badName || badEmail || badMsg) {
        contactForm.reportValidity();
        showToast('Please fix the highlighted form errors.', true);
        return;
      }
      
      const feedback = JSON.parse(localStorage.getItem('nexus_feedback') || '[]');
      feedback.push({
        name: nameVal || 'Operative',
        email: emailVal || 'anon@nexus.local',
        message: msgVal,
        date: new Date().toISOString().split('T')[0]
      });
      localStorage.setItem('nexus_feedback', JSON.stringify(feedback));
      logAuditEvent(`Support transmission received (${nameVal})`, 'Info');
      
      document.getElementById('contact-success')?.classList.remove('d-none');
      btnSubmitContact.disabled = true;
      btnSubmitContact.innerHTML = 'Transmitted';
      showToast('Transmission received by Nexus Command.');
    });
  }
};

// ==========================================
// Authentication
// ==========================================
window.logoutUser = (e) => {
  e?.preventDefault();
  localStorage.removeItem('nexus_session');
  window.location.href = 'login.html';
};

const initAuth = () => {
  let sessionObj = null;
  try {
    const parsed = JSON.parse(localStorage.getItem('nexus_session') || 'null');
    if (parsed && parsed.username) sessionObj = parsed;
  } catch (e) {}
  const loginBtn = document.getElementById('nav-login-btn');
  
  if (sessionObj && loginBtn) {
    loginBtn.innerHTML = '<i data-lucide="log-out" class="w-5 h-5"></i><span>Logout</span>';
    loginBtn.className = 'nav-link flex items-center gap-2 !text-red-400 hover:!text-red-300 font-medium transition-colors';
    loginBtn.href = '#';
    loginBtn.addEventListener('click', window.logoutUser);
    if (window.lucide) lucide.createIcons({ nodes: [loginBtn] });
  }

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    const loginUserEl = document.getElementById('login-username');
    const loginPassEl = document.getElementById('login-password');
    [loginUserEl, loginPassEl].forEach(el => {
      el?.addEventListener('input', () => showFieldError(el, false));
    });

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const u = (loginUserEl?.value || '').trim();
      const p = loginPassEl?.value || '';
      const badUser = u.length < 2;
      const badPass = p.length < 4;

      showFieldError(loginUserEl, badUser);
      showFieldError(loginPassEl, badPass);
      loginForm.classList.add('was-validated');
      if (badUser || badPass) {
        loginForm.reportValidity();
        return showToast('Enter a valid username and 4+ character passcode.', true);
      }

      if (u === 'NexBoss' && p === 'NexusLib1144') {
        localStorage.setItem('nexus_session', JSON.stringify({ role: 'admin', username: u }));
        logAuditEvent('Admin Access Granted (NexBoss)', 'Info');
        return window.location.href = 'admin.html';
      }

      const users = JSON.parse(localStorage.getItem('nexus_users') || '[]');
      const matchedUser = users.find(x => x.username.toLowerCase() === u.toLowerCase() && x.password === p);
      if (matchedUser) {
        localStorage.setItem('nexus_session', JSON.stringify({ role: 'client', username: matchedUser.username }));
        logAuditEvent(`Operative Login (${matchedUser.username})`, 'Success');
        window.location.href = 'catalog.html';
      } else {
        logAuditEvent(`Failed Auth Attempt (${u || 'Unknown ID'})`, 'Warn');
        showToast('Invalid credentials!', true);
      }
    });

    const signupForm = document.getElementById('signup-form');
    const signupUserEl = document.getElementById('signup-username');
    const signupPassEl = document.getElementById('signup-password');
    const usernamePattern = /^[a-zA-Z0-9_]{3,}$/;
    [signupUserEl, signupPassEl].forEach(el => {
      el?.addEventListener('input', () => showFieldError(el, false));
    });

    signupForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const u = (signupUserEl?.value || '').trim();
      const p = signupPassEl?.value || '';
      const badUser = !usernamePattern.test(u);
      const badPass = p.length < 4;

      showFieldError(signupUserEl, badUser);
      showFieldError(signupPassEl, badPass);
      signupForm.classList.add('was-validated');
      if (badUser || badPass) {
        signupForm.reportValidity();
        return showToast('Please check username and passcode rules.', true);
      }

      const users = JSON.parse(localStorage.getItem('nexus_users') || '[]');
      if (users.some(x => x.username.toLowerCase() === u.toLowerCase())) return showToast('Username exists!', true);

      users.push({ username: u, password: p, role: 'client' });
      localStorage.setItem('nexus_users', JSON.stringify(users));
      logAuditEvent(`New Account Registered (${u})`, 'Success');
      showToast('Registration successful! You can now log in.');
      signupForm.reset();
      signupForm.classList.remove('was-validated');
    });
  }
};

// ==========================================
// XML / Fallback & Demo Seed Logic
// ==========================================
const getFallbackSeedGames = () => [
  { id: 'xml_seed_001', title: 'Elden Ring', platform: 'PC', genre: 'RPG', status: 'played', rating: 5, year: '2022', hours: '120', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/header.jpg', notes: 'Absolute masterpiece. 120+ hours and still going strong.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_002', title: 'Hollow Knight', platform: 'PC', genre: 'Action', status: 'played', rating: 5, year: '2017', hours: '52', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/367520/header.jpg', notes: 'Tight controls and incredible world-building. A masterclass in atmosphere.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_007', title: 'The Witcher 3: Wild Hunt', platform: 'PlayStation 5', genre: 'RPG', status: 'played', rating: 5, year: '2015', hours: '145', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/292030/header.jpg', notes: 'Finished both expansions. Hearts of Stone and Blood and Wine are unforgettable.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_008', title: 'Portal 2', platform: 'PC', genre: 'Puzzle', status: 'played', rating: 5, year: '2011', hours: '18', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/620/header.jpg', notes: 'Smartest co-op puzzle design ever made with hilarious writing.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_009', title: 'God of War', platform: 'PlayStation 5', genre: 'Action', status: 'played', rating: 5, year: '2018', hours: '44', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1593500/header.jpg', notes: 'Incredible combat weight and single-shot camera storytelling.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_003', title: 'Cyberpunk 2077', platform: 'PlayStation 5', genre: 'RPG', status: 'backlog', rating: 4, year: '2020', hours: '14', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/header.jpg', notes: 'Picked it up after the 2.0 patch. Currently exploring Phantom Liberty.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_004', title: 'Hades II', platform: 'PC', genre: 'Indie', status: 'backlog', rating: 5, year: '2024', hours: '9', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1145350/header.jpg', notes: 'Smooth roguelike combat. Grinding underworld runs between classes.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_010', title: 'Red Dead Redemption 2', platform: 'Xbox Series X', genre: 'Adventure', status: 'backlog', rating: 5, year: '2018', hours: '28', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1174180/header.jpg', notes: 'Paused in Chapter 4. Ready to finish Arthur Morgan story this weekend.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_011', title: 'DOOM', platform: 'Nintendo Switch', genre: 'Shooter', status: 'backlog', rating: 4, year: '2016', hours: '7', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/379720/header.jpg', notes: 'Fast-paced arena shooter with an unmatched soundtrack.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_012', title: 'Horizon Zero Dawn', platform: 'PC', genre: 'Adventure', status: 'backlog', rating: 4, year: '2017', hours: '12', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1151640/header.jpg', notes: 'Hunting mechanical beasts with bow combos is super satisfying.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_005', title: 'GTA VI', platform: 'PlayStation 5', genre: 'Action', status: 'upcoming', rating: null, year: '2026', hours: null, cover: 'https://upload.wikimedia.org/wikipedia/en/4/46/Grand_Theft_Auto_VI.png', notes: 'Most anticipated game of the decade. Day-one purchase confirmed.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_006', title: 'Fable (2025)', platform: 'Xbox Series X', genre: 'RPG', status: 'upcoming', rating: null, year: '2026', hours: null, cover: 'https://media.rawg.io/media/games/e06/e06a04ece5555c8c15a7c68e22649f0c.jpg', notes: 'A full reboot of the beloved Lionhead franchise. Very excited.', addedAt: new Date().toISOString() }
];

const ensureDemoData = () => {
  const seedGames = getFallbackSeedGames();
  // Always heal known broken 404 cover URLs in localStorage
  let repaired = false;
  games.forEach(g => {
    if (!g.cover || BROKEN_COVER_URLS.has(g.cover)) {
      const match = seedGames.find(sg => sg.title.toLowerCase() === g.title.toLowerCase());
      if (match) {
        g.cover = match.cover;
        repaired = true;
      }
    }
  });
  if (repaired) saveToStorage();

  if (localStorage.getItem('nexus_demo_v3')) {
    saveToStorage();
    return;
  }

  // Enrich games library without wiping user additions
  seedGames.forEach(sg => {
    const existing = games.find(g => g.title.toLowerCase() === sg.title.toLowerCase());
    if (!existing) {
      games.push(sg);
    } else {
      if (!existing.hours && sg.hours) existing.hours = sg.hours;
      if (!existing.rating && sg.rating) existing.rating = sg.rating;
      if (!existing.cover || BROKEN_COVER_URLS.has(existing.cover)) existing.cover = sg.cover;
    }
  });
  saveToStorage();

  // Merge demo users while preserving any user-created password (e.g., NyxNight)
  const users = JSON.parse(localStorage.getItem('nexus_users') || '[]');
  const demoUsers = [
    { username: 'NexBoss', role: 'admin' },
    { username: 'NyxNight', password: 'Nyx1234', role: 'client' },
    { username: 'ItzJazzu', password: 'Jazz1234', role: 'client' },
    { username: 'CyberSpectre', password: 'Spec1234', role: 'client' },
    { username: 'NeonValkyrie', password: 'Valk1234', role: 'client' },
    { username: 'PixelKnight', password: 'Pix1234', role: 'client' },
    { username: 'ShadowFox', password: 'Fox1234', role: 'client' }
  ];
  demoUsers.forEach(du => {
    const found = users.find(u => u.username.toLowerCase() === du.username.toLowerCase());
    if (!found) {
      users.push(du);
    } else {
      if (!found.role) found.role = du.role;
      if (!found.password && du.password) found.password = du.password;
    }
  });
  localStorage.setItem('nexus_users', JSON.stringify(users));

  // Seed realistic support feedback
  const feedback = JSON.parse(localStorage.getItem('nexus_feedback') || '[]');
  const demoFeedback = [
    { name: 'NyxNight', email: 'nyxnight@nexus.local', message: 'Added Witcher 3 and Hades II to my vault. Drag-and-drop works great across lanes.', date: '2026-11-29' },
    { name: 'ItzJazzu', email: 'jazzu@nexus.local', message: 'Uplink synchronization is optimal. Catppuccin theme looks stunning.', date: '2026-11-27' },
    { name: 'CyberSpectre', email: 'spectre@nexus.local', message: 'Requesting expansion of telemetry for Elden Ring Shadow of the Erdtree.', date: '2026-11-25' },
    { name: 'NeonValkyrie', email: 'valkyrie@nexus.local', message: 'Personal Vault drag-and-drop mechanics working flawlessly.', date: '2026-11-22' },
    { name: 'PixelKnight', email: 'pixel@nexus.local', message: 'RAWG global search found all indie titles cleanly.', date: '2026-11-19' }
  ];
  demoFeedback.forEach(df => {
    if (!feedback.some(f => f.name === df.name && f.message === df.message)) {
      feedback.push(df);
    }
  });
  localStorage.setItem('nexus_feedback', JSON.stringify(feedback));

  // Seed realistic audit logs
  const logs = JSON.parse(localStorage.getItem('nexus_logs') || '[]');
  if (logs.length < 4) {
    localStorage.setItem('nexus_logs', JSON.stringify([
      { timestamp: '2026-11-30 14:22:10', event: 'Operative Login (NyxNight)', severity: 'Success' },
      { timestamp: '2026-11-30 14:18:45', event: 'New Account Registered (NyxNight)', severity: 'Success' },
      { timestamp: '2026-11-29 19:05:12', event: 'Support transmission received (NyxNight)', severity: 'Info' },
      { timestamp: '2026-11-28 16:45:00', event: 'Admin Access Granted (NexBoss)', severity: 'Info' },
      { timestamp: '2026-11-27 12:20:00', event: 'Failed Auth Attempt (Unknown ID)', severity: 'Warn' },
      { timestamp: '2026-11-26 10:45:12', event: 'XML Seed Registry Loaded (12 Games)', severity: 'Info' }
    ]));
  }

  localStorage.setItem('nexus_demo_v3', '1');
};

const fetchGamesFromXML = (onSuccess, onError) => {
  const xhr = new XMLHttpRequest();
  xhr.open('GET', 'games.xml', true);
  if (xhr.overrideMimeType) xhr.overrideMimeType('text/xml');
  
  xhr.onload = () => {
    if (xhr.status !== 200 && xhr.status !== 0) return onError();
    let xmlDoc = xhr.responseXML;
    if (!xmlDoc?.documentElement || xmlDoc.getElementsByTagName('parsererror').length) {
      try { xmlDoc = new DOMParser().parseFromString(xhr.responseText, 'text/xml'); } 
      catch (e) { return onError(); }
    }
    if (!xmlDoc) return onError();

    const nodes = xmlDoc.getElementsByTagName('game');
    const parsed = Array.from(nodes).map(node => {
      const getText = tag => (node.getElementsByTagName(tag)[0]?.textContent || '').trim();
      const title = getText('title');
      if (!title) return null;
      return {
        id: getText('id') || generateId(),
        title,
        platform: getText('platform'),
        genre: getText('genre'),
        status: getText('status'),
        rating: parseInt(getText('rating')) || null,
        year: getText('year') || null,
        hours: getText('hours') || null,
        cover: getText('cover') || null,
        notes: getText('notes') || null,
        addedAt: new Date().toISOString(),
        source: 'xml'
      };
    }).filter(Boolean);

    if (parsed.length) onSuccess(parsed);
    else onError();
  };
  xhr.onerror = onError;
  xhr.send();
};

// ==========================================
// Bootstrap
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  games = loadFromStorage();

  const onReady = () => {
    ensureDemoData();
    initPageLogic();
    renderKanban();
    setupDragDrop();
  };
  
  if (games.length === 0) {
    fetchGamesFromXML(
      (parsed) => {
        games = parsed;
        onReady();
      },
      () => {
        games = getFallbackSeedGames();
        onReady();
      }
    );
  } else {
    onReady();
  }
  
  initAuth();
});
