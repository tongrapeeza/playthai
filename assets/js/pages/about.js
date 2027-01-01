/* About page renderer */
(function () {
  'use strict';
  var U = window.GVUI;
  document.addEventListener('DOMContentLoaded', function () {
    U.$$('[data-ic]').forEach(function (el) { el.innerHTML = U.ic(el.getAttribute('data-ic')); });
  });
})();
