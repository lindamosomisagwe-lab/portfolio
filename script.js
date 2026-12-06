/* Linda Sagwe portfolio v3 - local preview only. Vanilla JS, no libraries.
   Based on v1, with the bold version's interactives moved INSIDE their
   case studies (Stratum sorter and Opportunity Hub pipeline live in the
   drawer, not the hero), corrected figures, and the FishList short case. */
(function () {
  'use strict';
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- mobile menu ---------- */
  var toggle = document.getElementById('menu-toggle');
  var nav = document.getElementById('nav-links');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- scroll progress ---------- */
  var progress = document.getElementById('scroll-progress');
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (progress && max > 0) progress.style.width = (h.scrollTop / max * 100) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { ro.observe(el); });
  }

  /* ---------- count-up, verified numbers only ---------- */
  var counters = document.querySelectorAll('.count');
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (prefersReduced) { el.textContent = target.toLocaleString(); return; }
    var start = performance.now(), dur = 1400;
    (function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target).toLocaleString();
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- in-case-study interactives ----------
     The Stratum month-end sorter and the Opportunity Hub pipeline live
     inside their case-study drawers. Sample / illustrative items only. */
  var SORTER_HTML =
    '<div class="demo-card" id="stratum-demo">' +
    '<p class="demo-label">TRY IT - STRATUM AI - A SIMPLIFIED DEMO</p>' +
    '<h3 class="demo-title">Month end, before Stratum.</h3>' +
    '<p class="demo-sub">Twelve emails chasing documents. Tap <strong>Sort the month</strong> and watch the mess go where it belongs. Sample items, not real client data.</p>' +
    '<div class="demo-chase" id="demo-chase" aria-live="polite">' +
    '<span class="chase-pill">&ldquo;Receipt??&rdquo; &times; 4</span>' +
    '<span class="chase-pill">&ldquo;Bank statement?&rdquo; &times; 3</span>' +
    '<span class="chase-pill">&ldquo;Trust account doesn&rsquo;t balance&rdquo; &times; 5</span>' +
    '</div>' +
    '<div class="demo-pile" id="demo-pile">' +
    '<button class="receipt" data-bin="receipts" type="button">Rent receipt - Unit 4B</button>' +
    '<button class="receipt" data-bin="bank" type="button">Bank statement - March</button>' +
    '<button class="receipt" data-bin="trust" type="button">Trust ledger - deposit</button>' +
    '<button class="receipt" data-bin="receipts" type="button">Repair invoice - plumber</button>' +
    '<button class="receipt" data-bin="bank" type="button">Bank statement - April</button>' +
    '<button class="receipt" data-bin="trust" type="button">Trust ledger - refund</button>' +
    '</div>' +
    '<div class="demo-bins">' +
    '<div class="bin" data-bin="receipts"><strong>Receipts</strong><span class="bin-count" id="count-receipts">0 / 2</span></div>' +
    '<div class="bin" data-bin="bank"><strong>Bank statements</strong><span class="bin-count" id="count-bank">0 / 2</span></div>' +
    '<div class="bin" data-bin="trust"><strong>Trust account</strong><span class="bin-count" id="count-trust">0 / 2</span></div>' +
    '</div>' +
    '<div class="demo-actions">' +
    '<button class="btn btn-primary" id="demo-sort" type="button">Sort the month &rarr;</button>' +
    '<button class="btn btn-ghost" id="demo-reset" type="button">Mess it up again</button>' +
    '</div>' +
    '<p class="demo-result" id="demo-result" aria-live="polite">6 documents. 3 piles. 0 chasing emails left.</p>' +
    '<p class="demo-proof">That is the whole pitch. The real product does this at scale - <a href="https://www.youtube.com/watch?v=WVMXBWdyw9A" target="_blank" rel="noopener">watch the 2m 24s demo &nearr;</a></p>' +
    '</div>';

  var PIPELINE_HTML =
    '<div class="pipeline" id="opp-pipeline">' +
    '<p class="pipeline-label">TRY IT - THE PIPELINE, IN FOUR MOVES - ILLUSTRATIVE, NOT LIVE DATA</p>' +
    '<div class="pipeline-steps">' +
    '<div class="pipe-step" data-step="0"><strong>1 - Source</strong><span>Finds leads</span></div>' +
    '<div class="pipe-step" data-step="1"><strong>2 - Verify</strong><span>Checks they are real</span></div>' +
    '<div class="pipe-step" data-step="2"><strong>3 - Match</strong><span>Pairs lead to student</span></div>' +
    '<div class="pipe-step" data-step="3"><strong>4 - Deliver</strong><span>Into their tracker</span></div>' +
    '</div>' +
    '<div class="pipeline-bar"><span id="pipeline-fill"></span></div>' +
    '<p class="pipeline-out" id="pipeline-out">Idle. The real system runs Monday to Saturday and went from v3 to v7 on live usage.</p>' +
    '<button class="btn btn-primary" id="pipeline-run" type="button">Run the pipeline &rarr;</button>' +
    '</div>';

  function initSorter(root) {
    var demo = root.querySelector('#stratum-demo');
    if (!demo) return;
    var receipts = Array.prototype.slice.call(demo.querySelectorAll('.receipt'));
    var counts = { receipts: 0, bank: 0, trust: 0 };
    var totals = { receipts: 2, bank: 2, trust: 2 };
    var result = demo.querySelector('#demo-result');
    var sortBtn = demo.querySelector('#demo-sort');
    var resetBtn = demo.querySelector('#demo-reset');
    function renderCounts() {
      Object.keys(counts).forEach(function (k) {
        var el = demo.querySelector('#count-' + k);
        if (el) el.textContent = counts[k] + ' / ' + totals[k];
        var bin = demo.querySelector('.bin[data-bin="' + k + '"]');
        if (bin) bin.classList.toggle('filled', counts[k] === totals[k]);
      });
      var done = receipts.filter(function (r) { return r.classList.contains('sorted'); }).length;
      if (done === receipts.length) {
        demo.classList.add('sorted');
        if (result) result.textContent = 'Sorted. 6 documents, 3 piles, 0 chasing emails left. That is what Stratum does at scale.';
      } else if (result) {
        result.textContent = done + ' of 6 documents sorted. Keep going.';
      }
    }
    function sortOne(r, delay) {
      setTimeout(function () {
        if (r.classList.contains('sorted')) return;
        r.classList.add('sorted');
        counts[r.getAttribute('data-bin')]++;
        renderCounts();
      }, delay || 0);
    }
    receipts.forEach(function (r) { r.addEventListener('click', function () { sortOne(r, 0); }); });
    if (sortBtn) sortBtn.addEventListener('click', function () {
      receipts.forEach(function (r, i) { sortOne(r, prefersReduced ? 0 : i * 260); });
    });
    if (resetBtn) resetBtn.addEventListener('click', function () {
      receipts.forEach(function (r) { r.classList.remove('sorted'); });
      counts = { receipts: 0, bank: 0, trust: 0 };
      demo.classList.remove('sorted');
      if (result) result.textContent = '6 documents. 3 piles. 0 chasing emails left.';
      renderCounts();
    });
    renderCounts();
  }

  function initPipeline(root) {
    var runBtn = root.querySelector('#pipeline-run');
    var fill = root.querySelector('#pipeline-fill');
    var out = root.querySelector('#pipeline-out');
    var steps = root.querySelectorAll('.pipe-step');
    if (!runBtn || !fill || !out) return;
    var running = false;
    var messages = [
      '1 - Source: finding internship leads...',
      '2 - Verify: checking each lead is real before anyone sees it...',
      '3 - Match: pairing leads to the students they fit, not the first few...',
      '4 - Deliver: into each student\u2019s own tracker. Done: 10 applications in the first 3 weeks.'
    ];
    runBtn.addEventListener('click', function () {
      if (running) return;
      running = true;
      steps.forEach(function (s) { s.classList.remove('active'); });
      fill.style.width = '0%';
      var i = 0;
      function next() {
        if (i >= steps.length) { running = false; return; }
        steps[i].classList.add('active');
        out.textContent = messages[i];
        fill.style.width = ((i + 1) / steps.length * 100) + '%';
        i++;
        setTimeout(next, prefersReduced ? 60 : 750);
      }
      next();
    });
  }

  /* ---------- case-study drawer ---------- */
  var CASES = {
    'opp-hub': {
      title: 'Opportunity Hub',
      meta: 'Builder - Tetr Careers Council - Oct 2026 to present',
      problem: 'Tetr students kept hearing about internships too late, or never at all. Leads were scattered across channels, unverified, and the same few students kept getting them. As VP Career Labs, I was hearing the same complaint every week.',
      did: [
        'Built a four-agent AI system that sources internship leads, verifies them, and delivers matched leads to each student\u2019s own tracker.',
        'The system runs Monday to Saturday, so leads arrive while students are actually looking.',
        'Iterated from v3 to v7 on live usage, fixing how leads were ranked and distributed when early leads clustered around a few students.',
        'Kept the whole thing inside tools students already used, instead of asking them to learn another platform.'
      ],
      result: '10 student applications in the system\u2019s first three weeks.',
      learned: 'The hard part was not finding leads. It was deciding fairly who saw them first, and being honest about what the system could and couldn\u2019t verify.',
      links: [],
      extra: PIPELINE_HTML,
      interactive: 'pipeline'
    },
    'stratum': {
      title: 'Stratum AI',
      meta: 'Co-founder - Capstone - AI finance team for small businesses',
      problem: 'Month end for a small landlord or their accountant is a mess of chasing receipts and reconciling trust accounts by hand. Receipts live in email, statements live somewhere else, and the trust account has to reconcile exactly. Chasing documents eats the whole month.',
      did: [
        'Co-founded Stratum AI, an AI finance team for small property businesses and the accountants who serve them.',
        'Focused the product on the money side first: trust accounting and monthly reconciliation, not generic bookkeeping.',
        'Ran discovery with 95+ small businesses, asking how they actually handle receipts, reconciliation and month end today.',
        'Built the outreach and the demo around that problem, not around the technology.'
      ],
      result: '95+ small businesses contacted. A 2-minute-24-second demo shows the product doing the work, instead of claiming it can.',
      learned: 'Nobody buys \u201cAI\u201d. They buy a month end that doesn\u2019t eat their week. The demo only matters because it proves that, in two minutes, instead of a slide deck.',
      links: [
        { label: 'stratumai.co', href: 'https://www.stratumai.co' },
        { label: 'Watch the 2m 24s demo', href: 'https://www.youtube.com/watch?v=WVMXBWdyw9A' }
      ],
      extra: SORTER_HTML,
      interactive: 'sorter'
    },
    'mozaic': {
      title: 'Mozaic Bags',
      meta: 'Co-founder - Direct-to-consumer bag brand - Gurugram, India',
      problem: 'A bag brand with no proof anyone wanted it, and a supply chain split across India and Kenya. Starting with a logo would have been the easy, wrong move.',
      did: [
        'Ran 50+ customer interviews before launch, to find out what people actually carried, paid for, and complained about.',
        'Coordinated supplier and production partnerships across India and Kenya, managing timelines and deliverables in two markets at once.',
        'Built a Chatbase customer-service chatbot that went from 1-2 resolved enquiries a day to 50 a day.',
        'Structured the inventory databases, integrated the Shopify backend, and ran manufacturer negotiations.'
      ],
      result: '50+ interviews, a working brand and store, and a chatbot handling 50 customer enquiries a day.',
      learned: 'The interviews changed the product more than any branding session did. I do not quote engagement or conversion percentages for Mozaic, because I can\u2019t defend them.',
      links: []
    },
    'tech-safari': {
      title: 'Tech Safari',
      meta: 'Operations Intern - Sep to Dec 2025, part-time - Remote',
      problem: 'Client work lived in people\u2019s heads. Onboarding, finance and follow-ups had no single source of truth, so the same questions got asked twice and things got dropped.',
      did: [
        'Rebuilt the company CRM on Notion from scratch, giving leadership operational visibility they did not have before.',
        'Wrote SOPs for onboarding and finance workflows, so the process survived whoever was on holiday.',
        'Built Zapier automations across internal workflows to cut manual overhead and reduce error risk.',
        'Reported to the Chief of Staff and shadowed the founder, supporting strategic and operational decisions across a remote-first team.'
      ],
      result: 'One CRM, written SOPs, and automations running where manual work used to be.',
      learned: 'Operations work is invisible when it works, which is exactly the point. The test is whether the team still needs you in the room.',
      links: []
    },
    'go-yapp': {
      title: 'Go Yapp',
      meta: 'Marketing and Fundraising Intern - May to Jun 2026 - Kenya, in person',
      problem: 'Go Yapp is a mental-health therapy solution with a real product, but almost nobody had heard of it, and there was no proof that real users wanted it.',
      did: [
        'Made AI-generated content for Go Yapp, aimed at the people who actually needed a therapy app, not at other marketers.',
        'Pitched 30+ TikTok creators personally, and got a 17% response rate.',
        'Supported beta validation with 1,001 users and a 15-person focus group.',
        'Prepared investor-facing fundraising documentation, turning early traction into a structured story.'
      ],
      result: '30+ creator pitches, 17% response, 1,001 beta users.',
      learned: 'Creator outreach is a numbers game only if the pitch is personal. The generic version got ignored; the specific one got replies.',
      links: []
    },
    'lifesmart': {
      title: 'Growth-os / LifeSMART',
      meta: 'Builder - Live product',
      problem: 'Goals, habits and journals lived in five different apps, so none of them stuck. I wanted one place that treated a person\u2019s ambitions as one system.',
      did: [
        'Built and shipped LifeSMART OS, a goal, habit and journal app, live at lifesmartos.vercel.app.',
        'Also built Between Us, a couples app for long-distance relationships, live at longdistanceishard.vercel.app.',
        'Both are real, shipped products, not mockups.'
      ],
      result: 'Two live apps. Framed honestly: these prove I can ship, they are not product-management case studies on their own.',
      learned: 'Shipping something small beats planning something big. The second app was faster because the first one taught me what to skip.',
      links: [
        { label: 'lifesmartos.vercel.app', href: 'https://lifesmartos.vercel.app' },
        { label: 'longdistanceishard.vercel.app', href: 'https://longdistanceishard.vercel.app' }
      ]
    },
    'fishlist': {
      title: 'FishList',
      meta: 'Investment Analyst - Part-time - Sep 2025 to Feb 2026 - Singapore, remote',
      problem: 'A fish marketplace growing fast, with no clear picture of where users dropped off in the funnel or which campaigns were actually working.',
      did: [
        'Analysed user acquisition funnels using Microsoft Clarity heatmaps to find where prospects dropped off.',
        'Maintained weekly performance dashboards across TikTok, Instagram and LinkedIn, turning behavioural analytics into concrete campaign decisions.',
        'Tracked campaign performance weekly using platform analytics, heatmaps and session recordings.'
      ],
      result: 'Weekly performance dashboards and funnel recommendations were adopted into the platform growth strategy.',
      learned: 'The work that mattered most was the least visible: a dashboard nobody asked for, updated every week, until the team started making decisions from it.',
      links: [],
      permissionNote: 'Short case. Sharing permission for FishList employer material is unconfirmed, so no deck or screenshots are published here. Confirm with Linda before adding any.'
    }
  };

  var drawer = document.getElementById('drawer');
  var backdrop = document.getElementById('drawer-backdrop');
  var drawerContent = document.getElementById('drawer-content');
  var lastFocus = null;

  function openCase(id) {
    var c = CASES[id];
    if (!c || !drawer) return;
    lastFocus = document.activeElement;
    var linksHtml = c.links.length ? '<div class="drawer-links">' + c.links.map(function (l) {
      return '<a class="btn btn-ghost" href="' + l.href + '" target="_blank" rel="noopener">' + l.label + ' &nearr;</a>';
    }).join('') + '</div>' : '';
    var permHtml = c.permissionNote ? '<p class="permission-note">' + c.permissionNote + '</p>' : '';
    drawerContent.innerHTML =
      '<h2 id="drawer-title">' + c.title + '</h2>' +
      '<p class="drawer-meta">' + c.meta + '</p>' +
      '<h4>The problem</h4><p>' + c.problem + '</p>' +
      '<h4>What I did</h4><ul>' + c.did.map(function (d) { return '<li>' + d + '</li>'; }).join('') + '</ul>' +
      '<h4>What happened</h4><p><strong>' + c.result + '</strong></p>' +
      '<h4>What I learned</h4><p>' + c.learned + '</p>' +
      (c.extra || '') + linksHtml + permHtml +
      '<p class="honest-note">Every number here is one I can defend in an interview. Where I don\u2019t have a verified number, I say so instead of inventing one.</p>';
    if (c.interactive === 'sorter') initSorter(drawerContent);
    if (c.interactive === 'pipeline') initPipeline(drawerContent);
    drawer.hidden = false;
    requestAnimationFrame(function () {
      drawer.classList.add('open');
      backdrop.classList.add('open');
    });
    document.body.style.overflow = 'hidden';
    var closeBtn = document.getElementById('drawer-close');
    if (closeBtn) closeBtn.focus();
  }
  function closeCase() {
    if (!drawer) return;
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(function () { drawer.hidden = true; }, 450);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll('[data-open-case]').forEach(function (btn) {
    btn.addEventListener('click', function (e) { e.stopPropagation(); openCase(btn.getAttribute('data-open-case')); });
  });
  document.querySelectorAll('.case-card').forEach(function (card) {
    card.addEventListener('click', function () { openCase(card.getAttribute('data-case')); });
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCase(card.getAttribute('data-case')); }
    });
  });
  var drawerClose = document.getElementById('drawer-close');
  if (drawerClose) drawerClose.addEventListener('click', closeCase);
  if (backdrop) backdrop.addEventListener('click', closeCase);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeCase(); closeLightbox(); }
  });

  /* ---------- roles ---------- */
  var ROLES = [
    { company: 'Opportunity Hub', meta: 'Builder - Tetr Careers Council - Oct 2026 to present - Remote', bullets: [
      'Built a <strong>four-agent AI system</strong> that sources, verifies and delivers matched internship leads to individual student trackers, running Monday to Saturday.',
      'Generated <strong>10 student applications in the first three weeks</strong>; iterated from v3 to v7 based on live usage.',
      'Fixed a lead distribution imbalance so opportunities were shared more equitably, not hoarded by the first few students.'
    ]},
    { company: 'Go Yapp', meta: 'Marketing and Fundraising Intern - May to Jun 2026 - Kenya, in person', bullets: [
      'Led marketing strategy for <strong>Go Yapp, a mental-health therapy solution</strong>, making AI-generated content <strong>for</strong> Go Yapp.',
      'Pitched <strong>30+ TikTok creators</strong>, achieving a <strong>17% response rate</strong>.',
      'Supported beta validation with <strong>1,001 users</strong> and a 15-person focus group.',
      'Prepared investor-facing fundraising documentation from early product traction.'
    ]},
    { company: 'FishList', meta: 'Investment Analyst - Part-time - Sep 2025 to Feb 2026 - Singapore, remote', bullets: [
      'Analysed user acquisition funnels using <strong>Microsoft Clarity heatmaps</strong> to find where prospects dropped off; recommendations were adopted into the growth strategy.',
      'Maintained <strong>weekly performance dashboards</strong> across TikTok, Instagram and LinkedIn, turning behavioural analytics into concrete campaign decisions.',
      'Tracked campaign performance weekly using platform analytics, heatmaps and session recordings.'
    ]},
    { company: 'Tech Safari', meta: 'Operations Intern - Sep to Dec 2025 - Part-time - Remote', bullets: [
      'Rebuilt the company <strong>CRM on Notion from scratch</strong>, giving leadership operational visibility they did not have before.',
      'Built <strong>Zapier automations</strong> across internal workflows and wrote <strong>SOPs</strong> for onboarding and finance.',
      'Reported to the Chief of Staff and shadowed the founder on strategic and operational decisions.'
    ]},
    { company: 'Mozaic Bags', meta: 'Co-founder - Feb 2025 to present - Gurugram, India', bullets: [
      'Ran <strong>50+ customer interviews</strong> before launch, to find out what people actually carried, paid for, and complained about.',
      'Coordinated supplier and production partnerships across <strong>India and Kenya</strong>.',
      'Built a Chatbase customer-service chatbot that went from <strong>1-2 to 50 resolved enquiries a day</strong>.',
      'Structured inventory databases, integrated the Shopify backend, and ran manufacturer negotiations.'
    ]},
    { company: 'Differ / X-Culture', meta: 'Global Virtual Consultant - Jun 2022 - Remote', bullets: [
      'Researched <strong>5 potential expansion markets</strong> and delivered a <strong>4,000-word competitive analysis</strong> covering consumer behaviour, market entry barriers and strategic recommendations.',
      'Worked as part of the <strong>X-Culture Global Collaboration Project</strong>, June 2022, in a global virtual team.',
      'Received the Differ Certificate of Collaboration for the contribution.'
    ]}
  ];
  var panel = document.getElementById('role-panel');
  var tabs = document.querySelectorAll('.role-tab');
  function showRole(i) {
    var r = ROLES[i];
    if (!r || !panel) return;
    tabs.forEach(function (t, j) {
      t.classList.toggle('active', j === i);
      t.setAttribute('aria-selected', j === i ? 'true' : 'false');
    });
    panel.innerHTML = '<h3>' + r.company + '</h3><p class="role-meta">' + r.meta + '</p><ul>' +
      r.bullets.map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul>';
  }
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { showRole(parseInt(tab.getAttribute('data-role'), 10)); });
  });
  showRole(0);

  /* ---------- lightbox (used by the design scroller) ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbCap = document.getElementById('lightbox-caption');
  /* Belt and braces: the lightbox and drawer must start closed, even if
     a stylesheet ever overrides the [hidden] attribute again. */
  if (lightbox) lightbox.hidden = true;
  if (drawer) drawer.hidden = true;
  function openLightbox(item) {
    var img = item.querySelector('img');
    var cap = item.querySelector('figcaption');
    if (!img || !lightbox) return;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = cap ? cap.textContent : img.alt;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    if (lbImg) lbImg.src = '';
    document.body.style.overflow = '';
  }
  var lbClose = document.getElementById('lightbox-close');
  if (lbClose) lbClose.addEventListener('click', function (e) { e.stopPropagation(); closeLightbox(); });
  /* Backdrop click: close when the click lands on the overlay itself or
     on the figure around the image, not only on the outer container. */
  if (lightbox) lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox || e.target.tagName === 'FIGURE') closeLightbox();
  });
})();

