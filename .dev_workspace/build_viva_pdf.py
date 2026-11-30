#!/usr/bin/env python3
"""
Builds a simplified, easy-to-memorize, mobile-vertical (4.4in x 8.8in)
dark-mode PDF viva cheat sheet using ReportLab.
"""
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT

PAGE_W = 4.4 * inch
PAGE_H = 8.8 * inch
MARGIN = 0.28 * inch

# Catppuccin Mocha Dark Mode
BG_BASE     = colors.HexColor('#1E1E2E')
BG_MANTLE   = colors.HexColor('#181825')
BORDER_SURF = colors.HexColor('#313244')
TEXT_MAIN   = colors.HexColor('#CDD6F4')
TEXT_MUTED  = colors.HexColor('#A6ADC8')
ACC_SAPPH   = colors.HexColor('#74C7EC')
ACC_MAUVE   = colors.HexColor('#CBA6F7')
ACC_GREEN   = colors.HexColor('#A6E3A1')
ACC_PEACH   = colors.HexColor('#FAB387')

def paint_dark_bg(canvas, doc):
    canvas.saveState()
    canvas.setFillColor(BG_BASE)
    canvas.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)
    canvas.setFillColor(TEXT_MUTED)
    canvas.setFont('Helvetica', 8)
    canvas.drawCentredString(PAGE_W / 2, 0.16 * inch, f"Nexus Easy Viva Sheet  •  Page {doc.page}")
    canvas.restoreState()

s_title = ParagraphStyle('Title', fontName='Helvetica-Bold', fontSize=17, leading=21, textColor=ACC_SAPPH, alignment=TA_CENTER)
s_sub   = ParagraphStyle('Sub',   fontName='Helvetica-Bold', fontSize=11, leading=14, textColor=ACC_MAUVE, alignment=TA_CENTER)
s_meta  = ParagraphStyle('Meta',  fontName='Helvetica',      fontSize=8.5, leading=12, textColor=TEXT_MUTED, alignment=TA_CENTER)

s_sec   = ParagraphStyle('Sec',   fontName='Helvetica-Bold', fontSize=12.5, leading=16, textColor=ACC_MAUVE, spaceBefore=6, spaceAfter=4)
s_card_title = ParagraphStyle('CardT', fontName='Helvetica-Bold', fontSize=10, leading=13, textColor=BG_MANTLE)
s_body  = ParagraphStyle('Body',  fontName='Helvetica', fontSize=9.8, leading=14, textColor=TEXT_MAIN, alignment=TA_LEFT)
s_qtitle = ParagraphStyle('QT', fontName='Helvetica-Bold', fontSize=9.8, leading=13, textColor=ACC_SAPPH)

def make_box(title_text, body_html, header_color, keep=True):
    w = PAGE_W - 2 * MARGIN
    hdr = Paragraph(title_text, s_card_title)
    bdy = Paragraph(body_html, s_body)
    tbl = Table([[hdr], [bdy]], colWidths=[w])
    tbl.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, 0), header_color),
        ('BACKGROUND', (0, 1), (0, 1), BG_MANTLE),
        ('BOX',        (0, 0), (-1, -1), 0.8, BORDER_SURF),
        ('LEFTPADDING',  (0, 0), (-1, -1), 7),
        ('RIGHTPADDING', (0, 0), (-1, -1), 7),
        ('TOPPADDING',   (0, 0), (0, 0), 4),
        ('BOTTOMPADDING',(0, 0), (0, 0), 4),
        ('TOPPADDING',   (0, 1), (0, 1), 6),
        ('BOTTOMPADDING',(0, 1), (0, 1), 6),
    ]))
    return KeepTogether([tbl, Spacer(1, 7)]) if keep else [tbl, Spacer(1, 7)]

def make_qa(question, answer, keep=True):
    w = PAGE_W - 2 * MARGIN
    q_p = Paragraph(f"Q: {question}", s_qtitle)
    a_p = Paragraph(answer, s_body)
    tbl = Table([[q_p], [a_p]], colWidths=[w])
    tbl.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), BG_MANTLE),
        ('BOX',        (0, 0), (-1, -1), 0.9, ACC_SAPPH),
        ('LINEBELOW',  (0, 0), (0, 0), 0.5, BORDER_SURF),
        ('LEFTPADDING',  (0, 0), (-1, -1), 7),
        ('RIGHTPADDING', (0, 0), (-1, -1), 7),
        ('TOPPADDING',   (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING',(0, 0), (-1, -1), 5),
    ]))
    return KeepTogether([tbl, Spacer(1, 7)]) if keep else [tbl, Spacer(1, 7)]

def c(txt):
    return f'<font name="Courier" color="#74C7EC">{txt}</font>'

def ch(txt):
    return f'<font name="Courier" color="#11111B">{txt}</font>'

