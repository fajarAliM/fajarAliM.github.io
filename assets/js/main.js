/* =========================================================
   M Fajar Ali — Portfolio interactions
   Vanilla JS, no dependencies.
   ========================================================= */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------- Preloader ----------------
     Waits only for the things that affect first paint — the stylesheet (already
     parsed by the time this runs), the fonts and the portrait — never for the
     whole `load` event, which would also wait on every project screenshot.
     Hard cap at 900ms so a slow network never holds the page hostage.          */
  (function preloader() {
    var el = $('#preloader'), bar = $('#preBar'), pct = $('#prePct');
    if (!el) {
      document.body.classList.remove('is-locked');
      return;
    }
    var done = false, start = performance.now(), CAP = 900;

    function paint(v) {
      if (bar) bar.style.width = v + '%';
      if (pct) pct.textContent = Math.round(v) + '%';
    }
    (function grow(now) {
      if (done) return;
      var t = Math.min((now - start) / CAP, 1);
      paint(8 + (1 - Math.pow(1 - t, 2)) * 84);
      requestAnimationFrame(grow);
    })(start);

    function finish() {
      if (done) return;
      done = true;
      paint(100);
      requestAnimationFrame(function () {
        el.classList.add('is-done');
        document.body.classList.remove('is-locked');
        setTimeout(function () { if (el.parentNode) el.remove(); }, 750);
      });
    }

    document.body.classList.add('is-locked');

    var waits = [];
    if (document.fonts && document.fonts.ready) waits.push(document.fonts.ready);
    var hero = document.querySelector('.portrait__frame img');
    if (hero && !hero.complete) {
      waits.push(new Promise(function (res) {
        hero.addEventListener('load', res, { once: true });
        hero.addEventListener('error', res, { once: true });
      }));
    }
    if (waits.length && window.Promise) {
      Promise.all(waits).then(finish).catch(finish);
    } else {
      finish();
    }
    setTimeout(finish, CAP); // hard cap — never block on a slow network
  })();

  /* ---------------- Year ---------------- */
  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------------- Scroll progress + sticky nav ---------------- */
  var nav = $('#nav'), prog = $('#scrollProgress');
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (prog) prog.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    if (nav) nav.classList.toggle('is-stuck', y > 40);
    timelineProgress();
    activeLink();
  }

  /* ---------------- Reveal on scroll ---------------- */
  (function reveal() {
    var items = $$('[data-reveal]');
    if (!('IntersectionObserver' in window) || reduced) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      $$('.tl').forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var d = parseInt(e.target.getAttribute('data-delay') || '0', 10);
        setTimeout(function () { e.target.classList.add('is-visible'); }, d);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  })();

  /* ---------------- Counters ---------------- */
  (function counters() {
    var nums = $$('.count');
    if (!nums.length) return;
    if (reduced || !('IntersectionObserver' in window)) {
      nums.forEach(function (n) { n.textContent = n.dataset.to + (n.dataset.suffix || ''); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, to = parseFloat(el.dataset.to), sfx = el.dataset.suffix || '';
        var start = performance.now(), dur = 1500;
        (function step(now) {
          var t = Math.min((now - start) / dur, 1);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(to * eased) + (t === 1 ? sfx : '');
          if (t < 1) requestAnimationFrame(step);
        })(start);
        io.unobserve(el);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  })();

  /* ---------------- Timeline progress line ---------------- */
  var tlWrap = $('.timeline'), tlBar = $('#tlProgress'), tlItems = $$('.tl');
  function timelineProgress() {
    if (!tlWrap || !tlBar) return;
    var r = tlWrap.getBoundingClientRect();
    var vh = window.innerHeight;
    var pct = (vh * 0.55 - r.top) / r.height;
    pct = Math.max(0, Math.min(1, pct));
    tlBar.style.height = (pct * 100) + '%';
    tlItems.forEach(function (it) {
      var ir = it.getBoundingClientRect();
      it.classList.toggle('is-visible', ir.top < vh * 0.72);
    });
  }

  /* ---------------- Active nav link ---------------- */
  var sections = ['work', 'experience', 'skills', 'about', 'contact'].map(function (id) {
    return document.getElementById(id);
  }).filter(Boolean);
  var navLinks = $$('.nav__links a');
  function activeLink() {
    var pos = window.scrollY + window.innerHeight * 0.33, current = '';
    sections.forEach(function (s) { if (s.offsetTop <= pos) current = s.id; });
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
    });
  }

  /* ---------------- Mobile menu ---------------- */
  (function menu() {
    var burger = $('#burger'), mm = $('#mobileMenu');
    if (!burger || !mm) return;
    function close() {
      mm.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('is-locked');
    }
    burger.addEventListener('click', function () {
      var open = mm.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('is-locked', open);
    });
    $$('a', mm).forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  })();

  /* ---------------- Custom cursor ---------------- */
  if (fine && !reduced) {
    var cur = $('#cursor'), dot = $('#cursorDot');
    var cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    document.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      document.body.classList.add('has-cursor');
      if (dot) dot.style.transform = 'translate(' + tx + 'px,' + ty + 'px)';
    });
    (function loop() {
      cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16;
      if (cur) cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
      requestAnimationFrame(loop);
    })();
    var hoverables = 'a,button,.project,.skill-card,.chips li,.marquee__track span';
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest(hoverables) && cur) cur.classList.add('is-hover');
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest(hoverables) && cur) cur.classList.remove('is-hover');
    });
  }

  /* ---------------- Spotlight + 3D tilt on cards ---------------- */
  if (fine && !reduced) {
    $$('[data-tilt]').forEach(function (card) {
      var raf = null;
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (px * 100) + '%');
        card.style.setProperty('--my', (py * 100) + '%');
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          var rx = (0.5 - py) * 4.5, ry = (px - 0.5) * 4.5;
          card.style.transform = 'perspective(1100px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-4px)';
        });
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ---------------- Magnetic buttons ---------------- */
  if (fine && !reduced) {
    $$('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = 'translate(' + (x * 0.22).toFixed(1) + 'px,' + (y * 0.3).toFixed(1) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------------- Portrait parallax ---------------- */
  if (fine && !reduced) {
    var portrait = $('#portrait');
    if (portrait) {
      document.addEventListener('mousemove', function (e) {
        var x = (e.clientX / innerWidth - 0.5);
        var y = (e.clientY / innerHeight - 0.5);
        portrait.style.transform = 'translate3d(' + (x * -16).toFixed(1) + 'px,' + (y * -16).toFixed(1) + 'px,0)';
      });
    }
  }

  /* ---------------- Smooth anchor scroll (offset for nav) ---------------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      var top = t.getBoundingClientRect().top + window.scrollY - (id === '#top' ? 0 : 70);
      window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  /* ---------------- Screenshot fallback ---------------- */
  $$('.browser__view img').forEach(function (img) {
    img.addEventListener('error', function () {
      var view = img.parentElement;
      if (!view) return;
      var url = (img.closest('.project') || document).querySelector('.browser__url');
      view.innerHTML =
        '<div style="position:absolute;inset:0;display:grid;place-items:center;gap:8px;' +
        'background:linear-gradient(140deg,#0a1a3c,#061024);color:#6d80a6;' +
        'font-family:JetBrains Mono,monospace;font-size:11px;letter-spacing:.14em;text-align:center;padding:20px">' +
        '<span>PREVIEW UNAVAILABLE</span>' +
        '<span style="color:#35e0ff">' + (url ? url.textContent : '') + '</span></div>';
    });
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
