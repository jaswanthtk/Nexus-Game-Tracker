const path = require('path');
const PptxGenJS = require('./node_modules/pptxgenjs');

const prs = new PptxGenJS();
prs.defineLayout({ name: 'UNI_4x3', width: 10.0, height: 7.5 });
prs.layout = 'UNI_4x3';
prs.title = 'Nexus Game Tracker — Wireframe Document';
prs.author = 'Jaswanth Tej Kuppam';

const C = {
  black: '000000',
  dark: '111827',
  muted: '4B5563',
  grayLn: '6B7280',
  lightBg: 'F3F4F6',
  midBg: 'E5E7EB',
  skel: 'D1D5DB',
  white: 'FFFFFF',
};

const FONT_BODY = 'Calibri';
const FONT_HEAD = 'Cambria';

function addUniFrame(slide) {
  slide.background = { color: C.white };
  // Outer border rectangle matching university template
  slide.addShape(prs.ShapeType.rect, {
    x: 0.25, y: 0.22, w: 9.50, h: 7.06,
    fill: { type: 'none' },
    line: { color: C.black, width: 1.5 },
  });
  // Left header
  slide.addText([
    { text: 'FACULTY OF ENGINEERING AND TECHNOLOGY\n', options: { fontSize: 10, bold: true, fontFace: FONT_BODY, color: C.black } },
    { text: 'DEPARTMENT OF BIOINFORMATICS', options: { fontSize: 10, bold: true, fontFace: FONT_BODY, color: C.black } },
  ], { x: 0.42, y: 0.30, w: 4.50, h: 0.48, align: 'left', valign: 'top', margin: 0.02 });
  // Right header
  slide.addText([
    { text: 'ENROLMENT NO: 92500194032\n', options: { fontSize: 10, bold: true, fontFace: FONT_BODY, color: C.black } },
    { text: 'NAME: KUPPAM JASWANTH TEJ', options: { fontSize: 10, bold: true, fontFace: FONT_BODY, color: C.black } },
  ], { x: 5.55, y: 0.30, w: 4.03, h: 0.48, align: 'right', valign: 'top', margin: 0.02 });
}

function addPageTitle(slide, num, title, sideLabel) {
  slide.addText([
    { text: `${num}.  ${title}  `, options: { fontSize: 14, bold: true, fontFace: FONT_HEAD, color: C.black } },
    { text: sideLabel, options: { fontSize: 11, bold: false, fontFace: FONT_HEAD, color: C.muted } },
  ], { x: 0.42, y: 0.84, w: 9.10, h: 0.36, align: 'left', valign: 'middle', margin: 0 });
}

function addBrowserFrame(slide, urlText, footerText = 'NEXUS GAME TRACKER Ver 3.2') {
  // Main browser canvas
  slide.addShape(prs.ShapeType.rect, {
    x: 0.55, y: 1.24, w: 8.90, h: 5.78,
    fill: { color: C.white },
    line: { color: C.black, width: 1.0 },
  });
  // Top chrome bar
  slide.addShape(prs.ShapeType.rect, {
    x: 0.55, y: 1.24, w: 8.90, h: 0.28,
    fill: { color: C.lightBg },
    line: { color: C.black, width: 1.0 },
  });
  // Traffic light dots
  [0.68, 0.80, 0.92].forEach((dx) => {
    slide.addShape(prs.ShapeType.ellipse, {
      x: dx, y: 1.34, w: 0.08, h: 0.08,
      fill: { color: C.white },
      line: { color: C.grayLn, width: 0.75 },
    });
  });
  // URL bar
  slide.addShape(prs.ShapeType.roundRect, {
    x: 1.15, y: 1.29, w: 8.15, h: 0.18,
    fill: { color: C.white },
    line: { color: C.grayLn, width: 0.75 },
    rectRadius: 0.3,
  });
  slide.addText(urlText, {
    x: 1.25, y: 1.29, w: 7.95, h: 0.18,
    fontSize: 7.5, fontFace: FONT_BODY, color: C.muted, align: 'left', valign: 'middle', margin: 0,
  });
  // Footer bar inside browser
  slide.addShape(prs.ShapeType.rect, {
    x: 0.55, y: 6.72, w: 8.90, h: 0.30,
    fill: { color: C.lightBg },
    line: { color: C.black, width: 0.75 },
  });
  slide.addText(footerText, {
    x: 0.55, y: 6.72, w: 8.90, h: 0.30,
    fontSize: 8.5, bold: true, fontFace: FONT_BODY, color: C.muted, align: 'center', valign: 'middle', margin: 0,
  });
}

function addClientNavbar(slide, activeItem) {
  slide.addShape(prs.ShapeType.rect, {
    x: 0.55, y: 1.52, w: 8.90, h: 0.40,
    fill: { color: C.white },
    line: { color: C.black, width: 0.9 },
  });
  slide.addShape(prs.ShapeType.rect, {
    x: 0.72, y: 1.60, w: 0.88, h: 0.24,
    fill: { color: C.white },
    line: { color: C.black, width: 1.0 },
  });
  slide.addText('NEXUS', {
    x: 0.72, y: 1.60, w: 0.88, h: 0.24,
    fontSize: 8.5, bold: true, fontFace: FONT_BODY, color: C.black, align: 'center', valign: 'middle', margin: 0,
  });

  const navItems = ['Catalog', 'Game Search', 'Profile', 'Library', 'Contact'];
  let nx = 4.45;
  navItems.forEach((item) => {
    const w = item.length * 0.075 + 0.22;
    const isAct = item === activeItem;
    slide.addText(item, {
      x: nx, y: 1.60, w, h: 0.24,
      fontSize: 8.5, bold: isAct, underline: isAct, fontFace: FONT_BODY,
      color: isAct ? C.black : C.muted, align: 'center', valign: 'middle', margin: 0,
    });
    nx += w + 0.04;
  });

  // Login pill + Theme box
  slide.addShape(prs.ShapeType.rect, {
    x: 8.35, y: 1.60, w: 0.65, h: 0.24,
    fill: { color: activeItem === 'Login' ? C.dark : C.white },
    line: { color: C.black, width: 0.9 },
  });
  slide.addText('Login', {
    x: 8.35, y: 1.60, w: 0.65, h: 0.24,
    fontSize: 8, bold: true, fontFace: FONT_BODY,
    color: activeItem === 'Login' ? C.white : C.black, align: 'center', valign: 'middle', margin: 0,
  });
  slide.addShape(prs.ShapeType.rect, {
    x: 9.06, y: 1.60, w: 0.24, h: 0.24,
    fill: { color: C.lightBg },
    line: { color: C.black, width: 0.75 },
  });
  slide.addText('☾', {
    x: 9.06, y: 1.60, w: 0.24, h: 0.24,
    fontSize: 8, fontFace: FONT_BODY, color: C.black, align: 'center', valign: 'middle', margin: 0,
  });
}

