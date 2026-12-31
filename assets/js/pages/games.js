/* Discover / All games page */
(function () {
  'use strict';
  var D = window.GV_DATA, S = window.GV, U = window.GVUI;
  var $ = U.$, $$ = U.$$, esc = U.esc, ic = U.ic;

  var state = { q: '', cat: '', platforms: [], method: '', ai: false, featured: false, sort: 'new', dev: '', bookmarked: false };

  document.addEventListener('DOMContentLoaded', function () {
    $('#emptyBig').innerHTML = ic('search');
    buildFilters();
    readUrl();
    bind();
    render();
  });

  function buildFilters() {
    $('#catFilter').innerHTML =
      radio('cat', '', 'ทุกแนวเกม', ic('gamepad')) +
      D.categories.map(function (c) { return radio('cat', c.slug, c.name, ic(c.icon)); }).join('');
    $('#platformFilter').innerHTML = D.platforms.map(function (p) {
      return '<label class="check" style="background:transparent"><input type="checkbox" name="platform" value="' + p.slug + '"> <span>' + ic(p.icon) + ' ' + esc(p.name) + '</span></label>';
    }).join('');
    $('#methodFilter').innerHTML = '<option value="">ทุกวิธีพัฒนา</option>' + D.methods.map(function (m) {
      return '<option value="' + m.slug + '">' + esc(m.name) + '</option>';
    }).join('');

    $$('#catFilter input[type=radio]').forEach(function (r) {
      r.addEventListener('change', function () { state.cat = r.value; syncAndRender(); });
    });
  }

  function radio(name, value, label, iconHtml) {
    return '<label class="check" style="background:transparent"><input type="radio" name="' + name + '" value="' + value + '"' + (value === '' ? ' checked' : '') + '> <span>' + iconHtml + ' ' + esc(label) + '</span></label>';
  }

  function readUrl() {
    var p = new URLSearchParams(location.search);
    state.q = p.get('q') || '';
    state.cat = p.get('cat') || '';
    state.platforms = (p.get('platform') || '').split(',').filter(Boolean);
    state.method = p.get('method') || '';
    state.ai = p.get('ai') === '1';
    state.featured = p.get('featured') === '1';
    state.dev = p.get('dev') || '';
    state.bookmarked = p.get('bookmarked') === '1';
    var sort = p.get('sort') || '';
    if (p.get('filter') === 'new') sort = 'new';
    if (p.get('filter') === 'trending') sort = 'popular';
    state.sort = ['new', 'popular', 'likes', 'rating', 'az'].indexOf(sort) >= 0 ? sort : 'new';

    $('#searchInput').value = state.q;
    var catRadio = document.querySelector('#catFilter input[value="' + cssEsc(state.cat) + '"]');
    if (catRadio) catRadio.checked = true;
    $$('#platformFilter input').forEach(function (c) { c.checked = state.platforms.indexOf(c.value) >= 0; });
    $('#methodFilter').value = state.method;
    $('#aiGameplayFilter').checked = state.ai;
    $('#featuredFilter').checked = state.featured;
    $('#sortSelect').value = state.sort;

    // contextual headings
    if (state.bookmarked) {
      $('#discoverTitle').textContent = 'ที่บันทึกไว้'; $('#discoverSubtitle').textContent = 'เกมที่คุณกดบุ๊กมาร์กไว้ (บันทึกในเบราว์เซอร์นี้)';
    } else if (state.sort === 'new' && (p.get('filter') === 'new' || p.get('sort') === 'new') && !state.q && !state.cat && !state.method && !state.platforms.length) {
      $('#discoverTitle').textContent = 'เกมใหม่ล่าสุด'; $('#discoverSubtitle').textContent = 'เกมที่เพิ่งเปิดตัวบน PLAY-THAI เรียงจากใหม่สุดก่อน';
    } else if (state.sort === 'popular' && (p.get('filter') === 'trending' || p.get('sort') === 'popular') && !state.q && !state.cat && !state.method) {
      $('#discoverTitle').textContent = 'เกมยอดนิยม'; $('#discoverSubtitle').textContent = 'จัดอันดับจากจำนวนครั้งที่ผู้เล่นคลิกไปทดลองเล่นจากต้นทาง';
    } else if (state.q) {
      $('#discoverTitle').textContent = 'ผลการค้นหา'; $('#discoverSubtitle').textContent = 'ผลลัพธ์สำหรับคำค้น “' + state.q + '”';
    } else if (state.cat) {
      var c = U.catBySlug(state.cat);
      $('#discoverTitle').textContent = 'แนว' + (c ? c.name : state.cat); $('#discoverSubtitle').textContent = 'เกมแนว' + (c ? c.name : state.cat) + 'ที่เผยแพร่บน PLAY-THAI';
    } else if (state.dev) {
      var d = S.developer(state.dev);
      $('#discoverTitle').textContent = 'เกมของ ' + (d ? d.name : state.dev); $('#discoverSubtitle').textContent = 'ผลงานทั้งหมดของนักพัฒนารายนี้';
    } else if (state.featured) {
      $('#discoverTitle').textContent = 'เกมแนะนำ'; $('#discoverSubtitle').textContent = 'เกมที่ทีมงานคัดสรรว่าควรค่าแก่การลอง';
    } else {
      $('#discoverTitle').textContent = 'ค้นหาเกม'; $('#discoverSubtitle').textContent = 'ค้นพบเกมที่สร้างด้วย AI จากนักสร้างสรรค์ไทย กรองตามแนวเกม แพลตฟอร์ม และวิธีพัฒนาได้ตามใจชอบ';
    }
    if (state.q) $('#searchInput').value = state.q;
  }

  function cssEsc(v) { return String(v).replace(/"/g, '\\"'); }

  function bind() {
    var timer;
    $('#searchInput').addEventListener('input', function (e) {
      clearTimeout(timer); var v = e.target.value;
      timer = setTimeout(function () { state.q = v.trim(); syncAndRender(); }, 220);
    });
    $$('#platformFilter input').forEach(function (c) {
      c.addEventListener('change', function () {
        state.platforms = $$('#platformFilter input:checked').map(function (x) { return x.value; });
        syncAndRender();
      });
    });
    $('#methodFilter').addEventListener('change', function (e) { state.method = e.target.value; syncAndRender(); });
    $('#aiGameplayFilter').addEventListener('change', function (e) { state.ai = e.target.checked; syncAndRender(); });
    $('#featuredFilter').addEventListener('change', function (e) { state.featured = e.target.checked; syncAndRender(); });
    $('#sortSelect').addEventListener('change', function (e) { state.sort = e.target.value; syncAndRender(); });
    $('#clearFilters').addEventListener('click', clearAll);
    $('#emptyClear').addEventListener('click', clearAll);
  }

  function clearAll() {
    state = { q: '', cat: '', platforms: [], method: '', ai: false, featured: false, sort: 'new', dev: '', bookmarked: false };
    $('#searchInput').value = '';
    var all = document.querySelector('#catFilter input[value=""]'); if (all) all.checked = true;
    $$('#platformFilter input').forEach(function (c) { c.checked = false; });
    $('#methodFilter').value = ''; $('#aiGameplayFilter').checked = false; $('#featuredFilter').checked = false; $('#sortSelect').value = 'new';
    history.replaceState(null, '', location.pathname);
    $('#discoverTitle').textContent = 'ค้นหาเกม';
    $('#discoverSubtitle').textContent = 'ค้นพบเกมที่สร้างด้วย AI จากนักสร้างสรรค์ไทย กรองตามแนวเกม แพลตฟอร์ม และวิธีพัฒนาได้ตามใจชอบ';
    render();
  }

  function syncAndRender() {
    var p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.cat) p.set('cat', state.cat);
    if (state.platforms.length) p.set('platform', state.platforms.join(','));
    if (state.method) p.set('method', state.method);
    if (state.ai) p.set('ai', '1');
    if (state.featured) p.set('featured', '1');
    if (state.dev) p.set('dev', state.dev);
    if (state.bookmarked) p.set('bookmarked', '1');
    if (state.sort && state.sort !== 'new') p.set('sort', state.sort);
    var qs = p.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
    render();
  }

  function matches(g) {
    if (g.status !== 'published') return false;
    if (state.cat && (g.categories || [g.category]).indexOf(state.cat) < 0) return false;
    if (state.platforms.length && !state.platforms.every(function (p) { return (g.platforms || []).indexOf(p) >= 0; })) return false;
    if (state.method && g.method !== state.method) return false;
    if (state.ai && !g.aiGameplay) return false;
    if (state.featured && !g.featured) return false;
    if (state.dev && g.developer !== state.dev) return false;
    if (state.bookmarked && !U.isBookmarked(g.slug)) return false;
    if (state.q) {
      var q = state.q.toLowerCase();
      var dev = S.developer(g.developer) || {};
      var hay = [g.title, g.titleTh, g.shortDescription, g.description, dev.name, U.catName(g.category), (g.tools || []).join(' '), U.methodName(g.method)].join(' ').toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  }

  function render() {
    var list = S.publishedGames().filter(matches);
    var sorters = {
      new: function (a, b) { return new Date(b.publishedAt) - new Date(a.publishedAt); },
      popular: function (a, b) { return b.playClicks - a.playClicks; },
      likes: function (a, b) { return b.likes - a.likes; },
      rating: function (a, b) { return (S.avgRating(b.id) || 0) - (S.avgRating(a.id) || 0) || b.likes - a.likes; },
      az: function (a, b) { return a.title.localeCompare(b.title, 'en'); }
    };
    list.sort(sorters[state.sort] || sorters.new);

    // active filter chips
    var chips = [];
    if (state.q) chips.push(chip('คำค้น: ' + state.q, 'q'));
    if (state.cat) chips.push(chip('แนว: ' + U.catName(state.cat), 'cat'));
    state.platforms.forEach(function (p) { chips.push(chip('แพลตฟอร์ม: ' + U.platShort(p), 'platform:' + p)); });
    if (state.method) chips.push(chip('วิธีพัฒนา: ' + U.methodName(state.method), 'method'));
    if (state.ai) chips.push(chip('มี AI ในกลไกการเล่น', 'ai'));
    if (state.featured) chips.push(chip('เกมแนะนำ', 'featured'));
    if (state.dev) { var d = S.developer(state.dev); chips.push(chip('นักพัฒนา: ' + (d ? d.name : state.dev), 'dev')); }
    if (state.bookmarked) chips.push(chip('ที่บันทึกไว้', 'bookmarked'));
    var wrap = $('#activeFilters');
    wrap.innerHTML = chips.length ? chips.join('') + '<button type="button" class="chip" data-clear="all">' + ic('x') + ' ล้างทั้งหมด</button>' : '';
    $$('[data-remove]', wrap).forEach(function (b) {
      b.addEventListener('click', function () { removeFilter(b.getAttribute('data-remove')); });
    });
    var clr = wrap.querySelector('[data-clear]'); if (clr) clr.addEventListener('click', function () { removeFilter('all'); });

    $('#resultLine').innerHTML = 'พบ <strong>' + list.length + '</strong> เกม' + (list.length ? ' จากทั้งหมด ' + S.publishedGames().length + ' เกม' : '');
    var grid = $('#gamesGrid');
    grid.innerHTML = list.map(function (g) { return U.gameCard(g); }).join('');
    $('#emptyState').classList.toggle('hidden', list.length > 0);
    grid.classList.toggle('hidden', list.length === 0);
  }

  function chip(label, key) {
    return '<button type="button" class="chip active" data-remove="' + esc(key) + '">' + esc(label) + ' ' + ic('x') + '</button>';
  }

  function removeFilter(key) {
    if (key === 'all') { clearAll(); return; }
    if (key === 'q') { state.q = ''; $('#searchInput').value = ''; }
    else if (key === 'cat') { state.cat = ''; var all = document.querySelector('#catFilter input[value=""]'); if (all) all.checked = true; }
    else if (key === 'method') { state.method = ''; $('#methodFilter').value = ''; }
    else if (key === 'ai') { state.ai = false; $('#aiGameplayFilter').checked = false; }
    else if (key === 'featured') { state.featured = false; $('#featuredFilter').checked = false; }
    else if (key === 'dev') { state.dev = ''; }
    else if (key === 'bookmarked') { state.bookmarked = false; }
    else if (key.indexOf('platform:') === 0) {
      var slug = key.split(':')[1];
      state.platforms = state.platforms.filter(function (p) { return p !== slug; });
      $$('#platformFilter input').forEach(function (c) { if (c.value === slug) c.checked = false; });
    }
    syncAndRender();
  }
})();
