/* PLAY-THAI — client-side data store (prototype only)
 * จำลองการทำงานของ backend (Laravel) ด้วย localStorage เพื่อให้ทดลองใช้งานได้ทันที
 * ไม่เหมาะสำหรับใช้งานจริง (production): รหัสผ่านถูกเก็บแบบข้อความธรรมดาในเบราว์เซอร์ของผู้ใช้เอง
 */
(function () {
  'use strict';
  var D = window.GV_DATA;
  var KEY = 'playthai_state_v1';
  var SEED_USERS = [
    { id: 'u-admin', name: 'ผู้ดูแลระบบ', email: 'admin@play-thai.th', password: 'demo1234', role: 'admin', avatar: '🛡️', joinedAt: '2026-11-01', developerSlug: null },
    { id: 'u-creator', name: 'นภัส นิลกาญจน์', email: 'creator@play-thai.th', password: 'demo1234', role: 'creator', avatar: '🚀', joinedAt: '2026-11-05', developerSlug: 'studio-nova' },
    { id: 'u-player', name: 'พลอย ชอบเล่นเกม', email: 'player@play-thai.th', password: 'demo1234', role: 'player', avatar: '🎮', joinedAt: '2026-11-20', developerSlug: null }
  ];

  var SEED_REVIEWS = {
    'nova-sprite': [
      { id: 'r-1', userId: 'u-player', name: 'พลอย ชอบเล่นเกม', avatar: '🎮', rating: 5, text: 'เล่นเพลินมาก ๆ ค่ะ ด่านละไม่กี่นาทีแต่บอสท้าทายดี ภาพสวยเกินคาดสำหรับเกมที่ทำจากทีมสองคน', at: '2026-12-14T10:20:00' },
      { id: 'r-2', userId: 'u-guest-1', name: 'ต้น ใจดี', avatar: '🌱', rating: 4, text: 'ยิงสนุก เสียงเพราะ อยากให้มีโหมด coop เพิ่มครับ', at: '2026-12-16T18:05:00' }
    ],
    'moo-noi-adventure': [
      { id: 'r-3', userId: 'u-guest-2', name: 'ครูมิ้นท์', avatar: '🍎', rating: 5, text: 'พาลูกวัย 7 ขวบเล่นด้วยกัน สนุกและภาพน่ารักมากค่ะ', at: '2026-12-19T09:00:00' }
    ],
    'bangkok-runner-2099': [
      { id: 'r-4', userId: 'u-guest-3', name: 'บีม', avatar: '⚡', rating: 4, text: 'คอนเซปต์กรุงเทพฯ อนาคตเจ๋งมาก อยากให้เพิ่มเพลงอีก', at: '2026-12-02T21:40:00' }
    ],
    'dragon-thai-saga': [
      { id: 'r-5', userId: 'u-guest-4', name: 'นัท นักเล่าเรื่อง', avatar: '📖', rating: 5, text: 'เนื้อเรื่องอิงตำนานไทยได้ดี ระบบศัตรูปรับความยากตามเราก็เท่ดีครับ', at: '2026-12-21T14:30:00' }
    ],
    'prompt-quest': [
      { id: 'r-6', userId: 'u-guest-5', name: 'เฟิร์น', avatar: '🧠', rating: 5, text: 'ปริศนาแต่ละห้องมีหลายวิธีแก้ คิดเท่าไหร่ก็ไม่เบื่อเลย', at: '2026-12-23T11:10:00' }
    ]
  };

  var SEED_REPORTS = [
    { id: 'rp-1', gameSlug: 'street-ghost', gameTitle: 'Street Ghost', reason: 'เนื้อหาไม่เหมาะกับเด็ก', detail: 'มีฉากผีที่น่ากลัวเล็กน้อย อาจต้องตรวจระดับอายุอีกครั้ง', reporterName: 'ผู้เล่นทั่วไป', at: '2026-12-21T20:15:00', status: 'open' },
    { id: 'rp-2', gameSlug: 'nova-sprite', gameTitle: 'Nova Sprite', reason: 'ลิงก์ทดลองเล่นใช้ไม่ได้', detail: 'กดปุ่มเล่นแล้วขึ้นหน้า 404 ครับ', reporterName: 'พลอย ชอบเล่นเกม', at: '2026-12-22T08:40:00', status: 'open' }
  ];

  var BASE_FOLLOWERS = { 'studio-nova': 186, 'moo-noi-games': 142, 'bangkok-indie-lab': 211, 'naga-works': 168, 'botchai-studio': 97, 'lotus-soft': 73 };

  function defaults() {
    return {
      version: 1,
      users: JSON.parse(JSON.stringify(SEED_USERS)),
      sessionId: null,
      userGames: [],
      likes: {},
      follows: {},
      reviews: JSON.parse(JSON.stringify(SEED_REVIEWS)),
      views: {},
      plays: {},
      reports: JSON.parse(JSON.stringify(SEED_REPORTS)),
      devOverrides: {},
      pins: [],
      unpinned: [],
      settings: { requireApproval: true, acceptSubmissions: true, reportEmail: 'moderation@play-thai.th' },
      seq: 1
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      var s = JSON.parse(raw);
      var d = defaults();
      for (var k in d) if (!(k in s)) s[k] = d[k];
      return s;
    } catch (e) { return defaults(); }
  }
  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('บันทึกข้อมูลไม่สำเร็จ', e); } }
  function uid(prefix) { state.seq = (state.seq || 1) + 1; return prefix + '-' + Date.now().toString(36) + '-' + state.seq; }

  function nowISO() { return new Date().toISOString(); }

  function slugify(text) {
    return String(text || '').toLowerCase().trim()
      .replace(/[^a-z0-9\u0e00-\u0e7f]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/[\u0e00-\u0e7f]/g, '')
      .replace(/-+/g, '-').replace(/^-+|-+$/g, '');
  }

  function decorate(g) {
    var base = g.baseLikes != null ? g.baseLikes : 0;
    var liked = (state.likes[g.id] || []).length;
    var pinList = state.pins || [], unpinList = state.unpinned || [];
    var isPinned = pinList.indexOf(g.slug) >= 0;
    var effectiveFeatured = isPinned || (!!g.featured && unpinList.indexOf(g.slug) < 0);
    return Object.assign({}, g, {
      status: g.status || 'published',
      views: (g.views || 0) + (state.views[g.id] || 0),
      playClicks: (g.playClicks || 0) + (state.plays[g.id] || 0),
      likes: base + liked,
      baseLikes: base,
      userLikes: liked,
      pinned: isPinned,
      featured: effectiveFeatured
    });
  }

  var Store = {
    get state() { return state; },

    /* ---------- Users & Auth ---------- */
    currentUser: function () {
      if (!state.sessionId) return null;
      return state.users.find(function (u) { return u.id === state.sessionId; }) || null;
    },
    findUserByEmail: function (email) {
      email = String(email || '').trim().toLowerCase();
      return state.users.find(function (u) { return u.email.toLowerCase() === email; }) || null;
    },
    login: function (email, password) {
      var u = this.findUserByEmail(email);
      if (!u || u.password !== password) return { ok: false, error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' };
      state.sessionId = u.id; save();
      return { ok: true, user: u };
    },
    register: function (data) {
      var name = String(data.name || '').trim();
      var email = String(data.email || '').trim().toLowerCase();
      if (name.length < 2) return { ok: false, field: 'name', error: 'กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร' };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, field: 'email', error: 'รูปแบบอีเมลไม่ถูกต้อง' };
      if (this.findUserByEmail(email)) return { ok: false, field: 'email', error: 'อีเมลนี้ถูกใช้งานแล้ว' };
      if (String(data.password || '').length < 8) return { ok: false, field: 'password', error: 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร' };
      if (data.password !== data.passwordConfirm) return { ok: false, field: 'passwordConfirm', error: 'รหัสผ่านทั้งสองช่องไม่ตรงกัน' };
      var role = data.role === 'creator' ? 'creator' : 'player';
      var u = {
        id: uid('u'), name: name, email: email, password: data.password, role: role,
        avatar: role === 'creator' ? '🎨' : '🎮', joinedAt: nowISO().slice(0, 10),
        developerSlug: null
      };
      state.users.push(u);
      if (role === 'creator') {
        var devSlug = slugify(data.devName || name) || ('dev-' + u.id.slice(-4));
        var existing = D.developers.find(function (d) { return d.slug === devSlug; });
        if (existing) devSlug = devSlug + '-' + u.id.slice(-3);
        u.developerSlug = devSlug;
        state.devOverrides[devSlug] = { slug: devSlug, name: String(data.devName || name).trim(), role: 'นักพัฒนาอิสระ', location: 'ประเทศไทย', since: String(new Date().getFullYear()), avatar: '🎨', accent: 'linear-gradient(135deg,#8b5cf6,#22d3ee)', tagline: 'นักพัฒนาใหม่บน PLAY-THAI', bio: '', links: {}, isNew: true, ownerId: u.id };
      }
      state.sessionId = u.id; save();
      return { ok: true, user: u };
    },
    logout: function () { state.sessionId = null; save(); },
    updateProfile: function (patch) {
      var u = this.currentUser(); if (!u) return { ok: false };
      if (patch.name) u.name = patch.name.trim();
      if (patch.avatar) u.avatar = patch.avatar;
      save(); return { ok: true };
    },

    /* ---------- Games ---------- */
    seedGames: function () { return D.games.map(decorate); },
    userGames: function () { return state.userGames.map(decorate); },
    allGames: function () { return this.seedGames().concat(this.userGames()); },
    publishedGames: function () { return this.allGames().filter(function (g) { return g.status === 'published'; }); },
    pinnedGames: function () {
      var self = this, order = this.state.pins || [];
      return order.map(function (slug) { return self.publishedGames().find(function (g) { return g.slug === slug; }); }).filter(Boolean);
    },
    setPinned: function (slug, pinned) {
      var pins = state.pins || (state.pins = []);
      var unpinned = state.unpinned || (state.unpinned = []);
      var seed = D.games.find(function (g) { return g.slug === slug; });
      var i = pins.indexOf(slug);
      if (pinned) {
        if (i < 0) pins.unshift(slug);
        state.unpinned = unpinned.filter(function (s) { return s !== slug; });
      } else {
        if (i >= 0) pins.splice(i, 1);
        if (seed && seed.featured && state.unpinned.indexOf(slug) < 0) state.unpinned.push(slug);
      }
      save();
      return pinned;
    },
    gameBySlug: function (slug) { return this.allGames().find(function (g) { return g.slug === slug; }) || null; },
    gameById: function (id) { return this.allGames().find(function (g) { return g.id === id; }) || null; },
    myGames: function (userId) { return this.userGames().filter(function (g) { return g.ownerId === userId; }); },
    slugExists: function (slug) { return this.allGames().some(function (g) { return g.slug === slug; }); },
    uniqueSlug: function (title, ignoreId) {
      var base = slugify(title) || 'game';
      var slug = base, n = 2;
      while (this.allGames().some(function (g) { return g.slug === slug && g.id !== ignoreId; })) { slug = base + '-' + n; n++; }
      return slug;
    },

    saveUserGame: function (data, ownerId, existingId) {
      var existing = existingId ? state.userGames.find(function (g) { return g.id === existingId && g.ownerId === ownerId; }) : null;
      if (existing) {
        // slug เปลี่ยนได้เฉพาะตอนยังเป็น draft (URL ถาวรหลังเผยแพร่แล้ว)
        if (existing.status === 'draft' || existing.status === 'rejected') {
          existing.slug = this.uniqueSlug(data.title, existing.id);
        }
        Object.assign(existing, data, { updatedAt: nowISO() });
        if (existing.status === 'rejected') existing.status = 'draft';
        save();
        return existing;
      }
      if (!data.developer) {
        var owner = state.users.find(function (u) { return u.id === ownerId; });
        data.developer = (owner && owner.developerSlug) || '';
      }
      var g = Object.assign({
        id: uid('g'), ownerId: ownerId, status: 'draft', baseLikes: 0, views: 0, playClicks: 0,
        featured: false, trending: false, createdAt: nowISO(), updatedAt: nowISO(), publishedAt: null,
        history: [{ status: 'draft', at: nowISO(), by: ownerId, reason: '' }]
      }, data);
      g.slug = this.uniqueSlug(data.title);
      state.userGames.push(g); save();
      return g;
    },
    setGameStatus: function (id, status, opts) {
      opts = opts || {};
      var g = state.userGames.find(function (x) { return x.id === id; });
      if (!g) return null;
      g.status = status;
      g.updatedAt = nowISO();
      if (status === 'published' && !g.publishedAt) g.publishedAt = nowISO();
      if (status === 'pending') { g.submittedAt = nowISO(); g.rejectionReason = ''; }
      if (status === 'rejected') g.rejectionReason = opts.reason || '';
      g.history = g.history || [];
      g.history.push({ status: status, at: nowISO(), by: opts.by || '', reason: opts.reason || '' });
      save();
      return g;
    },
    submitForReview: function (id, userId) {
      var g = state.userGames.find(function (x) { return x.id === id && x.ownerId === userId; });
      if (!g) return { ok: false, error: 'ไม่พบเกม' };
      if (!g.gameUrl) return { ok: false, error: 'กรุณาระบุลิงก์ทดลองเล่นก่อนส่งตรวจสอบ' };
      if (!g.rightsConfirmed) return { ok: false, error: 'กรุณายืนยันสิทธิ์ในผลงานก่อนส่งตรวจสอบ' };
      this.setGameStatus(id, 'pending', { by: userId });
      return { ok: true };
    },
    deleteUserGame: function (id, userId) {
      var i = state.userGames.findIndex(function (g) { return g.id === id && g.ownerId === userId; });
      if (i < 0) return false;
      state.userGames.splice(i, 1);
      delete state.likes[id]; delete state.reviews[id];
      save(); return true;
    },

    /* ---------- Likes / Reviews / Follows ---------- */
    isLiked: function (gameId) { var u = this.currentUser(); return !!(u && (state.likes[gameId] || []).indexOf(u.id) >= 0); },
    toggleLike: function (gameId) {
      var u = this.currentUser(); if (!u) return { ok: false, needLogin: true };
      var arr = state.likes[gameId] || (state.likes[gameId] = []);
      var i = arr.indexOf(u.id);
      if (i >= 0) arr.splice(i, 1); else arr.push(u.id);
      save(); return { ok: true, liked: i < 0 };
    },
    reviewsFor: function (gameId) {
      return (state.reviews[gameId] || []).slice().sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
    },
    addReview: function (gameId, rating, text) {
      var u = this.currentUser(); if (!u) return { ok: false, needLogin: true };
      text = String(text || '').trim();
      if (text.length < 10) return { ok: false, error: 'กรุณาเขียนรีวิวอย่างน้อย 10 ตัวอักษร' };
      var list = state.reviews[gameId] || (state.reviews[gameId] = []);
      if (list.some(function (r) { return r.userId === u.id; })) return { ok: false, error: 'คุณรีวิวเกมนี้แล้ว (1 รีวิวต่อผู้ใช้)' };
      list.push({ id: uid('r'), userId: u.id, name: u.name, avatar: u.avatar, rating: rating, text: text, at: nowISO() });
      save(); return { ok: true };
    },
    avgRating: function (gameId) {
      var list = state.reviews[gameId] || [];
      if (!list.length) return 0;
      return list.reduce(function (s, r) { return s + r.rating; }, 0) / list.length;
    },

    developer: function (slug) {
      var o = state.devOverrides[slug];
      if (o) return Object.assign({}, o);
      return D.developers.find(function (d) { return d.slug === slug; }) || null;
    },
    allDevelopers: function () {
      var self = this;
      var seeds = D.developers.map(function (d) { return self.developer(d.slug); });
      var news = Object.keys(state.devOverrides).map(function (k) { return state.devOverrides[k]; }).filter(function (o) { return o.isNew; });
      return seeds.concat(news);
    },
    gamesByDeveloper: function (slug) { return this.publishedGames().filter(function (g) { return g.developer === slug; }); },
    followerCount: function (slug) { return (BASE_FOLLOWERS[slug] || 0) + ((state.follows[slug] || []).length); },
    isFollowing: function (slug) { var u = this.currentUser(); return !!(u && (state.follows[slug] || []).indexOf(u.id) >= 0); },
    toggleFollow: function (slug) {
      var u = this.currentUser(); if (!u) return { ok: false, needLogin: true };
      var arr = state.follows[slug] || (state.follows[slug] = []);
      var i = arr.indexOf(u.id);
      if (i >= 0) arr.splice(i, 1); else arr.push(u.id);
      save(); return { ok: true, following: i < 0 };
    },

    /* ---------- Stats / Reports ---------- */
    recordView: function (gameId) { state.views[gameId] = (state.views[gameId] || 0) + 1; save(); },
    recordPlay: function (gameId) { state.plays[gameId] = (state.plays[gameId] || 0) + 1; save(); },
    addReport: function (data) {
      var r = Object.assign({ id: uid('rp'), at: nowISO(), status: 'open', reporterName: (this.currentUser() || {}).name || 'ผู้เยี่ยมชม' }, data);
      state.reports.unshift(r); save(); return r;
    },
    updateReport: function (id, status, note) {
      var r = state.reports.find(function (x) { return x.id === id; }); if (!r) return null;
      r.status = status; r.resolution = note || ''; r.resolvedAt = nowISO(); save(); return r;
    },
    openReports: function () { return state.reports.filter(function (r) { return r.status === 'open'; }); },

    /* ---------- เปิดโหมดนักพัฒนาสำหรับสมาชิกทั่วไป ---------- */
    becomeCreator: function (userId, devName) {
      var u = state.users.find(function (x) { return x.id === userId; });
      if (!u) return { ok: false, error: 'ไม่พบผู้ใช้' };
      if (u.role === 'creator' || u.role === 'admin') return { ok: true, user: u };
      devName = String(devName || u.name).trim();
      if (devName.length < 2) return { ok: false, error: 'กรุณากรอกชื่อนักพัฒนาอย่างน้อย 2 ตัวอักษร' };
      var devSlug = slugify(devName) || ('dev-' + u.id.slice(-4));
      if (this.developer(devSlug)) devSlug = devSlug + '-' + u.id.slice(-3);
      u.role = 'creator'; u.avatar = '🎨'; u.developerSlug = devSlug;
      state.devOverrides[devSlug] = { slug: devSlug, name: devName, role: 'นักพัฒนาอิสระ', location: 'ประเทศไทย', since: String(new Date().getFullYear()), avatar: '🎨', accent: 'linear-gradient(135deg,#8b5cf6,#22d3ee)', tagline: 'นักพัฒนาใหม่บน PLAY-THAI', bio: '', links: {}, isNew: true, ownerId: u.id };
      save();
      return { ok: true, user: u };
    },

    /* ---------- Developer profile overrides ---------- */
    saveDevProfile: function (slug, patch) {
      var cur = this.developer(slug) || { slug: slug };
      state.devOverrides[slug] = Object.assign({}, cur, patch, { slug: slug });
      save();
    },

    /* ---------- Admin users ---------- */
    setUserRole: function (userId, role) {
      var u = state.users.find(function (x) { return x.id === userId; }); if (!u) return;
      u.role = role; save();
    },

    resetAll: function () { state = defaults(); save(); },

    // expose helpers
    _decorate: decorate
  };

  window.GV = Store;
  window.GV_SEED_USERS = SEED_USERS;
})();