/* ---------- design scroller: vanilla translation of the
   interactive video portfolio scroller. Scroll maps to the active
   item; the menu list and the media track move in sync. ---------- */
(function () {
  'use strict';
  var scroller = document.getElementById('design-scroller');
  if (!scroller) return;
  var items = Array.prototype.slice.call(document.querySelectorAll('.scroller-item'));
  var slides = Array.prototype.slice.call(document.querySelectorAll('.scroller-slide'));
  var count = document.getElementById('scroller-count');
  var prevBtn = document.getElementById('scroller-prev');
  var nextBtn = document.getElementById('scroller-next');
  var total = items.length;
  var activeIndex = 0;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function render(index) {
    activeIndex = index;
    scroller.style.setProperty('--scroller-active', index);
    items.forEach(function (item, i) {
      item.classList.toggle('is-active', i === index);
      item.classList.toggle('is-past', i < index);
      item.setAttribute('aria-current', i === index ? 'true' : 'false');
    });
    slides.forEach(function (slide, i) {
      slide.classList.toggle('is-active', i === index);
    });
    if (count) count.textContent = ('0' + (index + 1)).slice(-2);
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === total - 1;
  }
  function scrollToIndex(index) {
    var rect = scroller.getBoundingClientRect();
    var scrollable = scroller.clientHeight - window.innerHeight;
    var absoluteTop = window.scrollY + rect.top;
    var target = absoluteTop + (index / (total - 1)) * scrollable;
    window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
  }
  function onScroll() {
    var rect = scroller.getBoundingClientRect();
    var scrollable = rect.height - window.innerHeight;
    if (scrollable <= 0) return;
    var progress = Math.max(0, Math.min(1, -rect.top / scrollable));
    var index = Math.round(progress * (total - 1));
    if (index !== activeIndex) render(index);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  items.forEach(function (item, i) {
    item.addEventListener('click', function () { scrollToIndex(i); });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); scrollToIndex(i); }
    });
  });
  if (prevBtn) prevBtn.addEventListener('click', function () { scrollToIndex(Math.max(0, activeIndex - 1)); });
  if (nextBtn) nextBtn.addEventListener('click', function () { scrollToIndex(Math.min(total - 1, activeIndex + 1)); });
  render(0);
  onScroll();
})();

