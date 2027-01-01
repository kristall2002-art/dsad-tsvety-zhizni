/* Квиз «Какая группа вам подойдёт» — показ: ответы, имя и телефон остаются на экране, никуда не отправляются и не сохраняются (KATE 26.12).
   Вопросы стоят в разметке, данные групп — в #kvData; у полей нет name, поэтому и без этого скрипта форма ничего не передаст. */
(function () {
  'use strict';
  var d = document, f = d.getElementById('kvForm'); if (!f) return;
  var D = JSON.parse(d.getElementById('kvData').textContent), $ = function (s, r) { return (r || f).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || f).querySelectorAll(s)); };
  var st = $$('.kv-s'), n = st.length - 2, i = 0, ans = [], busy = false, back = $('.kv-back'), top = $('.kv-top'), bar = $('.kv-bar'), num = $('.kv-num'), nm = $('#kvName'), ph = $('#kvPhone'), sec = f.closest('.kvs'), tel = matchMedia('(max-width:560px)');
  function flower() { [].forEach.call(d.querySelectorAll('.kvf'), function (s) { [].forEach.call(s.querySelectorAll('.p'), function (p, k) { p.classList.toggle('on', ans[k] !== undefined); }); }); }
  function show(k) {
    i = k; st.forEach(function (s, j) { s.hidden = j !== k; }); sec.classList.toggle('kv-fin', k >= n);
    var t = k < n ? 'Вопрос ' + (k + 1) + ' из ' + n : tel.matches ? 'Последний шаг' : 'Остались имя и телефон', v = Math.min(k + 1, n);
    num.textContent = t; top.hidden = k > n; back.hidden = !k || k > n;
    bar.setAttribute('aria-valuenow', v); bar.setAttribute('aria-valuetext', t); bar.firstChild.style.width = v / n * 100 + '%';
    flower(); $('h3', st[k]).focus({ preventScroll: true });
    if (tel.matches) { if (Math.abs(sec.getBoundingClientRect().top - 56) > 6) sec.scrollIntoView(); return; }   // на телефоне весь блок — ровно один экран
    var r = f.getBoundingClientRect(); if (r.top < 70 || r.top > innerHeight * .55) f.scrollIntoView({ block: 'start' });
  }
  function tab(v) { st[n + 1].setAttribute('data-tab', v); $$('.kv-tabs button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tab') === v ? 'true' : 'false'); }); }
  function el(t, x, p, c) { var e = d.createElement(t); e.textContent = x; if (c) e.className = c; if (p) p.appendChild(e); return e; }
  function txt(k) { return $$('[data-k]', st[k])[ans[k]].firstChild.textContent; }
  function result(name, phone) {
    var g = D.groups[ans[0]], do_ = [17, 18, 19][ans[2]], u = g.dinner, box = $('.kv-out'), app = $('.kv-app dl'); box.textContent = app.textContent = '';
    $('h3', st[n + 1]).textContent = 'Скорее всего, вам подойдёт ' + g.name.toLowerCase();
    el('p', 'Точную группу подскажут в детском саду по телефону. Чем занимаются в этой группе: ' + g.text.charAt(0).toLowerCase() + g.text.slice(1), box, 'kv-pa');
    var ul = el('ul', '', box, 'kv-day kv-pb'); g.day.forEach(function (x) {
      var li = el('li', '', ul), c = /сон$/.test(x[1]) ? -1 : x[1].indexOf(','); el('b', x[0], li);   // на телефоне — без подробностей после запятой
      var s = el('span', c < 0 ? x[1] : x[1].slice(0, c), li); if (c >= 0) el('span', x[1].slice(c), s, 'kv-x');
    });
    ul = el('ul', '', box, 'kv-tips');
    el('li', 'Если забирать до ' + do_ + ':00, ' + (u[1] <= do_ ? 'ребёнок успеет поужинать в саду: ужин в ' : 'поужинать в саду ребёнок не успеет: ужин в этой группе в ') + u[0] + '.', ul, 'kv-pb');
    el('li', D.main[ans[3]], ul, 'kv-pa'); el('li', D.start[ans[4]], ul, 'kv-pa'); tab('a');
    [['Имя', name], ['Телефон', phone]].concat(D.labels.map(function (l, k) { return [l, txt(k)]; })).forEach(function (x) { el('dt', x[0], app); el('dd', x[1], app); });
  }
  f.addEventListener('click', function (e) {
    if (e.target.closest('.kv-back')) { if (i && !busy) show(i - 1); return; }
    if (e.target.closest('.kv-again')) { ans = []; $$('[data-k]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); nm.value = ph.value = ''; show(0); return; }
    var b = e.target.closest('.kv-tabs button'); if (b) { tab(b.getAttribute('data-tab')); return; }
    b = e.target.closest('[data-k]'); if (!b || busy) return;
    $$('[data-k]', st[i]).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    ans[i] = +b.getAttribute('data-k'); flower(); busy = true; setTimeout(function () { busy = false; show(i + 1); }, 260);
  });
  [nm, ph].forEach(function (x) { x.addEventListener('input', function () { x.closest('label').classList.remove('err'); x.removeAttribute('aria-invalid'); }); });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (i !== n) return;
    var t = ph.value.replace(/\D/g, ''), first; if (t.length === 11 && /^[78]/.test(t)) t = t.slice(1);
    [[nm, nm.value.trim().length < 2], [ph, t.length !== 10]].forEach(function (x) { x[0].closest('label').classList.toggle('err', x[1]); if (x[1]) { x[0].setAttribute('aria-invalid', 'true'); first = first || x[0]; } });
    if (first) { first.focus({ preventScroll: true }); first.closest('label').scrollIntoView({ block: 'center' }); return; }
    result(nm.value.trim(), '+7 (' + t.slice(0, 3) + ') ' + t.slice(3, 6) + '-' + t.slice(6, 8) + '-' + t.slice(8)); show(n + 1);
  });
})();
