/* PLAY-THAI — shared UI kit: icon set, layout (header/footer), theme, modal, toast */
(function () {
  'use strict';
  var D = window.GV_DATA;
  var S = window.GV;

  /* ---------- Icon set (24×24, stroke) ---------- */
  var P = {
    menu: '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    play: '<path fill="currentColor" stroke="none" d="M8 5.3v13.4L19 12z"/>',
    heart: '<path d="M12 20s-7-4.4-9.2-8.6C1.2 8.3 3 5 6.4 5c2 0 3.4 1.1 4.3 2.4l1.3 1.8 1.3-1.8C14.2 6.1 15.6 5 17.6 5 21 5 22.8 8.3 21.2 11.4 19 15.6 12 20 12 20z"/>',
    'heart-filled': '<path fill="currentColor" stroke="none" d="M12 20s-7-4.4-9.2-8.6C1.2 8.3 3 5 6.4 5c2 0 3.4 1.1 4.3 2.4l1.3 1.8 1.3-1.8C14.2 6.1 15.6 5 17.6 5 21 5 22.8 8.3 21.2 11.4 19 15.6 12 20 12 20z"/>',
    share: '<circle cx="6" cy="12" r="2.4"/><circle cx="17" cy="6" r="2.4"/><circle cx="17" cy="18" r="2.4"/><path d="M8.2 10.9l6.6-3.7M8.2 13.1l6.6 3.7"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    star: '<path fill="currentColor" stroke="none" d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.3L12 17.1l-5.6 3 1.1-6.3L2.9 9.4l6.3-.9z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    'check-circle': '<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.3l2.6 2.6 5-5.2"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M2.8 19.5c.6-3.4 3.1-5.3 6.2-5.3s5.6 1.9 6.2 5.3"/><path d="M16 5.2a3 3 0 0 1 0 5.6M17.8 14.6c2 .6 3.3 2.2 3.7 4.6"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c.7-3.8 3.6-5.8 7.2-5.8s6.5 2 7.2 5.8"/>',
    gamepad: '<path d="M7 7h10a4.5 4.5 0 0 1 4.4 5.4l-.9 4.2a2.6 2.6 0 0 1-4.5 1.2L14.4 16H9.6L8 17.8a2.6 2.6 0 0 1-4.5-1.2l-.9-4.2A4.5 4.5 0 0 1 7 7z"/><path d="M8 10.5v3M6.5 12h3"/><circle cx="15.5" cy="11.3" r=".7" fill="currentColor"/><circle cx="17.6" cy="13" r=".7" fill="currentColor"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-4.6"/><path d="M8 7.5h8M8 11h5"/>',
    dashboard: '<rect x="3.5" y="3.5" width="7" height="8" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.5"/><rect x="13.5" y="11.5" width="7" height="9" rx="1.5"/><rect x="3.5" y="14.5" width="7" height="6" rx="1.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-3"/>',
    save: '<path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5a1.5 1.5 0 0 0 1.5 1.4h6a1.5 1.5 0 0 0 1.5-1.4l1-12.5M10 11v6M14 11v6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V8a1.5 1.5 0 0 1 1.5-1.5h5"/>',
    'arrow-right': '<path d="M4 12h16M14 6l6 6-6 6"/>',
    'arrow-left': '<path d="M20 12H4M10 6l-6 6 6 6"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.3 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.3-3.8-8.5S9.4 5.9 12 3.5z"/>',
    smartphone: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>',
    monitor: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.1 7.9-7.5 9.5-4.4-1.6-7.5-4.9-7.5-9.5V6z"/>',
    settings: '<path d="M4 7h8M16 7h4M4 17h4M12 17h8"/><circle cx="14" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
    chart: '<path d="M4 20h16"/><rect x="6" y="11" width="3" height="6" rx=".8"/><rect x="10.5" y="7" width="3" height="10" rx=".8"/><rect x="15" y="13" width="3" height="4" rx=".8"/>',
    folder: '<path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.2l2 2.2H19a1.5 1.5 0 0 1 1.5 1.5v8.3A1.5 1.5 0 0 1 19 19.5H5a1.5 1.5 0 0 1-1.5-1.5z"/>',
    image: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M21 15.5l-4.5-4.5L6 20.5"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    logout: '<path d="M9 4.5H6A1.5 1.5 0 0 0 4.5 6v12A1.5 1.5 0 0 0 6 19.5h3M15 8l4 4-4 4M19 12H9"/>',
    refresh: '<path d="M4 10a8 8 0 0 1 14-3l2 2M20 4v5h-5M20 14a8 8 0 0 1-14 3l-2-2M4 20v-5h5"/>',
    ban: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
    alert: '<path d="M12 4l9 15.5H3z"/><path d="M12 10v4.5M12 17.3v.2"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.8v.2"/>',
    puzzle: '<path d="M5 5h5v2a1.6 1.6 0 1 0 3.2 0V5h5v5h-2a1.6 1.6 0 1 0 0 3.2h2V19h-5v-2a1.6 1.6 0 1 1-3.2 0v2H5v-5.8h2a1.6 1.6 0 1 0 0-3.2H5z"/>',
    zap: '<path d="M13 2.5L4.5 13.5H11L10 21.5l8.5-11H12z"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    crown: '<path d="M4 18h16M4 18l-1-10 5.5 4L12 5l3.5 7L21 8l-1 10"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    boxes: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.5a4.2 4.2 0 0 0 7 0M9 9.8v.2M15 9.8v.2"/>',
    message: '<path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-7l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2-2z"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.2M4 12h.2M4 18h.2"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    send: '<path d="M20.5 3.5L3.5 10.5l6.5 2.5 2.5 6.5z"/><path d="M10 13l4.5-4.5"/>',
    ticket: '<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1.5a2.5 2.5 0 0 0 0 5V16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1.5a2.5 2.5 0 0 0 0-5z"/><path d="M14 6v12" stroke-dasharray="2 3"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    building: '<path d="M4 21V6l7-3v18M11 9h8v12M4 21h17"/><path d="M7.5 9h.2M7.5 13h.2M7.5 17h.2M15 13h.2M15 17h.2"/>'
  };
  function ic(name, cls) {
    var p = P[name]; if (!p) return '';
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + p + '</svg>';
  }

  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var fmtNum = function (n) { n = Number(n) || 0; return n.toLocaleString('th-TH'); };
  var fmtDate = function (iso, opts) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    try { return d.toLocaleDateString('th-TH', opts || { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch (e) { return d.toLocaleDateString(); }
  };
  var timeAgo = function (iso) {
    var d = new Date(iso); if (isNaN(d.getTime())) return '';
    var s = Math.floor((Date.now() - d.getTime()) / 1000);
    if (s < 60) return 'เมื่อสักครู่';
    if (s < 3600) return Math.floor(s / 60) + ' นาทีที่แล้ว';
    if (s < 86400) return Math.floor(s / 3600) + ' ชั่วโมงที่แล้ว';
    if (s < 86400 * 30) return Math.floor(s / 86400) + ' วันที่แล้ว';
    return fmtDate(iso);
  };
  var qs = function (name, search) { return new URLSearchParams(search != null ? search : location.search).get(name); };

  /* ---------- lookups ---------- */
  var catBySlug = function (s) { return D.categories.find(function (c) { return c.slug === s; }); };
  var catName = function (s) { var c = catBySlug(s); return c ? c.name : s; };
  var catIcon = function (s) { var c = catBySlug(s); return ic(c && c.icon ? c.icon : 'gamepad'); };
  var platBySlug = function (s) { return D.platforms.find(function (p) { return p.slug === s; }); };
  var platShort = function (s) { var p = platBySlug(s); return p ? p.short : s; };
  var platIcon = function (s) { var p = platBySlug(s); return ic(p && p.icon ? p.icon : 'globe'); };
  var methodName = function (s) { var m = D.methods.find(function (x) { return x.slug === s; }); return m ? m.name : (s || '—'); };
  var gameUrl = function (slug) { return 'game.html?slug=' + encodeURIComponent(slug); };
  var devUrl = function (slug) { return 'developer.html?slug=' + encodeURIComponent(slug); };
  var articleUrl = function (slug) { return 'article.html?slug=' + encodeURIComponent(slug); };
  var newBadge = function (g) {
    if (!g.publishedAt) return false;
    return (Date.now() - new Date(g.publishedAt).getTime()) < 1000 * 60 * 60 * 24 * 14;
  };

  /* ---------- monogram avatars ---------- */
  var AV_COLORS = ['#2c4a8c', '#0a76ae', '#1e40af', '#0f766e', '#b45309', '#9a3412', '#155e75', '#334155', '#1d4ed8', '#475569'];
  function hashStr(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function initials(name) {
    name = String(name || '').trim();
    if (!name) return '?';
    var parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      var a = parts[0][0], b = parts[1][0];
      // ภาษาไทย: ใช้อักษรตัวแรกของสองคำแรก เช่น "นภัส นิลกาญจน์" → นน
      return (a + b).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }
  function avatarColor(seed) { return AV_COLORS[hashStr(seed) % AV_COLORS.length]; }
  function avatarMarkup(user, cls) {
    if (!user) return '';
    return '<span class="avatar ' + (cls || '') + '" style="background:' + avatarColor(user.id || user.name) + '" aria-hidden="true">' + esc(initials(user.name)) + '</span>';
  }
  function devAvatar(dev, cls) {
    if (!dev) return '';
    return '<span class="avatar ' + (cls || '') + '" style="background:' + avatarColor(dev.slug || dev.name) + '" aria-hidden="true">' + esc(initials(dev.name)) + '</span>';
  }

  /* ---------- markup builders ---------- */
  function coverBlock(g, extra) {
    var tone = (g.tone != null ? g.tone : 0) % 12;
    return '<div class="cover-art tone-' + tone + '" aria-hidden="true">' +
      '<span class="cover-fallback-ic">' + ic('image') + '</span>' +
      (g.cover ? '<img src="' + esc(g.cover) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : '') +
      (extra || '') + '</div>';
  }

  function gameCard(g) {
    var plats = (g.platforms || []).map(function (p) { return '<span title="' + esc((platBySlug(p) || {}).name || p) + '">' + platIcon(p) + '</span>'; }).join('');
    var topBadge = '';
    if (g.status && g.status !== 'published') topBadge = statusBadge(g.status);
    else if (g.featured) topBadge = '<span class="badge solid-dark">' + ic('star') + ' แนะนำ</span>';
    else if (newBadge(g)) topBadge = '<span class="badge grad">ใหม่</span>';
    return '<article class="game-card" data-slug="' + esc(g.slug) + '">' +
      '<div class="game-cover">' + coverBlock(g, topBadge + '<div class="platforms">' + plats + '</div><span class="play-hint">' + ic('play') + ' ทดลองเล่น</span>') + '</div>' +
      '<div class="game-body">' +
        '<h3><a href="' + gameUrl(g.slug) + '">' + esc(g.title) + '</a></h3>' +
        '<div class="thai">' + esc(g.titleTh || U.catName(g.category)) + '</div>' +
        '<div class="game-meta"><span class="dev">' + esc((S.developer(g.developer) || {}).name || '') + '</span>' +
          '<span class="likes">' + ic('heart') + ' ' + fmtNum(g.likes) + '</span></div>' +
      '</div></article>';
  }

  var STATUS = {
    draft: { label: 'ฉบับร่าง', cls: 'neutral' },
    pending: { label: 'รอตรวจสอบ', cls: 'warning' },
    published: { label: 'เผยแพร่แล้ว', cls: 'success' },
    rejected: { label: 'ไม่ผ่านการตรวจสอบ', cls: 'danger' },
    suspended: { label: 'ระงับการเผยแพร่', cls: 'danger' }
  };
  function statusBadge(status) {
    var s = STATUS[status] || { label: status, cls: 'neutral' };
    return '<span class="badge ' + s.cls + '"><span class="dot"></span>' + esc(s.label) + '</span>';
  }
  function stars(rating) {
    rating = Math.round(rating || 0);
    var out = '';
    for (var i = 1; i <= 5; i++) out += i <= rating ? '★' : '☆';
    return '<span class="stars" aria-label="คะแนน ' + rating + ' จาก 5">' + out + '</span>';
  }

  /* ---------- theme ---------- */
  var THEME_KEY = 'playthai_theme';
  function getTheme() { try { return localStorage.getItem(THEME_KEY) || 'light'; } catch (e) { return 'light'; } }
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    var btn = $('#themeToggle');
    if (btn) {
      btn.innerHTML = ic(t === 'dark' ? 'sun' : 'moon');
      btn.title = t === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด';
      btn.setAttribute('aria-label', btn.title);
    }
  }
  function toggleTheme() { applyTheme(getTheme() === 'dark' ? 'light' : 'dark'); }
  applyTheme(getTheme());

  /* ---------- toast ---------- */
  function toast(message, type) {
    type = type || 'info';
    var wrap = $('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; wrap.setAttribute('role', 'status'); wrap.setAttribute('aria-live', 'polite'); document.body.appendChild(wrap); }
    var el = document.createElement('div');
    el.className = 'toast ' + type;
    el.innerHTML = '<span class="t-ico">' + ic(type === 'error' ? 'alert' : type === 'success' ? 'check-circle' : 'info') + '</span><span>' + esc(message) + '</span>';
    wrap.appendChild(el);
    setTimeout(function () { el.style.opacity = '0'; el.style.transform = 'translateY(6px)'; el.style.transition = 'all .22s'; setTimeout(function () { el.remove(); }, 240); }, 3200);
  }

  /* ---------- modal ---------- */
  function openModal(html, opts) {
    opts = opts || {};
    var bd = $('#gvModal');
    if (!bd) { bd = document.createElement('div'); bd.id = 'gvModal'; bd.className = 'modal-backdrop'; document.body.appendChild(bd); }
    bd.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + html + '</div>';
    bd.classList.add('open');
    document.body.style.overflow = 'hidden';
    bd.onclick = function (e) { if (e.target === bd && !opts.locked) closeModal(); };
    var focusEl = bd.querySelector('[autofocus], input, textarea, select, button');
    if (focusEl) setTimeout(function () { try { focusEl.focus(); } catch (e) {} }, 30);
    return bd.querySelector('.modal');
  }
  function closeModal() {
    var bd = $('#gvModal'); if (!bd) return;
    bd.classList.remove('open'); bd.innerHTML = ''; document.body.style.overflow = '';
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  /* ---------- header / footer ---------- */
  var NAV = [
    { key: 'home', href: 'index.html', label: 'หน้าแรก' },
    { key: 'games', href: 'games.html', label: 'ค้นหาเกม', match: ['games', 'game'] },
    { key: 'developers', href: 'developers.html', label: 'นักพัฒนา', match: ['developers', 'developer'] },
    { key: 'articles', href: 'articles.html', label: 'บทความ', match: ['articles', 'article'] },
    { key: 'studio', href: 'studio.html', label: 'Creator Studio', match: ['studio'] }
  ];

  function renderHeader() {
    var host = $('#site-header'); if (!host) return;
    var page = document.body.getAttribute('data-page') || '';
    var user = S.currentUser();
    var nav = NAV.slice();
    if (user && (user.role === 'admin' || user.role === 'moderator')) nav.push({ key: 'admin', href: 'admin.html', label: 'หลังบ้าน', match: ['admin'] });
    var links = nav.map(function (n) {
      var active = page === n.key || (n.match && n.match.indexOf(page) >= 0);
      return '<a href="' + n.href + '"' + (active ? ' class="active" aria-current="page"' : '') + '>' + esc(n.label) + '</a>';
    }).join('');

    var authArea;
    if (user) {
      authArea =
        '<div class="user-menu">' +
          '<button class="user-chip" id="userChip" aria-haspopup="true" aria-expanded="false">' + avatarMarkup(user) + '<span class="uname">' + esc(user.name.split(' ')[0]) + '</span></button>' +
          '<div class="dropdown" id="userDropdown" role="menu">' +
            '<div class="dropdown-head"><strong>' + esc(user.name) + '</strong><small>' + esc(user.email) + '</small></div>' +
            (user.role === 'creator' || user.role === 'admin' ? '<a href="studio.html">' + ic('dashboard') + ' Creator Studio</a>' : '') +
            (user.role === 'admin' || user.role === 'moderator' ? '<a href="admin.html">' + ic('shield') + ' หลังบ้านผู้ดูแล</a>' : '') +
            (user.role === 'player' ? '<a href="games.html">' + ic('search') + ' ค้นหาเกม</a>' : '') +
            '<button type="button" id="logoutBtn" class="danger">' + ic('logout') + ' ออกจากระบบ</button>' +
          '</div>' +
        '</div>';
    } else {
      authArea = '<a href="login.html" class="btn btn-ghost header-login">เข้าสู่ระบบ</a><a href="register.html" class="btn btn-primary header-cta">สมัครสมาชิกฟรี</a>';
    }

    var logo =
      '<a class="logo" href="index.html" aria-label="PLAY-THAI หน้าแรก">' +
        '<span class="logo-mark">' + ic('play') + '</span>' +
        '<span class="logo-text"><span class="logo-word">PLAY<span class="brand-accent">-THAI</span></span><small>AI GAME DISCOVERY · THAILAND</small></span>' +
      '</a>';

    host.className = 'site-header';
    host.innerHTML =
      '<div class="topbar">' +
        '<div class="topbar-inner">' +
          '<div class="topbar-info">' +
            '<span class="topbar-item">ศูนย์รวมเกมที่สร้างด้วย AI ในประเทศไทย</span>' +
            '<span class="topbar-sep" aria-hidden="true"></span>' +
            '<span class="topbar-item">ลงเกมฟรีสำหรับนักพัฒนา · ตรวจสอบทุกเกมก่อนเผยแพร่</span>' +
          '</div>' +
          '<div class="topbar-links"><span class="topbar-lang">' + ic('globe') + ' ภาษาไทย</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="header-inner">' +
        '<button class="icon-btn nav-toggle" id="navToggle" aria-label="เปิดเมนู" aria-expanded="false">' + ic('menu') + '</button>' +
        logo +
        '<nav class="main-nav" id="mainNav" aria-label="เมนูหลัก">' + links + '</nav>' +
        '<div class="header-actions">' +
          '<a href="games.html" class="icon-btn" title="ค้นหาเกม" aria-label="ค้นหาเกม">' + ic('search') + '</a>' +
          '<button class="icon-btn" id="themeToggle" type="button" title="สลับโหมด" aria-label="สลับโหมด"></button>' +
          authArea +
        '</div>' +
      '</div>';

    var nt = $('#navToggle'), mn = $('#mainNav');
    if (nt && mn) nt.addEventListener('click', function () {
      var open = mn.classList.toggle('open'); nt.setAttribute('aria-expanded', open ? 'true' : 'false'); nt.innerHTML = ic(open ? 'x' : 'menu');
    });
    var tt = $('#themeToggle'); if (tt) tt.addEventListener('click', toggleTheme);
    var chip = $('#userChip'), dd = $('#userDropdown');
    if (chip && dd) {
      chip.addEventListener('click', function (e) { e.stopPropagation(); var open = dd.classList.toggle('open'); chip.setAttribute('aria-expanded', open ? 'true' : 'false'); });
      document.addEventListener('click', function () { dd.classList.remove('open'); chip.setAttribute('aria-expanded', 'false'); });
    }
    var lo = $('#logoutBtn');
    if (lo) lo.addEventListener('click', function () { S.logout(); toast('ออกจากระบบแล้ว'); setTimeout(function () { location.href = 'index.html'; }, 400); });
    applyTheme(getTheme());
  }

  function renderFooter() {
    var host = $('#site-footer'); if (!host) return;
    var year = new Date().getFullYear();
    host.className = 'site-footer';
    host.innerHTML =
      '<div class="container">' +
        '<div class="footer-grid">' +
          '<div class="brand-col">' +
            '<a class="logo" href="index.html"><span class="logo-mark">' + ic('play') + '</span><span class="logo-text"><span class="logo-word">PLAY<span class="brand-accent">-THAI</span></span><small>AI GAME DISCOVERY · THAILAND</small></span></a>' +
            '<p>' + esc(D.brand.tagline) + ' — ค้นพบเกมใหม่ ทดลองเล่นจากต้นทาง และติดตามนักสร้างสรรค์ไทยได้ในที่เดียว</p>' +
            '<div class="footer-tags"><span>ลงเกมฟรี</span><span>ตรวจสอบก่อนเผยแพร่</span><span>ลิงก์ต้นทาง</span></div>' +
          '</div>' +
          '<div><h4>ค้นหาเกม</h4><ul>' +
            '<li><a href="games.html">เกมทั้งหมด</a></li>' +
            '<li><a href="games.html?sort=new">เกมใหม่ล่าสุด</a></li>' +
            '<li><a href="games.html?sort=popular">เกมยอดนิยม</a></li>' +
            '<li><a href="games.html?method=ai-generated">AI Generated</a></li>' +
            '<li><a href="games.html?method=ai-assisted">AI Assisted</a></li>' +
          '</ul></div>' +
          '<div><h4>สำหรับผู้สร้าง</h4><ul>' +
            '<li><a href="studio.html?tab=submit">ส่งเกมเข้าตรวจสอบ</a></li>' +
            '<li><a href="studio.html">Creator Studio</a></li>' +
            '<li><a href="developers.html">ทำความรู้จักนักพัฒนา</a></li>' +
            '<li><a href="articles.html">บทความและคู่มือ</a></li>' +
          '</ul></div>' +
          '<div><h4>แพลตฟอร์ม</h4><ul>' +
            '<li><a href="index.html#about">เกี่ยวกับ PLAY-THAI</a></li>' +
            '<li><a href="#" data-legal="rights">สิทธิ์และลิขสิทธิ์</a></li>' +
            '<li><a href="#" data-legal="report">การรายงานเนื้อหา</a></li>' +
            '<li><a href="register.html">สมัครสมาชิกฟรี</a></li>' +
            '<li><a href="login.html">เข้าสู่ระบบ</a></li>' +
          '</ul></div>' +
        '</div>' +
        '<div class="footer-bottom"><span>© ' + year + ' PLAY-THAI — เว็บไซต์ต้นแบบ (Prototype) · ลงเกมฟรีสำหรับผู้สร้าง</span><span>สร้างเพื่อชุมชนนักสร้างเกมไทย</span></div>' +
        '<p class="footer-note">หมายเหตุ: หน้านี้เป็นต้นแบบสำหรับสาธิตแนวคิดผลิตภัณฑ์ ข้อมูลเกม นักพัฒนา และบทความเป็นข้อมูลตัวอย่าง ' +
        'ผู้สร้างเกมต้องยืนยันสิทธิ์ในเกม ภาพ วิดีโอ และทรัพย์สินทางปัญญาที่แนบมา และแพลตฟอร์มไม่โฮสต์หรือรันไฟล์เกมบนเซิร์ฟเวอร์หลักในช่วง MVP</p>' +
      '</div>';
    $$('[data-legal]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var kind = a.getAttribute('data-legal');
        var html = kind === 'rights'
          ? '<div class="modal-head"><h3>สิทธิ์และลิขสิทธิ์</h3><button class="icon-btn modal-close" onclick="GVUI.closeModal()" aria-label="ปิด">' + ic('x') + '</button></div><p class="modal-sub">หลักการสำคัญของ PLAY-THAI</p><p>ผู้ส่งเกมต้องยืนยันว่าตนมีสิทธิ์เผยแพร่เกม ภาพ วิดีโอ เพลง และทรัพย์สินทางปัญญาที่แนบมาทั้งหมด หากพบการละเมิด ทีมงานสามารถระงับการเผยแพร่และลบเนื้อหาได้ตามกระบวนการ</p>'
          : '<div class="modal-head"><h3>การรายงานเนื้อหา</h3><button class="icon-btn modal-close" onclick="GVUI.closeModal()" aria-label="ปิด">' + ic('x') + '</button></div><p class="modal-sub">ช่วยเราดูแลชุมชน</p><p>ผู้เล่นสามารถกดปุ่ม “รายงานเกม” ได้จากหน้าเกมทุกหน้า ทีมผู้ดูแลจะตรวจสอบรายงานและดำเนินการตามนโยบายเนื้อหาภายในระยะเวลาที่กำหนด</p>';
        openModal(html);
      });
    });
  }

  /* ---------- shared guards ---------- */
  function requireLogin(redirect) {
    if (S.currentUser()) return true;
    var next = redirect || (location.pathname.split('/').pop() + location.search);
    location.href = 'login.html?next=' + encodeURIComponent(next);
    return false;
  }
  function requireRole(roles, redirect) {
    var u = S.currentUser();
    if (!u) { var next = redirect || (location.pathname.split('/').pop() + location.search); location.href = 'login.html?next=' + encodeURIComponent(next); return null; }
    if (roles && roles.indexOf(u.role) < 0) { location.href = 'index.html'; return null; }
    return u;
  }

  var U = {
    ic: ic, esc: esc, $: $, $$: $$, fmtNum: fmtNum, fmtDate: fmtDate, timeAgo: timeAgo, qs: qs,
    catBySlug: catBySlug, catName: catName, catIcon: catIcon, platBySlug: platBySlug, platShort: platShort, platIcon: platIcon,
    methodName: methodName, gameUrl: gameUrl, devUrl: devUrl, articleUrl: articleUrl, newBadge: newBadge,
    avatarMarkup: avatarMarkup, devAvatar: devAvatar, initials: initials, avatarColor: avatarColor,
    coverBlock: coverBlock, gameCard: gameCard, statusBadge: statusBadge, stars: stars, STATUS: STATUS,
    toast: toast, openModal: openModal, closeModal: closeModal,
    toggleTheme: toggleTheme, applyTheme: applyTheme, getTheme: getTheme,
    requireLogin: requireLogin, requireRole: requireRole,
    renderHeader: renderHeader, renderFooter: renderFooter
  };
  window.GVUI = U;

  document.addEventListener('DOMContentLoaded', function () {
    renderHeader();
    renderFooter();
  });
})();
