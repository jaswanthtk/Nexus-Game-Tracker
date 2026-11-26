# Nexus — Game Tracker (Web Technology 01CE1306)

A responsive, client-side game library and backlog tracker built with **Vanilla HTML5, CSS3, JavaScript (ES6+), XML, and browser `localStorage`** — zero backend or build tools required.

## Pages (14 Responsive Pages)

### Client Portal (7 Pages)
- `index.html` — Welcome gateway and uplink modal
- `catalog.html` — Curated showcase & RAWG API discovery grid
- `client_search.html` — Global game query engine (RAWG API)
- `client_profile.html` — Operative profile with dynamic total games, playtime, and top genre
- `client_logbook.html` — Drag-and-drop Kanban vault (`Played`, `Backlog`, `Upcoming`)
- `client_contact.html` — Support & feedback form with JavaScript validation
- `login.html` — Authentication & new operative registration with JavaScript validation

### Admin Dashboard (7 Pages)
- `admin.html` — Command dashboard KPIs and quick entry modal
- `admin_games.html` — Full CRUD table (`Add`, `Edit`, `Delete`) synced via `localStorage`
- `admin_users.html` — Operative roster and moderation
- `admin_analytics.html` — Status metrics, genre distribution, and platform breakdown charts
- `admin_feedback.html` — Support inbox displaying client transmissions
- `admin_logs.html` — Dynamic system audit log stream
- `admin_settings.html` — System configuration with JavaScript validation

## Features
- **XML Auto-Seeding:** Loads initial catalog records from `games.xml` via `XMLHttpRequest` on first visit.
- **Dual Theme System:** Catppuccin Mocha (Dark) and Catppuccin Latte (Light) toggle persisted in `localStorage`.
- **JavaScript Form Validation:** Custom validation rules and inline error feedback on Login, Signup, Contact, Settings, and Game Entry forms.

## How to Run Locally
1. Clone or download the repository.
2. Start any static HTTP server (needed for `XMLHttpRequest` to read `games.xml`):
   ```bash
   python3 -m http.server 8000
   ```
3. Open `http://localhost:8000/index.html` in your browser.
4. **Demo Admin Login (`login.html`):** Username `NexBoss` / Passcode `NexusLib1144`.
