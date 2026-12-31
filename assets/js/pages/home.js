/* Home page renderer */
(function () {
  'use strict';
  var D = window.GV_DATA, S = window.GV, U = window.GVUI;
  var $ = U.$, $$ = U.$$, esc = U.esc, ic = U.ic;

  document.addEventListener('DOMContentLoaded', function () {
    var games = S.publishedGames();

    // ---- hydrate static icon placeholders
    $$('[data-ic]').forEach(function (el) { el.innerHTML = ic(el.getAttribute('data-ic')); });
    var hbSpark = $('#hbSpark'); if (hbSpark) hbSpark.innerHTML = ic('sparkle');
    var projFlame = $('#projFlame'); if (projFlame) projFlame.innerHTML = ic('flame');

    // ---- hero banner carousel
    var heroEl = $('#heroBanner');
    if (heroEl) {
      var featured = games.filter(function (g) { return g.featured; });
      var slides = [{
        img: 'assets/img/covers/hero-banner.jpg',
        title: 'Skybound Siam',
        meta: 'Aether Studio · ผจญภัย · กำลังพัฒนา',
        href: 'games.html?featured=1',
        bookmark: 'bangkok-runner-2099'
      }];
      var slideGames = S.pinnedGames();
      if (!slideGames.length) slideGames = featured;
      slideGames.slice(0, 4).forEach(function (g) {
        var dev = S.developer(g.developer) || {};
        slides.push({
          img: g.cover,
          title: g.title,
          meta: [dev.name, U.catName(g.category), 'เผยแพร่แล้ว'].filter(Boolean).join(' · '),
          href: U.gameUrl(g.slug),
          bookmark: g.slug
        });
      });
      var idx = 0;
      var hbImg = $('#hbImg'), hbTitle = $('#hbTitle'), hbMeta = $('#hbMeta'), hbCta = $('#hbCta'), hbBookmark = $('#hbBookmark'), dots = $('#hbDots');
      function renderSlide(i) {
        idx = (i + slides.length) % slides.length;
        var sl = slides[idx];
        hbImg.src = sl.img; hbImg.alt = 'ภาพเกม ' + sl.title;
        hbTitle.textContent = sl.title;
        hbMeta.textContent = sl.meta;
        hbCta.setAttribute('href', sl.href);
        hbBookmark.setAttribute('data-bookmark', sl.bookmark);
        var saved = U.isBookmarked(sl.bookmark);
        hbBookmark.classList.toggle('saved', saved);
        hbBookmark.setAttribute('aria-pressed', saved ? 'true' : 'false');
        hbBookmark.innerHTML = ic(saved ? 'bookmark-filled' : 'bookmark');
        dots.innerHTML = slides.map(function (_, k) { return '<button type="button" class="hb-dot' + (k === idx ? ' on' : '') + '" data-slide="' + k + '" aria-label="สไลด์ ' + (k + 1) + '"></button>'; }).join('');
      }
      renderSlide(0);
      $('#hbPrev').addEventListener('click', function () { renderSlide(idx - 1); });
      $('#hbNext').addEventListener('click', function () { renderSlide(idx + 1); });
      dots.addEventListener('click', function (e) { var b = e.target.closest('[data-slide]'); if (b) renderSlide(Number(b.getAttribute('data-slide'))); });
    }

    // ---- trending projects
    var trending = games.slice().sort(function (a, b) { return (b.playClicks || 0) - (a.playClicks || 0); }).slice(0, 4);
    $('#trendingGrid').innerHTML = trending.map(function (g) { return U.gameCard(g); }).join('');

    // ---- featured (pinned projects first, then editor's picks)
    var feat = S.pinnedGames().slice();
    games.filter(function (g) { return g.featured; }).forEach(function (g) { if (feat.indexOf(g) < 0) feat.push(g); });
    if (!feat.length) feat = games.slice(0, 4);
    $('#featuredGrid').innerHTML = feat.slice(0, 4).map(function (g) { return U.gameCard(g); }).join('');

    // ---- new: latest published
    var fresh = games.slice().sort(function (a, b) { return new Date(b.publishedAt) - new Date(a.publishedAt); }).slice(0, 4);
    $('#newGrid').innerHTML = fresh.map(function (g) { return U.gameCard(g); }).join('');

    // ---- articles
    $('#homeArticles').innerHTML = D.articles.slice(0, 3).map(function (a) {
      return '<article class="article-card">' +
        '<div class="thumb">' + U.coverBlock({ cover: a.cover, tone: a.tone }, '<span class="badge grad">' + esc(a.category) + '</span>') + '</div>' +
        '<div class="body">' +
          '<div class="meta"><span>' + esc(U.fmtDate(a.date)) + '</span><span>·</span><span>อ่าน ' + a.readMinutes + ' นาที</span></div>' +
          '<h3><a href="' + U.articleUrl(a.slug) + '">' + esc(a.title) + '</a></h3>' +
          '<p>' + esc(a.excerpt) + '</p>' +
          '<span class="article-more">อ่านต่อ ' + ic('arrow-right') + '</span>' +
        '</div></article>';
    }).join('');
  });
})();
