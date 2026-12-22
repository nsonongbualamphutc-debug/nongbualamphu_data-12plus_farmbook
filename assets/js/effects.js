/* บัญชีข้อมูลผู้ประกอบการ 12Plus+ · effects.js — เอฟเฟกต์ร่วม: หน้าโหลด กลีบบัวโปรย ตัวเลขวิ่ง เผยเนื้อหาตอนเลื่อน การ์ดเอียงตามเมาส์ */
(function (W, D) {
  'use strict';
  var calm = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* หน้าโหลด */
  W.addEventListener('load', function () { var s = D.getElementById('splash'); if (s) { s.classList.add('out'); setTimeout(function () { s.remove(); }, 900); } });
  setTimeout(function () { var s = D.getElementById('splash'); if (s) { s.classList.add('out'); setTimeout(function () { s.remove(); }, 900); } }, 3500);

  /* กลีบบัวโปรย */
  function petals(n) {
    if (calm) return;
    var c = D.createElement('canvas'); c.className = 'petals'; c.setAttribute('aria-hidden', 'true'); D.body.appendChild(c);
    var x = c.getContext('2d'), w, h, P = [], dpr = Math.min(2, W.devicePixelRatio || 1);
    function size() { w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr; c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px'; }
    size(); W.addEventListener('resize', size);
    for (var i = 0; i < n; i++) P.push(make(true));
    function make(any) { return { x: Math.random() * w, y: any ? Math.random() * h : -30 * dpr, s: (6 + Math.random() * 9) * dpr, v: (.25 + Math.random() * .6) * dpr, a: Math.random() * 6.28, va: (Math.random() - .5) * .02, sw: Math.random() * 6.28, hue: Math.random() < .7 ? '#F7A8C6' : '#FBD3E2', o: .35 + Math.random() * .45 }; }
    var run = true; D.addEventListener('visibilitychange', function () { run = !D.hidden; if (run) loop(); });
    function loop() {
      if (!run) return;
      x.clearRect(0, 0, w, h);
      P.forEach(function (p, i) {
        p.y += p.v; p.sw += .012; p.x += Math.sin(p.sw) * .45 * dpr; p.a += p.va;
        if (p.y > h + 30) P[i] = make(false);
        x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = p.o; x.fillStyle = p.hue;
        x.beginPath(); x.moveTo(0, -p.s); x.quadraticCurveTo(p.s * .9, 0, 0, p.s); x.quadraticCurveTo(-p.s * .9, 0, 0, -p.s); x.fill(); x.restore();
      });
      requestAnimationFrame(loop);
    }
    loop();
  }

  /* ตัวเลขวิ่ง: <b data-count="1234" data-dec="0" data-short="1"> */
  function countUp(root) {
    var sh = function (v) { var a = Math.abs(v); if (a >= 1e6) return (v / 1e6).toLocaleString('th-TH', { maximumFractionDigits: 2 }) + ' ล้าน'; if (a >= 1e4) return (v / 1e3).toLocaleString('th-TH', { maximumFractionDigits: 1 }) + ' พัน'; return Math.round(v).toLocaleString('th-TH'); };
    (root || D).querySelectorAll('[data-count]').forEach(function (el) {
      if (el.dataset.done) return; el.dataset.done = 1;
      var to = +el.dataset.count, dec = +(el.dataset.dec || 0), f = el.dataset.short ? sh : function (v) { return v.toLocaleString('th-TH', { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
      if (calm) { el.textContent = f(to); return; }
      var t0 = performance.now(), dur = 1300;
      (function step(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = f(to * e); if (k < 1) requestAnimationFrame(step); })(t0);
    });
  }

  /* เผยเนื้อหาตอนเลื่อน: class="rv" */
  var io = 'IntersectionObserver' in W ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); countUp(e.target); io.unobserve(e.target); } }); }, { threshold: 0, rootMargin: '0px 0px -6% 0px' }) : null;
  function reveal(root) { (root || D).querySelectorAll('.rv:not(.on)').forEach(function (el) { if (io && !calm) io.observe(el); else { el.classList.add('on'); countUp(el); } }); }

  /* การ์ดเอียงตามเมาส์: data-tilt */
  function tilt(root) {
    if (calm || !matchMedia('(hover:hover)').matches) return;
    (root || D).querySelectorAll('[data-tilt]').forEach(function (el) {
      if (el.dataset.tiltOn) return; el.dataset.tiltOn = 1;
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; el.style.transform = 'perspective(900px) rotateY(' + (px * 8) + 'deg) rotateX(' + (-py * 8) + 'deg) translateY(-4px)'; el.style.setProperty('--mx', (px + .5) * 100 + '%'); el.style.setProperty('--my', (py + .5) * 100 + '%'); });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  W.FX = { petals: petals, countUp: countUp, reveal: reveal, tilt: tilt, all: function (root) { reveal(root); tilt(root); } };
})(window, document);
