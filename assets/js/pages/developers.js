/* Developer directory */
(function () {
  'use strict';
  var S = window.GV, U = window.GVUI, $ = U.$, esc = U.esc, ic = U.ic;

  document.addEventListener('DOMContentLoaded', function () {
    var devs = S.allDevelopers();
    $('#devGrid').innerHTML = devs.map(function (d) {
      var games = S.gamesByDeveloper(d.slug);
      var plays = games.reduce(function (s, g) { return s + g.playClicks; }, 0);
      return '<article>' +
        '<a class="dev-tile" href="' + U.devUrl(d.slug) + '">' +
          '<div class="head">' + U.devAvatar(d, 'lg') +
            '<div><strong>' + esc(d.name) + '</strong><span>' + esc(d.role || 'นักพัฒนา') + (d.location ? ' · ' + esc(d.location) : '') + '</span></div></div>' +
          '<p>' + esc(d.tagline || '') + '</p>' +
          '<div class="foot"><span>' + ic('gamepad') + ' ' + games.length + ' เกม · ' + U.fmtNum(plays) + ' ครั้งที่เล่น</span><span>' + ic('users') + ' ' + U.fmtNum(S.followerCount(d.slug)) + ' ผู้ติดตาม</span></div>' +
        '</a></article>';
    }).join('');
  });
})();
