/* 学び直し帳面 ── 動きの制御
   本文はHTMLに直接書いてある。このファイルが動かなくても、
   記事は最初から全部読める（S-03b／落とし穴1）。
   ここでやるのは3つだけ。
     ① 明るい紙／暗い紙の切り替え
     ② 図の線の長さを実測して、CSS に渡す（--len）
     ③ いま読んでいる章を、左の柱に示す
   出る仕掛けそのものは CSS 側にある。
   scroll イベントは使わない（門番 P-22）。 */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  /* ── 見た目の切り替え（明るい／暗い） ─────────────────────────── */
  try {
    var saved = localStorage.getItem('mnc-theme');
    if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);
  } catch (e) { /* 保存できない環境では既定（端末の設定）に従う */ }

  var tg = document.querySelector('[data-theme-toggle]');
  if (tg) {
    var paint = function () {
      var cur = root.getAttribute('data-theme');
      var dark = cur === 'dark' ||
        (!cur && window.matchMedia('(prefers-color-scheme: dark)').matches);
      tg.setAttribute('aria-pressed', dark ? 'true' : 'false');
      tg.querySelector('[data-theme-label]').textContent = dark ? '明るい紙に' : '暗い紙に';
    };
    paint();
    tg.addEventListener('click', function () {
      var cur = root.getAttribute('data-theme');
      var dark = cur === 'dark' ||
        (!cur && window.matchMedia('(prefers-color-scheme: dark)').matches);
      var next = dark ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('mnc-theme', next); } catch (e) {}
      paint();
    });
  }

  /* ── 線の長さを実測して、そこから引き始める ──────────────────── */
  var drawables = document.querySelectorAll('[data-draw] path,[data-draw] line,[data-draw] polyline');
  Array.prototype.forEach.call(drawables, function (el) {
    var len = 600;
    try { if (el.getTotalLength) len = Math.ceil(el.getTotalLength()) + 2; } catch (e) {}
    el.style.setProperty('--len', len);
  });

  /* 出る仕掛けは CSS のスクロール連動に任せている（assets/style.css 第12節）。
     JavaScript で隠して JavaScript で出す形にすると、速くスクロールされたときに
     本文が隠れたままになる。実測で 12個中10個が隠れたままだった。 */

  /* ── いま読んでいる章を、左の柱に示す ─────────────────────────── */
  var links = document.querySelectorAll('.rail__a');
  if (!links.length) return;
  var map = {};
  Array.prototype.forEach.call(links, function (a) {
    var id = a.getAttribute('href');
    if (id && id.charAt(0) === '#') map[id.slice(1)] = a;
  });
  var targets = [];
  Object.keys(map).forEach(function (id) {
    var t = document.getElementById(id);
    if (t) targets.push(t);
  });
  if (!targets.length) return;

  var seen = {};
  var mark = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { seen[en.target.id] = en.isIntersecting; });
    var current = null;
    targets.forEach(function (t) { if (seen[t.id] && !current) current = t.id; });
    Array.prototype.forEach.call(links, function (a) { a.removeAttribute('aria-current'); });
    if (current && map[current]) map[current].setAttribute('aria-current', 'true');
  }, { rootMargin: '-12% 0px -70% 0px', threshold: 0 });
  targets.forEach(function (t) { mark.observe(t); });
})();
