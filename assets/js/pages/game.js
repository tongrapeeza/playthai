/* Game detail page */
(function () {
  'use strict';
  var D = window.GV_DATA, S = window.GV, U = window.GVUI;
  var $ = U.$, $$ = U.$$, esc = U.esc, ic = U.ic;
  var game = null;
  var pickedRating = 5;

  document.addEventListener('DOMContentLoaded', function () {
    var slug = U.qs('slug');
    var raw = slug ? S.gameBySlug(slug) : null;
    // ผู้เยี่ยมชมดูได้เฉพาะเกมที่เผยแพร่แล้ว (หรือเจ้าของ/ผู้ดูแล)
    var user = S.currentUser();
    var canSee = raw && (raw.status === 'published' || (user && (user.role === 'admin' || user.role === 'moderator' || raw.ownerId === user.id)));
    if (!raw || !canSee) { renderNotFound(); return; }
    game = raw;
    document.title = game.title + (game.titleTh ? ' — ' + game.titleTh : '') + ' | PLAY-THAI';
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', game.shortDescription);
    injectJsonLd();
    render();
    if (!sessionStorage.getItem('playthai_viewed_' + game.id)) {
      sessionStorage.setItem('playthai_viewed_' + game.id, '1');
      S.recordView(game.id);
    }
  });

  function injectJsonLd() {
    var dev = S.developer(game.developer) || {};
    var data = {
      '@context': 'https://schema.org', '@type': 'VideoGame',
      name: game.title, description: game.shortDescription,
      genre: (game.categories || [game.category]).map(U.catName),
      gamePlatform: (game.platforms || []).map(U.platShort),
      applicationCategory: 'Game', operatingSystem: (game.platforms || []).map(U.platShort).join(', ') || 'Web',
      datePublished: (game.publishedAt || '').slice(0, 10),
      inLanguage: 'th',
      author: { '@type': 'Organization', name: dev.name || 'PLAY-THAI Creator' },
      publisher: { '@type': 'Organization', name: 'PLAY-THAI' }
    };
    // หมายเหตุ: ไม่ใส่ aggregateRating ใน structured data เพราะคะแนนรีวิวเป็นข้อมูลตัวอย่างของต้นแบบ
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  }

  function renderNotFound() {
    $('#gameContent').innerHTML = '<div class="empty" style="margin:60px 0"><div class="big">' + ic('gamepad') + '</div><h3>ไม่พบเกมที่คุณกำลังมองหา</h3><p>เกมอาจถูกลบ ถูกระงับ หรือลิงก์ไม่ถูกต้อง</p><a href="games.html" class="btn btn-primary">ไปหน้าค้นหาเกม</a></div>';
  }

  function render() {
    var g = S.gameBySlug(game.slug);
    game = g;
    var dev = S.developer(g.developer) || { name: g.developer || 'ไม่ระบุ', slug: g.developer || '', role: 'นักพัฒนา' };
    var cats = (g.categories || [g.category]);
    var liked = S.isLiked(g.id);
    var avg = S.avgRating(g.id);
    var reviewCount = S.reviewsFor(g.id).length;
    var published = g.status === 'published';
    var related = S.publishedGames().filter(function (x) { return x.id !== g.id && (x.categories || [x.category]).some(function (c) { return cats.indexOf(c) >= 0; }); }).slice(0, 4);

    var html = '' +
      '<nav class="breadcrumb" style="padding-top:20px" aria-label="เส้นทางนำทาง">' +
        '<a href="index.html">หน้าแรก</a><span class="sep">/</span><a href="games.html">ค้นหาเกม</a><span class="sep">/</span>' +
        '<a href="games.html?cat=' + encodeURIComponent(g.category) + '">' + esc(U.catName(g.category)) + '</a><span class="sep">/</span><span>' + esc(g.title) + '</span>' +
      '</nav>' +

      '<div class="detail-hero">' +
        '<div class="detail-cover">' + U.coverBlock(g) + '</div>' +
        '<div class="detail-info">' +
          '<div class="detail-badges">' +
            (g.status !== 'published' ? U.statusBadge(g.status) : '') +
            '<span class="badge grad">' + esc(U.catName(g.category)) + '</span>' +
            '<span class="badge cyan">' + esc(U.methodName(g.method)) + '</span>' +
            '<span class="badge ' + (g.aiGameplay ? 'info' : 'neutral') + '">' + (g.aiGameplay ? 'มี AI เป็นกลไกการเล่น' : 'ไม่ได้ใช้ AI เป็นกลไกการเล่น') + '</span>' +
            (U.newBadge(g) && g.status === 'published' ? '<span class="badge success">เปิดตัวใหม่</span>' : '') +
          '</div>' +
          '<h1 class="detail-title">' + esc(g.title) + '</h1>' +
          '<div class="detail-sub">' + esc(g.titleTh || '') + '</div>' +
          '<p class="detail-desc">' + esc(g.shortDescription) + '</p>' +
          '<div class="detail-actions">' +
            (published
              ? '<a class="btn btn-primary btn-lg" id="playBtn" href="' + esc(g.gameUrl) + '" target="_blank" rel="noopener noreferrer nofollow">' + ic('play') + ' ทดลองเล่น ' + ic('external') + '</a>'
              : '<button class="btn btn-primary btn-lg" disabled>ยังไม่เปิดให้ทดลองเล่น</button>') +
            '<button class="btn btn-outline btn-lg" id="likeBtn" aria-pressed="' + (liked ? 'true' : 'false') + '">' + ic(liked ? 'heart-filled' : 'heart') + ' ถูกใจ <span id="likeCount">' + U.fmtNum(g.likes) + '</span></button>' +
            '<button class="btn btn-outline btn-lg" id="shareBtn" title="คัดลอกลิงก์หน้าเกม">' + ic('share') + ' แชร์</button>' +
            '<button class="btn btn-ghost btn-lg" id="reportBtn" title="รายงานปัญหาเกี่ยวกับเกมนี้">' + ic('flag') + ' รายงาน</button>' +
          '</div>' +
          '<div class="detail-stats">' +
            '<div class="stat-box"><strong>' + U.fmtNum(g.views) + '</strong><span>เข้าชมหน้านี้</span></div>' +
            '<div class="stat-box"><strong>' + U.fmtNum(g.playClicks) + '</strong><span>คลิกทดลองเล่น</span></div>' +
            '<div class="stat-box"><strong>' + U.fmtNum(g.likes) + '</strong><span>ผู้กดถูกใจ</span></div>' +
            '<div class="stat-box"><strong>' + (reviewCount ? avg.toFixed(1) + ' / 5' : '—') + '</strong><span>' + (reviewCount ? reviewCount + ' รีวิวจากผู้เล่น' : 'ยังไม่มีรีวิว') + '</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="detail-body">' +
        '<div>' +
          '<section class="panel" style="margin-bottom:18px">' +
            '<div class="panel-title"><span class="pt">' + ic('book') + ' เกี่ยวกับเกมนี้</span></div>' +
            '<div class="detail-desc" style="margin-bottom:0">' + esc(g.description) + '</div>' +
            (g.status === 'rejected' && g.rejectionReason ? '<div class="notice" style="margin-top:16px;border-color:var(--danger-bd);background:var(--danger-bg)"><span class="ico">' + ic('alert') + '</span><div><strong>เหตุผลที่ไม่ผ่านการตรวจสอบ:</strong> ' + esc(g.rejectionReason) + '</div></div>' : '') +
          '</section>' +

          '<section class="panel" style="margin-bottom:18px">' +
            '<div class="panel-title"><span class="pt">' + ic('list') + ' ข้อมูลเกม</span></div>' +
            '<table class="info-table"><tbody>' +
              row('ชื่อเกม', esc(g.title) + (g.titleTh ? ' <span class="muted" style="font-weight:500">(' + esc(g.titleTh) + ')</span>' : '')) +
              row('แนวเกม', cats.map(function (c) { return '<a href="games.html?cat=' + encodeURIComponent(c) + '">' + esc(U.catName(c)) + '</a>'; }).join(', ')) +
              row('แพลตฟอร์ม', (g.platforms || []).map(function (p) { return esc((U.platBySlug(p) || {}).name || p); }).join(', ')) +
              row('วิธีพัฒนา', esc(U.methodName(g.method))) +
              row('AI เป็นกลไกการเล่น?', g.aiGameplay ? 'ใช่ — ตัวเกมมีระบบ AI อยู่ในกลไกการเล่น' : 'ไม่ใช่ — ใช้ AI ในขั้นตอนการพัฒนาเท่านั้น') +
              row('เครื่องมือ AI ที่ใช้', (g.tools && g.tools.length) ? g.tools.map(function (t) { return '<span class="badge">' + esc(t) + '</span>'; }).join(' ') : '—') +
              row('ผู้สร้าง', '<a href="' + U.devUrl(dev.slug) + '">' + esc(dev.name) + '</a>') +
              row('วันเปิดตัว', U.fmtDate(g.releaseDate || g.publishedAt)) +
              row('ภาษาที่รองรับ', esc(g.language || 'ไทย')) +
              row('ระดับอายุ', esc(g.ageRating || 'ทุกอายุ')) +
            '</tbody></table>' +
          '</section>' +

          '<section class="panel" id="reviews">' +
            '<div class="panel-title"><span class="pt">' + ic('message') + ' รีวิวจากผู้เล่น</span><span class="muted" style="font-size:13px;font-weight:500">' + (reviewCount ? reviewCount + ' รีวิว · เฉลี่ย ' + avg.toFixed(1) + ' จาก 5' : 'ยังไม่มีรีวิว') + '</span></div>' +
            '<div class="review-list" id="reviewList"></div>' +
            '<div id="reviewFormWrap"></div>' +
          '</section>' +
        '</div>' +

        '<aside>' +
          '<section class="panel" style="margin-bottom:18px">' +
            '<div class="panel-title"><span class="pt">' + ic('user') + ' นักพัฒนา</span></div>' +
            '<div class="dev-card">' +
              '<div class="top">' + U.devAvatar(dev, 'lg') + '<div><strong>' + esc(dev.name) + '</strong><span class="s">' + esc(dev.role || 'นักพัฒนา') + (dev.location ? ' · ' + esc(dev.location) : '') + '</span></div></div>' +
              '<p class="muted" style="margin:0;font-size:14px">' + esc(dev.tagline || '') + '</p>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
                '<a class="btn btn-outline btn-sm" href="' + U.devUrl(dev.slug) + '">ดูโปรไฟล์</a>' +
                '<button class="btn btn-sm ' + (S.isFollowing(dev.slug) ? 'btn-success' : 'btn-primary') + '" id="followBtn">' + (S.isFollowing(dev.slug) ? ic('check') + ' กำลังติดตาม' : '+ ติดตาม') + '</button>' +
              '</div>' +
            '</div>' +
          '</section>' +

          '<section class="panel" style="margin-bottom:18px">' +
            '<div class="panel-title"><span class="pt">' + ic('link') + ' การเล่นเกม</span></div>' +
            '<div class="notice"><span class="ico">' + ic('info') + '</span><div>เกมนี้เล่นผ่านเว็บไซต์ต้นทางของผู้พัฒนา เมื่อกด “ทดลองเล่น” ระบบจะเปิดแท็บใหม่ไปยัง <strong>' + esc(hostOf(g.gameUrl)) + '</strong> PLAY-THAI ไม่ได้โฮสต์หรือรันไฟล์เกมบนเซิร์ฟเวอร์</div></div>' +
          '</section>' +

          (related.length ? '<section class="panel"><div class="panel-title"><span class="pt">' + ic('gamepad') + ' เกมที่คล้ายกัน</span></div><div class="game-grid compact" style="grid-template-columns:repeat(2,1fr);gap:12px">' + related.map(function (r) { return U.gameCard(r); }).join('') + '</div></section>' : '') +
        '</aside>' +
      '</div>';

    $('#gameContent').innerHTML = html;
    renderReviews();
    bind();
  }

  function row(label, value) { return '<tr><th>' + label + '</th><td>' + value + '</td></tr>'; }
  function hostOf(url) { try { return new URL(url).hostname; } catch (e) { return url || 'เว็บไซต์ต้นทาง'; } }

  function renderReviews() {
    var list = S.reviewsFor(game.id);
    var wrap = $('#reviewList');
    if (!list.length) {
      wrap.innerHTML = '<p class="muted" style="margin:0 0 16px">ยังไม่มีใครรีวิวเกมนี้ — มาเป็นคนแรกที่แชร์ประสบการณ์ของคุณกันเถอะ</p>';
    } else {
      wrap.innerHTML = list.map(function (r) {
        return '<article class="review"><div class="who">' + U.avatarMarkup({ id: r.userId, name: r.name }, '') + '<strong>' + esc(r.name) + '</strong>' + U.stars(r.rating) + '<time datetime="' + esc(r.at) + '">' + esc(U.timeAgo(r.at)) + '</time></div><p>' + esc(r.text) + '</p></article>';
      }).join('');
    }
    var user = S.currentUser();
    var form = $('#reviewFormWrap');
    if (!user) {
      form.innerHTML = '<div class="notice"><span class="ico">' + ic('lock') + '</span><div>เข้าสู่ระบบเพื่อเขียนรีวิวและกดถูกใจเกมนี้ <a href="login.html?next=' + encodeURIComponent('game.html?slug=' + game.slug + '#reviews') + '">เข้าสู่ระบบ</a> หรือ <a href="register.html">สมัครสมาชิกฟรี</a></div></div>';
      return;
    }
    if ((S.state.reviews[game.id] || []).some(function (r) { return r.userId === user.id; })) {
      form.innerHTML = '<div class="notice"><span class="ico">' + ic('check-circle') + '</span><div>ขอบคุณที่รีวิวเกมนี้ ระบบให้ 1 รีวิวต่อผู้ใช้ (ในเวอร์ชันเต็มจะสามารถแก้ไขรีวิวได้)</div></div>';
      return;
    }
    pickedRating = 5;
    form.innerHTML =
      '<form id="reviewForm" style="border-top:1px solid var(--border);padding-top:18px">' +
        '<div class="field"><label>ให้คะแนนเกมนี้</label><div class="rating-pick" id="ratingPick" role="radiogroup" aria-label="คะแนน 1 ถึง 5 ดาว">' +
          [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" data-r="' + i + '" class="on" aria-label="' + i + ' ดาว">★</button>'; }).join('') +
        '</div></div>' +
        '<div class="field"><label for="reviewText">เล่าประสบการณ์ของคุณ <span class="req">*</span></label>' +
          '<textarea id="reviewText" class="textarea" maxlength="1000" placeholder="เกมนี้สนุกตรงไหน ใครน่าจะชอบ อย่างน้อย 10 ตัวอักษร…"></textarea>' +
          '<span class="error" id="reviewError">กรุณาเขียนรีวิวอย่างน้อย 10 ตัวอักษร</span></div>' +
        '<button type="submit" class="btn btn-primary">ส่งรีวิว</button>' +
      '</form>';
    $('#ratingPick').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-r]'); if (!b) return;
      pickedRating = Number(b.getAttribute('data-r'));
      $$('#ratingPick button').forEach(function (x) { x.classList.toggle('on', Number(x.getAttribute('data-r')) <= pickedRating); });
    });
    $('#reviewForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var res = S.addReview(game.id, pickedRating, $('#reviewText').value);
      if (!res.ok) {
        $('#reviewFormWrap .field:nth-of-type(2)').classList.add('invalid');
        if (res.error) { $('#reviewError').textContent = res.error; }
        return;
      }
      U.toast('ส่งรีวิวเรียบร้อย ขอบคุณสำหรับความคิดเห็น', 'success');
      render();
      var rv = document.getElementById('reviews'); if (rv) rv.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#reviewText').addEventListener('input', function () { this.closest('.field').classList.remove('invalid'); });
  }

  function bind() {
    var play = $('#playBtn');
    if (play) play.addEventListener('click', function () { S.recordPlay(game.id); });
    var like = $('#likeBtn');
    if (like) like.addEventListener('click', function () {
      var res = S.toggleLike(game.id);
      if (!res.ok) { U.toast('กรุณาเข้าสู่ระบบก่อนกดถูกใจ', 'error'); setTimeout(function () { U.requireLogin(); }, 700); return; }
      like.classList.toggle('btn-primary', res.liked);
      like.classList.toggle('btn-outline', !res.liked);
      like.setAttribute('aria-pressed', res.liked ? 'true' : 'false');
      like.innerHTML = ic(res.liked ? 'heart-filled' : 'heart') + ' ถูกใจ <span id="likeCount">' + U.fmtNum(S.gameBySlug(game.slug).likes) + '</span>';
      U.toast(res.liked ? 'เพิ่มในรายการที่ถูกใจแล้ว' : 'ยกเลิกการถูกใจแล้ว');
    });
    var share = $('#shareBtn');
    if (share) share.addEventListener('click', function () {
      var url = location.href.split('#')[0];
      if (navigator.share) { navigator.share({ title: game.title + ' | PLAY-THAI', text: game.shortDescription, url: url }).catch(function () {}); return; }
      copyText(url);
    });
    var report = $('#reportBtn');
    if (report) report.addEventListener('click', openReportModal);
    var follow = $('#followBtn');
    if (follow) follow.addEventListener('click', function () {
      var res = S.toggleFollow(game.developer);
      if (!res.ok) { U.toast('กรุณาเข้าสู่ระบบก่อนติดตามนักพัฒนา', 'error'); setTimeout(function () { U.requireLogin(); }, 700); return; }
      U.toast(res.following ? 'ติดตาม ' + (S.developer(game.developer) || {}).name + ' แล้ว' : 'ยกเลิกการติดตามแล้ว', 'success');
      render();
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { U.toast('คัดลอกลิงก์หน้าเกมแล้ว', 'success'); }, function () { U.toast('คัดลอกไม่สำเร็จ: ' + text, 'error'); });
    } else { U.toast('ลิงก์หน้าเกม: ' + text); }
  }

  function openReportModal() {
    var reasons = ['ลิงก์ทดลองเล่นใช้ไม่ได้', 'เนื้อหาไม่เหมาะสม / ไม่ตรงระดับอายุ', 'ละเมิดลิขสิทธิ์หรือผลงานของผู้อื่น', 'หลอกลวง / ฟิชชิง / ลิงก์อันตราย', 'สแปมหรือคุณภาพต่ำ', 'อื่น ๆ'];
    U.openModal(
      '<div class="modal-head"><h3>รายงานเกม “' + esc(game.title) + '”</h3><button class="icon-btn modal-close" onclick="GVUI.closeModal()" aria-label="ปิด">' + ic('x') + '</button></div>' +
      '<p class="modal-sub">ทีมผู้ดูแลจะตรวจสอบรายงานของคุณโดยเร็วที่สุด ข้อมูลผู้รายงานจะถูกเก็บเป็นความลับ</p>' +
      '<form id="reportForm" novalidate>' +
        '<div class="field"><label for="reportReason">เหตุผลที่รายงาน <span class="req">*</span></label>' +
          '<select id="reportReason" class="select">' + reasons.map(function (r) { return '<option value="' + esc(r) + '">' + esc(r) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="reportDetail">รายละเอียดเพิ่มเติม</label>' +
          '<textarea id="reportDetail" class="textarea" placeholder="อธิบายสิ่งที่คุณพบ เช่น ลิงก์เสีย เนื้อหาที่ไม่เหมาะสม…"></textarea>' +
          '<span class="error">กรุณาอธิบายรายละเอียดอย่างน้อย 10 ตัวอักษร</span></div>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" onclick="GVUI.closeModal()">ยกเลิก</button><button type="submit" class="btn btn-primary">ส่งรายงาน</button></div>' +
      '</form>'
    );
    $('#reportForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var reason = $('#reportReason').value, detail = $('#reportDetail').value.trim();
      var field = $('#reportDetail').closest('.field');
      if (detail.length < 10) { field.classList.add('invalid'); return; }
      S.addReport({ gameId: game.id, gameSlug: game.slug, gameTitle: game.title, reason: reason, detail: detail });
      U.closeModal();
      U.toast('ส่งรายงานแล้ว ทีมงานจะตรวจสอบโดยเร็วที่สุด', 'success');
    });
    $('#reportDetail').addEventListener('input', function () { this.closest('.field').classList.remove('invalid'); });
  }
})();
