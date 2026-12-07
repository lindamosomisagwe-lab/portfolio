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
    /* Visible-only equalisation. Flex stretch made every card as tall as
       the tallest card in the whole deck, leaving about 300px of empty
       white in short cards. Here only the cards at least half visible
       right now share a height, set to the tallest of that visible set.
       Hidden cards never set the height. The metric is no longer pinned
       to the bottom (see styles.css), so it sits right under the text. */
    var eqRaf = 0;
    function equalizeVisible() {
      eqRaf = 0;
      var deckRect = deck.getBoundingClientRect();
      cards.forEach(function (c) { c.style.height = ''; });
      var visible = [];
      cards.forEach(function (c) {
        var r = c.getBoundingClientRect();
        var overlap = Math.min(r.right, deckRect.right) - Math.max(r.left, deckRect.left);
        if (overlap >= r.width * 0.5) visible.push(c);
      });
      if (!visible.length) return;
      var maxH = 0;
      visible.forEach(function (c) { maxH = Math.max(maxH, c.offsetHeight); });
      visible.forEach(function (c) { c.style.height = maxH + 'px'; });
    }
    function scheduleEqualize() {
      if (!eqRaf) eqRaf = requestAnimationFrame(equalizeVisible);
    }
    deck.addEventListener('scroll', function () { updateDots(); scheduleEqualize(); }, { passive: true });
    window.addEventListener('resize', function () { updateDots(); scheduleEqualize(); });
    window.addEventListener('load', scheduleEqualize);
    deck.querySelectorAll('img').forEach(function (img) {
      img.addEventListener('load', scheduleEqualize);
    });
    scheduleEqualize();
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
      requestAnimationFrame(function () {
        document.querySelectorAll('[data-deck]').forEach(function (d) {
          d.dispatchEvent(new Event('scroll'));
        });
      });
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
