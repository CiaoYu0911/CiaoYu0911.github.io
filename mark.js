/* © 2026 莊喬宇 (Ciao-Yu Chuang)。保留所有權利。
   點陣標記：同一組點，依章節重新排列。兼作章節導覽（點一下到下一區）。
   另含游標光暈與按鈕磁吸。無外部套件。
   用法：在 </body> 前加 <script src="mark.js" defer></script>
   點陣呼應首頁背景，預設圖形是菱形，由名片上的四角星變化而來；顏色讀取各章節的 --accent。 */
(function () {
  'use strict';
  var root = document.documentElement;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var on = { mark: true, glow: true, magnet: true };
  var N = 72, REST = 9000;      // 點數；沒有操作多久後靜止（毫秒）
  var BASE = [142, 164, 255];

  var PARTS = [
    ['top', '首頁', 'Home', diamond], ['highlights', '關於我', 'About', diamond],
    ['research', '研究', 'Research', layers], ['tech', '科技', 'Tech', code],
    ['leadership', '校園', 'Campus', people], ['media', '推廣', 'Outreach', sound],
    ['journey', '成長軌跡', 'Journey', steps], ['links', '聯絡', 'Contact', mail]
  ].filter(function (p) { return document.getElementById(p[0]); });

  // ── 圖形：座標範圍 -1 到 1 ──────────────────────────
  function diamond() {             // 菱形：外框兩圈、留一圈空隙、中心小菱形
    var o = [];
    for (var i = -6; i <= 6; i++) for (var j = -6; j <= 6; j++) { var d = Math.abs(i) + Math.abs(j); if (d <= 6 && d !== 4) o.push([i / 6, j / 6]); }
    return o;
  }
  function layers() {           // 模型的層：一排一排，掃描線經過
    var o = []; for (var i = 0; i < 9; i++) for (var j = 0; j < 8; j++) o.push([-.8 + i * .2, -.7 + j * .2]); return o;
  }
  function line(o, a, b, n) { for (var i = 0; i < n; i++) o.push([a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)]); return o; }
  function code() {             // < / >
    var o = [];
    line(o, [-.5, -.5], [-1, 0], 5); line(o, [-.9, .1], [-.5, .5], 4);
    line(o, [.5, -.5], [1, 0], 5); line(o, [.9, .1], [.5, .5], 4);
    return line(o, [.2, -.72], [-.2, .72], 9);
  }
  function people() {           // 三個人：中間一位、兩側各一位
    var o = [];
    [[0, -.42, 1], [-.68, -.2, .72], [.68, -.2, .72]].forEach(function (p) {
      var x = p[0], y = p[1], k = p[2], i, a; o.push([x, y]);
      for (i = 0; i < 6; i++) { a = i / 6 * 6.283; o.push([x + Math.cos(a) * .19 * k, y + Math.sin(a) * .19 * k]); }
      var n = k === 1 ? 9 : 7; for (i = 0; i < n; i++) { a = Math.PI + i / (n - 1) * Math.PI; o.push([x + Math.cos(a) * .42 * k, y + (.86 + Math.sin(a) * .46) * k]); }
      for (i = 1; i < n - 1; i++) o.push([x - .42 * k + .84 * k * i / (n - 1), y + .86 * k]);
    });
    return o;
  }
  function sound() {            // 聲波
    var o = [], h = [2, 4, 7, 5, 9, 6, 8, 4, 2]; h.forEach(function (n, i) { for (var j = 0; j < n; j++) o.push([-.88 + i * .22, (j - (n - 1) / 2) * .19]); }); return o;
  }
  function steps() {            // 階梯
    var o = []; for (var i = 0; i < 9; i++) { var t = Math.floor(i / 2) * 2 + 1; for (var j = 0; j <= Math.min(8, t); j++) o.push([-.8 + i * .2, .8 - j * .2]); } return o;
  }
  function mail() {             // 信封
    var o = [];
    line(o, [-.95, -.62], [.95, -.62], 12); line(o, [-.95, .62], [.95, .62], 12);
    line(o, [-.95, -.42], [-.95, .42], 5); line(o, [.95, -.42], [.95, .42], 5);
    line(o, [-.78, -.44], [0, .12], 6); return line(o, [.13, .02], [.78, -.44], 5);
  }

  var css = document.createElement('style');
  css.textContent = `
.mk { --c: #8EA4FF; position: fixed; z-index: 6; left: max(18px, env(safe-area-inset-left, 0px)); bottom: max(18px, env(safe-area-inset-bottom, 0px)); display: flex; align-items: center; width: 68px; height: 68px; padding: 0; border: 1px solid var(--line, #262b32); border-radius: 50%; background: color-mix(in srgb, var(--surface, #13161a) 92%, transparent); color: var(--ink, #ebe8e2); font: inherit; cursor: pointer; transition: border-color .2s ease-out, scale .15s ease-out; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
.mk[hidden] { display: none; }
.mk:active { scale: .96; }
.mk:focus-visible { outline: 2px solid var(--c); outline-offset: 3px; border-radius: 50%; }
.mk canvas { display: block; width: 100%; height: 100%; }
.mk-l { position: absolute; left: calc(100% + 10px); padding: 8px 12px; border: 1px solid var(--line, #262b32); border-radius: 8px; background: var(--surface, #13161a); text-align: left; white-space: nowrap; line-height: 1.5; opacity: 0; visibility: hidden; translate: -4px 0; transition: opacity .16s ease-out, translate .16s ease-out, visibility .16s; pointer-events: none; }
.mk-l b { display: block; font-size: 14px; font-weight: 500; }
.mk-l span { display: block; font-size: 12px; color: var(--muted, #b4b2ad); }
.mk:focus-visible .mk-l { opacity: 1; visibility: visible; translate: 0 0; }
@media (hover: hover) { .mk:hover { border-color: var(--c); } .mk:hover .mk-l { opacity: 1; visibility: visible; translate: 0 0; } }
@media (max-width: 760px) { .mk { width: 48px; height: 48px; } }
.mk-g { position: fixed; z-index: 4; left: -110px; top: -110px; width: 220px; height: 220px; border-radius: 50%; pointer-events: none; opacity: 0; transition: opacity .4s; mix-blend-mode: screen; background: radial-gradient(closest-side, color-mix(in srgb, var(--c, #8EA4FF) 10%, transparent), transparent); }
.mk-g.show { opacity: 1; }
@media print { .mk, .mk-g { display: none !important; } }`;
  document.head.appendChild(css);

  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'mk';
  btn.innerHTML = '<canvas aria-hidden="true"></canvas><span class="mk-l" aria-hidden="true"><b></b><span></span></span>';
  document.body.appendChild(btn);
  var cv = btn.querySelector('canvas'), g = cv.getContext('2d'), name = btn.querySelector('b'), next = btn.querySelector('.mk-l span');
  var glow = document.createElement('div'); glow.className = 'mk-g'; if (fine) document.body.appendChild(glow);

  var cur = 0, S = 68, R = 25, col = BASE.slice(), to = BASE.slice(), t = 0, last = 0, raf = 0, lastInput = 0;
  var m = { x: 0, y: 0, in: false }, gl = { x: 0, y: 0 }, dots = [];

  function shape(fn) { var p = fn(), o = []; for (var i = 0; i < N; i++) o.push(p[i % p.length]); return o; }
  function assign(fn, jump) {   // 每個目標找最近的點，移動距離最短，看起來是「重組」不是「換圖」
    var free = dots.slice();
    shape(fn).forEach(function (p, i) {
      var b = 0, bd = 1e9; free.forEach(function (d, k) { var q = (d.x - p[0]) * (d.x - p[0]) + (d.y - p[1]) * (d.y - p[1]); if (q < bd) { bd = q; b = k; } });
      var d = free.splice(b, 1)[0]; d.tx = p[0]; d.ty = p[1]; d.wait = jump ? 0 : (p[0] + 1) * .07;
      if (jump) { d.x = p[0]; d.y = p[1]; }
    });
  }
  function size() {
    S = btn.clientWidth || 68; R = S * .345; var d = Math.min(devicePixelRatio || 1, 3);
    cv.width = Math.round(S * d); cv.height = Math.round(S * d); g.setTransform(d, 0, 0, d, 0, 0); draw();
  }
  function rgb(s) { g.fillStyle = '#8EA4FF'; g.fillStyle = s; var h = g.fillStyle; return h[0] === '#' ? [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }) : BASE.slice(); }
  function live(d) {            // 各圖形自己的細微動態：回傳 [亮度, y 偏移]
    var id = PARTS[cur][0];
    if (id === 'research') { var s = ((t * .5) % 1.5) * 2 - 1.2, q = Math.exp(-Math.pow((d.tx - s) / .2, 2)); return [.42 + .58 * q, 0]; }
    if (id === 'media') return [.9, d.ty * (.3 * Math.sin(t * 3.2 + d.tx * 5))];
    if (id === 'journey') return [.5 + .5 * Math.max(0, Math.sin(t * 1.6 - (d.tx + 1) * 1.6)), 0];
    return [.8 + .2 * Math.sin(t * 1.3 + d.tx * 2.4 + d.ty * 1.8), 0];
  }
  function draw() {
    g.clearRect(0, 0, S, S); var r = S < 60 ? .95 : 1.3;
    dots.forEach(function (d) {
      var l = still ? [.9, 0] : live(d);
      g.fillStyle = 'rgba(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ',' + l[0].toFixed(2) + ')';
      g.beginPath(); g.arc(S / 2 + d.x * R, S / 2 + (d.y + l[1]) * R, r, 0, 6.3); g.fill();
    });
  }

  function en() { return root.getAttribute('data-lang') === 'en' ? 1 : 0; }
  function after() { return (cur + 1) % PARTS.length; }
  function words() {
    var e = en(), a = PARTS[cur][1 + e], b = PARTS[after()][1 + e];
    name.textContent = a; next.textContent = (e ? 'Next: ' : '下一區：') + b;
    btn.setAttribute('aria-label', e ? 'Now in ' + a + '. Go to ' + b : '目前在' + a + '，前往' + b);
  }
  function enter(el) {
    var i = PARTS.findIndex(function (p) { return p[0] === el.id; }); if (i < 0 || i === cur) return;
    var same = PARTS[i][3] === PARTS[cur][3]; cur = i;
    var c = getComputedStyle(el).getPropertyValue('--accent').trim() || '#8EA4FF';
    btn.style.setProperty('--c', c); glow.style.setProperty('--c', c); to = rgb(c);
    if (!same) assign(PARTS[i][3], still); if (still) { col = to; draw(); }
    btn.setAttribute('data-at', el.id); words(); lit(); wake();
  }
  btn.addEventListener('click', function () {
    dots.forEach(function (d) { var a = Math.atan2(d.y, d.x), v = still ? 0 : 2.2 + Math.random(); d.vx += Math.cos(a) * v; d.vy += Math.sin(a) * v; });
    document.getElementById(PARTS[after()][0]).scrollIntoView(); wake();
  });
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) enter(e.target); }); }, { rootMargin: '-50% 0px -49% 0px' });
  PARTS.forEach(function (p) { io.observe(document.getElementById(p[0])); });

  // ── 光暈、磁吸 ─────────────────────────────────
  var mags = fine && !still ? [].slice.call(document.querySelectorAll('.cta, .pub-links a, #copy-email, .x-open, .lang-toggle, .to-top')).map(function (el) { return { el: el, x: 0, y: 0 }; }) : [];
  // 首頁背景的點陣本來就會跟著滑鼠亮，光暈從第二區才出現
  function lit() { glow.classList.toggle('show', on.glow && m.in && cur > 0); }
  function pull() {
    var rs = mags.map(function (o) { return o.el.getBoundingClientRect(); });
    mags.forEach(function (o, i) {
      var r = rs[i], tx = 0, ty = 0, dx = m.x - (r.left - o.x + r.width / 2), dy = m.y - (r.top - o.y + r.height / 2);
      if (on.magnet && m.in && r.width && Math.abs(dx) < r.width / 2 + 20 && Math.abs(dy) < r.height / 2 + 20) { tx = Math.max(-4, Math.min(4, dx * .14)); ty = Math.max(-3, Math.min(3, dy * .18)); }
      o.x += (tx - o.x) * .2; o.y += (ty - o.y) * .2; if (Math.abs(o.x) + Math.abs(o.y) < .05) o.x = o.y = 0;
      o.el.style.translate = o.x || o.y ? o.x.toFixed(2) + 'px ' + o.y.toFixed(2) + 'px' : '';
    });
  }

  function frame(now) {
    raf = 0; if (document.hidden) return;
    var dt = Math.min(.033, (now - last) / 1000); last = now; t += dt;
    var b = btn.getBoundingClientRect(), mx = (m.x - b.left - S / 2) / R, my = (m.y - b.top - S / 2) / R;
    if (on.mark && !still) {
      dots.forEach(function (d) {
        var ax = 0, ay = 0;
        if (d.wait > 0) d.wait -= dt; else { ax = (d.tx - d.x) * 130; ay = (d.ty - d.y) * 130; }
        if (m.in) { var ex = d.x - mx, ey = d.y - my, q = ex * ex + ey * ey; if (q < .5) { var f = (1 - q / .5) * 26 / (Math.sqrt(q) + .15); ax += ex * f; ay += ey * f; } }   // 游標靠近時讓開
        d.vx += (ax - d.vx * 17) * dt; d.vy += (ay - d.vy * 17) * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      });
      for (var i = 0; i < 3; i++) col[i] += (to[i] - col[i]) * Math.min(1, dt * 7);
      draw();
    }
    if (fine) { gl.x += (m.x - gl.x) * (still ? 1 : .14); gl.y += (m.y - gl.y) * (still ? 1 : .14); glow.style.transform = 'translate3d(' + gl.x.toFixed(1) + 'px,' + gl.y.toFixed(1) + 'px,0)'; pull(); }
    if (now - lastInput < (still ? 200 : REST)) raf = requestAnimationFrame(frame);
  }
  function wake() { lastInput = performance.now(); if (!raf) { last = lastInput; raf = requestAnimationFrame(frame); } }
  addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse') { if (!m.in) { gl.x = e.clientX; gl.y = e.clientY; } m.x = e.clientX; m.y = e.clientY; m.in = true; lit(); } wake();
  }, { passive: true });
  root.addEventListener('pointerleave', function () { m.in = false; lit(); wake(); });
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', size);
  document.addEventListener('visibilitychange', wake);
  new MutationObserver(words).observe(root, { attributes: true, attributeFilter: ['data-lang'] });

  for (var i = 0; i < N; i++) { var a = i * 2.4, r = Math.sqrt(i / N); dots.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, vx: 0, vy: 0, tx: 0, ty: 0, wait: 0 }); }
  btn.setAttribute('data-at', PARTS[0][0]); assign(PARTS[0][3], still); words(); size(); wake();
})();