function addAdminNavbar(slide, activeItem) {
  slide.addShape(prs.ShapeType.rect, {
    x: 0.55, y: 1.52, w: 8.90, h: 0.40,
    fill: { color: C.white },
    line: { color: C.black, width: 0.9 },
  });
  slide.addShape(prs.ShapeType.rect, {
    x: 0.70, y: 1.60, w: 1.15, h: 0.24,
    fill: { color: C.dark },
    line: { color: C.dark, width: 1.0 },
  });
  slide.addText('NEXUS ADMIN', {
    x: 0.70, y: 1.60, w: 1.15, h: 0.24,
    fontSize: 7.5, bold: true, fontFace: FONT_BODY, color: C.white, align: 'center', valign: 'middle', margin: 0,
  });

  const navItems = ['Dashboard', 'Games', 'Users', 'Analytics', 'Inbox', 'Logs', 'Settings'];
  let nx = 2.00;
  navItems.forEach((item) => {
    const w = item.length * 0.068 + 0.20;
    const isAct = item === activeItem;
    slide.addText(item, {
      x: nx, y: 1.60, w, h: 0.24,
      fontSize: 8, bold: isAct, underline: isAct, fontFace: FONT_BODY,
      color: isAct ? C.black : C.muted, align: 'center', valign: 'middle', margin: 0,
    });
    nx += w + 0.03;
  });

  slide.addShape(prs.ShapeType.rect, {
    x: 7.75, y: 1.60, w: 0.72, h: 0.24,
    fill: { color: C.white },
    line: { color: C.black, width: 0.75 },
  });
  slide.addText('View Site', {
    x: 7.75, y: 1.60, w: 0.72, h: 0.24,
    fontSize: 7.5, fontFace: FONT_BODY, color: C.black, align: 'center', valign: 'middle', margin: 0,
  });
  slide.addShape(prs.ShapeType.rect, {
    x: 8.53, y: 1.60, w: 0.56, h: 0.24,
    fill: { color: C.lightBg },
    line: { color: C.black, width: 0.75 },
  });
  slide.addText('Logout', {
    x: 8.53, y: 1.60, w: 0.56, h: 0.24,
    fontSize: 7.5, bold: true, fontFace: FONT_BODY, color: C.black, align: 'center', valign: 'middle', margin: 0,
  });
  slide.addShape(prs.ShapeType.rect, {
    x: 9.14, y: 1.60, w: 0.22, h: 0.24,
    fill: { color: C.lightBg },
    line: { color: C.black, width: 0.75 },
  });
  slide.addText('☾', {
    x: 9.14, y: 1.60, w: 0.22, h: 0.24,
    fontSize: 7.5, fontFace: FONT_BODY, color: C.black, align: 'center', valign: 'middle', margin: 0,
  });
}

function addImgBox(slide, x, y, w, h, label = '▲') {
  slide.addShape(prs.ShapeType.rect, {
    x, y, w, h,
    fill: { color: C.lightBg },
    line: { color: C.grayLn, width: 0.75, dashType: 'dash' },
  });
  slide.addText(label, {
    x, y, w, h,
    fontSize: 10, fontFace: FONT_BODY, color: C.grayLn, align: 'center', valign: 'middle', margin: 0,
  });
}

function addSkelBar(slide, x, y, w, h = 0.08) {
  slide.addShape(prs.ShapeType.rect, {
    x, y, w, h,
    fill: { color: C.skel },
    line: { type: 'none' },
  });
}

function addBtn(slide, x, y, w, h, label, primary = true) {
  slide.addShape(prs.ShapeType.rect, {
    x, y, w, h,
    fill: { color: primary ? C.dark : C.white },
    line: { color: C.black, width: 0.9 },
  });
  slide.addText(label, {
    x, y, w, h,
    fontSize: 8.5, bold: true, fontFace: FONT_BODY,
    color: primary ? C.white : C.black, align: 'center', valign: 'middle', margin: 0,
  });
}

function addInputBox(slide, x, y, w, h, placeholder) {
  slide.addShape(prs.ShapeType.rect, {
    x, y, w, h,
    fill: { color: C.white },
    line: { color: C.grayLn, width: 0.85 },
  });
  slide.addText(placeholder, {
    x: x + 0.08, y, w: w - 0.16, h,
    fontSize: 8.5, fontFace: FONT_BODY, color: C.muted, align: 'left', valign: 'middle', margin: 0,
  });
}

// ======================================================
// SLIDE 1: COVER
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  s.addImage({
    path: path.join(__dirname, 'marwadi_logo.png'),
    x: 3.55, y: 1.15, w: 2.90, h: 0.96,
  });
  s.addText('WEB TECHNOLOGY', {
    x: 0.80, y: 2.38, w: 8.40, h: 0.60,
    fontSize: 32, bold: true, fontFace: FONT_HEAD, color: C.black, align: 'center',
  });
  s.addText('NEXUS — GAME TRACKER', {
    x: 0.80, y: 3.06, w: 8.40, h: 0.40,
    fontSize: 18, bold: true, fontFace: FONT_HEAD, color: C.black, align: 'center',
  });
  s.addText('WIREFRAME DOCUMENT', {
    x: 0.80, y: 3.52, w: 8.40, h: 0.36,
    fontSize: 15, bold: true, fontFace: FONT_BODY, color: C.muted, align: 'center',
  });

  const rows = [
    [
      { text: 'NAME:', options: { bold: true, fontFace: FONT_HEAD, fontSize: 13, align: 'center', valign: 'middle' } },
      { text: 'Jaswanth Tej Kuppam', options: { fontFace: FONT_HEAD, fontSize: 13, align: 'center', valign: 'middle' } },
    ],
    [
      { text: 'ENROLMENT NUMBER:', options: { bold: true, fontFace: FONT_HEAD, fontSize: 13, align: 'center', valign: 'middle' } },
      { text: '92500194032', options: { fontFace: FONT_HEAD, fontSize: 13, align: 'center', valign: 'middle' } },
    ],
    [
      { text: 'GR NO:', options: { bold: true, fontFace: FONT_HEAD, fontSize: 13, align: 'center', valign: 'middle' } },
      { text: '141305', options: { fontFace: FONT_HEAD, fontSize: 13, align: 'center', valign: 'middle' } },
    ],
  ];
  s.addTable(rows, {
    x: 0.85, y: 4.25, w: 8.30, h: 2.10,
    colW: [4.15, 4.15],
    rowH: [0.70, 0.70, 0.70],
    border: { pt: 1, color: C.black },
    fill: { color: C.white },
  });
}