/* ---------- glass folder cards: vanilla translation of the
   21st.dev Glass Folder Cards component. Rest closed, hover leans
   the glass and lifts the files, click opens and the files rise
   and fan. Files are buttons that open the case-study drawer. ---------- */
(function () {
  'use strict';
  var folders = Array.prototype.slice.call(document.querySelectorAll('.gf'));
  if (!folders.length) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setOpen(folder, open) {
    folder.toggleAttribute('data-open', open);
    var hit = folder.querySelector('.gf-hit');
    if (hit) hit.setAttribute('aria-expanded', open ? 'true' : 'false');
    folder.querySelectorAll('.gf-sheet').forEach(function (sheet) {
      sheet.setAttribute('tabindex', open ? '0' : '-1');
    });
  }
  function closeAll(except) {
    folders.forEach(function (f) { if (f !== except) setOpen(f, false); });
  }

  folders.forEach(function (folder) {
    var hit = folder.querySelector('.gf-hit');
    if (hit) {
      hit.addEventListener('click', function () {
        var willOpen = !folder.hasAttribute('data-open');
        closeAll(folder);
        setOpen(folder, willOpen);
      });
    }
    folder.querySelectorAll('.gf-sheet').forEach(function (sheet) {
      sheet.addEventListener('click', function () { setOpen(folder, false); });
    });
    /* pointer parallax, no re-renders */
    var raf = 0, px = 0, py = 0;
    function write() {
      raf = 0;
      folder.style.setProperty('--gf-px', px.toFixed(3));
      folder.style.setProperty('--gf-py', py.toFixed(3));
    }
    folder.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || reduced) return;
      var r = folder.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width) * 2 - 1;
      py = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(write);
    });
    folder.addEventListener('pointerleave', function () {
      px = 0; py = 0;
      if (!raf) raf = requestAnimationFrame(write);
    });
    /* entrance: assemble the first time the folder is on screen */
    if (reduced || !('IntersectionObserver' in window)) {
      folder.classList.add('gf-entered');
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { folder.classList.add('gf-entered'); io.disconnect(); }
        });
      }, { threshold: 0.2 });
      io.observe(folder);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAll(null);
  });
  document.addEventListener('pointerdown', function (e) {
    if (!e.target.closest || !e.target.closest('.gf')) closeAll(null);
  });
})();

