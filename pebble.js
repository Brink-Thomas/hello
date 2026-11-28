/* Made by Pebble. Search for this website; the page works without it. */
(function () {
  'use strict';
  var q = (new URLSearchParams(location.search).get('q') || '').trim();
  document.querySelectorAll('input[name="q"]').forEach(function (i) { if (q && !i.value) i.value = q; });
  var box = document.querySelector('.search-results[data-search-index]');
  if (!box || !q) return;
  var fold = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var words = fold(q).split(/\s+/).filter(Boolean);
  fetch(box.getAttribute('data-search-index')).then(function (r) { return r.json(); }).then(function (index) {
    var root = box.getAttribute('data-root') || '';
    var hits = [];
    index.items.forEach(function (it) {
      var title = fold(it.title);
      var all = title + ' ' + fold(it.category) + ' ' + fold(it.excerpt) + ' ' + fold(it.text);
      if (!words.every(function (w) { return all.indexOf(w) >= 0; })) return;
      var score = words.filter(function (w) { return title.indexOf(w) >= 0; }).length;
      hits.push({ it: it, score: score });
    });
    hits.sort(function (a, b) { return (b.score - a.score) || String(b.it.date).localeCompare(String(a.it.date)); });
    var label = !hits.length ? box.getAttribute('data-label-none')
      : hits.length === 1 && box.getAttribute('data-label-results-one') ? box.getAttribute('data-label-results-one') : box.getAttribute('data-label-results');
    var head = document.createElement('p');
    head.className = 'search-results__count';
    head.textContent = String(label || '').replace('{n}', hits.length).replace('{q}', q);
    var list = document.createElement('ol');
    list.className = 'search-results__list';
    hits.forEach(function (h) {
      var li = document.createElement('li');
      li.className = 'search-result search-result--' + h.it.type;
      var a = document.createElement('a');
      a.className = 'search-result__title';
      a.href = root + h.it.url;
      a.textContent = h.it.title;
      li.appendChild(a);
      if (h.it.dateText) {
        var t = document.createElement('time');
        t.className = 'search-result__date';
        t.dateTime = h.it.date;
        t.textContent = h.it.dateText;
        li.appendChild(document.createTextNode(' '));
        li.appendChild(t);
      }
      if (h.it.excerpt) {
        var p = document.createElement('p');
        p.className = 'search-result__excerpt';
        p.textContent = h.it.excerpt;
        li.appendChild(p);
      }
      list.appendChild(li);
    });
    box.replaceChildren(head, list);
  }).catch(function () { /* keep the list of all posts */ });
})();