// ======================================================
// SLIDE 2: CONTENTS
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  s.addText('CONTENTS', {
    x: 0.65, y: 1.12, w: 8.70, h: 0.45,
    fontSize: 22, bold: true, fontFace: FONT_HEAD, color: C.black,
  });

  // Client Box
  s.addShape(prs.ShapeType.rect, {
    x: 0.65, y: 1.72, w: 4.20, h: 3.85,
    fill: { color: C.white }, line: { color: C.black, width: 1.0 },
  });
  s.addShape(prs.ShapeType.rect, {
    x: 0.65, y: 1.72, w: 4.20, h: 0.42,
    fill: { color: C.lightBg }, line: { color: C.black, width: 1.0 },
  });
  s.addText('Client Side (Public) — 7 Pages', {
    x: 0.80, y: 1.72, w: 3.90, h: 0.42,
    fontSize: 13, bold: true, fontFace: FONT_HEAD, color: C.black, valign: 'middle',
  });
  s.addText(
    '1)  Welcome / Landing (index.html)\n' +
    '2)  Catalog Storefront (catalog.html)\n' +
    '3)  Game Search (client_search.html)\n' +
    '4)  User Profile (client_profile.html)\n' +
    '5)  Library / Kanban (client_logbook.html)\n' +
    '6)  Contact / Support (client_contact.html)\n' +
    '7)  Login & Register (login.html)',
    { x: 0.82, y: 2.28, w: 3.90, h: 3.10, fontSize: 11.5, fontFace: FONT_HEAD, color: C.black, lineSpacingMultiple: 1.45 }
  );

  // Admin Box
  s.addShape(prs.ShapeType.rect, {
    x: 5.15, y: 1.72, w: 4.20, h: 3.85,
    fill: { color: C.white }, line: { color: C.black, width: 1.0 },
  });
  s.addShape(prs.ShapeType.rect, {
    x: 5.15, y: 1.72, w: 4.20, h: 0.42,
    fill: { color: C.lightBg }, line: { color: C.black, width: 1.0 },
  });
  s.addText('Admin Side (Private) — 7 Pages', {
    x: 5.30, y: 1.72, w: 3.90, h: 0.42,
    fontSize: 13, bold: true, fontFace: FONT_HEAD, color: C.black, valign: 'middle',
  });
  s.addText(
    '8)  Command Dashboard (admin.html)\n' +
    '9)  Manage Games (admin_games.html)\n' +
    '10) User Moderation (admin_users.html)\n' +
    '11) Analytics (admin_analytics.html)\n' +
    '12) Support Inbox (admin_feedback.html)\n' +
    '13) System Audit Logs (admin_logs.html)\n' +
    '14) Site Settings (admin_settings.html)',
    { x: 5.32, y: 2.28, w: 3.90, h: 3.10, fontSize: 11.5, fontFace: FONT_HEAD, color: C.black, lineSpacingMultiple: 1.45 }
  );

  // Architecture Footer Strip
  s.addShape(prs.ShapeType.rect, {
    x: 0.65, y: 5.82, w: 8.70, h: 0.72,
    fill: { color: C.lightBg }, line: { color: C.black, width: 0.9 },
  });
  s.addText(
    'Total Screens: 14 Responsive Pages  |  Data Persistence: XML Seed (games.xml) + LocalStorage\n' +
    'External API: RAWG Video Games Database  |  JS Validation: Login, Signup, Contact, Settings, CRUD Modal',
    { x: 0.80, y: 5.86, w: 8.40, h: 0.64, fontSize: 10, fontFace: FONT_BODY, color: C.muted, align: 'center', valign: 'middle', lineSpacingMultiple: 1.3 }
  );
}

// ======================================================
// SLIDE 3: 1. WELCOME / LANDING (index.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 1, 'WELCOME / LANDING', 'CLIENT SIDE (PUBLIC)');
  addBrowserFrame(s, 'nexus-tracker.local/index.html');

  // Centered hero area
  addImgBox(s, 4.65, 2.00, 0.70, 0.70, '⬡\n[ICON]');
  s.addText('N  E  X  U  S', {
    x: 2.00, y: 2.86, w: 6.00, h: 0.65,
    fontSize: 32, bold: true, fontFace: FONT_HEAD, color: C.black, align: 'center',
  });
  addSkelBar(s, 2.75, 3.64, 4.50, 0.10);
  addSkelBar(s, 3.25, 3.84, 3.50, 0.10);
  addBtn(s, 4.10, 4.16, 1.80, 0.40, 'INITIATE UPLINK', true);

  // Welcome Modal Callout
  s.addShape(prs.ShapeType.rect, {
    x: 6.35, y: 4.55, w: 2.85, h: 1.95,
    fill: { color: C.white }, line: { color: C.black, width: 1.0, dashType: 'dash' },
  });
  s.addShape(prs.ShapeType.rect, {
    x: 6.35, y: 4.55, w: 2.85, h: 0.34,
    fill: { color: C.lightBg }, line: { color: C.black, width: 0.8 },
  });
  s.addText('Modal: Uplink Established', {
    x: 6.45, y: 4.55, w: 2.40, h: 0.34,
    fontSize: 8.5, bold: true, fontFace: FONT_BODY, color: C.black, valign: 'middle',
  });
  s.addText('×', {
    x: 8.92, y: 4.55, w: 0.24, h: 0.34,
    fontSize: 10, bold: true, fontFace: FONT_BODY, color: C.black, align: 'center', valign: 'middle',
  });
  addSkelBar(s, 6.55, 5.04, 2.45, 0.08);
  addSkelBar(s, 6.75, 5.20, 2.05, 0.08);
  addBtn(s, 6.60, 5.44, 2.35, 0.34, 'Create Account / Login', true);
  addBtn(s, 6.60, 5.88, 2.35, 0.34, 'Skip for Now (Catalog)', false);
}

