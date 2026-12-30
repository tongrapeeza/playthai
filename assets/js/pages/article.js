/* Article detail */
(function () {
  'use strict';
  var D = window.GV_DATA, U = window.GVUI, $ = U.$, esc = U.esc, ic = U.ic;

  document.addEventListener('DOMContentLoaded', function () {
    var slug = U.qs('slug');
    var a = D.articles.find(function (x) { return x.slug === slug; });
    var host = $('#articleMain');
    if (!a) {
      host.innerHTML = '<div class="empty"><div class="big">' + ic('book') + '</div><h3>ไม่พบบทความนี้</h3><p>บทความอาจถูกย้ายหรือลิงก์ไม่ถูกต้อง</p><a href="articles.html" class="btn btn-primary">ดูบทความทั้งหมด</a></div>';
      return;
    }
    document.title = a.title + ' | PLAY-THAI';
    var meta = document.querySelector('meta[name="description"]'); if (meta) meta.setAttribute('content', a.excerpt);
    var related = D.articles.filter(function (x) { return x.slug !== a.slug && x.category === a.category; });
    if (!related.length) related = D.articles.filter(function (x) { return x.slug !== a.slug; }).slice(0, 2);

    host.innerHTML = '' +
      '<nav class="breadcrumb" aria-label="เส้นทางนำทาง"><a href="index.html">หน้าแรก</a><span class="sep">/</span><a href="articles.html">บทความ</a><span class="sep">/</span><span>' + esc(a.category) + '</span></nav>' +
      '<span class="badge grad lg" style="margin-bottom:12px">' + esc(a.category) + '</span>' +
      '<h1 style="font-size:clamp(26px,3.6vw,38px);font-weight:700;margin-bottom:12px;letter-spacing:-0.025em">' + esc(a.title) + '</h1>' +
      '<div class="muted" style="display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13.5px;margin-bottom:20px">' +
        '<span style="display:inline-flex;align-items:center;gap:6px">' + ic('user') + esc(a.author) + '</span>' +
        '<span style="display:inline-flex;align-items:center;gap:6px">' + ic('calendar') + esc(U.fmtDate(a.date)) + '</span>' +
        '<span style="display:inline-flex;align-items:center;gap:6px">' + ic('clock') + 'อ่าน ' + a.readMinutes + ' นาที</span>' +
      '</div>' +
      '<div class="article-hero">' + U.coverBlock({ cover: a.cover, tone: a.tone }) + '</div>' +
      '<p style="font-size:17px;color:var(--text);font-weight:500;margin-bottom:22px;line-height:1.8">' + esc(a.excerpt) + '</p>' +
      '<div class="article-body">' + a.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;padding:18px 0;border-top:1px solid var(--border);border-bottom:1px solid var(--border);margin:24px 0 32px">' +
        '<button class="btn btn-outline btn-sm" id="shareArticle">' + ic('share') + ' แชร์บทความนี้</button>' +
        '<a class="btn btn-ghost btn-sm" href="articles.html">' + ic('arrow-left') + ' กลับไปหน้าบทความ</a>' +
      '</div>' +
      '<h2 style="font-size:20px;margin-bottom:14px">บทความที่เกี่ยวข้อง</h2>' +
      '<div class="article-grid">' + related.slice(0, 3).map(function (r) {
        return '<article class="article-card">' +
          '<div class="thumb">' + U.coverBlock({ cover: r.cover, tone: r.tone }, '<span class="badge grad">' + esc(r.category) + '</span>') + '</div>' +
          '<div class="body"><h3><a href="' + U.articleUrl(r.slug) + '">' + esc(r.title) + '</a></h3>' +
          '<p>' + esc(r.excerpt) + '</p>' +
          '<div class="meta"><span>' + esc(U.fmtDate(r.date)) + '</span></div></div></article>';
      }).join('') + '</div>';

    $('#shareArticle').addEventListener('click', function () {
      var url = location.href.split('#')[0];
      if (navigator.share) { navigator.share({ title: a.title, url: url }).catch(function () {}); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { U.toast('คัดลอกลิงก์บทความแล้ว', 'success'); });
      else U.toast('ลิงก์บทความ: ' + url);
    });
  });
})();
