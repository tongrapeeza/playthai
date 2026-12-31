/* Admin / Moderation dashboard */
(function () {
  'use strict';
  var D = window.GV_DATA, S = window.GV, U = window.GVUI;
  var $ = U.$, $$ = U.$$, esc = U.esc, ic = U.ic;

  var user = null, tab = 'dashboard';
  var gameQuery = '', gameStatus = 'all';

  document.addEventListener('DOMContentLoaded', function () {
    user = S.currentUser();
    if (!user) {
      location.replace('login.html?next=' + encodeURIComponent('admin.html' + location.search));
      return;
    }
    if (user.role !== 'admin' && user.role !== 'moderator') { renderForbidden(); return; }
    tab = U.qs('tab') || 'dashboard';
    if (['dashboard', 'queue', 'games', 'users', 'reports', 'settings'].indexOf(tab) < 0) tab = 'dashboard';
    $('#adminMain').addEventListener('click', onClick);
    $('#adminMain').addEventListener('change', onChange);
    $('#adminMain').addEventListener('input', onInput);
    renderSide();
    route();
  });

  function renderForbidden() {
    $('#adminProfileCard').innerHTML = '<div style="display:flex;align-items:center;gap:12px">' + U.avatarMarkup(user, 'lg') + '<div><strong style="display:block">' + esc(user.name) + '</strong><span class="badge danger" style="margin-top:4px">ไม่มีสิทธิ์เข้าถึง</span></div></div>';
    $('#adminNav').innerHTML = '<a href="index.html">' + ic('arrow-left') + ' <span>กลับหน้าแรก</span></a>';
    $('#adminMain').innerHTML = '<div class="empty"><div class="big">' + ic('lock') + '</div><h3>คุณไม่มีสิทธิ์เข้าถึงหลังบ้านผู้ดูแล</h3><p>พื้นที่นี้สำหรับผู้ดูแลระบบและผู้กลั่นกรองเนื้อหาเท่านั้น</p><a href="index.html" class="btn btn-primary">กลับหน้าแรก</a></div>';
  }

  /* ============ Sidebar ============ */
  function renderSide() {
    var roleLabel = user.role === 'admin' ? 'ผู้ดูแลระบบ' : 'ผู้กลั่นกรองเนื้อหา';
    $('#adminProfileCard').innerHTML =
      '<div style="display:flex;align-items:center;gap:12px">' + U.avatarMarkup(user, 'lg') +
      '<div><strong style="display:block;font-size:15px;line-height:1.35">' + esc(user.name) + '</strong><span class="badge info" style="margin-top:4px">' + roleLabel + '</span></div></div>' +
      '<p class="muted" style="font-size:13px;margin:10px 0 0">จัดการเกม ผู้ใช้ และรายงานเนื้อหา</p>';

    var pending = S.state.userGames.filter(function (g) { return g.status === 'pending'; }).length;
    var openReports = S.openReports().length;
    var items = [
      { key: 'dashboard', href: 'admin.html?tab=dashboard', icon: 'dashboard', label: 'แดชบอร์ด' },
      { key: 'queue', href: 'admin.html?tab=queue', icon: 'clock', label: 'คิวตรวจสอบเกม', count: pending },
      { key: 'games', href: 'admin.html?tab=games', icon: 'gamepad', label: 'จัดการเกม' },
      { key: 'users', href: 'admin.html?tab=users', icon: 'users', label: 'จัดการผู้ใช้' },
      { key: 'reports', href: 'admin.html?tab=reports', icon: 'flag', label: 'รายงานเนื้อหา', count: openReports },
      { key: 'settings', href: 'admin.html?tab=settings', icon: 'settings', label: 'ตั้งค่าพื้นฐาน' }
    ];
    var html = items.map(function (it) {
      return '<a href="' + it.href + '"' + (tab === it.key ? ' class="active" aria-current="page"' : '') + '>' + ic(it.icon) + ' <span>' + it.label + '</span>' + (it.count ? '<span class="count">' + it.count + '</span>' : '') + '</a>';
    }).join('');
    html += '<div class="sep"></div><a href="studio.html">' + ic('edit') + ' <span>Creator Studio ของฉัน</span></a><a href="index.html">' + ic('external') + ' <span>ดูหน้าเว็บจริง</span></a>';
    $('#adminNav').innerHTML = html;
  }

  function route() {
    if (tab === 'queue') return renderQueue();
    if (tab === 'games') return renderGames();
    if (tab === 'users') return renderUsers();
    if (tab === 'reports') return renderReports();
    if (tab === 'settings') return renderSettings();
    return renderDashboard();
  }
  function refresh() { renderSide(); route(); }

  function head(title, sub, right) {
    return '<div class="dash-head"><div><h1>' + title + '</h1><p>' + sub + '</p></div>' + (right || '') + '</div>';
  }
  function statCard(icon, value, label) {
    return '<div class="stat-card"><div class="ico">' + ic(icon) + '</div><strong>' + value + '</strong><span>' + label + '</span></div>';
  }
  function devName(slug) { var d = S.developer(slug); return d ? d.name : (slug || '—'); }
  function seeded(g) { return Object.assign({}, g, { _isSeed: g.id.indexOf('g-0') === 0 }); }

  /* ============ Dashboard ============ */
  function renderDashboard() {
    var all = S.allGames();
    var published = all.filter(function (g) { return g.status === 'published'; });
    var pending = all.filter(function (g) { return g.status === 'pending'; });
    var openReports = S.openReports();
    var views = all.reduce(function (s, g) { return s + g.views; }, 0);
    var plays = all.reduce(function (s, g) { return s + g.playClicks; }, 0);

    var html = head('แดชบอร์ดผู้ดูแล', 'ภาพรวมแพลตฟอร์มและสิ่งที่รอการดำเนินการ', '<a href="admin.html?tab=queue" class="btn btn-primary">' + ic('clock') + ' ไปคิวตรวจสอบ' + (pending.length ? ' (' + pending.length + ')' : '') + '</a>');
    html += '<div class="stat-grid">' +
      statCard('gamepad', U.fmtNum(published.length), 'เกมที่เผยแพร่อยู่') +
      statCard('clock', pending.length, 'เกมรอตรวจสอบ') +
      statCard('users', S.state.users.length, 'สมาชิกทั้งหมด') +
      statCard('flag', openReports.length, 'รายงานที่ยังไม่ปิด') +
      statCard('eye', U.fmtNum(views), 'ยอดเข้าชมหน้ารวม') +
      statCard('play', U.fmtNum(plays), 'คลิกทดลองเล่นรวม') +
      '</div>';

    html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:18px">';
    // pending preview
    html += '<section class="panel"><div class="panel-title"><span class="pt">' + ic('clock') + ' รอตรวจสอบล่าสุด</span><a href="admin.html?tab=queue" class="link" style="font-size:13.5px">ดูทั้งหมด</a></div>';
    if (!pending.length) html += '<p class="muted" style="margin:0">ไม่มีเกมรอตรวจสอบในขณะนี้</p>';
    else html += pending.slice(0, 4).map(function (g) {
      return '<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--border)">' +
        '<span class="thumb-sm">' + U.coverBlock(g) + '</span>' +
        '<div style="flex:1;min-width:0"><strong style="display:block;font-size:14px">' + esc(g.title) + '</strong><span class="muted" style="font-size:12.5px">' + esc(devName(g.developer)) + ' · ส่งเมื่อ ' + esc(U.timeAgo(g.submittedAt || g.updatedAt)) + '</span></div>' +
        '<button type="button" class="btn btn-success btn-sm" data-act="approve" data-id="' + esc(g.id) + '">อนุมัติ</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-act="reject" data-id="' + esc(g.id) + '">ปฏิเสธ</button>' +
      '</div>';
    }).join('');
    html += '</section>';

    // reports preview
    html += '<section class="panel"><div class="panel-title"><span class="pt">' + ic('flag') + ' รายงานล่าสุด</span><a href="admin.html?tab=reports" class="link" style="font-size:13.5px">ดูทั้งหมด</a></div>';
    if (!S.state.reports.length) html += '<p class="muted" style="margin:0">ยังไม่มีรายงานเนื้อหา</p>';
    else html += S.state.reports.slice(0, 4).map(function (r) {
      var st = r.status === 'open' ? '<span class="badge warning"><span class="dot"></span>รอดำเนินการ</span>' : r.status === 'resolved' ? '<span class="badge success"><span class="dot"></span>ดำเนินการแล้ว</span>' : '<span class="badge neutral"><span class="dot"></span>ไม่พบปัญหา</span>';
      return '<div style="padding:10px 0;border-bottom:1px solid var(--border)"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><strong style="font-size:14px">' + esc(r.gameTitle) + '</strong>' + st + '<span class="muted" style="font-size:12.5px;margin-left:auto">' + esc(U.timeAgo(r.at)) + '</span></div><div class="muted" style="font-size:13px;margin-top:3px">' + esc(r.reason) + '</div></div>';
    }).join('');
    html += '</section></div>';

    // pinned featured projects
    var pinned = S.pinnedGames();
    html += '<section class="panel" style="margin-bottom:18px"><div class="panel-title"><span class="pt">' + ic('star') + ' โปรเจกต์เด่น (ปักหมุดอยู่)</span><a href="admin.html?tab=games" class="link" style="font-size:13.5px">ไปหน้าจัดการเกมเพื่อปักหมุด</a></div>';
    if (!pinned.length) html += '<p class="muted" style="margin:0">ยังไม่มีโปรเจกต์ที่ปักหมุด — ไปที่ “จัดการเกม” แล้วกด “ปักหมุดเด่น” เพื่อให้เกมขึ้นสไลด์แบนเนอร์และช่องเกมแนะนำบนหน้าแรก</p>';
    else html += pinned.map(function (g) {
      return '<div style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--border)">' +
        '<span class="thumb-sm">' + U.coverBlock(g) + '</span>' +
        '<div style="flex:1;min-width:0"><strong style="display:block;font-size:14px">' + esc(g.title) + '</strong><span class="muted" style="font-size:12.5px">' + esc(devName(g.developer)) + ' · ' + esc(U.catName(g.category)) + '</span></div>' +
        '<button type="button" class="btn btn-outline btn-sm" data-act="unpin" data-slug="' + esc(g.slug) + '">' + ic('star') + ' เลิกปักหมุด</button>' +
      '</div>';
    }).join('');
    html += '</section>';

    // top games
    var top = published.slice().sort(function (a, b) { return b.playClicks - a.playClicks; }).slice(0, 5);
    html += '<section style="margin-top:20px"><div class="panel-title"><span class="pt">' + ic('chart') + ' เกมยอดนิยม (คลิกทดลองเล่น)</span><a href="admin.html?tab=games" class="link" style="font-size:13.5px">จัดการเกม</a></div><div class="table-wrap"><table class="table"><thead><tr><th>#</th><th>เกม</th><th>นักพัฒนา</th><th>เข้าชม</th><th>คลิกทดลองเล่น</th><th>ถูกใจ</th></tr></thead><tbody>' +
      top.map(function (g, i) {
        return '<tr><td class="num"><strong>' + (i + 1) + '</strong></td><td><div class="mini"><span class="thumb-sm">' + U.coverBlock(g) + '</span><div><strong>' + esc(g.title) + '</strong><span>' + esc(U.catName(g.category)) + '</span></div></div></td><td>' + esc(devName(g.developer)) + '</td><td class="num">' + U.fmtNum(g.views) + '</td><td class="num">' + U.fmtNum(g.playClicks) + '</td><td class="num">' + U.fmtNum(g.likes) + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';

    $('#adminMain').innerHTML = html;
  }

  /* ============ Review queue ============ */
  function renderQueue() {
    var pending = S.state.userGames.filter(function (g) { return g.status === 'pending'; }).sort(function (a, b) { return new Date(a.submittedAt || a.updatedAt) - new Date(b.submittedAt || b.updatedAt); });
    var html = head('คิวตรวจสอบเกม', 'ตรวจสอบข้อมูลเกมก่อนเผยแพร่ — ผู้สร้างจะเห็นเหตุผลหากไม่ผ่าน', '<span class="badge warning lg"><span class="dot"></span>รอตรวจสอบ ' + pending.length + ' เกม</span>');
    if (!pending.length) {
      html += '<div class="empty"><div class="big">' + ic('check-circle') + '</div><h3>ไม่มีเกมรอตรวจสอบ</h3><p>ทุกเกมได้รับการดำเนินการแล้ว เมื่อมีนักพัฒนาส่งเกมใหม่ รายการจะปรากฏที่นี่</p></div>';
      $('#adminMain').innerHTML = html; return;
    }
    html += pending.map(function (g) {
      return '<article class="panel" style="margin-bottom:16px;display:grid;grid-template-columns:104px 1fr;gap:20px;align-items:start">' +
        '<div style="aspect-ratio:3/4;border-radius:var(--radius-sm);overflow:hidden;position:relative">' + U.coverBlock(g) + '</div>' +
        '<div style="min-width:0">' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px">' + U.statusBadge(g.status) + '<span class="badge grad">' + esc(U.catName(g.category)) + '</span><span class="badge cyan">' + esc(U.methodName(g.method)) + '</span>' + (g.aiGameplay ? '<span class="badge info">AI ในกลไกการเล่น</span>' : '') + '</div>' +
          '<h2 style="font-size:20px;margin:0 0 2px">' + esc(g.title) + ' <span class="muted" style="font-size:14.5px;font-weight:500">' + esc(g.titleTh || '') + '</span></h2>' +
          '<div class="muted" style="font-size:13px;margin-bottom:10px">โดย <a href="' + U.devUrl(g.developer) + '" style="color:var(--primary);font-weight:600">' + esc(devName(g.developer)) + '</a> · ส่งเมื่อ ' + esc(U.fmtDate(g.submittedAt || g.updatedAt)) + ' · ภาษา' + esc(g.language || 'ไทย') + ' · ' + esc(g.ageRating || 'ทุกอายุ') + '</div>' +
          '<p style="font-size:14.5px;color:var(--text-2);margin:0 0 12px">' + esc(g.shortDescription) + '</p>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13px;margin-bottom:14px;color:var(--text-2)">' +
            '<span style="display:inline-flex;align-items:center;gap:5px">' + ic('monitor') + (g.platforms || []).map(U.platShort).join(', ') + '</span>' +
            '<span style="display:inline-flex;align-items:center;gap:5px">' + ic('wrench') + ((g.tools || []).length ? esc(g.tools.join(', ')) : '—') + '</span>' +
            '<span style="display:inline-flex;align-items:center;gap:5px">' + ic('link') + '<a href="' + esc(g.gameUrl) + '" target="_blank" rel="noopener noreferrer nofollow" style="color:var(--primary)">' + esc(g.gameUrl) + '</a></span>' +
            '<span style="display:inline-flex;align-items:center;gap:5px">' + (g.rightsConfirmed ? '<span style="color:var(--success);display:inline-flex">' + ic('check') + '</span> ยืนยันสิทธิ์แล้ว' : '<span style="color:var(--warning);display:inline-flex">' + ic('alert') + '</span> ยังไม่ยืนยันสิทธิ์') + '</span>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
            '<button type="button" class="btn btn-success" data-act="approve" data-id="' + esc(g.id) + '">' + ic('check') + ' อนุมัติและเผยแพร่</button>' +
            '<button type="button" class="btn btn-danger" data-act="reject" data-id="' + esc(g.id) + '">' + ic('x') + ' ปฏิเสธพร้อมเหตุผล</button>' +
            '<a class="btn btn-outline" href="' + U.gameUrl(g.slug) + '" target="_blank" rel="noopener">' + ic('eye') + ' ดูหน้าเกม (ตัวอย่าง)</a>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
    $('#adminMain').innerHTML = html;
  }

  /* ============ Games management ============ */
  function renderGames() {
    var html = head('จัดการเกม', 'เกมทั้งหมดบนแพลตฟอร์ม รวมถึงเกมที่ส่งโดยสมาชิก (เกมตัวอย่างจาก seed จะแก้ไขสถานะไม่ได้)');
    html += '<div class="toolbar">' +
      '<input id="adminGameSearch" class="input" type="search" placeholder="ค้นหาชื่อเกมหรือนักพัฒนา…" value="' + esc(gameQuery) + '">' +
      '<select id="adminGameStatus" class="select">' +
        ['all', 'published', 'pending', 'draft', 'rejected', 'suspended'].map(function (s) { return '<option value="' + s + '"' + (gameStatus === s ? ' selected' : '') + '>' + (s === 'all' ? 'ทุกสถานะ' : (U.STATUS[s] || {}).label || s) + '</option>'; }).join('') +
      '</select></div>';
    html += '<div id="adminGamesTable"></div>';
    $('#adminMain').innerHTML = html;
    renderGamesTable(S.allGames().map(seeded));
  }

  function renderGamesTable(all) {
    var list = all.filter(function (g) {
      var q = gameQuery.toLowerCase();
      var matchQ = !q || (g.title + ' ' + (g.titleTh || '') + ' ' + devName(g.developer) + ' ' + g.slug).toLowerCase().indexOf(q) >= 0;
      var matchS = gameStatus === 'all' || g.status === gameStatus;
      return matchQ && matchS;
    }).sort(function (a, b) { return new Date(b.updatedAt || b.publishedAt || b.createdAt || 0) - new Date(a.updatedAt || a.publishedAt || a.createdAt || 0); });

    var host = $('#adminGamesTable'); if (!host) return;
    if (!list.length) { host.innerHTML = '<div class="empty"><div class="big">' + ic('search') + '</div><h3>ไม่พบเกมตามเงื่อนไข</h3><p>ลองค้นหาด้วยคำอื่นหรือเปลี่ยนตัวกรองสถานะ</p></div>'; return; }
    host.innerHTML = '<div class="table-wrap"><table class="table" style="min-width:880px"><thead><tr><th>เกม</th><th>นักพัฒนา</th><th>สถานะ</th><th>สถิติ</th><th>การจัดการ</th></tr></thead><tbody>' +
      list.map(function (g) {
        var acts = '<a class="btn btn-outline btn-sm" href="' + U.gameUrl(g.slug) + '" target="_blank" rel="noopener">' + ic('eye') + ' ดู</a>';
        if (g.status === 'published') {
          acts += g.pinned
            ? '<button type="button" class="btn btn-outline btn-sm" data-act="unpin" data-slug="' + esc(g.slug) + '" title="นำออกจากโปรเจกต์เด่น">' + ic('star') + ' เลิกปักหมุด</button>'
            : '<button type="button" class="btn btn-primary btn-sm" data-act="pin" data-slug="' + esc(g.slug) + '" title="ปักหมุดเป็นโปรเจกต์เด่นบนหน้าแรก">' + ic('star') + ' ปักหมุดเด่น</button>';
        }
        if (!g._isSeed) {
          if (g.status === 'pending') acts += '<button type="button" class="btn btn-success btn-sm" data-act="approve" data-id="' + esc(g.id) + '">อนุมัติ</button><button type="button" class="btn btn-danger btn-sm" data-act="reject" data-id="' + esc(g.id) + '">ปฏิเสธ</button>';
          else if (g.status === 'published') acts += '<button type="button" class="btn btn-danger btn-sm" data-act="suspend" data-id="' + esc(g.id) + '">' + ic('ban') + ' ระงับ</button>';
          else if (g.status === 'suspended') acts += '<button type="button" class="btn btn-success btn-sm" data-act="restore" data-id="' + esc(g.id) + '">' + ic('refresh') + ' คืนสถานะ</button>';
        } else if (g.status === 'published' && !g.pinned) {
          acts += '<span class="muted" style="font-size:12px;align-self:center">ข้อมูลตัวอย่าง</span>';
        }
        return '<tr><td><div class="mini"><span class="thumb-sm">' + U.coverBlock(g) + '</span><div><strong>' + esc(g.title) + '</strong><span>/game/' + esc(g.slug) + '</span></div></div></td>' +
          '<td>' + esc(devName(g.developer)) + '</td>' +
          '<td>' + U.statusBadge(g.status) + '</td>' +
          '<td class="num muted">เข้าชม ' + U.fmtNum(g.views) + '<br>เล่น ' + U.fmtNum(g.playClicks) + '<br>ถูกใจ ' + U.fmtNum(g.likes) + '</td>' +
          '<td><div class="actions">' + acts + '</div></td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  /* ============ Users ============ */
  function renderUsers() {
    var html = head('จัดการผู้ใช้', 'สมาชิกทั้งหมด เปลี่ยนบทบาทได้ทันที (ไม่สามารถเปลี่ยนบทบาทของตัวเองได้)');
    html += '<div class="table-wrap"><table class="table" style="min-width:760px"><thead><tr><th>ผู้ใช้</th><th>อีเมล</th><th>สมัครเมื่อ</th><th>บทบาท</th><th>เกมที่ส่ง</th></tr></thead><tbody>' +
      S.state.users.map(function (u) {
        var isSelf = u.id === user.id;
        var roleSel = '<select class="select" data-role-for="' + esc(u.id) + '" style="padding:7px 30px 7px 10px;font-size:13px;width:auto"' + (isSelf ? ' disabled title="ไม่สามารถเปลี่ยนบทบาทของตัวเองได้"' : '') + '>' +
          [['player', 'ผู้เล่น'], ['creator', 'นักพัฒนา'], ['moderator', 'ผู้กลั่นกรอง'], ['admin', 'ผู้ดูแลระบบ']].map(function (r) { return '<option value="' + r[0] + '"' + (u.role === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select>';
        var dev = u.developerSlug ? '<div class="muted" style="font-size:12.5px">นักพัฒนา: ' + esc(devName(u.developerSlug)) + '</div>' : '';
        var sent = S.state.userGames.filter(function (g) { return g.ownerId === u.id; }).length;
        return '<tr><td><div style="display:flex;align-items:center;gap:10px">' + U.avatarMarkup(u) + '<div><strong>' + esc(u.name) + '</strong>' + (isSelf ? ' <span class="badge cyan">คุณ</span>' : '') + dev + '</div></div></td>' +
          '<td>' + esc(u.email) + '</td><td>' + esc(U.fmtDate(u.joinedAt)) + '</td><td>' + roleSel + '</td><td class="num">' + sent + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    $('#adminMain').innerHTML = html;
  }

  /* ============ Reports ============ */
  function renderReports() {
    var reports = S.state.reports;
    var openCount = S.openReports().length;
    var html = head('รายงานเนื้อหา', 'รายงานจากผู้เล่น — ตรวจสอบและดำเนินการกับเกมที่ถูกรายงาน', '<span class="badge ' + (openCount ? 'warning' : 'success') + ' lg"><span class="dot"></span>รอดำเนินการ ' + openCount + ' รายการ</span>');
    if (!reports.length) {
      html += '<div class="empty"><div class="big">' + ic('flag') + '</div><h3>ยังไม่มีรายงานเนื้อหา</h3><p>เมื่อผู้เล่นกด “รายงาน” ที่หน้าเกม รายการจะปรากฏที่นี่</p></div>';
      $('#adminMain').innerHTML = html; return;
    }
    html += reports.map(function (r) {
      var g = S.gameBySlug(r.gameSlug);
      var isOpen = r.status === 'open';
      var st = r.status === 'open' ? '<span class="badge warning"><span class="dot"></span>รอดำเนินการ</span>' : r.status === 'resolved' ? '<span class="badge success"><span class="dot"></span>ดำเนินการแล้ว</span>' : '<span class="badge neutral"><span class="dot"></span>ปิดแล้ว — ไม่พบปัญหา</span>';
      return '<article class="panel" style="margin-bottom:14px">' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px">' + st + '<span class="badge danger">' + esc(r.reason) + '</span><span class="muted" style="font-size:12.5px;margin-left:auto">' + esc(U.fmtDate(r.at)) + ' · ' + esc(U.timeAgo(r.at)) + '</span></div>' +
        '<div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap">' +
          (g ? '<span class="thumb-sm">' + U.coverBlock(g) + '</span>' : '') +
          '<div style="flex:1;min-width:240px">' +
            '<strong style="font-size:15.5px">' + esc(r.gameTitle) + '</strong>' +
            (g ? ' <a href="' + U.gameUrl(g.slug) + '" target="_blank" rel="noopener" style="color:var(--primary);font-size:13px;font-weight:600">ดูหน้าเกม</a>' : '') +
            '<p style="margin:6px 0 4px;color:var(--text-2);font-size:14.5px;white-space:pre-line">' + esc(r.detail) + '</p>' +
            '<div class="muted" style="font-size:12.5px">ผู้รายงาน: ' + esc(r.reporterName || 'ไม่ระบุชื่อ') + (g ? ' · เจ้าของเกม: ' + esc(devName(g.developer)) : '') + '</div>' +
            (r.resolution ? '<div class="notice" style="margin-top:10px;padding:10px 12px"><span class="ico">' + ic('message') + '</span><div><strong>สรุปการดำเนินการ:</strong> ' + esc(r.resolution) + '</div></div>' : '') +
          '</div>' +
        '</div>' +
        (isOpen ? '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">' +
          '<button type="button" class="btn btn-primary btn-sm" data-act="report-resolve" data-id="' + esc(r.id) + '">' + ic('check') + ' ดำเนินการแล้ว</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-act="report-dismiss" data-id="' + esc(r.id) + '">ไม่พบปัญหา / ปิดรายงาน</button>' +
        '</div>' : '') +
      '</article>';
    }).join('');
    $('#adminMain').innerHTML = html;
  }

  /* ============ Settings ============ */
  function renderSettings() {
    var st = S.state.settings || {};
    var html = head('ตั้งค่าพื้นฐาน', 'การตั้งค่าระดับแพลตฟอร์ม (บันทึกในเบราว์เซอร์ของคุณสำหรับต้นแบบนี้)');
    html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:18px;align-items:start">' +
      '<section class="form-section" style="margin:0"><h3>นโยบายการเผยแพร่</h3>' +
        '<label class="toggle-row" style="margin-bottom:10px"><input type="checkbox" id="setApproval"' + (st.requireApproval !== false ? ' checked' : '') + '><span><strong>ตรวจสอบเกมก่อนเผยแพร่ (Manual moderation)</strong><small>ค่าเริ่มต้นที่แนะนำ: เกมใหม่ทุกเกมต้องผ่านทีมงานก่อนแสดงต่อสาธารณะ</small></span></label>' +
        '<label class="toggle-row" style="margin-bottom:12px"><input type="checkbox" id="setAccept"' + (st.acceptSubmissions !== false ? ' checked' : '') + '><span><strong>เปิดรับการส่งเกมใหม่</strong><small>ปิดชั่วคราวได้หากทีมตรวจสอบไม่พอ</small></span></label>' +
        '<div class="field"><label for="setEmail">อีเมลรับเรื่องร้องเรียน / รายงาน</label><input id="setEmail" class="input" value="' + esc(st.reportEmail || '') + '"></div>' +
        '<button type="button" class="btn btn-primary" data-act="save-settings">' + ic('save') + ' บันทึกการตั้งค่า</button>' +
      '</section>' +
      '<section class="form-section" style="margin:0"><h3>ข้อมูลแพลตฟอร์ม</h3>' +
        '<table class="info-table"><tbody>' +
          '<tr><th>ชื่อแพลตฟอร์ม</th><td>PLAY-THAI</td></tr>' +
          '<tr><th>ภาษาหลัก</th><td>ภาษาไทย</td></tr>' +
          '<tr><th>รูปแบบธุรกิจเริ่มต้น</th><td>ลงเกมฟรี (Free Listing)</td></tr>' +
          '<tr><th>วิธีเล่นเกม (MVP)</th><td>ลิงก์ภายนอก (External URL)</td></tr>' +
          '<tr><th>เวอร์ชันต้นแบบ</th><td>Prototype 0.2 · ข้อมูลเก็บใน localStorage</td></tr>' +
        '</tbody></table>' +
      '</section>' +
      '<section class="form-section" style="margin:0;border-color:var(--danger-bd)"><h3>รีเซ็ตข้อมูลต้นแบบ</h3>' +
        '<p class="muted" style="font-size:14px">ล้างข้อมูลทั้งหมดในเบราว์เซอร์นี้ (บัญชีที่สมัคร เกมที่ส่ง รีวิว รายงาน และการตั้งค่า) แล้วกลับไปใช้ข้อมูลตัวอย่างเริ่มต้น</p>' +
        '<button type="button" class="btn btn-danger" data-act="reset-all">' + ic('trash') + ' รีเซ็ตข้อมูลทั้งหมด</button>' +
      '</section>' +
    '</div>';
    $('#adminMain').innerHTML = html;
  }

  /* ============ Events ============ */
  function onInput(e) {
    if (e.target.id === 'adminGameSearch') { gameQuery = e.target.value.trim(); renderGamesTable(S.allGames().map(seeded)); }
  }

  function onChange(e) {
    if (e.target.id === 'adminGameStatus') { gameStatus = e.target.value; renderGamesTable(S.allGames().map(seeded)); return; }
    var roleSel = e.target.closest('[data-role-for]');
    if (roleSel) {
      var uid = roleSel.getAttribute('data-role-for');
      var target = S.state.users.find(function (u) { return u.id === uid; });
      if (!target) return;
      var newRole = roleSel.value;
      if (newRole === 'creator' && !target.developerSlug) {
        var res = S.becomeCreator(target.id, target.name);
        if (res.ok) S.state.users.find(function (u) { return u.id === uid; }).role = 'creator';
      } else {
        S.setUserRole(uid, newRole);
      }
      U.toast('เปลี่ยนบทบาทของ ' + target.name + ' เป็น ' + roleSel.options[roleSel.selectedIndex].text, 'success');
      refresh();
    }
  }

  function onApprove(id) {
    var g = S.state.userGames.find(function (x) { return x.id === id; });
    if (!g || g.status !== 'pending') { U.toast('ไม่พบเกมหรือเกมไม่ได้อยู่ในคิวตรวจสอบ', 'error'); refresh(); return; }
    S.setGameStatus(id, 'published', { by: user.name, reason: 'ผ่านการตรวจสอบ' });
    U.toast('อนุมัติและเผยแพร่ “' + g.title + '” แล้ว เกมปรากฏบนหน้าเว็บสาธารณะทันที', 'success');
    refresh();
  }

  function onReject(id) {
    var g = S.state.userGames.find(function (x) { return x.id === id; });
    if (!g) return;
    U.openModal('<div class="modal-head"><h3>ปฏิเสธเกม “' + esc(g.title) + '”</h3><button class="icon-btn modal-close" onclick="GVUI.closeModal()" aria-label="ปิด">' + ic('x') + '</button></div>' +
      '<p class="modal-sub">ผู้สร้างจะเห็นเหตุผลนี้ในหน้า “เกมของฉัน” และสามารถแก้ไขแล้วส่งใหม่ได้</p>' +
      '<form id="rejectForm" novalidate><div class="field" data-field="reason"><label for="rejectReason">เหตุผลที่ปฏิเสธ <span class="req">*</span></label>' +
      '<textarea id="rejectReason" class="textarea" placeholder="เช่น ลิงก์ทดลองเล่นใช้งานไม่ได้ / ภาพปกไม่ตรงกับเนื้อหาเกม / ยังไม่มีการยืนยันสิทธิ์ในสื่อ…"></textarea>' +
      '<span class="error">กรุณาระบุเหตุผลอย่างน้อย 5 ตัวอักษร</span></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="GVUI.closeModal()">ยกเลิก</button><button type="submit" class="btn btn-danger">ยืนยันการปฏิเสธ</button></div></form>');
    $('#rejectForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var reason = $('#rejectReason').value.trim();
      if (reason.length < 5) { $('#rejectReason').closest('.field').classList.add('invalid'); return; }
      S.setGameStatus(id, 'rejected', { by: user.name, reason: reason });
      U.closeModal();
      U.toast('ปฏิเสธ “' + g.title + '” และแจ้งเหตุผลให้ผู้สร้างแล้ว', 'success');
      refresh();
    });
    $('#rejectReason').addEventListener('input', function () { this.closest('.field').classList.remove('invalid'); });
  }

  function onSuspend(id) {
    var g = S.state.userGames.find(function (x) { return x.id === id; });
    if (!g) return;
    U.openModal('<div class="modal-head"><h3>ระงับการเผยแพร่ “' + esc(g.title) + '”</h3><button class="icon-btn modal-close" onclick="GVUI.closeModal()" aria-label="ปิด">' + ic('x') + '</button></div>' +
      '<p class="modal-sub">เกมจะถูกซ่อนจากหน้าเว็บสาธารณะทันที จนกว่าจะคืนสถานะ</p>' +
      '<form id="suspendForm" novalidate><div class="field"><label for="suspendReason">เหตุผลในการระงับ <span class="req">*</span></label>' +
      '<textarea id="suspendReason" class="textarea" placeholder="เช่น ได้รับรายงานเรื่องลิขสิทธิ์ / ลิงก์ปลายทางเปลี่ยนเป็นเนื้อหาที่ไม่เหมาะสม…"></textarea>' +
      '<span class="error">กรุณาระบุเหตุผลอย่างน้อย 5 ตัวอักษร</span></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="GVUI.closeModal()">ยกเลิก</button><button type="submit" class="btn btn-danger">ยืนยันการระงับ</button></div></form>');
    $('#suspendForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var reason = $('#suspendReason').value.trim();
      if (reason.length < 5) { $('#suspendReason').closest('.field').classList.add('invalid'); return; }
      g.suspensionReason = reason;
      S.setGameStatus(id, 'suspended', { by: user.name, reason: reason });
      U.closeModal();
      U.toast('ระงับการเผยแพร่ “' + g.title + '” แล้ว', 'success');
      refresh();
    });
    $('#suspendReason').addEventListener('input', function () { this.closest('.field').classList.remove('invalid'); });
  }

  function onResolveReport(id, status) {
    var r = S.state.reports.find(function (x) { return x.id === id; });
    if (!r) return;
    var g = S.gameBySlug(r.gameSlug);
    var canSuspend = g && g.ownerId;
    U.openModal('<div class="modal-head"><h3>สรุปการดำเนินการ</h3><button class="icon-btn modal-close" onclick="GVUI.closeModal()" aria-label="ปิด">' + ic('x') + '</button></div>' +
      '<p class="modal-sub">รายงาน: ' + esc(r.reason) + ' — เกม “' + esc(r.gameTitle) + '”</p>' +
      '<form id="resolveForm" novalidate>' +
      (status === 'resolved' ? '<div class="field"><label for="resolveNote">บันทึกการดำเนินการ</label><textarea id="resolveNote" class="textarea" placeholder="เช่น ตรวจสอบแล้วลิงก์ใช้งานได้ปกติ / แจ้งผู้พัฒนาให้แก้ไขภาพปกแล้ว"></textarea>' +
        (canSuspend ? '<label class="toggle-row" style="margin-top:10px"><input type="checkbox" id="resolveSuspend"><span><strong>ระงับการเผยแพร่เกมนี้ด้วย</strong><small>เกมจะถูกซ่อนจากหน้าเว็บจนกว่าผู้ดูแลจะคืนสถานะ</small></span></label>' : '<span class="hint" style="margin-top:8px">เกมตัวอย่าง (seed) ไม่สามารถระงับได้ในต้นแบบ</span>') + '</div>'
        : '<p class="muted" style="font-size:14.5px">ยืนยันว่าตรวจสอบแล้วไม่พบปัญหา และปิดรายงานนี้</p>') +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="GVUI.closeModal()">ยกเลิก</button><button type="submit" class="btn btn-primary">' + (status === 'resolved' ? 'บันทึกและปิดรายงาน' : 'ปิดรายงาน') + '</button></div></form>');
    $('#resolveForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var note = status === 'resolved' ? $('#resolveNote').value.trim() : 'ตรวจสอบแล้วไม่พบปัญหาที่ต้องดำเนินการ';
      var doSuspend = status === 'resolved' && $('#resolveSuspend') && $('#resolveSuspend').checked;
      if (doSuspend && g) { g.suspensionReason = 'ระงับจากรายงาน: ' + r.reason; S.setGameStatus(g.id, 'suspended', { by: user.name, reason: g.suspensionReason }); }
      S.updateReport(id, status, note || (status === 'resolved' ? 'ดำเนินการแล้ว' : 'ไม่พบปัญหา'));
      U.closeModal();
      U.toast(status === 'resolved' ? 'บันทึกการดำเนินการและปิดรายงานแล้ว' : 'ปิดรายงานแล้ว (ไม่พบปัญหา)', 'success');
      refresh();
    });
  }

  function onClick(e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var id = b.getAttribute('data-id'), act = b.getAttribute('data-act');
    if (act === 'approve') onApprove(id);
    else if (act === 'reject') onReject(id);
    else if (act === 'suspend') onSuspend(id);
    else if (act === 'restore') {
      var g = S.state.userGames.find(function (x) { return x.id === id; });
      if (!g) return;
      S.setGameStatus(id, 'published', { by: user.name, reason: 'คืนสถานะการเผยแพร่' });
      U.toast('คืนสถานะการเผยแพร่ “' + g.title + '” แล้ว', 'success'); refresh();
    } else if (act === 'pin' || act === 'unpin') {
      var slug = b.getAttribute('data-slug');
      var pg = S.gameBySlug(slug);
      if (!pg) return;
      if (act === 'pin' && pg.status !== 'published') { U.toast('ปักหมุดได้เฉพาะเกมที่เผยแพร่แล้ว', 'error'); refresh(); return; }
      S.setPinned(slug, act === 'pin');
      U.toast(act === 'pin'
        ? 'ปักหมุด “' + pg.title + '” เป็นโปรเจกต์เด่นแล้ว — แสดงบนหน้าแรกทันที'
        : 'นำ “' + pg.title + '” ออกจากโปรเจกต์เด่นแล้ว', 'success');
      refresh();
    } else if (act === 'report-resolve') onResolveReport(id, 'resolved');
    else if (act === 'report-dismiss') onResolveReport(id, 'dismissed');
    else if (act === 'save-settings') {
      S.state.settings = {
        requireApproval: $('#setApproval').checked, acceptSubmissions: $('#setAccept').checked,
        reportEmail: $('#setEmail').value.trim()
      };
      try { localStorage.setItem('playthai_state_v1', JSON.stringify(S.state)); } catch (err) {}
      U.toast('บันทึกการตั้งค่าแล้ว', 'success');
    } else if (act === 'reset-all') {
      U.openModal('<div class="modal-head"><h3>รีเซ็ตข้อมูลทั้งหมด?</h3><button class="icon-btn modal-close" onclick="GVUI.closeModal()" aria-label="ปิด">' + ic('x') + '</button></div><p class="modal-sub">บัญชีที่สมัคร เกมที่ส่ง รีวิว รายงาน และการตั้งค่าทั้งหมดในเบราว์เซอร์นี้จะถูกลบและกลับเป็นข้อมูลตัวอย่างเริ่มต้น</p>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="GVUI.closeModal()">ยกเลิก</button><button type="button" class="btn btn-danger" id="confirmReset">ยืนยันรีเซ็ต</button></div>');
      $('#confirmReset').addEventListener('click', function () { S.resetAll(); U.closeModal(); U.toast('รีเซ็ตข้อมูลต้นแบบแล้ว กำลังโหลดใหม่…', 'success'); setTimeout(function () { location.href = 'index.html'; }, 600); });
    }
  }
})();