// ======================================================
// SLIDE 4: 2. CATALOG STOREFRONT (catalog.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 2, 'CATALOG STOREFRONT', 'CLIENT SIDE (PUBLIC)');
  addBrowserFrame(s, 'nexus-tracker.local/catalog.html');
  addClientNavbar(s, 'Catalog');

  // Search Bar
  addInputBox(s, 2.50, 2.08, 5.00, 0.32, '🔍  Search the Nexus database...');

  // Daily Showcase Hero Banner
  s.addShape(prs.ShapeType.rect, {
    x: 0.85, y: 2.52, w: 8.30, h: 1.55,
    fill: { color: C.lightBg }, line: { color: C.black, width: 1.0 },
  });
  addImgBox(s, 5.80, 2.66, 3.15, 1.26, '▲\n[Featured Game Banner]');
  s.addShape(prs.ShapeType.rect, {
    x: 1.08, y: 2.68, w: 1.25, h: 0.22,
    fill: { color: C.white }, line: { color: C.black, width: 0.75 },
  });
  s.addText('★ DAILY SHOWCASE', {
    x: 1.08, y: 2.68, w: 1.25, h: 0.22,
    fontSize: 7, bold: true, fontFace: FONT_BODY, color: C.black, align: 'center', valign: 'middle', margin: 0,
  });
  s.addText('[Featured Game Title]', {
    x: 1.08, y: 2.96, w: 4.40, h: 0.34,
    fontSize: 15, bold: true, fontFace: FONT_HEAD, color: C.black,
  });
  s.addText('Released: 2024  |  Metacritic: 95', {
    x: 1.08, y: 3.30, w: 4.20, h: 0.22,
    fontSize: 9, fontFace: FONT_BODY, color: C.muted,
  });
  addBtn(s, 1.08, 3.60, 1.45, 0.32, '+ Add to Library', true);

  // Curated Selection Grid
  s.addText('CURATED SELECTION (RAWG API)', {
    x: 0.85, y: 4.18, w: 4.00, h: 0.24,
    fontSize: 10, bold: true, fontFace: FONT_BODY, color: C.black,
  });
  for (let i = 0; i < 4; i++) {
    const cx = 0.85 + i * 2.11;
    s.addShape(prs.ShapeType.rect, {
      x: cx, y: 4.46, w: 1.96, h: 2.12,
      fill: { color: C.white }, line: { color: C.black, width: 0.9 },
    });
    addImgBox(s, cx + 0.10, 4.56, 1.76, 0.90, '▲\n[Cover]');
    s.addText(`[Game Title ${i + 1}]`, {
      x: cx + 0.10, y: 5.52, w: 1.76, h: 0.24,
      fontSize: 9, bold: true, fontFace: FONT_BODY, color: C.black,
    });
    s.addText('PC • Action', {
      x: cx + 0.10, y: 5.74, w: 1.76, h: 0.20,
      fontSize: 7.5, fontFace: FONT_BODY, color: C.muted,
    });
    s.addText('★ 4.6/5          2023', {
      x: cx + 0.10, y: 5.94, w: 1.76, h: 0.20,
      fontSize: 7.5, fontFace: FONT_BODY, color: C.black,
    });
    addBtn(s, cx + 0.10, 6.18, 1.76, 0.30, '+ Add to Library', false);
  }
}

// ======================================================
// SLIDE 5: 3. GAME SEARCH (client_search.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 3, 'GAME SEARCH', 'CLIENT SIDE (PUBLIC)');
  addBrowserFrame(s, 'nexus-tracker.local/client_search.html');
  addClientNavbar(s, 'Game Search');

  s.addText('GLOBAL QUERY ENGINE', {
    x: 1.50, y: 2.08, w: 7.00, h: 0.38,
    fontSize: 18, bold: true, fontFace: FONT_HEAD, color: C.black, align: 'center',
  });
  s.addText('Tap into the RAWG API to retrieve precise game telemetry.', {
    x: 1.50, y: 2.46, w: 7.00, h: 0.22,
    fontSize: 9.5, fontFace: FONT_BODY, color: C.muted, align: 'center',
  });

  // Search Input + Button
  addInputBox(s, 1.75, 2.80, 5.20, 0.38, 'Enter game title...');
  addBtn(s, 6.95, 2.80, 1.30, 0.38, 'SEARCH', true);

  s.addText('Query Results', {
    x: 0.85, y: 3.36, w: 3.00, h: 0.26,
    fontSize: 11, bold: true, fontFace: FONT_HEAD, color: C.black,
  });

  for (let i = 0; i < 4; i++) {
    const cx = 0.85 + i * 2.11;
    s.addShape(prs.ShapeType.rect, {
      x: cx, y: 3.70, w: 1.96, h: 2.75,
      fill: { color: C.white }, line: { color: C.black, width: 0.9 },
    });
    addImgBox(s, cx + 0.12, 3.82, 1.72, 1.25, '▲\n[Game Cover]');
    s.addText(`[Search Result ${i + 1}]`, {
      x: cx + 0.12, y: 5.15, w: 1.72, h: 0.24,
      fontSize: 9, bold: true, fontFace: FONT_BODY, color: C.black,
    });
    s.addText('PC • RPG', {
      x: cx + 0.12, y: 5.40, w: 1.72, h: 0.20,
      fontSize: 8, fontFace: FONT_BODY, color: C.muted,
    });
    s.addText('★ 4.5/5          2022', {
      x: cx + 0.12, y: 5.64, w: 1.72, h: 0.22,
      fontSize: 8, fontFace: FONT_BODY, color: C.black,
    });
    addBtn(s, cx + 0.12, 5.96, 1.72, 0.34, '+ Add to Library', true);
  }
}

// ======================================================
// SLIDE 6: 4. USER PROFILE (client_profile.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 4, 'USER PROFILE', 'CLIENT SIDE (PUBLIC)');
  addBrowserFrame(s, 'nexus-tracker.local/client_profile.html');
  addClientNavbar(s, 'Profile');

  s.addText('Operative Profile', {
    x: 1.05, y: 2.12, w: 5.00, h: 0.40,
    fontSize: 18, bold: true, fontFace: FONT_HEAD, color: C.black,
  });

  // Main Profile Container
  s.addShape(prs.ShapeType.rect, {
    x: 1.05, y: 2.64, w: 7.90, h: 3.75,
    fill: { color: C.white }, line: { color: C.black, width: 1.0 },
  });

  // Avatar Circle
  s.addShape(prs.ShapeType.ellipse, {
    x: 1.45, y: 2.94, w: 1.15, h: 1.15,
    fill: { color: C.lightBg }, line: { color: C.black, width: 1.2 },
  });
  s.addText('J', {
    x: 1.45, y: 2.94, w: 1.15, h: 1.15,
    fontSize: 28, bold: true, fontFace: FONT_HEAD, color: C.black, align: 'center', valign: 'middle',
  });

  s.addText('Operative [Username]', {
    x: 2.85, y: 3.04, w: 4.50, h: 0.38,
    fontSize: 18, bold: true, fontFace: FONT_HEAD, color: C.black,
  });
  s.addShape(prs.ShapeType.rect, {
    x: 2.85, y: 3.52, w: 2.35, h: 0.30,
    fill: { color: C.lightBg }, line: { color: C.black, width: 0.75 },
  });
  s.addText('🛡 Clearance Level: Client', {
    x: 2.92, y: 3.52, w: 2.20, h: 0.30,
    fontSize: 8.5, bold: true, fontFace: FONT_BODY, color: C.black, align: 'center', valign: 'middle',
  });

  // 3 Stat Cards
  const stats = [
    ['TOTAL GAMES', '06', 'From LocalStorage'],
    ['HOURS LOGGED', '172h', 'Sum of played hours'],
    ['PRIMARY DESIGNATION', 'RPG', 'Most frequent genre'],
  ];
  stats.forEach(([lbl, val, sub], idx) => {
    const sx = 1.35 + idx * 2.50;
    s.addShape(prs.ShapeType.rect, {
      x: sx, y: 4.38, w: 2.28, h: 1.68,
      fill: { color: C.lightBg }, line: { color: C.black, width: 0.9 },
    });
    s.addShape(prs.ShapeType.rect, {
      x: sx, y: 4.38, w: 2.28, h: 0.08,
      fill: { color: C.dark }, line: { type: 'none' },
    });
    s.addText(lbl, {
      x: sx + 0.14, y: 4.56, w: 2.00, h: 0.24,
      fontSize: 8, bold: true, fontFace: FONT_BODY, color: C.muted,
    });
    s.addText(val, {
      x: sx + 0.14, y: 4.86, w: 2.00, h: 0.56,
      fontSize: 24, bold: true, fontFace: FONT_HEAD, color: C.black,
    });
    s.addText(sub, {
      x: sx + 0.14, y: 5.56, w: 2.00, h: 0.24,
      fontSize: 8, fontFace: FONT_BODY, color: C.muted,
    });
  });
}

