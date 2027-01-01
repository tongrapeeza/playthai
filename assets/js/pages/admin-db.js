/* PLAY-THAI — Back-office (admin) connected to MySQL via /api */
(function () {
  'use strict';

  var csrf = '';
  var user = null;
  var tab = 'dashboard';
  var gamesCache = [];
  var gameQuery = '', gameStatus = 'all';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var fmt = function (n) { return (Number(n) || 0).toLocaleString('th-TH'); };
  var fmtDate = function (s) {
    if (!s) return '—';
    var d = new Date(String(s).replace(' ', 'T'));
    if (isNaN(d.getTime())) return String(s);
    return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  var timeAgo = function (s) {
    if (!s) return '';
    var d = new Date(String(s).replace(' ', 'T'));
    if (isNaN(d.getTime())) return '';
    var sec = Math.floor((Date.now() - d.getTime()) / 1000);
    if (sec < 60) return 'เมื่อสักครู่';
    if (sec < 3600) return Math.floor(sec / 60) + ' นาทีที่แล้ว';
    if (sec < 86400) return Math.floor(sec / 3600) + ' ชั่วโมงที่แล้ว';
    if (sec < 86400 * 30) return Math.floor(sec / 86400) + ' วันที่แล้ว';
    return fmtDate(s);
  };

  var STATUS = {
    published: 'เผยแพร่แล้ว', pending: 'รอตรวจสอบ', draft: 'ฉบับร่าง', rejected: 'ไม่ผ่านการตรวจสอบ', suspended: 'ระงับการเผยแพร่'
  };

  /* ---------- API ---------- */
  function api(path, opts) {
    opts = opts || {};
    var headers = { 'Accept': 'application/json' };
    if (opts.body) headers['Content-Type'] = 'application/json';
    if (opts.method === 'POST') headers['X-CSRF-Token'] = csrf;
    return fetch('api/' + path, {
      method: opts.method || 'GET',
      credentials: 'same-origin',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {
      return res.json().catch(function () { return { ok: false, error: 'การตอบกลับไม่ถูกต้องจากเซิร์ฟเวอร์ (' + res.status + ')' }; });
    }).then(function (j) {
      if (!j.ok) {
        if (j.error === 'กรุณาเข้าสู่ระบบ' || j.error === 'Invalid CSRF token') { showLogin(); }
        throw new Error(j.error || 'เกิดข้อผิดพลาด');
      }
      return j.data;
    });
  }

  function toast(msg, type) {
    var w = $('#toastWrap');
    var el = document.createElement('div');
    el.className = 'adm-toast ' + (type === 'error' ? 'err' : 'ok');
    el.textContent = msg;
    w.appendChild(el);
    setTimeout(function () { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(function () { el.remove(); }, 320); }, 3000);
  }

  /* ---------- theme ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('playthai_theme', t); } catch (e) {}
    var b = $('#themeToggle'); if (b) b.textContent = t === 'dark' ? '☀' : '☾';
  }
  applyTheme((function () { try { return localStorage.getItem('playthai_theme') || 'dark'; } catch (e) { return 'dark'; } })());

  /* ---------- auth views ---------- */
  function showLogin() {
    user = null;
    $('#appView').classList.add('adm-hidden');
    $('#loginView').classList.remove('adm-hidden');
  }
  function showApp() {
    $('#loginView').classList.add('adm-hidden');
    $('#appView').classList.remove('adm-hidden');
    $('#userName').textContent = user.name || user.email;
    $('#userAvatar').textContent = (user.name || user.email || 'A').trim().slice(0, 1).toUpperCase();
    // tabs visible by role
    var isAdmin = user.role === 'admin';
    $$('.adm-tab').forEach(function (b) {
      var t = b.getAttribute('data-tab');
      if ((t === 'users' || t === 'settings') && !isAdmin) b.classList.add('adm-hidden');
    });
    switchTab('dashboard');
  }

  $('#loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var email = $('#loginEmail').value.trim();
    var pass = $('#loginPassword').value;
    var err = $('#loginError');
    err.textContent = '';
    if (!email || !pass) { err.textContent = 'กรุณากรอกอีเมลและรหัสผ่าน'; return; }
    var btn = $('#loginBtn'); btn.disabled = true; btn.textContent = 'กำลังเข้าสู่ระบบ…';
    api('auth.php?action=me').then(function (d) {
      csrf = d.csrf;
      return api('auth.php?action=login', { method: 'POST', body: { email: email, password: pass } });
    }).then(function (d) {
      user = d.user; csrf = d.csrf || csrf;
      btn.disabled = false; btn.textContent = 'เข้าสู่ระบบ';
      $('#loginPassword').value = '';
      showApp();
    }).catch(function (ex) {
      btn.disabled = false; btn.textContent = 'เข้าสู่ระบบ';
      err.textContent = ex.message;
    });
  });

  $('#logoutBtn').addEventListener('click', function () {
    api('auth.php?action=logout', { method: 'POST' }).then(function () {
      csrf = ''; showLogin(); toast('ออกจากระบบแล้ว');
    }).catch(function (ex) { toast(ex.message, 'error'); });
  });

  $('#themeToggle').addEventListener('click', function () {
    applyTheme((document.documentElement.getAttribute('data-theme') === 'dark') ? 'light' : 'dark');
  });

  /* ---------- tabs ---------- */
  $('#tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]'); if (!b) return;
    switchTab(b.getAttribute('data-tab'));
  });
  function switchTab(t) {
    tab = t;
    $$('.adm-tab').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === t); });
    renderTab();
  }
  function renderTab() {
    if (tab === 'dashboard') return renderDashboard();
    if (tab === 'games') return renderGames();
    if (tab === 'users') return renderUsers();
    if (tab === 'reports') return renderReports();
    if (tab === 'settings') return renderSettings();
  }

  function head(title, sub, right) {
    return '<div class="adm-head"><div><h1>' + title + '</h1><p>' + sub + '</p></div>' + (right ? '<div class="right">' + right + '</div>' : '') + '</div>';
  }
  function statusBadge(st) {
    var label = STATUS[st] || st;
    return '<span class="adm-badge ' + esc(st) + '"><span class="dot"></span>' + esc(label) + '</span>';
  }
  function coverUrl(path) {
    if (!path) return '';
    return esc(path.indexOf('http') === 0 || path.indexOf('data:') === 0 ? path : path);
  }

  /* ---------- Dashboard ---------- */
  function renderDashboard() {
    var main = $('#admMain');
    main.innerHTML = '<p style="color:var(--muted);padding:20px 0">กำลังโหลดข้อมูลจากฐานข้อมูล…</p>';
    api('admin/stats.php').then(function (d) {
      var s = d.stats;
      var pinnedHtml = d.pinned.length
        ? d.pinned.map(function (g) {
            return '<div class="adm-list-row"><img src="' + coverUrl(g.cover) + '" alt="">' +
              '<div class="grow"><strong>' + esc(g.title) + '</strong><small>' + esc(g.developer_name || '—') + ' · ' + esc(g.category_name || '—') + ' · ' + fmt(g.play_clicks) + ' คลิกเล่น</small></div>' +
              '<button class="adm-btn adm-btn-sm" data-act="unpin" data-id="' + g.id + '">เลิกปักหมุด</button></div>';
          }).join('')
        : '<p class="adm-empty">ยังไม่มีโปรเจกต์ที่ปักหมุด — ไปที่ “จัดการเกม” แล้วกด “ปักหมุดเด่น”</p>';
      var actHtml = (d.activity && d.activity.length)
        ? d.activity.map(function (a) {
            return '<div class="adm-list-row"><div class="grow"><strong>' + esc(a.user_name || 'ระบบ') + ' — ' + esc(a.action) + '</strong><small>' + esc(a.target || '') + (a.detail ? ' · ' + esc(a.detail) : '') + '</small></div><small style="color:var(--muted);white-space:nowrap">' + esc(timeAgo(a.created_at)) + '</small></div>';
          }).join('')
        : '<p class="adm-empty">ยังไม่มีบันทึกกิจกรรม</p>';

      main.innerHTML = head('แดชบอร์ดผู้ดูแล', 'ภาพรวมแพลตฟอร์มจากฐานข้อมูลแบบเรียลไทม์', '<button class="adm-btn adm-btn-sm" id="refreshDash">รีเฟรช</button>') +
        '<div class="adm-stats">' +
          stat('เกมที่เผยแพร่', s.published) + stat('รอตรวจสอบ', s.pending) + stat('ถูกระงับ', s.suspended) +
          stat('ปักหมุดเด่น', s.pinned) + stat('สมาชิกทั้งหมด', s.users) + stat('รายงานที่ยังไม่ปิด', s.open_reports) +
          stat('ยอดเข้าชมรวม', s.total_views) + stat('คลิกเล่นรวม', s.total_plays) +
        '</div>' +
        '<div class="adm-panel"><h3>★ โปรเจกต์เด่น (ปักหมุดอยู่)</h3>' + pinnedHtml + '</div>' +
        '<div class="adm-panel"><h3>กิจกรรมล่าสุด</h3>' + actHtml + '</div>';

      $('#refreshDash').addEventListener('click', renderDashboard);
      $$('[data-act="unpin"]', main).forEach(function (b) {
        b.addEventListener('click', function () { doGameAction(b.getAttribute('data-id'), 'unpin'); });
      });
    }).catch(function (ex) { main.innerHTML = '<p class="adm-empty">' + esc(ex.message) + '</p>'; });
  }
  function stat(label, val) { return '<div class="adm-stat"><small>' + esc(label) + '</small><strong>' + fmt(val) + '</strong></div>'; }

  /* ---------- Games ---------- */
  function renderGames() {
    var main = $('#admMain');
    main.innerHTML = head('จัดการเกม', 'ข้อมูลเกมในฐานข้อมูล — ปักหมุดเป็นโปรเจกต์เด่น / อนุมัติ / ระงับการเผยแพร่') +
      '<div class="adm-panel">' +
        '<div class="adm-toolbar">' +
          '<input class="adm-input" id="gameSearch" type="search" placeholder="ค้นหาชื่อเกม สตูดิโอ หรือ slug…" value="' + esc(gameQuery) + '">' +
          '<select class="adm-input" id="gameStatus">' +
            ['all', 'published', 'pending', 'draft', 'rejected', 'suspended'].map(function (st) {
              return '<option value="' + st + '"' + (gameStatus === st ? ' selected' : '') + '>' + (st === 'all' ? 'ทุกสถานะ' : STATUS[st]) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div id="gamesTableWrap"><p class="adm-empty">กำลังโหลด…</p></div>' +
      '</div>';

    var timer;
    $('#gameSearch').addEventListener('input', function (e) {
      clearTimeout(timer); var v = e.target.value;
      timer = setTimeout(function () { gameQuery = v.trim(); loadGamesTable(); }, 250);
    });
    $('#gameStatus').addEventListener('change', function (e) { gameStatus = e.target.value; loadGamesTable(); });
    loadGamesTable();
  }

  function loadGamesTable() {
    var q = 'admin/games.php?q=' + encodeURIComponent(gameQuery) + '&status=' + encodeURIComponent(gameStatus);
    api(q).then(function (d) {
      gamesCache = d.games;
      var host = $('#gamesTableWrap'); if (!host) return;
      if (!gamesCache.length) { host.innerHTML = '<p class="adm-empty">ไม่พบเกมตามเงื่อนไข</p>'; return; }
      host.innerHTML = '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
        '<th>เกม</th><th>สถานะ</th><th>สถิติ</th><th>การจัดการ</th></tr></thead><tbody>' +
        gamesCache.map(function (g) {
          var acts = '';
          if (g.status === 'published') {
            acts += g.pinned
              ? '<button class="adm-btn adm-btn-sm" data-act="unpin" data-id="' + g.id + '">★ เลิกปักหมุด</button>'
              : '<button class="adm-btn adm-btn-primary adm-btn-sm" data-act="pin" data-id="' + g.id + '">★ ปักหมุดเด่น</button>';
          }
          if (g.status === 'pending' || g.status === 'draft') {
            acts += '<button class="adm-btn adm-btn-primary adm-btn-sm" data-act="approve" data-id="' + g.id + '">อนุมัติ</button>';
            acts += '<button class="adm-btn adm-btn-danger adm-btn-sm" data-act="reject" data-id="' + g.id + '">ปฏิเสธ</button>';
          }
          if (g.status === 'published') {
            acts += '<button class="adm-btn adm-btn-danger adm-btn-sm" data-act="suspend" data-id="' + g.id + '">ระงับ</button>';
          }
          if (g.status === 'suspended' || g.status === 'rejected') {
            acts += '<button class="adm-btn adm-btn-sm" data-act="restore" data-id="' + g.id + '">คืนสถานะ</button>';
          }
          acts += '<a class="adm-btn adm-btn-sm" href="game.html?slug=' + encodeURIComponent(g.slug) + '" target="_blank" rel="noopener">ดูหน้า</a>';
          return '<tr><td><div class="adm-game"><img src="' + coverUrl(g.cover) + '" alt="" loading="lazy"><div><strong>' + esc(g.title) + (g.pinned ? '<span class="adm-pin-flag">★ ปักหมุด</span>' : '') + '</strong><small>/game/' + esc(g.slug) + ' · ' + esc(g.developer_name || '—') + '</small></div></div></td>' +
            '<td>' + statusBadge(g.status) + (g.rejection_reason ? '<div style="font-size:12px;color:var(--muted);margin-top:4px">เหตุผล: ' + esc(g.rejection_reason) + '</div>' : '') + (g.suspension_reason ? '<div style="font-size:12px;color:var(--muted);margin-top:4px">เหตุผล: ' + esc(g.suspension_reason) + '</div>' : '') + '</td>' +
            '<td style="white-space:nowrap">เข้าชม ' + fmt(g.views) + '<br>คลิกเล่น ' + fmt(g.play_clicks) + '<br>ถูกใจ ' + fmt(g.base_likes) + '</td>' +
            '<td><div class="adm-actions">' + acts + '</div></td></tr>';
        }).join('') + '</tbody></table></div>';

      $$('#gamesTableWrap [data-act]').forEach(function (b) {
        b.addEventListener('click', function () { doGameAction(b.getAttribute('data-id'), b.getAttribute('data-act')); });
      });
    }).catch(function (ex) {
      var host = $('#gamesTableWrap'); if (host) host.innerHTML = '<p class="adm-empty">' + esc(ex.message) + '</p>';
    });
  }

  function doGameAction(id, action) {
    var body = { action: action, id: Number(id) };
    if (action === 'reject' || action === 'suspend') {
      var label = action === 'reject' ? 'เหตุผลที่ปฏิเสธ (อย่างน้อย 5 ตัวอักษร)' : 'เหตุผลที่ระงับการเผยแพร่ (อย่างน้อย 5 ตัวอักษร)';
      var reason = window.prompt(label, '');
      if (reason === null) return;
      reason = reason.trim();
      if (reason.length < 5) { toast('กรุณาระบุเหตุผลอย่างน้อย 5 ตัวอักษร', 'error'); return; }
      body.reason = reason;
    }
    api('admin/games.php', { method: 'POST', body: body }).then(function (d) {
      toast(d.message || 'บันทึกแล้ว');
      if (tab === 'dashboard') renderDashboard();
      else if (tab === 'games') loadGamesTable();
    }).catch(function (ex) { toast(ex.message, 'error'); });
  }

  /* ---------- Users ---------- */
  function renderUsers() {
    var main = $('#admMain');
    main.innerHTML = head('จัดการผู้ใช้', 'บัญชีผู้ใช้ทั้งหมดในฐานข้อมูล — เปลี่ยนบทบาทได้ทันที (ไม่สามารถเปลี่ยนบทบาทตนเองได้)') + '<div id="usersWrap"><p class="adm-empty">กำลังโหลด…</p></div>';
    api('admin/users.php').then(function (d) {
      var host = $('#usersWrap');
      host.innerHTML = '<div class="adm-table-wrap"><table class="adm-table" style="min-width:720px"><thead><tr>' +
        '<th>ผู้ใช้</th><th>อีเมล</th><th>สมัครเมื่อ</th><th>บทบาท</th></tr></thead><tbody>' +
        d.users.map(function (u) {
          var isSelf = user && u.id === user.id;
          var sel = '<select class="adm-input" data-role-for="' + u.id + '" style="height:36px;width:auto;max-width:none;padding:0 10px;font-size:13px"' + (isSelf ? ' disabled title="ไม่สามารถเปลี่ยนบทบาทของตัวเองได้"' : '') + '>' +
            [['player', 'ผู้เล่น'], ['creator', 'นักพัฒนา'], ['moderator', 'ผู้กลั่นกรอง'], ['admin', 'ผู้ดูแลระบบ']].map(function (r) {
              return '<option value="' + r[0] + '"' + (u.role === r[0] ? ' selected' : '') + '>' + r[1] + '</option>';
            }).join('') + '</select>';
          return '<tr><td><div style="display:flex;align-items:center;gap:10px"><span class="adm-avatar">' + esc((u.name || '?').trim().slice(0, 1)) + '</span><div><strong>' + esc(u.name) + '</strong>' + (isSelf ? ' <span class="adm-badge published">คุณ</span>' : '') + '</div></div></td>' +
            '<td>' + esc(u.email) + '</td><td>' + esc(fmtDate(u.created_at)) + '</td><td>' + sel + '</td></tr>';
        }).join('') + '</tbody></table></div>';
      $$('[data-role-for]', host).forEach(function (sel) {
        sel.addEventListener('change', function () {
          api('admin/users.php', { method: 'POST', body: { id: Number(sel.getAttribute('data-role-for')), role: sel.value } })
            .then(function (res) { toast(res.message || 'บันทึกแล้ว'); })
            .catch(function (ex) { toast(ex.message, 'error'); renderUsers(); });
        });
      });
    }).catch(function (ex) { $('#usersWrap').innerHTML = '<p class="adm-empty">' + esc(ex.message) + '</p>'; });
  }

  /* ---------- Reports ---------- */
  function renderReports() {
    var main = $('#admMain');
    main.innerHTML = head('รายงานเนื้อหา', 'รายงานจากผู้เล่นในฐานข้อมูล — ตรวจสอบและดำเนินการ') + '<div id="reportsWrap"><p class="adm-empty">กำลังโหลด…</p></div>';
    api('admin/reports.php').then(function (d) {
      var open = d.reports.filter(function (r) { return r.status === 'open'; }).length;
      var cnt = $('#tabReportCount');
      if (cnt) { cnt.textContent = open; cnt.classList.toggle('adm-hidden', open === 0); }
      var host = $('#reportsWrap');
      if (!d.reports.length) { host.innerHTML = '<p class="adm-empty">ยังไม่มีรายงานเนื้อหา</p>'; return; }
      host.innerHTML = d.reports.map(function (r) {
        var st = r.status === 'open'
          ? '<span class="adm-badge pending"><span class="dot"></span>รอดำเนินการ</span>'
          : (r.status === 'resolved' ? '<span class="adm-badge published"><span class="dot"></span>ดำเนินการแล้ว</span>' : '<span class="adm-badge draft"><span class="dot"></span>ปิดแล้ว — ไม่พบปัญหา</span>');
        var actions = r.status === 'open'
          ? '<div class="adm-actions" style="margin-top:12px">' +
              '<button class="adm-btn adm-btn-primary adm-btn-sm" data-ract="resolve" data-rid="' + r.id + '">ดำเนินการแล้ว</button>' +
              '<button class="adm-btn adm-btn-sm" data-ract="dismiss" data-rid="' + r.id + '">ไม่พบปัญหา / ปิดรายงาน</button>' +
            '</div>'
          : '';
        return '<article class="adm-report">' +
          '<div class="row">' + st + '<span class="adm-badge suspended" style="color:var(--text-2);background:var(--surface-2);border-color:var(--border)">' + esc(r.reason) + '</span>' +
            '<span class="meta" style="margin-left:auto">' + esc(fmtDate(r.created_at)) + ' · ' + esc(timeAgo(r.created_at)) + '</span></div>' +
          '<strong style="font-size:15px;color:var(--heading)">' + esc(r.game_title) + (r.game_slug ? ' <a href="game.html?slug=' + encodeURIComponent(r.game_slug) + '" target="_blank" style="color:var(--primary);font-size:12.5px;text-decoration:none">ดูหน้าเกม</a>' : '') + '</strong>' +
          '<div class="detail">' + esc(r.detail || '') + '</div>' +
          '<div class="meta">ผู้รายงาน: ' + esc(r.reporter_name || 'ไม่ระบุชื่อ') + '</div>' +
          (r.resolution ? '<div class="meta" style="margin-top:6px;color:var(--text-2)"><strong style="color:var(--heading)">สรุปการดำเนินการ:</strong> ' + esc(r.resolution) + '</div>' : '') +
          actions + '</article>';
      }).join('');
      $$('[data-ract]', host).forEach(function (b) {
        b.addEventListener('click', function () {
          var act = b.getAttribute('data-ract'), rid = Number(b.getAttribute('data-rid'));
          var note = window.prompt(act === 'resolve' ? 'บันทึกการดำเนินการ (ไม่บังคับ)' : 'หมายเหตุการปิดรายงาน (ไม่บังคับ)', '');
          if (note === null) return;
          api('admin/reports.php', { method: 'POST', body: { id: rid, action: act, note: note.trim() } })
            .then(function (res) { toast(res.message || 'บันทึกแล้ว'); renderReports(); })
            .catch(function (ex) { toast(ex.message, 'error'); });
        });
      });
    }).catch(function (ex) { $('#reportsWrap').innerHTML = '<p class="adm-empty">' + esc(ex.message) + '</p>'; });
  }

  /* ---------- Settings ---------- */
  function renderSettings() {
    var main = $('#admMain');
    main.innerHTML = head('ตั้งค่าพื้นฐาน', 'การตั้งค่าระดับแพลตฟอร์ม — บันทึกลงฐานข้อมูล') + '<div id="settingsWrap"><p class="adm-empty">กำลังโหลด…</p></div>';
    api('admin/settings.php').then(function (d) {
      var s = d.settings;
      $('#settingsWrap').innerHTML = '<div class="adm-panel" style="max-width:720px">' +
        '<h3>นโยบายการเผยแพร่</h3>' +
        '<label class="adm-switch"><input type="checkbox" id="setApproval"' + (s.require_approval ? ' checked' : '') + '><span><strong>ตรวจสอบเกมก่อนเผยแพร่ (Manual moderation)</strong><small>ค่าเริ่มต้นที่แนะนำ: เกมใหม่ทุกเกมต้องผ่านทีมงานก่อนแสดงต่อสาธารณะ</small></span></label>' +
        '<label class="adm-switch"><input type="checkbox" id="setAccept"' + (s.accept_submissions ? ' checked' : '') + '><span><strong>เปิดรับการส่งเกมใหม่</strong><small>ปิดชั่วคราวได้หากทีมตรวจสอบไม่พอ</small></span></label>' +
        '<div class="adm-field" style="margin-top:14px"><label for="setEmail">อีเมลรับเรื่องร้องเรียน / รายงาน</label><input class="adm-input" id="setEmail" type="email" value="' + esc(s.report_email || '') + '"></div>' +
        '<button class="adm-btn adm-btn-primary" id="saveSettings" type="button">บันทึกการตั้งค่า</button>' +
        '</div>' +
        '<div class="adm-panel" style="max-width:720px"><h3>ข้อมูลแพลตฟอร์ม</h3>' +
          '<div class="adm-list-row"><div class="grow"><small>อัปเดตล่าสุด</small><strong>' + esc(s.updated_at ? fmtDate(s.updated_at) + ' ' + timeAgo(s.updated_at) : '—') + '</strong></div></div>' +
          '<div class="adm-list-row"><div class="grow"><small>เวอร์ชันหลังบ้าน</small><strong>Admin DB v1 · PHP + MySQL (MariaDB)</strong></div></div>' +
        '</div>';
      $('#saveSettings').addEventListener('click', function () {
        api('admin/settings.php', { method: 'POST', body: {
          require_approval: $('#setApproval').checked,
          accept_submissions: $('#setAccept').checked,
          report_email: $('#setEmail').value.trim()
        } }).then(function (res) { toast(res.message || 'บันทึกแล้ว'); })
           .catch(function (ex) { toast(ex.message, 'error'); });
      });
    }).catch(function (ex) { $('#settingsWrap').innerHTML = '<p class="adm-empty">' + esc(ex.message) + '</p>'; });
  }

  /* ---------- boot ---------- */
  api('auth.php?action=me').then(function (d) {
    csrf = d.csrf || '';
    if (d.user && (d.user.role === 'admin' || d.user.role === 'moderator')) {
      user = d.user; showApp();
    } else {
      showLogin();
    }
  }).catch(function () { showLogin(); });
})();