/* ---------- folder-cabinet rebuild: magnetic buttons, 3D tilt on
   case cards, thinking-timeline progress. Vanilla, reduced-motion
   and touch safe. ---------- */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  if (reduced || !fine) return;

  /* magnetic buttons: drift toward the cursor, spring back on leave */
  document.querySelectorAll('.btn.magnetic').forEach(function (btn) {
    btn.addEventListener('pointermove', function (e) {
      var r = btn.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
      var dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
      btn.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
    });
    btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
  });

  /* 3D tilt on case-study bento cards */
  document.querySelectorAll('.case-card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'translate(-3px,-3px) perspective(900px) rotateY(' + (px * 5).toFixed(2) + 'deg) rotateX(' + (py * -5).toFixed(2) + 'deg)';
    });
    card.addEventListener('pointerleave', function () { card.style.transform = ''; });
  });
})();

/* ---------- thinking timeline: dots light up in view, orange
   progress line grows with scroll through the timeline. ---------- */
(function () {
  'use strict';
  var tl = document.getElementById('thinking-timeline');
  if (!tl) return;
  var cards = Array.prototype.slice.call(tl.querySelectorAll('.think-card'));
  var bar = document.getElementById('timeline-progress');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
      });
    }, { threshold: 0.3 });
    cards.forEach(function (c) { io.observe(c); });
  } else {
    cards.forEach(function (c) { c.classList.add('in-view'); });
  }
  function onScroll() {
    if (!bar) return;
    var r = tl.getBoundingClientRect();
    var total = r.height - window.innerHeight * 0.5;
    var p = total > 0 ? Math.max(0, Math.min(1, -r.top / total + 0.25)) : 1;
    bar.style.height = (reduced ? (p > 0 ? 100 : 0) : p * 100) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------- design scroller: clicking the active slide opens it
   in the lightbox (keeps the lightbox working now the old design
   grid is gone). ---------- */
(function () {
  'use strict';
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbCap = document.getElementById('lightbox-caption');
  if (!lightbox || !lbImg) return;
  document.querySelectorAll('.scroller-slide').forEach(function (slide) {
    slide.addEventListener('click', function () {
      if (!slide.classList.contains('is-active')) return;
      var img = slide.querySelector('img');
      if (!img) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      if (lbCap) lbCap.textContent = img.alt;
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });
})();