// ======================================================
// SLIDE 7: 5. LIBRARY / KANBAN (client_logbook.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 5, 'LIBRARY / PERSONAL VAULT', 'CLIENT SIDE (PUBLIC)');
  addBrowserFrame(s, 'nexus-tracker.local/client_logbook.html');
  addClientNavbar(s, 'Library');

  s.addText('Personal Vault', {
    x: 0.85, y: 2.04, w: 4.00, h: 0.34,
    fontSize: 16, bold: true, fontFace: FONT_HEAD, color: C.black,
  });
  s.addText('Drag and drop to organize your ongoing gaming journey.', {
    x: 0.85, y: 2.38, w: 6.00, h: 0.22,
    fontSize: 9, fontFace: FONT_BODY, color: C.muted,
  });

  const lanes = [
    { name: '✓  Played', count: '2', cards: [['Elden Ring', 'PC • 5/5'], ['Hollow Knight', 'PC • 5/5']] },
    { name: '⏱  Backlog', count: '2', cards: [['Cyberpunk 2077', 'PS5 • 4/5'], ['Hades II', 'PC • NR']] },
    { name: '📅  Upcoming', count: '2', cards: [['GTA VI', 'PS5 • NR'], ['Fable (2025)', 'Xbox • NR']] },
  ];

  lanes.forEach((lane, i) => {
    const lx = 0.85 + i * 2.83;
    s.addShape(prs.ShapeType.rect, {
      x: lx, y: 2.70, w: 2.64, h: 3.88,
      fill: { color: C.white }, line: { color: C.black, width: 1.0 },
    });
    // Lane Header
    s.addText(lane.name, {
      x: lx + 0.12, y: 2.78, w: 1.90, h: 0.28,
      fontSize: 10.5, bold: true, fontFace: FONT_HEAD, color: C.black,
    });
    s.addShape(prs.ShapeType.roundRect, {
      x: lx + 2.18, y: 2.80, w: 0.34, h: 0.24,
      fill: { color: C.lightBg }, line: { color: C.black, width: 0.75 }, rectRadius: 0.5,
    });
    s.addText(lane.count, {
      x: lx + 2.18, y: 2.80, w: 0.34, h: 0.24,
      fontSize: 8.5, bold: true, fontFace: FONT_BODY, color: C.black, align: 'center', valign: 'middle', margin: 0,
    });
    s.addShape(prs.ShapeType.rect, {
      x: lx + 0.10, y: 3.12, w: 2.44, h: 0.01, fill: { color: C.black }, line: { color: C.black, width: 0.75 },
    });

    // Two Kanban Cards per Lane
    lane.cards.forEach(([title, meta], cIdx) => {
      const cy = 3.24 + cIdx * 1.32;
      s.addShape(prs.ShapeType.rect, {
        x: lx + 0.14, y: cy, w: 2.36, h: 1.20,
        fill: { color: C.white }, line: { color: C.black, width: 0.85 },
      });
      addImgBox(s, lx + 0.14, cy, 2.36, 0.58, '▲ [Cover]');
      s.addText(title, {
        x: lx + 0.22, y: cy + 0.62, w: 2.20, h: 0.22,
        fontSize: 8.5, bold: true, fontFace: FONT_BODY, color: C.black,
      });
      s.addText(meta, {
        x: lx + 0.22, y: cy + 0.86, w: 2.20, h: 0.20,
        fontSize: 7.5, fontFace: FONT_BODY, color: C.muted,
      });
    });

    // Drop zone indicator at bottom
    s.addShape(prs.ShapeType.rect, {
      x: lx + 0.14, y: 5.92, w: 2.36, h: 0.52,
      fill: { color: C.lightBg }, line: { color: C.grayLn, width: 0.75, dashType: 'dash' },
    });
    s.addText('↓ Drop a game here', {
      x: lx + 0.14, y: 5.92, w: 2.36, h: 0.52,
      fontSize: 8, fontFace: FONT_BODY, color: C.muted, align: 'center', valign: 'middle',
    });
  });
}

// ======================================================
// SLIDE 8: 6. CONTACT / SUPPORT (client_contact.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 6, 'CONTACT / SUPPORT', 'CLIENT SIDE (PUBLIC)');
  addBrowserFrame(s, 'nexus-tracker.local/client_contact.html');
  addClientNavbar(s, 'Contact');

  s.addText('Establish Uplink', {
    x: 2.00, y: 2.04, w: 6.00, h: 0.36,
    fontSize: 18, bold: true, fontFace: FONT_HEAD, color: C.black, align: 'center',
  });
  s.addText('Transmit feedback or support requests securely to Nexus Command.', {
    x: 2.00, y: 2.40, w: 6.00, h: 0.22,
    fontSize: 9, fontFace: FONT_BODY, color: C.muted, align: 'center',
  });

  s.addShape(prs.ShapeType.rect, {
    x: 2.35, y: 2.72, w: 5.30, h: 3.82,
    fill: { color: C.white }, line: { color: C.black, width: 1.0 },
  });

  s.addText('Operative ID *', { x: 2.65, y: 2.86, w: 4.70, h: 0.20, fontSize: 8.5, bold: true, fontFace: FONT_BODY, color: C.black });
  addInputBox(s, 2.65, 3.08, 4.70, 0.32, 'Your designated callsign (min 2 chars)');

  s.addText('Comms Channel (Email) *', { x: 2.65, y: 3.50, w: 4.70, h: 0.20, fontSize: 8.5, bold: true, fontFace: FONT_BODY, color: C.black });
  addInputBox(s, 2.65, 3.72, 4.70, 0.32, 'operative@nexus.local (JS regex validated)');

  s.addText('Transmission Data *', { x: 2.65, y: 4.14, w: 4.70, h: 0.20, fontSize: 8.5, bold: true, fontFace: FONT_BODY, color: C.black });
  addInputBox(s, 2.65, 4.36, 4.70, 0.90, 'Enter message payload (min 10 chars)...');

  addBtn(s, 2.65, 5.40, 4.70, 0.38, 'TRANSMIT PAYLOAD (JS VALIDATED)', true);

  s.addShape(prs.ShapeType.rect, {
    x: 2.65, y: 5.90, w: 4.70, h: 0.44,
    fill: { color: C.lightBg }, line: { color: C.grayLn, width: 0.75, dashType: 'dash' },
  });
  s.addText('✓  [Inline JS Validation Feedback / Success Confirmation Banner]', {
    x: 2.75, y: 5.90, w: 4.50, h: 0.44,
    fontSize: 8, fontFace: FONT_BODY, color: C.muted, align: 'center', valign: 'middle',
  });
}

