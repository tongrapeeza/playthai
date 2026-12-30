/* Creator Studio — dashboard, my games, submit / edit game, developer profile */
(function () {
  'use strict';
  var D = window.GV_DATA, S = window.GV, U = window.GVUI;
  var $ = U.$, $$ = U.$$, esc = U.esc, ic = U.ic;

  var user = null, tab = 'dashboard', editId = null;
  var uploadedCover = null; // dataURL จากไฟล์ที่อัปโหลด (ถ้ามี)

  document.addEventListener('DOMContentLoaded', function () {
    user = S.currentUser();
    if (!user) {
      var next = 'studio.html' + location.search;
      location.replace('login.html?next=' + encodeURIComponent(next));
      return;
    }
    if (user.role === 'player') { renderUpgrade(); return; }

    tab = U.qs('tab') || 'dashboard';
    editId = U.qs('id') || null;
    if (tab === 'edit' && !editId) tab = 'games';
    if (U.qs('welcome') === '1') U.toast('ยินดีต้อนรับ! เริ่มต้นด้วยการส่งเกมแรกของคุณได้เลย', 'success');
    $('#studioMain').addEventListener('click', onGameAction);
    renderSide();
    route();
  });

  /* ============ Sidebar ============ */
  function renderSide() {
    var dev = S.developer(user.developerSlug) || { name: user.name, tagline: '' };
    $('#studioProfileCard').innerHTML =
      '<div style="display:flex;align-items:center;gap:12px">' +
        U.devAvatar(dev, 'lg') +
        '<div style="min-width:0"><strong style="display:block;font-size:15px;line-height:1.35">' + esc(dev.name) + '</strong>' +
        '<span class="badge cyan" style="margin-top:4px">นักพัฒนา</span></div>' +
      '</div>' +
      '<p class="muted" style="font-size:13px;margin:10px 0 0;line-height:1.55">' + esc(dev.tagline || '') + '</p>';

    var mine = S.myGames(user.id);
    var pendingCount = mine.filter(function (g) { return g.status === 'pending'; }).length;
    var items = [
      { key: 'dashboard', href: 'studio.html?tab=dashboard', icon: 'dashboard', label: 'แดชบอร์ด' },
      { key: 'games', href: 'studio.html?tab=games', icon: 'gamepad', label: 'เกมของฉัน', count: mine.length || 0 },
      { key: 'submit', href: 'studio.html?tab=submit', icon: 'plus', label: 'ส่งเกมใหม่' },
      { key: 'profile', href: 'studio.html?tab=profile', icon: 'user', label: 'โปรไฟล์นักพัฒนา' }
    ];
    var html = items.map(function (it) {
      var active = tab === it.key || (tab === 'edit' && it.key === 'games');
      return '<a href="' + it.href + '"' + (active ? ' class="active" aria-current="page"' : '') + '>' + ic(it.icon) + ' <span>' + it.label + '</span>' + (it.count ? '<span class="count">' + it.count + '</span>' : '') + '</a>';
    }).join('');
    html += '<div class="sep"></div>';
    if (user.developerSlug) html += '<a href="' + U.devUrl(user.developerSlug) + '">' + ic('eye') + ' <span>ดูโปรไฟล์สาธารณะ</span></a>';
    html += '<a href="games.html">' + ic('search') + ' <span>ไปหน้าค้นหาเกม</span></a>';
    if (user.role === 'admin') html += '<a href="admin.html">' + ic('shield') + ' <span>หลังบ้านผู้ดูแล</span></a>';
    if (pendingCount) html += '<div class="notice" style="margin-top:6px;padding:10px 12px;font-size:12.5px"><span class="ico">' + ic('clock') + '</span><div>มี ' + pendingCount + ' เกมรอตรวจสอบ</div></div>';
    $('#studioNav').innerHTML = html;
  }

  /* ============ Router ============ */
  function route() {
    if (tab === 'games') return renderGames();
    if (tab === 'submit') return renderGameForm(null);
    if (tab === 'edit') return renderEdit();
    if (tab === 'profile') return renderProfile();
    return renderDashboard();
  }

  function head(title, sub, right) {
    return '<div class="dash-head"><div><h1>' + title + '</h1><p>' + sub + '</p></div>' + (right || '') + '</div>';
  }
  function statCard(icon, value, label) {
    return '<div class="stat-card"><div class="ico">' + ic(icon) + '</div><strong>' + value + '</strong><span>' + label + '</span></div>';
  }

  /* ============ Dashboard ============ */
  function renderDashboard() {
    var mine = S.myGames(user.id);
    var published = mine.filter(function (g) { return g.status === 'published'; });
    var pending = mine.filter(function (g) { return g.status === 'pending'; });
    var drafts = mine.filter(function (g) { return g.status === 'draft' || g.status === 'rejected'; });
    var sum = function (arr, k) { return arr.reduce(function (s, g) { return s + (Number(g[k]) || 0); }, 0); };

    var html = head('แดชบอร์ดนักพัฒนา', 'ภาพรวมผลงานของคุณบน PLAY-THAI',
      '<a href="studio.html?tab=submit" class="btn btn-primary">' + ic('plus') + ' ส่งเกมใหม่</a>');

    if (!mine.length) {
      html += '<div class="empty"><div class="big">' + ic('gamepad') + '</div><h3>ยังไม่มีเกมบนแพลตฟอร์ม</h3>' +
        '<p>เริ่มจากส่งเกมแรกของคุณ — กรอกข้อมูลเกม แนบภาพปก และใส่ลิงก์ทดลองเล่น ทีมงานจะตรวจสอบก่อนเผยแพร่ให้คุณ</p>' +
        '<a href="studio.html?tab=submit" class="btn btn-primary btn-lg">เริ่มส่งเกมแรก</a></div>';
      $('#studioMain').innerHTML = html;
      return;
    }

    html += '<div class="stat-grid">' +
      statCard('gamepad', mine.length, 'เกมทั้งหมดของคุณ') +
      statCard('check-circle', published.length, 'เผยแพร่แล้ว') +
      statCard('clock', pending.length, 'รอตรวจสอบ') +
      statCard('edit', drafts.length, 'ฉบับร่าง / ต้องแก้ไข') +
      statCard('eye', U.fmtNum(sum(mine, 'views')), 'ยอดเข้าชมหน้ารวม') +
      statCard('play', U.fmtNum(sum(mine, 'playClicks')), 'คลิกทดลองเล่นรวม') +
      '</div>';

    // performance bars
    var maxViews = Math.max.apply(null, mine.map(function (g) { return g.views; }).concat([1]));
    var maxClicks = Math.max.apply(null, mine.map(function (g) { return g.playClicks; }).concat([1]));
    html += '<section class="panel" style="margin-bottom:20px"><div class="panel-title"><span class="pt">' + ic('chart') + ' ผลงานรายเกม</span><span class="muted" style="font-size:13px;font-weight:500">เปรียบเทียบยอดเข้าชมและคลิกทดลองเล่น</span></div>';
    html += mine.map(function (g) {
      return '<div style="padding:12px 0;border-bottom:1px solid var(--border)">' +
        '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:8px">' +
          '<span><a href="' + U.gameUrl(g.slug) + '" style="font-weight:600">' + esc(g.title) + '</a> ' + U.statusBadge(g.status) + '</span>' +
          '<span class="muted" style="font-size:13px">เข้าชม ' + U.fmtNum(g.views) + ' · คลิกเล่น ' + U.fmtNum(g.playClicks) + ' · ถูกใจ ' + U.fmtNum(g.likes) + '</span>' +
        '</div>' +
        '<div style="display:grid;gap:5px">' +
          '<div style="display:flex;align-items:center;gap:8px"><span class="muted" style="font-size:12px;width:52px">เข้าชม</span><div style="flex:1;height:6px;border-radius:999px;background:var(--surface-2);overflow:hidden"><div style="height:100%;width:' + Math.max(3, Math.round(g.views / maxViews * 100)) + '%;background:var(--primary)"></div></div></div>' +
          '<div style="display:flex;align-items:center;gap:8px"><span class="muted" style="font-size:12px;width:52px">คลิกเล่น</span><div style="flex:1;height:6px;border-radius:999px;background:var(--surface-2);overflow:hidden"><div style="height:100%;width:' + Math.max(3, Math.round(g.playClicks / maxClicks * 100)) + '%;background:var(--accent)"></div></div></div>' +
        '</div>' +
      '</div>';
    }).join('');
    if (pending.length) html += '<div class="notice" style="margin-top:14px"><span class="ico">' + ic('clock') + '</span><div>เกมที่รอตรวจสอบจะยังไม่แสดงต่อผู้เล่นทั่วไปจนกว่าทีมงานจะอนุมัติ โดยปกติใช้เวลา 1–3 วันทำการ</div></div>';
    html += '</section>';

    // recent games table
    html += '<section><div class="panel-title"><span class="pt">เกมล่าสุดของฉัน</span><a href="studio.html?tab=games" class="link" style="font-size:13.5px">จัดการทั้งหมด</a></div><div class="table-wrap"><table class="table">' +
      '<thead><tr><th>เกม</th><th>สถานะ</th><th>สถิติ</th><th></th></tr></thead><tbody>' +
      mine.slice().sort(function (a, b) { return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt); }).slice(0, 4).map(function (g) {
        return '<tr><td><div class="mini"><span class="thumb-sm">' + U.coverBlock(g) + '</span><div><strong>' + esc(g.title) + '</strong><span>' + esc(g.titleTh || '') + '</span></div></div></td>' +
          '<td>' + U.statusBadge(g.status) + '</td>' +
          '<td class="num muted">เข้าชม ' + U.fmtNum(g.views) + ' · เล่น ' + U.fmtNum(g.playClicks) + '</td>' +
          '<td>' + (g.status === 'published' ? '<a class="btn btn-outline btn-sm" href="' + U.gameUrl(g.slug) + '">ดูหน้าเกม</a>' : '<a class="btn btn-outline btn-sm" href="studio.html?tab=edit&id=' + esc(g.id) + '">แก้ไข</a>') + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';

    $('#studioMain').innerHTML = html;
  }

  /* ============ My Games ============ */
  function renderGames() {
    var mine = S.myGames(user.id).slice().sort(function (a, b) { return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt); });
    var html = head('เกมของฉัน', 'จัดการเกมทั้งหมดของคุณ ทั้งฉบับร่าง รอตรวจสอบ และเผยแพร่แล้ว', '<a href="studio.html?tab=submit" class="btn btn-primary">' + ic('plus') + ' ส่งเกมใหม่</a>');
    if (!mine.length) {
      html += '<div class="empty"><div class="big">' + ic('gamepad') + '</div><h3>ยังไม่มีเกม</h3><p>ส่งเกมแรกของคุณให้ผู้เล่นทั่วประเทศได้ค้นพบ</p><a href="studio.html?tab=submit" class="btn btn-primary">เริ่มส่งเกมแรก</a></div>';
      $('#studioMain').innerHTML = html; return;
    }
    html += '<div class="table-wrap"><table class="table" style="min-width:880px"><thead><tr><th>เกม</th><th>สถานะ</th><th>สถิติ</th><th>อัปเดตล่าสุด</th><th>การจัดการ</th></tr></thead><tbody>' +
      mine.map(function (g) {
        var reason = '';
        if (g.status === 'rejected') reason = '<div style="color:var(--danger);font-size:12.5px;margin-top:6px;max-width:250px;white-space:normal">เหตุผล: ' + esc(g.rejectionReason || 'ไม่ระบุ') + '</div>';
        if (g.status === 'suspended') reason = '<div style="color:var(--danger);font-size:12.5px;margin-top:6px;max-width:250px;white-space:normal">เหตุผล: ' + esc(g.suspensionReason || g.rejectionReason || 'ไม่ระบุ') + '</div>';
        var actions = '';
        if (g.status === 'draft' || g.status === 'rejected') {
          actions += '<button type="button" class="btn btn-primary btn-sm" data-act="submit" data-id="' + esc(g.id) + '">' + ic('send') + ' ส่งตรวจสอบ</button>';
          actions += '<a class="btn btn-outline btn-sm" href="studio.html?tab=edit&id=' + esc(g.id) + '">' + ic('edit') + ' แก้ไข</a>';
          actions += '<button type="button" class="btn btn-danger btn-sm" data-act="delete" data-id="' + esc(g.id) + '">' + ic('trash') + ' ลบ</button>';
        } else if (g.status === 'pending') {
          actions += '<a class="btn btn-outline btn-sm" href="studio.html?tab=edit&id=' + esc(g.id) + '">' + ic('eye') + ' ดูข้อมูล</a>';
          actions += '<button type="button" class="btn btn-ghost btn-sm" data-act="withdraw" data-id="' + esc(g.id) + '">' + ic('refresh') + ' ยกเลิกการส่ง</button>';
        } else if (g.status === 'published') {
          actions += '<a class="btn btn-outline btn-sm" href="' + U.gameUrl(g.slug) + '">' + ic('eye') + ' ดูหน้าเกม</a>';
          actions += '<a class="btn btn-outline btn-sm" href="studio.html?tab=edit&id=' + esc(g.id) + '">' + ic('edit') + ' แก้ไข</a>';
        } else if (g.status === 'suspended') {
          actions += '<a class="btn btn-outline btn-sm" href="studio.html?tab=edit&id=' + esc(g.id) + '">' + ic('eye') + ' ดูรายละเอียด</a>';
        }
        return '<tr><td><div class="mini"><span class="thumb-sm">' + U.coverBlock(g) + '</span><div><strong>' + esc(g.title) + '</strong><span>' + esc(g.titleTh || U.catName(g.category)) + '</span></div></div></td>' +
          '<td>' + U.statusBadge(g.status) + reason + '</td>' +
          '<td class="num" style="white-space:nowrap"><span class="muted">เข้าชม</span> ' + U.fmtNum(g.views) + '<br><span class="muted">คลิกเล่น</span> ' + U.fmtNum(g.playClicks) + '<br><span class="muted">ถูกใจ</span> ' + U.fmtNum(g.likes) + '</td>' +
          '<td style="white-space:nowrap">' + esc(U.fmtDate(g.updatedAt || g.createdAt)) + '</td>' +
          '<td><div class="actions">' + actions + '</div></td></tr>';
      }).join('') + '</tbody></table></div>';

    $('#studioMain').innerHTML = html;
  }

  function onGameAction(e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var id = b.getAttribute('data-id'), act = b.getAttribute('data-act');
    var g = S.gameById(id);
    if (!g || g.ownerId !== user.id) return;
    if (act === 'submit') {
      var res = S.submitForReview(id, user.id);
      if (!res.ok) { U.toast(res.error, 'error'); return; }
      U.toast('ส่ง “' + g.title + '” ให้ทีมงานตรวจสอบแล้ว', 'success');
      renderSide(); renderGames();
    } else if (act === 'withdraw') {
      S.setGameStatus(id, 'draft', { by: user.id, reason: 'ผู้สร้างยกเลิกการส่งตรวจสอบ' });
      U.toast('ยกเลิกการส่งตรวจสอบแล้ว เกมกลับเป็นฉบับร่าง', 'success');
      renderSide(); renderGames();
    } else if (act === 'delete') {
      U.openModal('<div class="modal-head"><h3>ลบเกม “' + esc(g.title) + '”</h3><button class="icon-btn modal-close" onclick="GVUI.closeModal()" aria-label="ปิด">' + ic('x') + '</button></div><p class="modal-sub">เกมฉบับร่างและข้อมูลที่เกี่ยวข้องจะถูกลบอย่างถาวร ไม่สามารถกู้คืนได้</p>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="GVUI.closeModal()">ยกเลิก</button><button type="button" class="btn btn-danger" id="confirmDelete">ยืนยันการลบ</button></div>');
      $('#confirmDelete').addEventListener('click', function () {
        S.deleteUserGame(id, user.id); U.closeModal(); U.toast('ลบเกมแล้ว'); renderSide(); renderGames();
      });
    }
  }

  /* ============ Submit / Edit form ============ */
  function renderEdit() {
    var g = S.userGames().find(function (x) { return x.id === editId && x.ownerId === user.id; });
    if (!g) {
      $('#studioMain').innerHTML = head('แก้ไขเกม', 'ไม่พบเกมที่ต้องการแก้ไข') + '<div class="empty"><div class="big">' + ic('search') + '</div><h3>ไม่พบเกมนี้ในบัญชีของคุณ</h3><p>เกมอาจถูกลบไปแล้ว หรือลิงก์ไม่ถูกต้อง</p><a href="studio.html?tab=games" class="btn btn-primary">กลับไปที่เกมของฉัน</a></div>';
      return;
    }
    if (g.status === 'pending') {
      $('#studioMain').innerHTML = head('ดูข้อมูลเกม', 'เกมนี้อยู่ระหว่างการตรวจสอบโดยทีมงาน') +
        '<div class="notice"><span class="ico">' + ic('clock') + '</span><div>ไม่สามารถแก้ไขข้อมูลได้ในระหว่างที่ทีมงานกำลังตรวจสอบ หากต้องการแก้ไข กรุณายกเลิกการส่งก่อนที่หน้า “เกมของฉัน”<br><br><a href="studio.html?tab=games" class="btn btn-outline btn-sm">' + ic('arrow-left') + ' กลับไปที่เกมของฉัน</a></div></div>' +
        '<div class="panel" style="margin-top:18px"><div class="panel-title"><span class="pt">' + esc(g.title) + ' ' + U.statusBadge(g.status) + '</span></div><p class="muted" style="margin:0">' + esc(g.shortDescription) + '</p></div>';
      return;
    }
    if (g.status === 'suspended') {
      $('#studioMain').innerHTML = head('ดูข้อมูลเกม', 'เกมนี้ถูกระงับการเผยแพร่') +
        '<div class="notice" style="border-color:var(--danger-bd);background:var(--danger-bg)"><span class="ico" style="color:var(--danger)">' + ic('ban') + '</span><div><strong>เหตุผล:</strong> ' + esc(g.suspensionReason || g.rejectionReason || 'ทีมงานอยู่ระหว่างตรวจสอบ') + '<br><br>หากต้องการอุทธรณ์ กรุณาติดต่อทีมผู้ดูแลผ่านช่องทางที่ระบุในหน้าแพลตฟอร์ม</div></div>' +
        '<div class="panel" style="margin-top:18px"><div class="panel-title"><span class="pt">' + esc(g.title) + '</span></div><p class="muted" style="margin:0">' + esc(g.shortDescription) + '</p></div>';
      return;
    }
    renderGameForm(g);
  }

  function opt(value, label, selected) { return '<option value="' + esc(value) + '"' + (selected ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function field(name, label, control, error, dataField) {
    return '<div class="field" data-field="' + (dataField || name) + '"><label>' + label + '</label>' + control + (error ? '<span class="error">' + error + '</span>' : '') + '</div>';
  }

  function renderGameForm(g) {
    var isEdit = !!g;
    uploadedCover = null;
    var d = g || {
      title: '', titleTh: '', shortDescription: '', description: '', cover: '', tone: Math.floor(Math.random() * 12),
      category: '', platforms: [], tools: [], method: '', aiGameplay: false, gameUrl: '', trailerUrl: '', releaseDate: '', language: 'ไทย', ageRating: 'ทุกอายุ', rightsConfirmed: false
    };
    var editingPublished = isEdit && d.status === 'published';

    var html = head(isEdit ? 'แก้ไขเกม' : 'ส่งเกมใหม่', isEdit ? 'อัปเดตข้อมูลเกม “' + esc(d.title) + '”' : 'กรอกข้อมูลเกมของคุณให้ครบถ้วน บันทึกเป็นฉบับร่างได้ทุกเมื่อ แล้วค่อยส่งให้ทีมงานตรวจสอบ',
      '<a href="studio.html?tab=games" class="btn btn-outline">' + ic('arrow-left') + ' กลับไปที่เกมของฉัน</a>');

    if (editingPublished) html += '<div class="notice" style="margin-bottom:16px"><span class="ico">' + ic('info') + '</span><div>เกมนี้เผยแพร่แล้ว การแก้ไขข้อมูลจะแสดงผลทันที (ในระบบจริง การแก้ไขเนื้อหาสำคัญอาจต้องผ่านการตรวจสอบซ้ำ) URL ของเกม: <strong>/game/' + esc(d.slug) + '</strong></div></div>';

    html += '<form id="gameForm" novalidate>' +
      // 1 Basic
      '<section class="form-section"><h3><span class="n">1</span> ข้อมูลพื้นฐาน</h3><p class="fs-sub">ชื่อเกมและคำอธิบายที่ผู้เล่นจะเห็นเป็นอย่างแรก</p>' +
        '<div class="form-row">' +
          field('title', 'ชื่อเกม (ภาษาอังกฤษหรือชื่อที่ใช้แสดงหลัก) <span class="req">*</span>', '<input id="fTitle" class="input" maxlength="80" value="' + esc(d.title) + '" placeholder="เช่น Nova Sprite">', 'กรุณากรอกชื่อเกมอย่างน้อย 2 ตัวอักษร') +
          field('titleTh', 'ชื่อภาษาไทย (ไม่บังคับ)', '<input id="fTitleTh" class="input" maxlength="80" value="' + esc(d.titleTh || '') + '" placeholder="เช่น โนวา สไปรต์">') +
        '</div>' +
        field('shortDescription', 'คำอธิบายสั้น <span class="req">*</span>', '<input id="fShort" class="input" maxlength="160" value="' + esc(d.shortDescription) + '" placeholder="สรุปเกมของคุณในหนึ่งประโยค (ไม่เกิน 160 ตัวอักษร)"><span class="hint"><span id="shortCount">0</span>/160 ตัวอักษร</span>', 'กรุณากรอกคำอธิบายสั้น 10–160 ตัวอักษร') +
        field('description', 'รายละเอียดเกม <span class="req">*</span>', '<textarea id="fDesc" class="textarea" style="min-height:160px" placeholder="เล่าเกี่ยวกับเกมของคุณ: แนวการเล่น เป้าหมาย จำนวนด่าน ระบบเด่น ๆ และสิ่งที่ทำให้เกมของคุณน่าสนใจ">' + esc(d.description) + '</textarea>', 'กรุณากรอกรายละเอียดอย่างน้อย 30 ตัวอักษร') +
        '<div class="form-row-3">' +
          field('category', 'แนวเกมหลัก <span class="req">*</span>', '<select id="fCategory" class="select"><option value="">— เลือกแนวเกม —</option>' + D.categories.map(function (c) { return opt(c.slug, c.name, d.category === c.slug); }).join('') + '</select>', 'กรุณาเลือกแนวเกม') +
          field('language', 'ภาษาที่รองรับ', '<select id="fLanguage" class="select">' + D.languages.map(function (l) { return opt(l, l, d.language === l); }).join('') + '</select>') +
          field('ageRating', 'ระดับอายุ / เนื้อหา', '<select id="fAge" class="select">' + D.ageRatings.map(function (a) { return opt(a, a, d.ageRating === a); }).join('') + '</select>') +
        '</div>' +
        '<div class="form-row">' +
          field('releaseDate', 'วันเปิดตัว (ไม่บังคับ)', '<input id="fDate" class="input" type="date" value="' + esc((d.releaseDate || '').slice(0, 10)) + '">') +
          field('tools', 'เครื่องมือ AI ที่ใช้', '<input id="fTools" class="input" value="' + esc((d.tools || []).join(', ')) + '" placeholder="เช่น ChatGPT, Midjourney, Suno"><span class="hint">คั่นแต่ละเครื่องมือด้วยเครื่องหมายจุลภาค (,) หากไม่ได้ใช้ AI ให้เว้นว่าง</span>') +
        '</div>' +
      '</section>' +

      // 2 Media
      '<section class="form-section"><h3><span class="n">2</span> สื่อประกอบเกม</h3><p class="fs-sub">ภาพปกเป็นสิ่งแรกที่ผู้เล่นเห็น ควรเป็นแนวตั้ง (สัดส่วน 3:4) ขนาดไม่เกิน 800KB</p>' +
        '<div class="upload-row" style="margin-bottom:16px">' +
          '<div class="upload-preview" id="coverPreview"></div>' +
          '<div class="grow">' +
            field('coverFile', 'อัปโหลดภาพปก (JPG / PNG / WebP)', '<input id="fCoverFile" class="input" type="file" accept="image/png,image/jpeg,image/webp"><span class="hint">ในต้นแบบนี้ภาพจะถูกเก็บไว้ในเบราว์เซอร์ของคุณเท่านั้น ระบบจริงจะอัปโหลดไปยัง Object Storage</span><span class="error" id="coverFileError">ไฟล์ต้องเป็นรูปภาพ JPG/PNG/WebP และมีขนาดไม่เกิน 800KB</span>', null, 'coverFile') +
            field('cover', 'หรือระบุ URL ของภาพปก', '<input id="fCover" class="input" value="' + esc((d.cover && d.cover.indexOf('data:') !== 0) ? d.cover : '') + '" placeholder="https://example.com/cover.jpg">') +
            '<button type="button" class="btn btn-ghost btn-sm" id="clearCover">ใช้ภาพปกอัตโนมัติ</button>' +
          '</div>' +
        '</div>' +
        field('trailerUrl', 'ลิงก์วิดีโอตัวอย่าง (YouTube / วิดีโอ)', '<input id="fTrailer" class="input" value="' + esc(d.trailerUrl || '') + '" placeholder="https://youtube.com/watch?v=…"><span class="error">URL วิดีโอไม่ถูกต้อง ต้องขึ้นต้นด้วย http:// หรือ https://</span>') +
      '</section>' +

      // 3 Play & platforms
      '<section class="form-section"><h3><span class="n">3</span> การเล่นและแพลตฟอร์ม</h3><p class="fs-sub">PLAY-THAI ไม่โฮสต์ไฟล์เกมของคุณ — ผู้เล่นจะไปทดลองเล่นที่ลิงก์ต้นทางที่คุณระบุ</p>' +
        field('gameUrl', 'ลิงก์ทดลองเล่น <span class="req">*</span>', '<input id="fGameUrl" class="input" type="url" value="' + esc(d.gameUrl) + '" placeholder="https://yourgame.example.com/play"><span class="hint">ต้องเป็น URL เต็มที่ขึ้นต้นด้วย https:// หรือ http:// และเป็นหน้าที่เล่นเกมได้จริง</span>', 'กรุณาระบุ URL ที่ถูกต้อง ขึ้นต้นด้วย http:// หรือ https://') +
        field('platforms', 'แพลตฟอร์มที่เล่นได้ <span class="req">*</span>', '<div class="checks-inline">' + D.platforms.map(function (p) {
          return '<label class="check"><input type="checkbox" name="platform" value="' + p.slug + '"' + ((d.platforms || []).indexOf(p.slug) >= 0 ? ' checked' : '') + '> <span>' + ic(p.icon) + ' ' + esc(p.name) + '</span></label>';
        }).join('') + '</div>', 'กรุณาเลือกอย่างน้อย 1 แพลตฟอร์ม') +
        '<div class="form-row">' +
          field('method', 'วิธีพัฒนาเกม <span class="req">*</span>', '<select id="fMethod" class="select"><option value="">— เลือกวิธีพัฒนา —</option>' + D.methods.map(function (m) { return opt(m.slug, m.name, d.method === m.slug); }).join('') + '</select><span class="hint">แยกจาก “AI ในกลไกการเล่น” ด้านล่าง</span>', 'กรุณาเลือกวิธีพัฒนา') +
          '<div class="field"><label>AI ในกลไกการเล่น</label>' +
            '<label class="toggle-row"><input type="checkbox" id="fAiGameplay"' + (d.aiGameplay ? ' checked' : '') + '><span><strong>เกมนี้มี AI เป็นส่วนหนึ่งของการเล่น</strong><small>เช่น ศัตรูปรับตัวอัตโนมัติ, NPC สนทนาด้วย AI, สร้างเนื้อหาแบบพลวัต — ต่างจาก “ใช้ AI ช่วยตอนพัฒนา”</small></span></label>' +
          '</div>' +
        '</div>' +
      '</section>' +

      // 4 Rights
      '<section class="form-section"><h3><span class="n">4</span> การยืนยันสิทธิ์</h3><p class="fs-sub">จำเป็นก่อนส่งเกมให้ทีมงานตรวจสอบ</p>' +
        '<div class="field" data-field="rightsConfirmed">' +
          '<label class="check" style="align-items:flex-start;padding:13px 14px"><input type="checkbox" id="fRights"' + (d.rightsConfirmed ? ' checked' : '') + '><span style="font-size:14px;line-height:1.65">ข้าพเจ้าขอยืนยันว่ามีสิทธิ์ในการเผยแพร่เกมนี้ รวมถึงภาพปก ภาพตัวอย่าง วิดีโอ เพลง และทรัพย์สินทางปัญญาอื่น ๆ ที่แนบมาทั้งหมด และผลงานไม่ละเมิดสิทธิของบุคคลอื่น</span></label>' +
          '<span class="error" style="display:none;font-size:12.5px;color:var(--danger)">กรุณายืนยันสิทธิ์ก่อนส่งตรวจสอบ (บันทึกฉบับร่างได้โดยยังไม่ต้องยืนยัน)</span>' +
        '</div>' +
        '<div class="notice"><span class="ico">' + ic('info') + '</span><div>เมื่อส่งแล้ว เกมจะมีสถานะ “รอตรวจสอบ” และทีมงานจะตรวจสอบก่อนเผยแพร่ หากไม่ผ่าน คุณจะเห็นเหตุผลในหน้า “เกมของฉัน” และแก้ไขส่งใหม่ได้</div></div>' +
      '</section>' +

      '<div class="form-actions">' +
        '<a href="studio.html?tab=games" class="btn btn-ghost">ยกเลิก</a>' +
        '<button type="submit" class="btn btn-outline" id="saveDraftBtn">' + ic('save') + ' บันทึกฉบับร่าง</button>' +
        (editingPublished ? '<button type="submit" class="btn btn-primary" id="saveEditBtn">' + ic('save') + ' บันทึกการแก้ไข</button>' : '<button type="submit" class="btn btn-primary" id="submitBtn">' + ic('send') + ' บันทึกและส่งตรวจสอบ</button>') +
      '</div>' +
    '</form>';

    $('#studioMain').innerHTML = html;
    initGameForm(d, isEdit, editingPublished);
  }

  function initGameForm(d, isEdit, editingPublished) {
    var tone = d.tone != null ? d.tone : 0;
    var shortEl = $('#fShort');
    function updateCount() { $('#shortCount').textContent = shortEl.value.length; }
    shortEl.addEventListener('input', updateCount); updateCount();

    function refreshPreview() {
      var url = uploadedCover || $('#fCover').value.trim();
      var prev = $('#coverPreview');
      prev.innerHTML = '<div class="cover-art tone-' + tone + '" style="position:absolute;inset:0"><span class="cover-fallback-ic">' + ic('image') + '</span>' + (url ? '<img src="' + esc(url) + '" alt="" onerror="this.style.display=\'none\'">' : '') + '</div>';
    }
    refreshPreview();
    $('#fCover').addEventListener('input', function () { uploadedCover = null; refreshPreview(); });
    $('#clearCover').addEventListener('click', function () { uploadedCover = null; $('#fCover').value = ''; $('#fCoverFile').value = ''; refreshPreview(); });
    $('#fCoverFile').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0]; if (!file) return;
      var wrap = this.closest('.field'); wrap.classList.remove('invalid');
      if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 800 * 1024) { wrap.classList.add('invalid'); e.target.value = ''; return; }
      var reader = new FileReader();
      reader.onload = function () { uploadedCover = reader.result; refreshPreview(); };
      reader.readAsDataURL(file);
    });

    $$('#gameForm input, #gameForm select, #gameForm textarea').forEach(function (el) {
      var ev = el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'SELECT' || el.type === 'file' ? 'change' : 'input';
      el.addEventListener(ev, function () { var f = el.closest('.field'); if (f) f.classList.remove('invalid'); });
      if (el.type !== 'file') el.addEventListener('input', function () { var f = el.closest('.field'); if (f) f.classList.remove('invalid'); });
    });

    var form = $('#gameForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var mode = e.submitter ? e.submitter.id : 'saveDraftBtn';
      var wantsSubmit = mode === 'submitBtn';
      var data = collect();
      var errors = validate(data, wantsSubmit);
      $$('.field', form).forEach(function (f) { f.classList.remove('invalid'); });
      var keys = Object.keys(errors);
      if (keys.length) {
        keys.forEach(function (k) {
          var f = form.querySelector('[data-field="' + k + '"]');
          if (f) { f.classList.add('invalid'); var err = f.querySelector('.error'); if (err) err.style.display = 'block'; }
        });
        var first = form.querySelector('[data-field="' + keys[0] + '"]');
        if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        U.toast(wantsSubmit ? 'กรุณาแก้ไขข้อมูลในช่องที่ไฮไลต์ก่อนส่งตรวจสอบ' : 'กรุณาแก้ไขข้อมูลในช่องที่ไฮไลต์ก่อนบันทึกฉบับร่าง', 'error');
        return;
      }
      var g = S.saveUserGame(data, user.id, isEdit ? d.id : null);
      if (wantsSubmit) {
        var res = S.submitForReview(g.id, user.id);
        if (!res.ok) { U.toast(res.error, 'error'); return; }
        U.toast('ส่ง “' + g.title + '” ให้ทีมงานตรวจสอบแล้ว', 'success');
      } else if (isEdit) {
        U.toast(editingPublished ? 'บันทึกการแก้ไขแล้ว' : 'บันทึกฉบับร่างแล้ว', 'success');
      } else {
        U.toast('บันทึกฉบับร่างแล้ว คุณสามารถกลับมาแก้ไขและส่งตรวจสอบได้ภายหลัง', 'success');
      }
      setTimeout(function () { location.href = 'studio.html?tab=games'; }, 500);
    });
  }

  function collect() {
    var platforms = $$('#gameForm input[name="platform"]:checked').map(function (c) { return c.value; });
    var tools = $('#fTools').value.split(',').map(function (t) { return t.trim(); }).filter(Boolean);
    return {
      title: $('#fTitle').value.trim(),
      titleTh: $('#fTitleTh').value.trim(),
      developer: user.developerSlug || '',
      shortDescription: $('#fShort').value.trim(),
      description: $('#fDesc').value.trim(),
      category: $('#fCategory').value,
      categories: [$('#fCategory').value].filter(Boolean),
      language: $('#fLanguage').value,
      ageRating: $('#fAge').value,
      releaseDate: $('#fDate').value,
      tools: tools,
      cover: uploadedCover || $('#fCover').value.trim(),
      trailerUrl: $('#fTrailer').value.trim(),
      gameUrl: $('#fGameUrl').value.trim(),
      platforms: platforms,
      method: $('#fMethod').value,
      aiGameplay: $('#fAiGameplay').checked,
      rightsConfirmed: $('#fRights').checked
    };
  }

  function validate(d, strict) {
    var e = {};
    if (d.title.length < 2) e.title = true;
    if (d.shortDescription.length < 10 || d.shortDescription.length > 160) e.shortDescription = true;
    if (d.description.length < 30) e.description = true;
    if (!d.category) e.category = true;
    if (!/^https?:\/\/[^\s.]+\.[^\s]+/i.test(d.gameUrl)) e.gameUrl = true;
    if (!d.platforms.length) e.platforms = true;
    if (!d.method) e.method = true;
    if (d.trailerUrl && !/^https?:\/\/[^\s.]+\.[^\s]+/i.test(d.trailerUrl)) e.trailerUrl = true;
    if (strict && !d.rightsConfirmed) e.rightsConfirmed = true;
    return e;
  }

  /* ============ Developer profile ============ */
  function renderProfile() {
    var slug = user.developerSlug;
    var dev = S.developer(slug) || { name: user.name };
    var html = head('โปรไฟล์นักพัฒนา', 'ข้อมูลนี้จะแสดงในหน้าโปรไฟล์สาธารณะและในหน้าเกมทุกเกมของคุณ',
      slug ? '<a href="' + U.devUrl(slug) + '" class="btn btn-outline">' + ic('eye') + ' ดูโปรไฟล์สาธารณะ</a>' : '');
    html += '<form id="profileForm" class="form-section" novalidate>' +
      '<div class="upload-row" style="margin-bottom:18px;align-items:center">' +
        '<span class="avatar xl" id="profPreview" style="background:' + U.avatarColor(slug || user.name) + '">' + esc(U.initials(dev.name || user.name)) + '</span>' +
        '<div class="grow"><div class="form-row">' +
          field('name', 'ชื่อนักพัฒนา / สตูดิโอ <span class="req">*</span>', '<input id="pName" class="input" maxlength="60" value="' + esc(dev.name || '') + '"><span class="hint">ตัวอักษรย่อของชื่อจะแสดงเป็นรูปโปรไฟล์แบบมอนอแกรม</span>', 'กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร') +
          field('role', 'บทบาท', '<input id="pRole" class="input" maxlength="50" value="' + esc(dev.role || '') + '" placeholder="เช่น นักพัฒนาอิสระ / สตูดิโอเกม">') +
        '</div></div>' +
      '</div>' +
      '<div class="form-row">' +
        field('location', 'ที่ตั้ง', '<input id="pLocation" class="input" maxlength="50" value="' + esc(dev.location || '') + '" placeholder="เช่น กรุงเทพฯ">') +
        field('website', 'เว็บไซต์หรือพอร์ตโฟลิโอ', '<input id="pWebsite" class="input" value="' + esc((dev.links && dev.links.website) || '') + '" placeholder="https://…"><span class="error">URL ไม่ถูกต้อง ต้องขึ้นต้นด้วย http:// หรือ https://</span>') +
      '</div>' +
      field('tagline', 'สโลแกนสั้น ๆ', '<input id="pTagline" class="input" maxlength="120" value="' + esc(dev.tagline || '') + '" placeholder="สรุปสไตล์เกมของคุณในหนึ่งบรรทัด">') +
      field('bio', 'แนะนำตัว', '<textarea id="pBio" class="textarea" maxlength="600" placeholder="เล่าเรื่องราวของคุณ วิธีทำงาน และเกมที่คุณภูมิใจ">' + esc(dev.bio || '') + '</textarea>') +
      (slug ? '<p class="muted" style="font-size:13px;margin:0 0 16px">URL โปรไฟล์ของคุณ: <strong>/developer/' + esc(slug) + '</strong></p>' : '<div class="notice" style="margin-bottom:16px"><span class="ico">' + ic('info') + '</span><div>บัญชีนี้ยังไม่มีโปรไฟล์นักพัฒนา (เช่น บัญชีผู้ดูแลระบบ) จึงบันทึกได้เฉพาะข้อมูลผู้ใช้</div></div>') +
      '<div class="form-actions" style="position:static;background:none;padding-bottom:0"><button type="submit" class="btn btn-primary">' + ic('save') + ' บันทึกโปรไฟล์</button></div>' +
    '</form>';
    $('#studioMain').innerHTML = html;

    $('#pName').addEventListener('input', function () {
      var p = $('#profPreview');
      p.textContent = U.initials(this.value || user.name);
      p.style.background = U.avatarColor(slug || this.value || user.name);
    });
    $('#profileForm').addEventListener('submit', function (e) {
      e.preventDefault();
      $$('.field', this).forEach(function (f) { f.classList.remove('invalid'); });
      var name = $('#pName').value.trim();
      var ok = true;
      if (name.length < 2) { $('#pName').closest('.field').classList.add('invalid'); ok = false; }
      var website = $('#pWebsite').value.trim();
      if (website && !/^https?:\/\/[^\s.]+\.[^\s]+/i.test(website)) { $('#pWebsite').closest('.field').classList.add('invalid'); ok = false; }
      if (!ok) { U.toast('กรุณาแก้ไขข้อมูลในช่องที่ไฮไลต์', 'error'); return; }
      var patch = {
        name: name, role: $('#pRole').value.trim(), location: $('#pLocation').value.trim(),
        tagline: $('#pTagline').value.trim(), bio: $('#pBio').value.trim(), links: { website: website }
      };
      if (slug) S.saveDevProfile(slug, patch);
      else S.updateProfile({ name: name });
      U.toast('บันทึกโปรไฟล์แล้ว', 'success');
      renderSide();
      renderProfile();
    });
  }

  /* ============ Player → Creator upgrade ============ */
  function renderUpgrade() {
    var devIco = '<span class="stat-card" style="display:inline-grid;place-items:center;width:64px;height:64px;padding:0;margin-bottom:14px"><span class="ico" style="margin:0;width:40px;height:40px;display:grid;place-items:center;border-radius:var(--radius-sm);background:var(--primary-soft);color:var(--primary)">' + ic('sparkle') + '</span></span>';
    $('#studioProfileCard').innerHTML =
      '<div style="display:flex;align-items:center;gap:12px">' + U.avatarMarkup(user, 'lg') + '<div><strong style="display:block">' + esc(user.name) + '</strong><span class="badge" style="margin-top:4px">ผู้เล่น</span></div></div>' +
      '<p class="muted" style="font-size:13px;margin:10px 0 0">Creator Studio สำหรับนักพัฒนาเกม</p>';
    $('#studioNav').innerHTML = '<a href="index.html">' + ic('arrow-left') + ' <span>กลับหน้าแรก</span></a><a href="games.html">' + ic('search') + ' <span>ค้นหาเกม</span></a>';

    $('#studioMain').innerHTML =
      '<div class="panel" style="max-width:620px;margin:20px auto;text-align:center;padding:40px 28px">' +
        devIco +
        '<h1 style="font-size:26px;margin-bottom:8px;letter-spacing:-0.02em">อยากเผยแพร่เกมของคุณเองไหม?</h1>' +
        '<p class="muted" style="max-width:460px;margin:0 auto 24px">บัญชีของคุณตอนนี้เป็น “ผู้เล่น” เปิดโหมดนักพัฒนาได้ฟรีทันที เพื่อสร้างโปรไฟล์นักพัฒนา ส่งเกมเข้าตรวจสอบ และติดตามสถิติ</p>' +
        '<form id="upgradeForm" style="text-align:left;max-width:400px;margin:0 auto" novalidate>' +
          '<div class="field" data-field="devName"><label for="upDevName">ชื่อนักพัฒนาหรือสตูดิโอ <span class="req">*</span></label>' +
            '<input id="upDevName" class="input" maxlength="60" placeholder="เช่น สตูดิโอบ้านนาเกมส์"><span class="error">กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร</span></div>' +
          '<button type="submit" class="btn btn-primary btn-lg btn-block">เปิดโหมดนักพัฒนา (ฟรี)</button>' +
        '</form>' +
        '<p class="muted" style="font-size:12.5px;margin-top:16px">การลงเกมพื้นฐานฟรีเสมอ ไม่มีค่าใช้จ่ายแอบแฝง</p>' +
      '</div>';

    $('#upgradeForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('#upDevName').value.trim();
      if (v.length < 2) { this.querySelector('[data-field]').classList.add('invalid'); return; }
      var res = S.becomeCreator(user.id, v);
      if (!res.ok) { U.toast(res.error, 'error'); return; }
      U.toast('เปิดโหมดนักพัฒนาแล้ว ยินดีต้อนรับสู่ Creator Studio', 'success');
      setTimeout(function () { location.href = 'studio.html?tab=submit'; }, 500);
    });
  }
})();
