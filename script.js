document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.getElementById('menu-toggle');
  var nav = document.getElementById('nav-links');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.querySelectorAll('[data-deck]').forEach(function (deck) {
    var section = deck.closest('section') || deck.parentElement;
    var navEl = section.querySelector('[data-deck-nav]');
    if (!navEl) return;
    var dotsWrap = navEl.querySelector('[data-dots]');
    var prevBtn = navEl.querySelector('[data-prev]');
    var nextBtn = navEl.querySelector('[data-next]');
    var cards = deck.querySelectorAll('.deck-card');
    if (!cards.length || !dotsWrap) return;
    cards.forEach(function (card, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Go to card ' + (i + 1));
      dot.addEventListener('click', function () {
        deck.scrollTo({ left: card.offsetLeft - deck.offsetLeft - 24, behavior: 'smooth' });
      });
      dotsWrap.appendChild(dot);
    });
    var dots = dotsWrap.querySelectorAll('button');
    function cardWidth() {
      var first = cards[0];
      var style = window.getComputedStyle(deck);
      var gap = parseFloat(style.columnGap || style.gap || 20) || 20;
      return first.offsetWidth + gap;
    }
    function updateDots() {
      var index = Math.round(deck.scrollLeft / cardWidth());
      index = Math.max(0, Math.min(index, cards.length - 1));
      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === index);
      });
    }
    deck.addEventListener('scroll', function () { updateDots(); }, { passive: true });
    window.addEventListener('resize', function () { updateDots(); });
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        deck.scrollBy({ left: -cardWidth(), behavior: 'smooth' });
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        deck.scrollBy({ left: cardWidth(), behavior: 'smooth' });
      });
    }
    updateDots();
  });

  document.querySelectorAll('.expand-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var detail = btn.nextElementSibling;
      if (!detail || !detail.classList.contains('card-detail')) return;
      var hidden = detail.hidden;
      detail.hidden = !hidden;
      btn.setAttribute('aria-expanded', hidden ? 'true' : 'false');
      btn.textContent = hidden ? 'Show less -' : 'Tap for detail +';
    });
  });
  var certToggle = document.getElementById('cert-toggle');
  var certDetail = document.getElementById('cert-detail');
  if (certToggle && certDetail) {
    certToggle.addEventListener('click', function () {
      var hidden = certDetail.hidden;
      certDetail.hidden = !hidden;
      certToggle.setAttribute('aria-expanded', hidden ? 'true' : 'false');
      certToggle.textContent = hidden ? 'Show fewer certificates -' : 'Show all certificates +';
    });
  }
});

/* Helix Ribbon Hero, hero only. */
(function () {
  var stage = document.getElementById('helix-stage');
  var ribbonWrap = document.getElementById('helix-ribbon-wrap');
  var ribbon = document.getElementById('helix-ribbon');
  if (!stage || !ribbonWrap || !ribbon) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var names = ['Stratum AI', 'Mozaic Bags', "Linda's Kitchen", 'Opportunity Hub', 'Go Yapp', 'Tech Safari'];
  var countEl = document.getElementById('helix-count');
  var cards = Array.prototype.slice.call(ribbon.querySelectorAll('.helix-card'));
  function cardStep() {
    if (!cards.length) return 320;
    var gap = 20;
    return cards[0].offsetWidth + gap;
  }
  function tilt() {
    var centre = ribbon.scrollLeft + ribbon.clientWidth / 2;
    cards.forEach(function (card) {
      var c = card.offsetLeft + card.offsetWidth / 2;
      var d = (c - centre) / 10;
      var ry = Math.max(-28, Math.min(28, d));
      var sc = 1 - Math.min(Math.abs(d) / 400, 0.12);
      card.style.setProperty('--ry', ry.toFixed(1) + 'deg');
      card.style.setProperty('--sc', sc.toFixed(3));
    });
    var idx = Math.round(ribbon.scrollLeft / cardStep());
    idx = Math.max(0, Math.min(idx, cards.length - 1));
    if (countEl) countEl.textContent = (idx + 1) + ' of 6, ' + names[idx];
  }
  ribbon.addEventListener('scroll', function () { tilt(); }, { passive: true });
  window.addEventListener('resize', tilt);
  tilt();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { stage.classList.toggle('pulled', e.isIntersecting); });
    }, { threshold: 0.25 }).observe(ribbonWrap);
  }
  var prev = document.getElementById('helix-prev');
  var next = document.getElementById('helix-next');
  var pauseBtn = document.getElementById('helix-pause');
  var paused = reduced;
  if (prev) prev.addEventListener('click', function () { ribbon.scrollBy({ left: -cardStep(), behavior: 'smooth' }); });
  if (next) next.addEventListener('click', function () { ribbon.scrollBy({ left: cardStep(), behavior: 'smooth' }); });
  if (pauseBtn) {
    if (reduced) { pauseBtn.textContent = 'Spin off, reduced motion'; pauseBtn.setAttribute('aria-pressed', 'true'); }
    pauseBtn.addEventListener('click', function () {
      paused = !paused;
      pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      pauseBtn.textContent = paused ? 'Resume spin' : 'Pause spin';
    });
  }
  var dragging = false, startX = 0, startLeft = 0, moved = 0, lastX = 0, lastT = 0, vel = 0;
  ribbon.addEventListener('pointerdown', function (e) {
    dragging = true; moved = 0; vel = 0; startX = e.clientX; lastX = e.clientX; lastT = Date.now(); startLeft = ribbon.scrollLeft;
    ribbon.classList.add('dragging');
  });
  ribbon.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    var now = Date.now();
    vel = (e.clientX - lastX) / Math.max(1, now - lastT);
    lastX = e.clientX; lastT = now;
    ribbon.scrollLeft = startLeft - dx;
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false; ribbon.classList.remove('dragging');
    if (Math.abs(vel) > 0.4) {
      var target = ribbon.scrollLeft - vel * 220;
      ribbon.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
    } else if (moved > 10) {
      ribbon.scrollTo({ left: Math.round(ribbon.scrollLeft / cardStep()) * cardStep(), behavior: 'smooth' });
    }
  }
  ribbon.addEventListener('pointerup', endDrag);
  ribbon.addEventListener('pointercancel', endDrag);
  ribbon.addEventListener('pointerleave', endDrag);
  ribbon.addEventListener('click', function (e) { if (moved > 10) { e.preventDefault(); e.stopPropagation(); } }, true);
  ribbon.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { ribbon.scrollBy({ left: cardStep(), behavior: 'smooth' }); }
    if (e.key === 'ArrowLeft') { ribbon.scrollBy({ left: -cardStep(), behavior: 'smooth' }); }
  });
  if (!reduced) {
    setInterval(function () {
      if (paused || dragging || document.hidden) return;
      if (ribbon.scrollLeft + ribbon.clientWidth >= ribbon.scrollWidth - 10) {
        ribbon.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        ribbon.scrollBy({ left: cardStep(), behavior: 'smooth' });
      }
    }, 3400);
  }
})();