// ======================================================
// SLIDE 9: 7. LOGIN & REGISTER (login.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 7, 'LOGIN & REGISTER', 'CLIENT SIDE (PUBLIC)');
  addBrowserFrame(s, 'nexus-tracker.local/login.html');
  addClientNavbar(s, 'Login');

  // Left: Login Card
  s.addShape(prs.ShapeType.rect, {
    x: 1.05, y: 2.28, w: 3.75, h: 3.92,
    fill: { color: C.white }, line: { color: C.black, width: 1.0 },
  });
  s.addText('Access Terminal (Login)', {
    x: 1.30, y: 2.48, w: 3.25, h: 0.34,
    fontSize: 13, bold: true, fontFace: FONT_HEAD, color: C.black,
  });
  s.addText('Username *', { x: 1.30, y: 2.94, w: 3.25, h: 0.20, fontSize: 8.5, bold: true, fontFace: FONT_BODY, color: C.black });
  addInputBox(s, 1.30, 3.16, 3.25, 0.34, '[Username]');
  s.addText('Passcode *', { x: 1.30, y: 3.64, w: 3.25, h: 0.20, fontSize: 8.5, bold: true, fontFace: FONT_BODY, color: C.black });
  addInputBox(s, 1.30, 3.86, 3.25, 0.34, '••••••••');
  s.addText('JS Validation: Min 2 char user, 4 char passcode', {
    x: 1.30, y: 4.28, w: 3.25, h: 0.24, fontSize: 7.5, italic: true, fontFace: FONT_BODY, color: C.muted,
  });
  addBtn(s, 1.30, 4.66, 3.25, 0.38, 'INITIALIZE LOGIN', true);

  // Right: Signup Card (Dashed)
  s.addShape(prs.ShapeType.rect, {
    x: 5.20, y: 2.28, w: 3.75, h: 3.92,
    fill: { color: C.white }, line: { color: C.black, width: 1.0, dashType: 'dash' },
  });
  s.addText('New Operative (Register)', {
    x: 5.45, y: 2.48, w: 3.25, h: 0.34,
    fontSize: 13, bold: true, fontFace: FONT_HEAD, color: C.black,
  });
  s.addText('Desired Username *', { x: 5.45, y: 2.94, w: 3.25, h: 0.20, fontSize: 8.5, bold: true, fontFace: FONT_BODY, color: C.black });
  addInputBox(s, 5.45, 3.16, 3.25, 0.34, '[Alphanumeric 3+ chars]');
  s.addText('Passcode *', { x: 5.45, y: 3.64, w: 3.25, h: 0.20, fontSize: 8.5, bold: true, fontFace: FONT_BODY, color: C.black });
  addInputBox(s, 5.45, 3.86, 3.25, 0.34, '[Min 4 characters]');
  s.addText('JS Validation: Regex check + duplicate guard', {
    x: 5.45, y: 4.28, w: 3.25, h: 0.24, fontSize: 7.5, italic: true, fontFace: FONT_BODY, color: C.muted,
  });
  addBtn(s, 5.45, 4.66, 3.25, 0.38, 'REGISTER IDENTITY', false);
}

// ======================================================
// SLIDE 10: 8. COMMAND DASHBOARD (admin.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 8, 'COMMAND DASHBOARD', 'ADMIN SIDE (PRIVATE)');
  addBrowserFrame(s, 'nexus-tracker.local/admin.html');
  addAdminNavbar(s, 'Dashboard');

  s.addText('Command Dashboard', {
    x: 0.85, y: 2.08, w: 4.50, h: 0.36,
    fontSize: 16, bold: true, fontFace: FONT_HEAD, color: C.black,
  });

  // 3 Metric Cards
  const kpis = [
    ['REGISTRY COUNT', '06'],
    ['ACTIVE OPERATIVES', '04'],
    ['TRANSMISSIONS', '03'],
  ];
  kpis.forEach(([lbl, val], idx) => {
    const kx = 0.85 + idx * 2.83;
    s.addShape(prs.ShapeType.rect, {
      x: kx, y: 2.54, w: 2.64, h: 1.05,
      fill: { color: C.white }, line: { color: C.black, width: 1.0 },
    });
    s.addShape(prs.ShapeType.rect, {
      x: kx, y: 2.54, w: 2.64, h: 0.06,
      fill: { color: C.dark }, line: { type: 'none' },
    });
    s.addText(lbl, { x: kx + 0.14, y: 2.66, w: 2.36, h: 0.22, fontSize: 8, bold: true, fontFace: FONT_BODY, color: C.muted });
    s.addText(val, { x: kx + 0.14, y: 2.92, w: 2.36, h: 0.46, fontSize: 22, bold: true, fontFace: FONT_HEAD, color: C.black });
  });

  // Library Overview Action Bar
  s.addShape(prs.ShapeType.rect, {
    x: 0.85, y: 3.74, w: 8.30, h: 0.86,
    fill: { color: C.lightBg }, line: { color: C.black, width: 0.9 },
  });
  s.addText('Library Overview', { x: 1.08, y: 3.84, w: 4.00, h: 0.28, fontSize: 12, bold: true, fontFace: FONT_HEAD, color: C.black });
  s.addText('Manage global database entries in LocalStorage.', { x: 1.08, y: 4.14, w: 4.50, h: 0.24, fontSize: 8.5, fontFace: FONT_BODY, color: C.muted });
  addBtn(s, 7.25, 3.96, 1.65, 0.40, '+ NEW ENTRY', true);

  // Modal Blueprint Preview
  s.addShape(prs.ShapeType.rect, {
    x: 0.85, y: 4.74, w: 8.30, h: 1.84,
    fill: { color: C.white }, line: { color: C.black, width: 0.9, dashType: 'dash' },
  });
  s.addText('Modal: Add / Edit Game Entry (#gameFormModal)', {
    x: 1.05, y: 4.82, w: 5.50, h: 0.24, fontSize: 9.5, bold: true, fontFace: FONT_HEAD, color: C.black,
  });
  addInputBox(s, 1.05, 5.14, 2.55, 0.28, 'Title *');
  addInputBox(s, 3.72, 5.14, 2.55, 0.28, 'Platform * (Dropdown)');
  addInputBox(s, 6.40, 5.14, 2.55, 0.28, 'Genre * (Dropdown)');
  addInputBox(s, 1.05, 5.52, 2.55, 0.28, 'Status (Played/Backlog/Upcoming)');
  addInputBox(s, 3.72, 5.52, 2.55, 0.28, 'Release Year / Hours');
  addInputBox(s, 6.40, 5.52, 2.55, 0.28, 'Cover Artwork URL');
  addInputBox(s, 1.05, 5.90, 5.22, 0.50, 'Notes & Logs (0/500 chars) + Rating 1★–5★');
  addBtn(s, 6.40, 5.98, 1.20, 0.34, 'Cancel', false);
  addBtn(s, 7.70, 5.98, 1.25, 0.34, 'Save Entry', true);
}

