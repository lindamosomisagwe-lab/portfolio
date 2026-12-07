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
