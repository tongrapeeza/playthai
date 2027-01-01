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

    // ---- hero intro search
    var hiForm = $('#heroSearch');
    if (hiForm) hiForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = $('#heroSearchInput').value.trim();
      location.href = 'games.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    });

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

    // ---- new games (list layout)
    var fresh = games.slice().sort(function (a, b) { return new Date(b.publishedAt) - new Date(a.publishedAt); }).slice(0, 5);
    $('#newList').innerHTML = fresh.map(function (g) {
      var dev = S.developer(g.developer) || {};
      var plats = (g.platforms || []).map(function (p) { return '<span title="' + esc(U.platShort(p)) + '">' + U.platIcon(p) + '</span>'; }).join('');
      var saved = U.isBookmarked(g.slug);
      return '<article class="nl-item">' +
        '<a class="nl-link" href="' + U.gameUrl(g.slug) + '">' +
          '<span class="nl-thumb">' + U.coverBlock(g) + '</span>' +
          '<span class="nl-body">' +
            '<strong class="nl-title">' + esc(g.title) + '</strong>' +
            '<span class="nl-sub">' + esc(dev.name || '') + ' <i>·</i> ' + esc(U.catName(g.category)) + '</span>' +
            '<span class="nl-meta"><span>' + (g.playClicks ? 'คลิกเล่น ' + U.fmtNum(g.playClicks) + ' ครั้ง' : 'ยังไม่มีคนกดเล่น') + '</span><span class="nl-plats">' + plats + '</span></span>' +
          '</span>' +
          '<span class="nl-go" aria-hidden="true">' + ic('play') + '</span>' +
        '</a>' +
        '<button type="button" class="nl-bookmark' + (saved ? ' saved' : '') + '" data-bookmark="' + esc(g.slug) + '" aria-label="บันทึกเกม ' + esc(g.title) + '" aria-pressed="' + (saved ? 'true' : 'false') + '">' + ic(saved ? 'bookmark-filled' : 'bookmark') + '</button>' +
      '</article>';
    }).join('');

    // ---- categories grid (real artwork per genre)
    var CAT_TONES = 9;
    var CAT_IMGS = {
      action: 'assets/img/covers/game-knight.jpg',
      adventure: 'assets/img/covers/game-islands.jpg',
      puzzle: 'assets/img/covers/game-thai.jpg',
      rpg: 'assets/img/covers/game-hero.jpg',
      strategy: 'assets/img/covers/game-space.jpg',
      simulation: 'assets/img/covers/game-car.jpg',
      arcade: 'assets/img/covers/game-forest2.jpg',
      horror: 'assets/img/covers/game-forest.jpg',
      casual: 'assets/img/covers/game-cat.jpg'
    };
    $('#catGrid').innerHTML = D.categories.map(function (c, i) {
      var count = games.filter(function (g) { return (g.categories || [g.category]).indexOf(c.slug) >= 0; }).length;
      var img = CAT_IMGS[c.slug] || '';
      return '<a class="gcat-tile gcat-c' + (i % CAT_TONES) + '" href="games.html?cat=' + encodeURIComponent(c.slug) + '">' +
        '<span class="gcat-art">' +
          (img ? '<img src="' + esc(img) + '" alt="ภาพประกอบแนว' + esc(c.name) + '" loading="lazy">' : '') +
          '<span class="gcat-ico">' + ic(c.icon) + '</span>' +
        '</span>' +
        '<strong>' + esc(c.name) + '</strong>' +
        '<small>' + count + ' เกม</small>' +
      '</a>';
    }).join('') +
    '<a class="gcat-tile gcat-all" href="games.html">' +
      '<span class="gcat-art"><span class="gcat-ico">' + ic('layers') + '</span></span>' +
      '<strong>ดูทุกแนว</strong>' +
      '<small>' + games.length + ' เกม</small>' +
    '</a>';

    // ---- trending this week (ranked list)
    var weekTop = games.slice().sort(function (a, b) { return (b.playClicks || 0) - (a.playClicks || 0); }).slice(0, 5);
    $('#rankList').innerHTML = weekTop.map(function (g, i) {
      return '<a class="rank-item" href="' + U.gameUrl(g.slug) + '">' +
        '<span class="rank-no">' + (i + 1) + '</span>' +
        '<span class="rank-thumb">' + U.coverBlock(g) + '</span>' +
        '<span class="rank-body"><strong>' + esc(g.title) + '</strong><small>คลิกเล่น ' + U.fmtNum(g.playClicks || 0) + ' ครั้งใน 7 วัน</small></span>' +
      '</a>';
    }).join('');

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