// ======================================================
// SLIDE 11: 9. MANAGE GAMES (admin_games.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 9, 'MANAGE GAMES', 'ADMIN SIDE (PRIVATE)');
  addBrowserFrame(s, 'nexus-tracker.local/admin_games.html');
  addAdminNavbar(s, 'Games');

  s.addText('Manage Registry', { x: 0.85, y: 2.08, w: 4.00, h: 0.34, fontSize: 16, bold: true, fontFace: FONT_HEAD, color: C.black });
  addBtn(s, 7.50, 2.08, 1.65, 0.34, '+ NEW ENTRY', true);

  const tbl = [
    ['Cover', 'Title', 'Platform', 'Genre', 'Status', 'Actions'].map((h) => ({
      text: h, options: { bold: true, fill: { color: C.lightBg }, fontFace: FONT_BODY, fontSize: 9, align: 'left', valign: 'middle' },
    })),
    ...([
      ['[IMG]', 'Elden Ring', 'PC', 'RPG', 'PLAYED', '[Edit]  [Del]'],
      ['[IMG]', 'Hollow Knight', 'PC', 'Action', 'PLAYED', '[Edit]  [Del]'],
      ['[IMG]', 'Cyberpunk 2077', 'PlayStation 5', 'RPG', 'BACKLOG', '[Edit]  [Del]'],
      ['[IMG]', 'Hades II', 'PC', 'Action', 'BACKLOG', '[Edit]  [Del]'],
      ['[IMG]', 'GTA VI', 'PlayStation 5', 'Action', 'UPCOMING', '[Edit]  [Del]'],
      ['[IMG]', 'Fable (2025)', 'Xbox Series X', 'RPG', 'UPCOMING', '[Edit]  [Del]'],
    ].map((r) => r.map((cell) => ({
      text: cell, options: { fontFace: FONT_BODY, fontSize: 8.5, valign: 'middle' },
    })))),
  ];

  s.addTable(tbl, {
    x: 0.85, y: 2.54, w: 8.30, h: 3.85,
    colW: [0.80, 2.25, 1.50, 1.10, 1.25, 1.40],
    rowH: [0.45, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55],
    border: { pt: 0.75, color: C.black },
    fill: { color: C.white },
  });
}

// ======================================================
// SLIDE 12: 10. USER MODERATION (admin_users.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 10, 'USER MODERATION', 'ADMIN SIDE (PRIVATE)');
  addBrowserFrame(s, 'nexus-tracker.local/admin_users.html');
  addAdminNavbar(s, 'Users');

  s.addText('Operative Roster', { x: 0.85, y: 2.08, w: 4.00, h: 0.34, fontSize: 16, bold: true, fontFace: FONT_HEAD, color: C.black });

  const tbl = [
    ['#', 'Operative', 'Clearance', 'Status', 'Actions'].map((h) => ({
      text: h, options: { bold: true, fill: { color: C.lightBg }, fontFace: FONT_BODY, fontSize: 9, valign: 'middle' },
    })),
    ...([
      ['1', 'NexBoss', '[Admin]', '● Active', 'Protected'],
      ['2', 'ItzJazzu', '[Operative]', '● Active', '[Ban]'],
      ['3', 'CyberSpectre', '[Operative]', '● Active', '[Ban]'],
      ['4', 'NeonValkyrie', '[Operative]', '● Active', '[Ban]'],
    ].map((r) => r.map((cell) => ({
      text: cell, options: { fontFace: FONT_BODY, fontSize: 9, valign: 'middle' },
    })))),
  ];

  s.addTable(tbl, {
    x: 0.85, y: 2.58, w: 8.30, h: 2.95,
    colW: [0.70, 2.50, 1.70, 1.70, 1.70],
    rowH: [0.48, 0.58, 0.58, 0.58, 0.58],
    border: { pt: 0.75, color: C.black },
    fill: { color: C.white },
  });
}

// ======================================================
// SLIDE 13: 11. TELEMETRY & ANALYTICS (admin_analytics.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 11, 'TELEMETRY & ANALYTICS', 'ADMIN SIDE (PRIVATE)');
  addBrowserFrame(s, 'nexus-tracker.local/admin_analytics.html');
  addAdminNavbar(s, 'Analytics');

  s.addText('Telemetry & Analytics', { x: 0.85, y: 2.06, w: 5.00, h: 0.34, fontSize: 16, bold: true, fontFace: FONT_HEAD, color: C.black });

  const statuses = [['Played', '02'], ['Backlog', '02'], ['Upcoming', '02']];
  statuses.forEach(([lbl, val], idx) => {
    const sx = 0.85 + idx * 2.83;
    s.addShape(prs.ShapeType.rect, {
      x: sx, y: 2.50, w: 2.64, h: 0.92,
      fill: { color: C.white }, line: { color: C.black, width: 0.9 },
    });
    s.addText(lbl, { x: sx + 0.14, y: 2.58, w: 2.36, h: 0.22, fontSize: 9, fontFace: FONT_BODY, color: C.muted });
    s.addText(val, { x: sx + 0.14, y: 2.84, w: 2.36, h: 0.44, fontSize: 20, bold: true, fontFace: FONT_HEAD, color: C.black });
  });

  // Two Bar Chart Panels
  const panels = [
    { title: 'Genre Distribution', bars: [['RPG', 0.85, '3'], ['Action', 0.85, '3'], ['Shooter', 0.30, '1']] },
    { title: 'Platform Breakdown', bars: [['PC', 0.85, '3'], ['PlayStation 5', 0.58, '2'], ['Xbox Series X', 0.30, '1']] },
  ];
  panels.forEach((p, idx) => {
    const px = 0.85 + idx * 4.25;
    s.addShape(prs.ShapeType.rect, {
      x: px, y: 3.60, w: 4.05, h: 2.88,
      fill: { color: C.white }, line: { color: C.black, width: 0.9 },
    });
    s.addText(p.title, { x: px + 0.18, y: 3.74, w: 3.69, h: 0.28, fontSize: 11, bold: true, fontFace: FONT_HEAD, color: C.black });
    p.bars.forEach(([name, pct, count], bIdx) => {
      const by = 4.20 + bIdx * 0.72;
      s.addText(`${name}                                                       ${count}`, {
        x: px + 0.18, y: by, w: 3.69, h: 0.22, fontSize: 8.5, fontFace: FONT_BODY, color: C.black,
      });
      s.addShape(prs.ShapeType.rect, {
        x: px + 0.18, y: by + 0.28, w: 3.69, h: 0.16,
        fill: { color: C.lightBg }, line: { color: C.grayLn, width: 0.5 },
      });
      s.addShape(prs.ShapeType.rect, {
        x: px + 0.18, y: by + 0.28, w: 3.69 * pct, h: 0.16,
        fill: { color: C.dark }, line: { type: 'none' },
      });
    });
  });
}

