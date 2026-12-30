/* Developer profile page */
(function () {
  'use strict';
  var S = window.GV, U = window.GVUI, $ = U.$, esc = U.esc, ic = U.ic;
  var slug = '';

  document.addEventListener('DOMContentLoaded', function () {
    slug = U.qs('slug') || '';
    render();
  });

  function render() {
    var d = S.developer(slug);
    var host = $('#devContent');
    if (!d) {
      host.innerHTML = '<div class="empty" style="margin:60px 0"><div class="big">' + ic('user') + '</div><h3>ไม่พบนักพัฒนารายนี้</h3><p>โปรไฟล์อาจถูกย้ายหรือลิงก์ไม่ถูกต้อง</p><a href="developers.html" class="btn btn-primary">ดูนักพัฒนาทั้งหมด</a></div>';
      return;
    }
    document.title = d.name + ' — นักพัฒนา | PLAY-THAI';
    var games = S.gamesByDeveloper(slug);
    var plays = games.reduce(function (s, g) { return s + g.playClicks; }, 0);
    var following = S.isFollowing(slug);

    var html = '' +
      '<nav class="breadcrumb" style="padding-top:20px" aria-label="เส้นทางนำทาง"><a href="index.html">หน้าแรก</a><span class="sep">/</span><a href="developers.html">นักพัฒนา</a><span class="sep">/</span><span>' + esc(d.name) + '</span></nav>' +
      '<section class="profile-head">' +
        U.devAvatar(d, 'xl') +
        '<div class="info">' +
          '<h1>' + esc(d.name) + '</h1>' +
          '<div class="role">' + esc(d.role || 'นักพัฒนา') + '</div>' +
          '<div class="meta">' + (d.location ? '<span>' + ic('compass') + esc(d.location) + '</span>' : '') + (d.since ? '<span>' + ic('calendar') + 'เริ่มสร้างเกมปี ' + esc(d.since) + '</span>' : '') + '</div>' +
          '<div class="profile-stats">' +
            '<div><strong>' + games.length + '</strong><span>เกมที่เผยแพร่</span></div>' +
            '<div><strong>' + U.fmtNum(S.followerCount(slug)) + '</strong><span>ผู้ติดตาม</span></div>' +
            '<div><strong>' + U.fmtNum(plays) + '</strong><span>คลิกทดลองเล่น</span></div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn ' + (following ? 'btn-success' : 'btn-primary') + '" id="profileFollow">' + (following ? ic('check') + ' กำลังติดตาม' : '+ ติดตามนักพัฒนา') + '</button>' +
          (d.links && d.links.website ? '<a class="btn btn-outline" href="' + esc(d.links.website) + '" target="_blank" rel="noopener noreferrer nofollow">' + ic('external') + ' เว็บไซต์</a>' : '') +
        '</div>' +
      '</section>' +
      '<div class="detail-body" style="padding-top:0">' +
        '<div>' +
          '<section class="panel" style="margin-bottom:18px"><div class="panel-title"><span class="pt">' + ic('user') + ' เกี่ยวกับนักพัฒนา</span></div>' +
            '<p style="color:var(--text);font-weight:500;margin:0 0 10px">' + esc(d.tagline || '') + '</p>' +
            '<p class="muted" style="margin:0;white-space:pre-line">' + esc(d.bio || 'นักพัฒนายังไม่ได้เขียนแนะนำตัว') + '</p>' +
          '</section>' +
          '<div class="section-head" style="margin-bottom:14px"><div><h2 style="font-size:20px">ผลงานของ ' + esc(d.name) + '</h2><p>เกมที่เผยแพร่แล้ว ' + games.length + ' เกม</p></div></div>' +
          (games.length ? '<div class="game-grid">' + games.map(function (g) { return U.gameCard(g); }).join('') + '</div>'
            : '<div class="empty"><div class="big">' + ic('gamepad') + '</div><h3>ยังไม่มีเกมที่เผยแพร่</h3><p>ผลงานแรกของนักพัฒนารายนี้กำลังจะมาเร็ว ๆ นี้</p></div>') +
        '</div>' +
        '<aside>' +
          '<section class="panel" style="margin-bottom:18px"><div class="panel-title"><span class="pt">' + ic('list') + ' ข้อมูลย่อ</span></div>' +
            '<table class="info-table"><tbody>' +
              '<tr><th>ชื่อ</th><td>' + esc(d.name) + '</td></tr>' +
              '<tr><th>บทบาท</th><td>' + esc(d.role || 'นักพัฒนา') + '</td></tr>' +
              '<tr><th>ที่ตั้ง</th><td>' + esc(d.location || '—') + '</td></tr>' +
              '<tr><th>เริ่มสร้างเกม</th><td>' + esc(d.since ? 'ปี ' + d.since : '—') + '</td></tr>' +
              '<tr><th>เกมที่เผยแพร่</th><td>' + games.length + ' เกม</td></tr>' +
            '</tbody></table>' +
          '</section>' +
          '<section class="panel"><div class="panel-title"><span class="pt">' + ic('sparkle') + ' อยากร่วมสร้างสรรค์?</span></div>' +
            '<p class="muted" style="font-size:14px">คุณก็มีโปรไฟล์นักพัฒนาได้ฟรีบน PLAY-THAI เพียงสมัครสมาชิกในฐานะผู้สร้างเกม</p>' +
            '<a href="register.html?role=creator" class="btn btn-primary btn-block">สมัครเป็นนักพัฒนา</a>' +
          '</section>' +
        '</aside>' +
      '</div>';

    host.innerHTML = html;
    var btn = $('#profileFollow');
    if (btn) btn.addEventListener('click', function () {
      var res = S.toggleFollow(slug);
      if (!res.ok) { U.toast('กรุณาเข้าสู่ระบบก่อนติดตามนักพัฒนา', 'error'); setTimeout(function () { U.requireLogin(); }, 700); return; }
      U.toast(res.following ? 'ติดตาม ' + d.name + ' แล้ว' : 'ยกเลิกการติดตามแล้ว', 'success');
      render();
    });
  }
})();
