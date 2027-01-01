/* Телефон: длинные блоки листаются частями под высоту экрана, «Группы» — вкладками, «Сведения» — по одному разделу (Сергей 26.12).
   Без скрипта всё содержимое остаётся на странице обычным списком; на компьютере и планшете скрипт ничего не меняет. */
(function () {
  'use strict';
  var d = document, mq = matchMedia('(max-width:560px)'), undo = [], fills = [];
  var probe = d.createElement('div'); probe.style.cssText = 'position:fixed;visibility:hidden;width:0;height:var(--tl-s,0px)'; d.body.appendChild(probe);
  function list(q, r) { return [].slice.call((r || d).querySelectorAll(q)); }
  function off(u, v) { u.forEach(function (e) { e.classList.toggle('tl-off', v); }); }
  function on(e, t, f) { e.addEventListener(t, f, { passive: true }); undo.push(function () { e.removeEventListener(t, f); }); }

  // block должен войти в экран; box — где лежат части; units — части, каждая из одного или нескольких элементов
  function pager(block, box, units) {
    var bar = d.createElement('div'), pages = [], i = 0, x0 = null, y0; bar.className = 'tl-p'; bar.hidden = true;
    bar.innerHTML = '<button type="button">← Назад</button><span aria-live="polite"></span><button type="button">Дальше →</button>'; box.after(bar);
    var b = bar.querySelectorAll('button');
    function go(k) { i = k; units.forEach(function (u) { off(u, pages[k].indexOf(u) < 0); }); b[0].disabled = !k; b[1].disabled = k === pages.length - 1; bar.children[1].textContent = (k + 1) + ' из ' + pages.length; }
    function fits(p) { units.forEach(function (u) { off(u, p.indexOf(u) < 0); }); return block.offsetHeight <= probe.offsetHeight; }
    function fill() {
      if (!box.offsetParent) return;
      box.style.minHeight = ''; bar.hidden = true;
      if (fits(units)) { pages = [units]; go(0); return; }
      bar.hidden = false; pages = [[]];
      units.forEach(function (u) { var p = pages[pages.length - 1]; if (p.length && !fits(p.concat([u]))) pages.push([u]); else p.push(u); });
      var n = Math.ceil(units.length / pages.length), even = pages.map(function (_, k) { return units.slice(k * n, k * n + n); }).filter(function (p) { return p.length; });
      if (even.every(fits)) pages = even;   // поровну, чтобы на последней части не осталась одна строка
      var h = 0; pages.forEach(function (p) { fits(p); h = Math.max(h, box.offsetHeight); }); box.style.minHeight = h + 'px'; go(0);
    }
    b[0].onclick = function () { if (i) go(i - 1); }; b[1].onclick = function () { if (i < pages.length - 1) go(i + 1); };
    on(box, 'touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; });
    on(box, 'touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) b[dx < 0 ? 1 : 0].click();
    });
    undo.push(function () { units.forEach(function (u) { off(u, false); }); box.style.minHeight = ''; bar.remove(); });
    fills.push(fill); return fill;
  }
  function parts(box) {   // строки списков — по одной, «название — значение» вместе; пояснение под распорядком видно всегда
    var r = []; [].forEach.call(box.children, function (e) {
      if (e.matches('dl')) list('dt', e).forEach(function (t) { r.push([t, t.nextElementSibling]); });
      else if (e.matches('ul,.grp')) [].forEach.call(e.children, function (x) { r.push([x]); });
      else if (!e.matches('.day+p')) r.push([e]);
    }); return r;
  }
  // details по одному: вкладками или выбором из списка
  function single(block, ds, cls) {
    var fs = ds.map(function (x) { var n = x.querySelector('.in'); return pager(block, n, parts(n)); }), was = ds.map(function (x) { return x.open; });
    ds.forEach(function (x) { x.classList.add('tl-one'); if (cls) x.classList.add(cls); });
    undo.push(function () { ds.forEach(function (x, k) { x.classList.remove('tl-one', 't', 'tl-off'); x.open = was[k]; }); });
    return function (k) { ds.forEach(function (x, j) { x.open = j === k; x.classList.toggle('tl-off', j !== k); }); fs[k](); };
  }
  function setup() {
    list('.feats').forEach(function (g) { pager(g.closest('.sec'), g, [].map.call(g.children, function (x) { return [x]; })); });
    list('.g2').forEach(function (g) { if (g.querySelector('.docs')) pager(g.closest('.sec'), g, [].map.call(g.children, function (x) { return [x]; })); });
    list('.accw').forEach(function (w) {
      var box = w.firstElementChild, ds = list('details.acc', box), t = d.createElement('div'), open = single(box, ds, 't'); t.className = 'tl-tabs';
      function pick(k) { [].forEach.call(t.children, function (b, j) { b.setAttribute('aria-pressed', j === k); }); open(k); }
      ds.forEach(function (x, k) { var b = d.createElement('button'); b.type = 'button'; b.textContent = x.querySelector('summary').textContent.replace(/^(Режим дня): (\S+).*/, '$1 $2'); b.onclick = function () { pick(k); }; t.appendChild(b); });
      box.prepend(t); undo.push(function () { t.remove(); }); pick(0);
    });
    list('.svacc').forEach(function (a) {
      var ds = list('details.acc', a), nav = d.querySelector('.svnav'), s = d.createElement('select'), open = single(a.closest('.sec'), ds); s.className = 'tl-sel'; s.setAttribute('aria-label', 'Раздел сведений');
      ds.forEach(function (x, k) { s.add(new Option((k + 1) + '. ' + x.querySelector('summary').textContent, k)); });
      function pick(k) { s.value = k; open(k); }
      function hash() { var k = ds.findIndex(function (x) { return '#' + x.id === location.hash; }); if (k >= 0) { pick(k); a.parentElement.parentElement.scrollIntoView(); } return k; }
      s.onchange = function () { open(+s.value); }; nav.classList.add('tl-off'); a.before(s); undo.push(function () { s.remove(); nav.classList.remove('tl-off'); });
      on(window, 'hashchange', hash); if (hash() < 0) pick(0);
    });
    fills.forEach(function (f) { f(); });
  }
  function run() { undo.splice(0).reverse().forEach(function (f) { f(); }); fills = []; if (mq.matches) setup(); }
  function anchor() { var t = location.hash.length > 1 && !d.querySelector('.svacc') && d.getElementById(location.hash.slice(1)); if (t && mq.matches) t.scrollIntoView({ behavior: 'instant' }); }
  run(); mq.addEventListener('change', run);
  var w = innerWidth; addEventListener('resize', function () { if (innerWidth !== w) { w = innerWidth; if (mq.matches) fills.forEach(function (f) { f(); }); } });
  if (d.fonts) d.fonts.ready.then(function () { if (mq.matches) fills.forEach(function (f) { f(); }); anchor(); });
  addEventListener('load', anchor);
  d.addEventListener('click', function (e) { if (e.target.closest('.hdr a[href*="#"]')) d.querySelector('.hdr').classList.remove('open'); });   // «Карта» при открытом меню
})();
