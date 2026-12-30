/* Articles listing */
(function () {
  'use strict';
  var D = window.GV_DATA, U = window.GVUI, $ = U.$, $$ = U.$$, esc = U.esc;
  var active = '';

  document.addEventListener('DOMContentLoaded', function () {
    $('#articleEmptyIcon').innerHTML = U.ic('book');
    active = U.qs('cat') || '';
    var cats = [];
    D.articles.forEach(function (a) { if (cats.indexOf(a.category) < 0) cats.push(a.category); });
    $('#articleCats').innerHTML = ['<button type="button" class="chip' + (active === '' ? ' active' : '') + '" data-cat="">ทั้งหมด</button>']
      .concat(cats.map(function (c) { return '<button type="button" class="chip' + (active === c ? ' active' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>'; })).join('');
    $('#articleCats').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-cat]'); if (!b) return;
      active = b.getAttribute('data-cat');
      history.replaceState(null, '', active ? '?cat=' + encodeURIComponent(active) : location.pathname);
      $$('#articleCats .chip').forEach(function (x) { x.classList.toggle('active', x === b); });
      render();
    });
    render();
  });

  function render() {
    var list = D.articles.filter(function (a) { return !active || a.category === active; });
    $('#articleGrid').innerHTML = list.map(function (a) {
      return '<article class="article-card">' +
        '<div class="thumb">' + U.coverBlock({ cover: a.cover, tone: a.tone }, '<span class="badge grad">' + esc(a.category) + '</span>') + '</div>' +
        '<div class="body"><h3><a href="' + U.articleUrl(a.slug) + '">' + esc(a.title) + '</a></h3>' +
        '<p>' + esc(a.excerpt) + '</p>' +
        '<div class="meta"><span>' + esc(U.fmtDate(a.date)) + '</span><span>·</span><span>อ่าน ' + a.readMinutes + ' นาที</span></div></div></article>';
    }).join('');
    $('#articleEmpty').classList.toggle('hidden', list.length > 0);
  }
})();