// ======================================================
// SLIDE 14: 12. SUPPORT INBOX (admin_feedback.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 12, 'SUPPORT INBOX', 'ADMIN SIDE (PRIVATE)');
  addBrowserFrame(s, 'nexus-tracker.local/admin_feedback.html');
  addAdminNavbar(s, 'Inbox');

  s.addText('Support Inbox', { x: 0.85, y: 2.08, w: 4.00, h: 0.34, fontSize: 16, bold: true, fontFace: FONT_HEAD, color: C.black });

  const tbl = [
    ['Operative', 'Channel', 'Transmission', 'Date'].map((h) => ({
      text: h, options: { bold: true, fill: { color: C.lightBg }, fontFace: FONT_BODY, fontSize: 9, valign: 'middle' },
    })),
    ...([
      ['ItzJazzu', 'jazzu@nexus.local', 'Uplink synchronization is optimal. Theme looks great.', '2026-08-28'],
      ['CyberSpectre', 'spectre@nexus.local', 'Requesting telemetry expansion for Elden Ring DLC.', '2026-08-27'],
      ['NeonValkyrie', 'valkyrie@nexus.local', 'Personal Vault drag-and-drop works smoothly.', '2026-08-26'],
    ].map((r) => r.map((cell) => ({
      text: cell, options: { fontFace: FONT_BODY, fontSize: 8.5, valign: 'middle' },
    })))),
  ];

  s.addTable(tbl, {
    x: 0.85, y: 2.58, w: 8.30, h: 2.65,
    colW: [1.45, 2.05, 3.60, 1.20],
    rowH: [0.46, 0.68, 0.68, 0.68],
    border: { pt: 0.75, color: C.black },
    fill: { color: C.white },
  });
}

// ======================================================
// SLIDE 15: 13. SYSTEM AUDIT LOGS (admin_logs.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 13, 'SYSTEM AUDIT LOGS', 'ADMIN SIDE (PRIVATE)');
  addBrowserFrame(s, 'nexus-tracker.local/admin_logs.html');
  addAdminNavbar(s, 'Logs');

  s.addText('System Audit Logs', { x: 0.85, y: 2.08, w: 4.00, h: 0.34, fontSize: 16, bold: true, fontFace: FONT_HEAD, color: C.black });

  const tbl = [
    ['Timestamp', 'Event', 'Severity'].map((h) => ({
      text: h, options: { bold: true, fill: { color: C.lightBg }, fontFace: FONT_BODY, fontSize: 9, valign: 'middle' },
    })),
    ...([
      ['2026-08-25 16:45:00', 'Admin Access Granted (NexBoss)', '[Info]'],
      ['2026-08-25 16:42:10', 'New Account Registered (ItzJazzu)', '[Success]'],
      ['2026-08-25 12:20:00', 'Failed Auth Attempt (Unknown ID)', '[Warn]'],
      ['2026-08-25 10:45:12', 'System Initialized', '[Info]'],
    ].map((r) => r.map((cell) => ({
      text: cell, options: { fontFace: FONT_BODY, fontSize: 9, valign: 'middle' },
    })))),
  ];

  s.addTable(tbl, {
    x: 0.85, y: 2.58, w: 8.30, h: 2.85,
    colW: [2.30, 4.50, 1.50],
    rowH: [0.46, 0.56, 0.56, 0.56, 0.56],
    border: { pt: 0.75, color: C.black },
    fill: { color: C.white },
  });
}

// ======================================================
// SLIDE 16: 14. SITE SETTINGS (admin_settings.html)
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  addPageTitle(s, 14, 'SITE SETTINGS', 'ADMIN SIDE (PRIVATE)');
  addBrowserFrame(s, 'nexus-tracker.local/admin_settings.html');
  addAdminNavbar(s, 'Settings');

  s.addText('System Parameters', { x: 0.85, y: 2.08, w: 4.50, h: 0.34, fontSize: 16, bold: true, fontFace: FONT_HEAD, color: C.black });

  s.addShape(prs.ShapeType.rect, {
    x: 0.85, y: 2.56, w: 8.30, h: 3.60,
    fill: { color: C.white }, line: { color: C.black, width: 1.0 },
  });

  s.addText('System Name *', { x: 1.15, y: 2.82, w: 5.00, h: 0.22, fontSize: 9, bold: true, fontFace: FONT_BODY, color: C.black });
  addInputBox(s, 1.15, 3.08, 5.20, 0.38, 'Nexus (min 2 characters)');

  s.addText('Admin Email *', { x: 1.15, y: 3.64, w: 5.00, h: 0.22, fontSize: 9, bold: true, fontFace: FONT_BODY, color: C.black });
  addInputBox(s, 1.15, 3.90, 5.20, 0.38, 'admin@nexus.local (JS email regex validated)');

  addBtn(s, 1.15, 4.52, 5.20, 0.42, 'SAVE CONFIGURATION', true);

  s.addShape(prs.ShapeType.rect, {
    x: 1.15, y: 5.14, w: 5.20, h: 0.44,
    fill: { color: C.lightBg }, line: { color: C.grayLn, width: 0.75, dashType: 'dash' },
  });
  s.addText('✓  Configuration saved / JS validation feedback banner', {
    x: 1.25, y: 5.14, w: 5.00, h: 0.44, fontSize: 8.5, fontFace: FONT_BODY, color: C.muted, align: 'center', valign: 'middle',
  });
}

// ======================================================
// SLIDE 17: RESOURCES USED
// ======================================================
{
  const s = prs.addSlide();
  addUniFrame(s);
  s.addText('RESOURCES USED TO DESIGN THE WIREFRAME', {
    x: 0.80, y: 2.55, w: 8.40, h: 0.50,
    fontSize: 20, bold: true, fontFace: FONT_BODY, color: C.black, align: 'center',
  });
  s.addText([
    { text: '➢  CANVA (WIREFRAME DESIGNING & LAYOUT)\n\n', options: { fontSize: 14, bold: true, fontFace: FONT_BODY, color: C.black } },
    { text: '➢  POWERPOINT (DOCUMENTATION & PRESENTATION)\n\n', options: { fontSize: 14, bold: true, fontFace: FONT_BODY, color: C.black } },
    { text: '➢  HTML5, CSS3 & JAVASCRIPT (WEB IMPLEMENTATION)', options: { fontSize: 14, bold: true, fontFace: FONT_BODY, color: C.black } },
  ], {
    x: 1.50, y: 3.35, w: 7.00, h: 1.80, align: 'center', valign: 'top',
  });
}

const outPath = path.join(__dirname, '..', 'Nexus_Wireframes.pptx');
prs.writeFile({ fileName: outPath }).then(() => {
  console.log('Generated:', outPath);
});
