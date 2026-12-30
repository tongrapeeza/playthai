/* Home page renderer */
(function () {
  'use strict';
  var D = window.GV_DATA, S = window.GV, U = window.GVUI;
  var $ = U.$, $$ = U.$$, esc = U.esc, ic = U.ic;

  document.addEventListener('DOMContentLoaded', function () {
    var games = S.publishedGames();
    var devs = S.allDevelopers();

    // ---- hydrate static icon placeholders
    $$('[data-ic]').forEach(function (el) { el.innerHTML = ic(el.getAttribute('data-ic')); });
    $('#heroSearchIcon').innerHTML = ic('search');

    // ---- hero stats (4 items, like an overview bar)
    var totalPlays = games.reduce(function (s, g) { return s + (Number(g.playClicks) || 0); }, 0);
    var platformSet = {};
    games.forEach(function (g) { (g.platforms || []).forEach(function (p) { platformSet[p] = 1; }); });
    var platformCount = Object.keys(platformSet).length || D.platforms.length;
    var stats = [
      [U.fmtNum(games.length), 'เกมในแคตตาล็อก'],
      [U.fmtNum(devs.length), 'นักพัฒนาไทย'],
      [U.fmtNum(totalPlays), 'ครั้งที่คลิกทดลองเล่น'],
      [U.fmtNum(platformCount), 'แพลตฟอร์มที่รองรับ']
    ];
    $('#heroStats').innerHTML = stats.map(function (s) {
      return '<div class="stat"><strong>' + s[0] + '</strong><span>' + esc(s[1]) + '</span></div>';
    }).join('');

    // ---- featured
    var featured = games.filter(function (g) { return g.featured; });
    if (!featured.length) featured = games.slice(0, 4);
    $('#featuredGrid').innerHTML = featured.slice(0, 4).map(function (g) { return U.gameCard(g); }).join('');

    // ---- trending by playClicks
    var trending = games.slice().sort(function (a, b) { return (b.playClicks || 0) - (a.playClicks || 0); }).slice(0, 4);
    $('#trendingGrid').innerHTML = trending.map(function (g) { return U.gameCard(g); }).join('');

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

    // ---- hero search
    $('#heroSearch').addEventListener('submit', function (e) {
      e.preventDefault();
      var q = $('#heroSearchInput').value.trim();
      location.href = 'games.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    });
  });
})();