story = [
    Paragraph("NEXUS GAME TRACKER", s_title),
    Spacer(1, 3),
    Paragraph("Easy Viva Cheat Sheet (Batch A)", s_sub),
    Spacer(1, 3),
    Paragraph("Jaswanth Tej Kuppam | 92500194032 | GR: 141305", s_meta),
    Spacer(1, 8),

    make_box(
        "Say This First (20-Second Intro)",
        f"&quot;Sir, my project is <b>Nexus Game Tracker</b>. Users can search games, track what they played, and admins can manage everything.<br/>"
        f"It has <b>14 responsive pages</b> (7 Client + 7 Admin) built with <b>HTML5, CSS3, Bootstrap 5, Vanilla JS, XML, and LocalStorage</b> — no backend.<br/>"
        f"Admin login: {c('NexBoss')} / {c('NexusLib1144')}.&quot;",
        ACC_SAPPH
    ),

    KeepTogether([
        Paragraph("1. Languages Used (Simple Words)", s_sec),
        make_box(
            "1) HTML5 (Markup Language — Structure)",
            f"<b>Type:</b> Structure / Markup language (HTML5, NOT HTML4).<br/>"
            f"<b>Why HTML5?</b> Gives clean tags like {c('&lt;nav&gt;')}, {c('&lt;main&gt;')}, {c('&lt;section&gt;')}, {c('&lt;footer&gt;')}, built-in email/search inputs, and drag-and-drop.",
            ACC_SAPPH, keep=False
        )[0],
    ]),
    Spacer(1, 7),

    make_box(
        "2) CSS3 + Static Tailwind Classes + Bootstrap 5",
        f"<b>Type:</b> Styling / Design language.<br/>"
        f"<b>• Normal CSS3 ({c('style.css')}):</b> Controls dark/light colors and card hover effects.<br/>"
        f"<b>• Tailwind-style classes:</b> Written inside {c('style.css')} so pages load fast without the heavy Tailwind CDN script.<br/>"
        f"<b>• Bootstrap 5:</b> Used only for pop-up modals, toast alerts, mobile menu, and admin tables so I didn't code them from scratch.",
        ACC_SAPPH
    ),

    make_box(
        "3) Vanilla JavaScript ES6+ (Scripting)",
        f"<b>Type:</b> Client-side programming language (plain JS, no React/jQuery).<br/>"
        f"<b>Why Vanilla JS?</b> Project rule is no frameworks, and plain JS is fast for buttons, forms, and API calls.",
        ACC_SAPPH
    ),

    make_box(
        "4) XML + JSON LocalStorage (Data)",
        f"<b>XML ({c('games.xml')}):</b> Holds 6 starter games, loaded once on first visit.<br/>"
        f"<b>JSON ({c('localStorage')}):</b> Saves games, users, and messages inside the browser so nothing resets on refresh without needing SQL/PHP.",
        ACC_SAPPH
    ),

    KeepTogether([
        Paragraph("2. Client Side — 7 Pages (What &amp; Why)", s_sec),
        make_box(
            f"1. {ch('index.html')} — Welcome Page",
            f"<b>Used:</b> HTML5, CSS3, Bootstrap Modal, JS.<br/>"
            f"<b>Why:</b> Simple entry screen with a pop-up asking the user to Log In or Skip to Catalog.",
            ACC_GREEN, keep=False
        )[0],
    ]),
    Spacer(1, 7),

    make_box(
        f"2. {ch('catalog.html')} — Main Storefront",
        f"<b>Used:</b> HTML5, CSS Grid + helper classes, JS {c('fetch()')} (RAWG API).<br/>"
        f"<b>Why:</b> Fetches live top-rated games from RAWG API and shows them in a responsive 1-to-4 column grid.",
        ACC_GREEN
    ),

    make_box(
        f"3. {ch('client_search.html')} — Search Page",
        f"<b>Used:</b> HTML5 search form, CSS Grid, JS {c('fetch()')} + URL params.<br/>"
        f"<b>Why:</b> Searches any game live from RAWG and keeps the search word in the URL ({c('?q=...')}) without reloading.",
        ACC_GREEN
    ),

    make_box(
        f"4. {ch('client_profile.html')} — User Profile",
        f"<b>Used:</b> HTML5, CSS Grid cards, JS + {c('localStorage')}.<br/>"
        f"<b>Why:</b> Automatically counts total games, hours played, and top genre from your saved library.",
        ACC_GREEN
    ),

    make_box(
        f"5. {ch('client_logbook.html')} — My Library (Kanban)",
        f"<b>Used:</b> HTML5 Drag &amp; Drop, CSS Flexbox/Grid, JS + {c('localStorage')}.<br/>"
        f"<b>Why:</b> Lets you drag game cards between <b>Played</b>, <b>Backlog</b>, and <b>Upcoming</b> and saves automatically.",
        ACC_GREEN
    ),

    make_box(
        f"6. {ch('client_contact.html')} — Contact Form",
        f"<b>Used:</b> HTML5 Form, CSS, JS Validation + {c('localStorage')}.<br/>"
        f"<b>Why:</b> Checks name, email format, and message length with JS before sending to Admin Inbox.",
        ACC_GREEN
    ),

    make_box(
        f"7. {ch('login.html')} — Login &amp; Sign Up",
        f"<b>Used:</b> HTML5 Forms, CSS, JS Validation + {c('localStorage')}.<br/>"
        f"<b>Why:</b> Checks username/passcode with JS, registers new users, and sends Admin to {c('admin.html')} or Users to {c('catalog.html')}.",
        ACC_GREEN
    ),

    KeepTogether([
        Paragraph("3. Admin Side — 7 Pages (What &amp; Why)", s_sec),
        make_box(
            f"8. {ch('admin.html')} — Admin Dashboard",
            f"<b>Used:</b> HTML5, CSS Grid, Bootstrap Modal, {c('admin.js')}.<br/>"
            f"<b>Why:</b> Shows quick counts (games, users, messages) + Add Game modal. Blocks non-admins from opening it.",
            ACC_PEACH, keep=False
        )[0],
    ]),
    Spacer(1, 7),

    make_box(
        f"9. {ch('admin_games.html')} — Manage Games",
        f"<b>Used:</b> HTML5 Table, Bootstrap Table + Modals, {c('admin.js')}.<br/>"
        f"<b>Why:</b> Clean table to Add, Edit, or Delete any game; syncs to Client pages immediately via {c('localStorage')}.",
        ACC_PEACH
    ),

    make_box(
        f"10. {ch('admin_users.html')} — Manage Users",
        f"<b>Used:</b> HTML5 Table, Bootstrap Badges, {c('admin.js')}.<br/>"
        f"<b>Why:</b> Lists all registered users and lets Admin ban normal users (while protecting the Admin account).",
        ACC_PEACH
    ),

    make_box(
        f"11. {ch('admin_analytics.html')} — Charts &amp; Stats",
        f"<b>Used:</b> Bootstrap Grid + Cards, JS + CSS width bars.<br/>"
        f"<b>Why:</b> Shows Played/Backlog/Upcoming counts and simple CSS progress bars for genres/platforms — no chart library needed.",
        ACC_PEACH
    ),

    make_box(
        f"12. {ch('admin_feedback.html')} — Support Inbox",
        f"<b>Used:</b> HTML5 Table, Bootstrap Table, JS + {c('localStorage')}.<br/>"
        f"<b>Why:</b> Shows messages sent from Client Contact page so Client and Admin share data through {c('localStorage')}.",
        ACC_PEACH
    ),

    make_box(
        f"13. {ch('admin_logs.html')} — Audit Logs",
        f"<b>Used:</b> HTML5 Table, Bootstrap Badges, JS + {c('localStorage')}.<br/>"
        f"<b>Why:</b> Automatically logs logins, failed logins, signups, and game edits with timestamps.",
        ACC_PEACH
    ),

    make_box(
        f"14. {ch('admin_settings.html')} — Settings",
        f"<b>Used:</b> HTML5 Form, JS Validation + {c('localStorage')}.<br/>"
        f"<b>Why:</b> Lets Admin update system name and email with JS validation before saving.",
        ACC_PEACH
    ),

    KeepTogether([
        Paragraph("4. Quick Answers to Sir's Tough Questions", s_sec),
        make_qa(
            "Why HTML5 instead of normal HTML?",
            f"&quot;HTML5 gives modern tags like {c('&lt;nav&gt;')}, {c('&lt;main&gt;')}, {c('&lt;section&gt;')}, email inputs, and drag-and-drop without extra code.&quot;",
            keep=False
        )[0],
    ]),
    Spacer(1, 7),

    make_qa(
        "Did you use normal CSS or Tailwind?",
        f"&quot;Mainly CSS3 in {c('style.css')} for themes and animations, plus pre-written Tailwind-style helper classes for speed, and Bootstrap 5 only for modals, toasts, and tables.&quot;"
    ),
    make_qa(
        f"Why {c('games.xml')} AND {c('localStorage')}?",
        f"&quot;{c('games.xml')} loads our 6 starter games via AJAX on the first visit, and {c('localStorage')} saves all user changes afterward.&quot;"
    ),
    make_qa(
        "How did you do JS Validation?",
        "&quot;On the Login, Sign Up, Contact, and Settings forms, JS checks empty fields, email format (regex), and minimum lengths, then shows red error messages.&quot;"
    ),
]

out_pdf = '/home/jazzu/CLLG/WT/Project_V1/Nexus_Viva_Guide_Mobile.pdf'
doc = SimpleDocTemplate(
    out_pdf,
    pagesize=(PAGE_W, PAGE_H),
    leftMargin=MARGIN,
    rightMargin=MARGIN,
    topMargin=MARGIN,
    bottomMargin=0.34 * inch,
    title='Nexus Game Tracker — Easy Mobile Viva Sheet',
    author='Jaswanth Tej Kuppam'
)
doc.build(story, onFirstPage=paint_dark_bg, onLaterPages=paint_dark_bg)
print("Built simplified PDF:", out_pdf)
