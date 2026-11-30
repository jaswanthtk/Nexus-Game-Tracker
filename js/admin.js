/**
 * Nexus — admin.js (V2 Premium Edition)
 * Refactored using modern ES6+ (Ponytail Architecture)
 */

'use strict';

const STORAGE_KEY = 'gameTrackerData_v5';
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
let pendingDeleteId = null;

// ==========================================
// Admin Auth Check & Theme
// ==========================================
(() => {
  try {
    const session = JSON.parse(localStorage.getItem('nexus_session') || '{}');
    if (session.role !== 'admin') window.location.href = 'login.html';
  } catch(e) {
    window.location.href = 'login.html';
  }
})();

const initTheme = () => {
  const currentTheme = localStorage.getItem('nexus_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);
  if (currentTheme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  
  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    const updateIcon = (theme) => {
      const iconEl = toggleBtn.querySelector('[data-lucide]');
      if (iconEl) {
        iconEl.setAttribute('data-lucide', theme === 'light' ? 'sun' : 'moon');
        if (window.lucide) lucide.createIcons({ nodes: [iconEl] });
      }
    };
    updateIcon(currentTheme);
    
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
      updateIcon(newTheme);
    });
  }
};

// ==========================================
// Utilities
// ==========================================
const generateId = () => `game_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

const escapeHtml = (str) => String(str || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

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

const readJsonStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.error(`Storage Error (${key}):`, e);
    return fallback;
  }
};

const saveToStorage = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
const loadFromStorage = () => readJsonStorage(STORAGE_KEY, []);

const logAuditEvent = (event, severity = 'Info') => {
  try {
    const logs = readJsonStorage('nexus_logs', []);
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    logs.unshift({ timestamp: now, event, severity });
    localStorage.setItem('nexus_logs', JSON.stringify(logs.slice(0, 50)));
  } catch (e) {
    console.error('Audit Log Error:', e);
  }
};

// ==========================================
// XML / Fallback Seed Logic (Unit 4)
// ==========================================
const getFallbackGames = () => [
  { id: 'xml_seed_001', title: 'Elden Ring', platform: 'PC', genre: 'RPG', status: 'played', rating: 5, year: '2022', hours: '120', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/header.jpg', notes: 'Absolute masterpiece. 120+ hours and still going strong.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_002', title: 'Hollow Knight', platform: 'PC', genre: 'Action', status: 'played', rating: 5, year: '2017', hours: '52', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/367520/header.jpg', notes: 'Tight controls and incredible world-building.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_007', title: 'The Witcher 3: Wild Hunt', platform: 'PlayStation 5', genre: 'RPG', status: 'played', rating: 5, year: '2015', hours: '145', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/292030/header.jpg', notes: 'Finished both expansions.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_008', title: 'Portal 2', platform: 'PC', genre: 'Puzzle', status: 'played', rating: 5, year: '2011', hours: '18', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/620/header.jpg', notes: 'Smartest co-op puzzle design.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_009', title: 'God of War', platform: 'PlayStation 5', genre: 'Action', status: 'played', rating: 5, year: '2018', hours: '44', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1593500/header.jpg', notes: 'Incredible combat and story.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_003', title: 'Cyberpunk 2077', platform: 'PlayStation 5', genre: 'RPG', status: 'backlog', rating: 4, year: '2020', hours: '14', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/header.jpg', notes: 'Currently exploring Phantom Liberty.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_004', title: 'Hades II', platform: 'PC', genre: 'Indie', status: 'backlog', rating: 5, year: '2024', hours: '9', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1145350/header.jpg', notes: 'Smooth roguelike combat.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_010', title: 'Red Dead Redemption 2', platform: 'Xbox Series X', genre: 'Adventure', status: 'backlog', rating: 5, year: '2018', hours: '28', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1174180/header.jpg', notes: 'Paused in Chapter 4.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_011', title: 'DOOM', platform: 'Nintendo Switch', genre: 'Shooter', status: 'backlog', rating: 4, year: '2016', hours: '7', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/379720/header.jpg', notes: 'Fast-paced arena shooter.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_012', title: 'Horizon Zero Dawn', platform: 'PC', genre: 'Adventure', status: 'backlog', rating: 4, year: '2017', hours: '12', cover: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1151640/header.jpg', notes: 'Hunting mechanical beasts.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_005', title: 'GTA VI', platform: 'PlayStation 5', genre: 'Action', status: 'upcoming', rating: null, year: '2026', hours: null, cover: 'https://upload.wikimedia.org/wikipedia/en/4/46/Grand_Theft_Auto_VI.png', notes: 'Day-one purchase confirmed.', addedAt: new Date().toISOString() },
  { id: 'xml_seed_006', title: 'Fable (2025)', platform: 'Xbox Series X', genre: 'RPG', status: 'upcoming', rating: null, year: '2026', hours: null, cover: 'https://media.rawg.io/media/games/e06/e06a04ece5555c8c15a7c68e22649f0c.jpg', notes: 'Lionhead reboot.', addedAt: new Date().toISOString() }
];

const ensureDemoData = () => {
  const seedGames = getFallbackGames();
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

  const users = readJsonStorage('nexus_users', []);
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

  const feedback = readJsonStorage('nexus_feedback', []);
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

  const logs = readJsonStorage('nexus_logs', []);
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

    parsed.length > 0 ? onSuccess(parsed) : onError();
  };
  xhr.onerror = onError;
  xhr.send();
};

const syncCoversWithXML = () => {
  fetchGamesFromXML((xmlGames) => {
    let updated = false;
    xmlGames.forEach(xg => {
      const match = games.find(g => g.title.toLowerCase() === xg.title.toLowerCase());
      if (match && xg.cover && (!match.cover || BROKEN_COVER_URLS.has(match.cover)) && match.cover !== xg.cover) {
        match.cover = xg.cover;
        updated = true;
      }
    });
    if (updated) {
      saveToStorage();
      initAdminUI();
    }
  }, () => {});
};

// ==========================================
// Admin UI Core Logic
// ==========================================
const initAdminUI = () => {
  // Dashboard Metrics (element-based so it works on both .html and Netlify Pretty URLs)
  const dashTotalGames = document.getElementById('dash-total-games');
  if (dashTotalGames) {
    dashTotalGames.replaceChildren(games.length);
    document.getElementById('dash-total-users')?.replaceChildren(readJsonStorage('nexus_users', []).length);
    document.getElementById('dash-total-feedback')?.replaceChildren(readJsonStorage('nexus_feedback', []).length);
  }
  
  // Games Table
  const tbodyGames = document.getElementById('admin-games-tbody');
  if (tbodyGames) {
    tbodyGames.innerHTML = games.map(g => `
        <tr class="animate-fade-up">
          <td><img src="${escapeHtml(g.cover || FALLBACK_COVER_SVG)}" alt="Cover" style="width:40px;height:50px;object-fit:cover;border-radius:4px;" onerror="this.onerror=null;this.src='${FALLBACK_COVER_SVG}'"></td>
          <td class="fw-bold">${escapeHtml(g.title)}</td>
          <td><span class="badge" style="background:var(--border-subtle); color:var(--text-primary);">${escapeHtml(g.platform)}</span></td>
          <td>${escapeHtml(g.genre || 'N/A')}</td>
          <td><span class="text-${g.status === 'played' ? 'neon-green' : g.status === 'backlog' ? 'amber' : 'purple'} font-semibold">${escapeHtml(g.status || 'backlog').toUpperCase()}</span></td>
          <td>
            <button class="btn btn-sm btn-save me-1" onclick="openEditModal('${g.id}')" aria-label="Edit Game"><i data-lucide="edit-3" class="w-4 h-4"></i></button>
            <button class="btn btn-sm btn-outline-danger" onclick="openDeleteConfirm('${g.id}')" aria-label="Delete Game"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
          </td>
        </tr>
      `).join('');
    if (window.lucide) lucide.createIcons();
  }

  // Users Table
  const usersTbody = document.getElementById('admin-users-tbody');
  if (usersTbody) {
    const renderUsers = () => {
      const users = readJsonStorage('nexus_users', []);
      usersTbody.innerHTML = users.map((u, i) => `
        <tr class="animate-fade-up delay-100">
          <td>${i + 1}</td>
          <td class="text-cyan font-bold">${escapeHtml(u.username)}</td>
          <td><span class="badge ${u.role === 'admin' ? 'bg-purple' : 'bg-secondary'}">${u.role === 'admin' ? 'Admin' : 'Operative'}</span></td>
          <td><span class="text-neon-green flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-green-400 inline-block"></span> Active</span></td>
          <td>
            ${u.role !== 'admin' ? `<button class="btn btn-sm btn-outline-danger" onclick="deleteUser(${i})"><i data-lucide="ban" class="w-4 h-4 inline-block me-1"></i>Ban</button>` : '<span class="text-muted">Protected</span>'}
          </td>
        </tr>
      `).join('');
      if (window.lucide) lucide.createIcons();
    };
    renderUsers();
    
    window.deleteUser = (idx) => {
      if (confirm('Ban this operative?')) {
        const users = readJsonStorage('nexus_users', []);
        const removed = users.splice(idx, 1)[0];
        localStorage.setItem('nexus_users', JSON.stringify(users));
        if (removed) logAuditEvent(`Operative banned (${removed.username})`, 'Warn');
        renderUsers();
      }
    };
  }

  // Analytics
  const analyticsPlayed = document.getElementById('analytics-played');
  if (analyticsPlayed) {
    let played = 0, backlog = 0, upcoming = 0;
    const genres = {}, platforms = {};

    games.forEach(g => {
      if (g.status === 'played') played++;
      if (g.status === 'backlog') backlog++;
      if (g.status === 'upcoming') upcoming++;
      if (g.genre) genres[g.genre] = (genres[g.genre] || 0) + 1;
      if (g.platform) platforms[g.platform] = (platforms[g.platform] || 0) + 1;
    });

    analyticsPlayed.replaceChildren(played);
    document.getElementById('analytics-backlog')?.replaceChildren(backlog);
    document.getElementById('analytics-upcoming')?.replaceChildren(upcoming);

    const renderBars = (id, data, color) => {
      const el = document.getElementById(id);
      if (!el) return;
      const max = Math.max(...Object.values(data), 1);
      el.innerHTML = Object.entries(data).sort((a,b) => b[1]-a[1]).map(([k, v]) => `
        <div class="mb-3 animate-fade-up">
          <div class="d-flex justify-content-between mb-1"><span>${escapeHtml(k)}</span><span style="color:var(--${color})">${v}</span></div>
          <div style="background:var(--border-subtle); border-radius:4px; height:8px; overflow:hidden;">
            <div style="width:${(v/max)*100}%; height:100%; background:var(--${color}); border-radius:4px; transition:width 1s ease;"></div>
          </div>
        </div>
      `).join('');
    };

    renderBars('analytics-genres', genres, 'accent-cyan');
    renderBars('analytics-platforms', platforms, 'accent-purple');
  }

  // Feedback
  const feedbackTbody = document.getElementById('feedback-tbody');
  if (feedbackTbody) {
    const feedback = readJsonStorage('nexus_feedback', []);
    if (feedback.length > 0) {
      feedbackTbody.innerHTML = feedback.reverse().map((f, i) => `
        <tr class="animate-fade-up delay-${Math.min((i+1)*100, 500)}">
          <td class="text-cyan">${escapeHtml(f.name)}</td>
          <td>${escapeHtml(f.email)}</td>
          <td class="text-truncate" style="max-width:300px;" title="${escapeHtml(f.message)}">${escapeHtml(f.message)}</td>
          <td class="text-muted" style="font-size:0.8rem;">${escapeHtml(f.date)}</td>
        </tr>
      `).join('');
    }
  }

  // Audit Logs
  const logsTbody = document.getElementById('audit-logs-tbody');
  if (logsTbody) {
    const logs = readJsonStorage('nexus_logs', []);
    if (logs.length > 0) {
      logsTbody.innerHTML = logs.map(l => {
        const badgeClass = l.severity === 'Warn'
          ? 'bg-warning text-dark'
          : l.severity === 'Success'
            ? 'bg-success'
            : 'bg-info text-dark';
        return `
          <tr class="animate-fade-up">
            <td class="font-mono text-sm">${escapeHtml(l.timestamp)}</td>
            <td>${escapeHtml(l.event)}</td>
            <td><span class="badge ${badgeClass}">${escapeHtml(l.severity || 'Info')}</span></td>
          </tr>
        `;
      }).join('');
    }
  }

  // Settings
  const settingsForm = document.getElementById('settings-form');
  if (settingsForm) {
    const form = settingsForm;
    const sysNameEl = document.getElementById('settings-sys-name');
    const emailEl = document.getElementById('settings-admin-email');
    const settings = readJsonStorage('nexus_settings', { name: 'NEXUS' });
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (sysNameEl) sysNameEl.value = settings.name;
    if (emailEl) emailEl.value = settings.email || 'admin@nexus.local';

    const toggleErr = (el, invalid) => {
      const fb = el?.parentElement?.querySelector('.invalid-feedback');
      if (fb) {
        fb.classList.toggle('hidden', !invalid);
        fb.classList.toggle('block', invalid);
      }
      el?.setCustomValidity(invalid ? 'Invalid value' : '');
    };

    [sysNameEl, emailEl].forEach(el => {
      el?.addEventListener('input', () => toggleErr(el, false));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const sysVal = (sysNameEl?.value || '').trim();
      const mailVal = (emailEl?.value || '').trim();
      const badName = sysVal.length < 2;
      const badMail = !emailPattern.test(mailVal);

      toggleErr(sysNameEl, badName);
      toggleErr(emailEl, badMail);
      form.classList.add('was-validated');

      if (badName || badMail) {
        form.reportValidity();
        showToast('Please enter valid system parameters.', true);
        return;
      }

      localStorage.setItem('nexus_settings', JSON.stringify({
        name: sysVal,
        email: mailVal
      }));
      logAuditEvent(`System settings updated (${sysVal})`, 'Info');
      document.getElementById('settings-success').classList.remove('d-none');
      showToast('Configuration saved.');
    });
  }
};

// ==========================================
// Game Modals (Add / Edit / Delete)
// ==========================================
let bsGameModal = null;
let bsDeleteModal = null;

const resetForm = () => {
  const form = document.getElementById('game-form');
  if (form) {
    form.reset();
    form.classList.remove('was-validated');
    form.querySelectorAll('.invalid-feedback').forEach(fb => {
      fb.classList.add('hidden');
      fb.classList.remove('block');
    });
  }
  document.getElementById('game-id').value = '';
  document.getElementById('notes-char-count').textContent = '0';
  document.querySelectorAll('.star-radio').forEach(r => r.checked = false);
};

window.openAddModal = () => {
  resetForm();
  document.getElementById('modal-title-text').textContent = 'Add New Game';
  bsGameModal = bootstrap.Modal.getOrCreateInstance(document.getElementById('gameFormModal'));
  bsGameModal.show();
};

window.openEditModal = (id) => {
  const game = games.find(g => g.id === id);
  if (!game) return;
  resetForm();
  
  document.getElementById('modal-title-text').textContent = 'Edit Game';
  document.getElementById('game-id').value = game.id;
  document.getElementById('game-title').value = game.title;
  const platformSelect = document.getElementById('game-platform');
  platformSelect.value = game.platform || 'Other';
  if (!platformSelect.value) platformSelect.value = 'Other';
  const genreSelect = document.getElementById('game-genre');
  genreSelect.value = game.genre || 'Other';
  if (!genreSelect.value) genreSelect.value = 'Other';
  const statusSelect = document.getElementById('game-status');
  statusSelect.value = game.status || 'backlog';
  if (!statusSelect.value) statusSelect.value = 'backlog';
  document.getElementById('game-year').value = game.year || '';
  document.getElementById('game-hours').value = game.hours || '';
  document.getElementById('game-cover').value = game.cover || '';
  document.getElementById('game-notes').value = game.notes || '';
  document.getElementById('notes-char-count').textContent = (game.notes || '').length;

  if (game.rating) {
    const radio = document.getElementById(`star${game.rating}`);
    if (radio) radio.checked = true;
  }

  bsGameModal = bootstrap.Modal.getOrCreateInstance(document.getElementById('gameFormModal'));
  bsGameModal.show();
};

window.openDeleteConfirm = (id) => {
  pendingDeleteId = id;
  bsDeleteModal = bootstrap.Modal.getOrCreateInstance(document.getElementById('deleteConfirmModal'));
  bsDeleteModal.show();
};

document.getElementById('btn-save-game')?.addEventListener('click', () => {
  const form = document.getElementById('game-form');
  form.classList.add('was-validated');
  form.querySelectorAll('input[required], select[required]').forEach(el => {
    const fb = el.parentElement?.querySelector('.invalid-feedback');
    if (fb) {
      const invalid = !el.value || !el.value.trim();
      fb.classList.toggle('hidden', !invalid);
      fb.classList.toggle('block', invalid);
    }
  });
  if (!form.checkValidity()) return form.reportValidity();

  const id = document.getElementById('game-id').value;
  const ratingEl = document.querySelector('.star-radio:checked');
  
  const gameData = {
    title: document.getElementById('game-title').value.trim(),
    platform: document.getElementById('game-platform').value,
    genre: document.getElementById('game-genre').value,
    status: document.getElementById('game-status').value,
    year: document.getElementById('game-year').value || null,
    hours: document.getElementById('game-hours').value || null,
    cover: document.getElementById('game-cover').value.trim() || null,
    notes: document.getElementById('game-notes').value.trim() || null,
    rating: ratingEl ? parseInt(ratingEl.value, 10) : null
  };

  if (id) {
    const idx = games.findIndex(g => g.id === id);
    if (idx > -1) games[idx] = { ...games[idx], ...gameData };
    logAuditEvent(`Registry updated: ${gameData.title}`, 'Info');
    showToast('Game updated successfully.');
  } else {
    games.push({ id: generateId(), addedAt: new Date().toISOString(), ...gameData });
    logAuditEvent(`Registry entry added: ${gameData.title}`, 'Success');
    showToast('Game added to library.');
  }

  saveToStorage();
  bsGameModal?.hide();
  initAdminUI();
});

document.getElementById('btn-confirm-delete')?.addEventListener('click', () => {
  if (pendingDeleteId) {
    const target = games.find(g => g.id === pendingDeleteId);
    games = games.filter(g => g.id !== pendingDeleteId);
    saveToStorage();
    logAuditEvent(`Registry entry deleted: ${target?.title || pendingDeleteId}`, 'Warn');
    showToast('Game deleted.', true);
    pendingDeleteId = null;
    bsDeleteModal?.hide();
    initAdminUI();
  }
});

// Character Counter
document.getElementById('game-notes')?.addEventListener('input', (e) => {
  document.getElementById('notes-char-count').textContent = e.target.value.length;
});

// Logout Helper
window.logoutUser = (e) => {
  e?.preventDefault();
  localStorage.removeItem('nexus_session');
  window.location.href = 'login.html';
};

// ==========================================
// Initialization
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  games = loadFromStorage();

  const onReady = (toastMsg = '') => {
    ensureDemoData();
    initAdminUI();
    if (toastMsg) showToast(toastMsg);
  };

  if (games.length === 0) {
    fetchGamesFromXML(
      (parsed) => { games = parsed; onReady('Loaded XML seed data.'); },
      () => { games = getFallbackGames(); onReady(); }
    );
  } else {
    syncCoversWithXML();
    onReady();
  }
});
