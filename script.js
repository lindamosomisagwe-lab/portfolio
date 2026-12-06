/* Linda Sagwe portfolio · BOLD, Dec 2026. Vanilla JS, no libraries. */
(function () {
  'use strict';
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* mobile menu */
  var toggle = document.getElementById('menu-toggle');
  var nav = document.getElementById('nav-links');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); });
    });
  }

  /* scroll progress */
  var progress = document.getElementById('scroll-progress');
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    if (progress && max > 0) progress.style.width = (h.scrollTop / max * 100) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* count-up, verified numbers only */
  document.querySelectorAll('.count').forEach(function (el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    function run() {
      if (prefersReduced) { el.textContent = target.toLocaleString(); return; }
      var start = performance.now(), dur = 1300;
      (function tick(now) {
        var p = Math.min((now - start) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(e * target).toLocaleString();
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    }
    if ('IntersectionObserver' in window) {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { run(); co.unobserve(e.target); } });
      }, { threshold: 0.4 });
      co.observe(el);
    } else run();
  });

  /* ===== SIGNATURE 1: Stratum month-end sorter =====
     Sample items only, labelled as such. Tap a receipt to sort it
     into its pile, or hit "Sort the month" to sort them all. */
  var demo = document.getElementById('stratum-demo');
  if (demo) {
    var receipts = Array.prototype.slice.call(demo.querySelectorAll('.receipt'));
    var counts = { receipts: 0, bank: 0, trust: 0 };
    var totals = { receipts: 2, bank: 2, trust: 2 };
    var result = document.getElementById('demo-result');
    var sortBtn = document.getElementById('demo-sort');
    var resetBtn = document.getElementById('demo-reset');
    function renderCounts() {
      Object.keys(counts).forEach(function (k) {
        var el = document.getElementById('count-' + k);
        if (el) el.textContent = counts[k] + ' / ' + totals[k];
        var bin = demo.querySelector('.bin[data-bin="' + k + '"]');
        if (bin) bin.classList.toggle('filled', counts[k] === totals[k]);
      });
      var done = receipts.filter(function (r) { return r.classList.contains('sorted'); }).length;
      if (done === receipts.length) {
        demo.classList.add('sorted');
        if (result) result.textContent = 'Sorted. 6 documents, 3 piles, 0 follow-up emails required. That is what Stratum does at scale.';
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
      if (result) result.textContent = '6 documents. 3 piles. 0 follow-up emails required.';
      renderCounts();
    });
    renderCounts();
  }

  /* ===== SIGNATURE 2: Opportunity Hub pipeline =====
     Four steps, run in sequence. Illustrative, not live data. */
  var runBtn = document.getElementById('pipeline-run');
  var fill = document.getElementById('pipeline-fill');
  var out = document.getElementById('pipeline-out');
  var steps = document.querySelectorAll('.pipe-step');
  if (runBtn && fill && out) {
    var running = false;
    var messages = [
      '1 · Source: finding internship leads.',
      '2 · Verify: checking each lead is real before anyone sees it.',
      '3 · Match: pairing leads to the students they fit, not the first few.',
      '4 · Deliver: into each student\u2019s own tracker. Done: 10 applications in the first 3 weeks.'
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

  /* ===== case-study drawer (same verified copy as v1) ===== */
  var CASES = {
    'opp-hub': { title: 'Opportunity Hub', meta: 'Builder · Tetr Careers Council · Oct 2026 · present',
      problem: 'Tetr students kept hearing about internships too late, or never at all. Leads were scattered across channels, unverified, and the same few students kept getting them. As VP Career Labs, I was hearing the same complaint every week.',
      did: ['Built a four-agent AI system that sources internship leads, verifies them, and delivers matched leads to each student\u2019s own tracker.', 'The system runs Monday to Saturday, so leads arrive while students are actually looking.', 'Iterated from v3 to v7 on live usage, fixing how leads were ranked and distributed when early leads clustered around a few students.',
      'Identified a lead distribution imbalance: the top 5 students held 48% of all leads, and fixed it by re-ranking students on each run so opportunities were shared more equitably.', 'Kept the whole thing inside tools students already used, instead of asking them to learn another platform.'],
      result: '10 student applications in the system\u2019s first three weeks, running Monday to Saturday across five countries.',
      learned: 'The hard part was not finding leads. It was deciding fairly who saw them first, and being honest about what the system could and couldn\u2019t verify.',
      links: [] },
    'stratum': { title: 'Stratum AI', meta: 'Co-founder · Capstone · AI finance team for small businesses',
      problem: 'Month end for a small landlord or their accountant means chasing receipts and reconciling trust accounts by hand. Receipts live in email, statements live somewhere else, and the trust account has to reconcile exactly. Following up on documents takes up the whole month.',
      did: ['Co-founded Stratum AI, an AI finance team for small property businesses and the accountants who serve them.', 'Focused the product on the money side first: trust accounting and monthly reconciliation, not generic bookkeeping.', 'Ran discovery with 95+ small businesses, asking how they actually handle receipts, reconciliation and month end today.', 'Built the outreach and the demo around that problem, not around the technology.'],
      result: '95+ small businesses contacted. A 2-minute-24-second demo shows the product doing the work, instead of claiming it can.',
      learned: 'Clients do not buy AI. They buy a month end that does not consume their week. The demonstration matters because it shows that result in two minutes, rather than describing it in a slide deck.',
      links: [{ label: 'stratumai.co', href: 'https://www.stratumai.co' }, { label: 'Watch the 2m 24s demo', href: 'https://www.youtube.com/watch?v=WVMXBWdyw9A' }],
      video: 'https://www.youtube-nocookie.com/embed/WVMXBWdyw9A' },
    'mozaic': { title: 'Mozaic Bags', meta: 'Co-founder · Direct-to-consumer bag brand · Gurugram, India',
      problem: 'A bag brand with no proof anyone wanted it, and a supply chain split across India and Kenya. Starting with a logo would have been the easy, wrong move.',
      did: ['Ran 50+ customer interviews before launch, to find out what people actually carried, paid for, and complained about.', 'Coordinated supplier and production partnerships across India and Kenya, managing timelines and deliverables in two markets at once.', 'Built a Chatbase customer-service chatbot that scaled from 2 to 50 resolved enquiries a day.', 'Structured the inventory databases, integrated the Shopify backend, and ran manufacturer negotiations.',
      'Managed full financial reconciliation, including Shopify payouts versus bank statements, supplier invoices, consumer invoicing and tax documentation.'],
      result: '50+ interviews, a working brand and store, and a chatbot handling 50 customer enquiries a day.',
      learned: 'The interviews changed the product more than any branding session did. I do not quote engagement or conversion percentages for Mozaic, because I can\u2019t defend them.',
      links: [] },
    'tech-safari': { title: 'Tech Safari', meta: 'Operations Intern · May · Dec 2025 · Remote',
      problem: 'Client work lived in people\u2019s heads. Onboarding, finance and follow-ups had no single source of truth, so the same questions got asked twice and things got dropped.',
      did: ['Rebuilt the company CRM on Notion from scratch, giving leadership operational visibility they did not have before.', 'Wrote SOPs for onboarding and finance workflows, so the process survived whoever was on holiday.', 'Built Zapier automations across internal workflows to cut manual overhead and reduce error risk.', 'Built and deployed a Chatbase AI chatbot that scaled from 2 to 50 resolved customer queries a day, handling travel planning and inquiry traffic during a live international clientele event.', 'Reported to the Chief of Staff and shadowed the founder, supporting strategic and operational decisions across a remote-first team.'],
      result: 'One CRM, written SOPs, and automations running where manual work used to be.',
      learned: 'Operations work is invisible when it works, which is exactly the point. The test is whether the team still needs you in the room.',
      links: [] },
    'go-yapp': { title: 'Go Yapp', meta: 'Marketing & Fundraising Intern · May · Jun 2026 · Kenya, in person',
      problem: 'Go Yapp is a mental-health therapy solution with a real product, but almost nobody had heard of it, and there was no proof that real users wanted it.',
      did: ['Made AI-generated content for Go Yapp, aimed at the people who actually needed a therapy app, not at other marketers.', 'Pitched 30+ TikTok creators personally, and got a 17% response rate.', 'Supported beta validation with 1,001 users and a 15-person focus group.', 'Prepared investor-facing fundraising documentation, turning early traction into a structured story.'],
      result: '30+ creator pitches, 17% response, 1,001 beta users.',
      learned: 'Creator outreach is a numbers game only if the pitch is personal. The generic version got ignored; the specific one got replies.',
      links: [] },
    'lifesmart': { title: 'Growth-os / LifeSMART', meta: 'Builder · Live product',
      problem: 'Goals, habits and journals lived in five different apps, so none of them stuck. I wanted one place that treated a person\u2019s ambitions as one system.',
      did: ['Built and shipped LifeSMART OS, a goal, habit and journal app, live at lifesmartos.vercel.app.', 'Also built Between Us, a couples app for long-distance relationships, live at longdistanceishard.vercel.app.', 'Both are real, shipped products, not mockups.'],
      result: 'Two live products. They show that I can ship; they are not presented as product-management case studies on their own.',
      learned: 'Shipping something small beats planning something big. The second app was faster because the first one taught me what to skip.',
      links: [{ label: 'lifesmartos.vercel.app', href: 'https://lifesmartos.vercel.app' }, { label: 'longdistanceishard.vercel.app', href: 'https://longdistanceishard.vercel.app' }] },
    'fishlist': { title: 'FishList', meta: 'Marketing & Creative Intern · Aug 2025 · Feb 2026 · Singapore',
      problem: 'FishList needed evidence on where prospective users dropped off, so growth decisions could be based on behaviour rather than opinion.',
      did: ['Analysed user acquisition funnels using Microsoft Clarity heatmaps to find where prospects dropped off.', 'Maintained weekly performance dashboards across TikTok, Instagram and LinkedIn, turning behavioural analytics into campaign decisions.', 'Tracked campaign performance weekly using platform analytics, heatmaps and session recordings.',
      'Executed multi-platform content across TikTok, Instagram, LinkedIn and Reddit, adapting tone, format and timing per platform.'],
      result: 'Weekly performance dashboards were adopted into the platform growth strategy.',
      learned: 'A dashboard only helps if someone acts on it. The useful part was the recommendation attached to each number, not the number itself.',
      links: [] },
    'kubb': { title: 'KUBB', meta: 'Co-founder · Tetr Dropshipping Shark Tank, Dubai · Sep 2024 · Jan 2025',
      problem: 'Entering dropshipping without market research would have meant spending on entry before knowing where demand was.',
      did: ['Co-founded KUBB during the Tetr Dubai term.', 'Researched e-commerce penetration across Kenya, the UAE and India, and selected three target markets before spending on entry.', 'Presented the venture in the Tetr Dropshipping Shark Tank in Dubai.'],
      result: 'Winners, Tetr Dropshipping Shark Tank, Dubai, KUBB-LABYRINTH, $2,500.',
      learned: 'Market selection comes before spending. Researching three markets first made the entry decision a reasoned one, not a guess.',
      links: [] }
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
    drawerContent.innerHTML =
      '<h2 id="drawer-title">' + c.title + '</h2>' +
      '<p class="drawer-meta">' + c.meta + '</p>' +
      '<h4>The problem</h4><p>' + c.problem + '</p>' +
      '<h4>What I did</h4><ul>' + c.did.map(function (d) { return '<li>' + d + '</li>'; }).join('') + '</ul>' +
      '<h4>What happened</h4><p><strong>' + c.result + '</strong></p>' +
      '<h4>What I learned</h4><p>' + c.learned + '</p>' + (c.video ? '<div class="drawer-video"><iframe src="' + c.video + '" title="Stratum AI for rental businesses, 2 minute 24 second demo" width="100%" height="315" style="border:0" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe><p class="video-caption">Stratum AI for rental businesses. 2 minute 24 second demo. <a href="https://www.youtube.com/watch?v=WVMXBWdyw9A" target="_blank" rel="noopener">Watch on YouTube</a></p></div>' : '') + linksHtml +
      '<p class="honest-note">Every number here is one I can defend in an interview. Where I don\u2019t have a verified number, I say so instead of inventing one.</p>';
    drawer.hidden = false;
    requestAnimationFrame(function () { drawer.classList.add('open'); backdrop.classList.add('open'); });
    document.body.style.overflow = 'hidden';
    var closeBtn = document.getElementById('drawer-close');
    if (closeBtn) closeBtn.focus();
  }
  function closeCase() {
    if (!drawer) return;
    drawer.classList.remove('open'); backdrop.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(function () { drawer.hidden = true; }, 450);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll('[data-open-case]').forEach(function (btn) {
    btn.addEventListener('click', function () { openCase(btn.getAttribute('data-open-case')); });
  });
  var drawerClose = document.getElementById('drawer-close');
  if (drawerClose) drawerClose.addEventListener('click', closeCase);
  if (backdrop) backdrop.addEventListener('click', closeCase);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeCase(); closeLightbox(); } });

  /* roles */
  var ROLES = [
    { company: 'Opportunity Hub', meta: 'Builder · Tetr Careers Council · Oct 2026 · present · Remote', bullets: [
      'Built a <strong>four-agent AI system</strong> that sources, verifies and delivers matched internship leads to individual student trackers, running Monday to Saturday.',
      'Generated <strong>10 student applications in the first three weeks</strong>; iterated from v3 to v7 based on live usage.',
      'Fixed a lead distribution imbalance so opportunities were shared more equitably, not hoarded by the first few students.' ]},
    { company: 'Go Yapp', meta: 'Marketing & Fundraising Intern · May · Jun 2026 · Kenya, in person', bullets: [
      'Led marketing strategy for <strong>Go Yapp, a mental-health therapy solution</strong>, making AI-generated content <strong>for</strong> Go Yapp.',
      'Pitched <strong>30+ TikTok creators</strong>, achieving a <strong>17% response rate</strong>.',
      'Supported beta validation with <strong>1,001 users</strong> and a 15-person focus group.',
      'Prepared investor-facing fundraising documentation from early product traction.' ]},
    { company: 'FishList', meta: 'Marketing & Creative Intern · Aug 2025 · Feb 2026 · Singapore', bullets: [
      'Analysed user acquisition funnels using <strong>Microsoft Clarity heatmaps</strong> to find where prospects dropped off; recommendations were adopted into the growth strategy.',
      'Maintained <strong>weekly performance dashboards</strong> across TikTok, Instagram and LinkedIn, turning behavioural analytics into concrete campaign decisions.',
      'Tracked campaign performance weekly using platform analytics, heatmaps and session recordings.' ]},
    { company: 'Tech Safari', meta: 'Operations Intern · May · Dec 2025 · Remote', bullets: [
      'Rebuilt the company <strong>CRM on Notion from scratch</strong>, giving leadership operational visibility they did not have before.',
      'Built <strong>Zapier automations</strong> across internal workflows and wrote <strong>SOPs</strong> for onboarding and finance.',
      'Reported to the Chief of Staff and shadowed the founder on strategic and operational decisions.' ]},
    { company: 'Differ', meta: 'Consultant · X-Culture Global Collaboration Project · June 2022', bullets: [
      'Researched <strong>5 potential expansion markets</strong> and delivered a <strong>4,000-word competitive analysis</strong> covering consumer behaviour, market entry barriers and strategic recommendations.',
      'Conducted SWOT and competitor analysis to propose a market expansion and pricing strategy.' ]},
    { company: 'LifeSmart Learning', meta: 'Digital Operations · Jan · Apr 2024 · Nairobi', bullets: [
      'Built the company website, ran the online community, and executed email and flyer campaigns that grew engagement by 40% and achieved 90% user satisfaction.',
      'Ran day-to-day digital operations for a learning community in Nairobi.' ]},
    { company: 'KUBB', meta: 'Co-founder · Sep 2024 · Jan 2025 · Dubai, UAE', bullets: [
      'Co-founded KUBB during the Tetr Dubai term, after researching e-commerce penetration across Kenya, the UAE and India.',
      'Selected three target markets before spending on entry, based on that research.',
      'Winners, <strong>Tetr Dropshipping Shark Tank, Dubai, KUBB-LABYRINTH, $2,500</strong>.' ]}
  ];
  var panel = document.getElementById('role-panel');
  var tabs = document.querySelectorAll('.role-tab');
  function showRole(i) {
    var r = ROLES[i];
    if (!r || !panel) return;
    tabs.forEach(function (t, j) { t.classList.toggle('active', j === i); t.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
    panel.innerHTML = '<h3>' + r.company + '</h3><p class="role-meta">' + r.meta + '</p><ul>' + r.bullets.map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul>';
  }
  tabs.forEach(function (tab) { tab.addEventListener('click', function () { showRole(parseInt(tab.getAttribute('data-role'), 10)); }); });
  showRole(0);

  /* design filters + lightbox */
  document.querySelectorAll('.filter-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var f = btn.getAttribute('data-filter');
      document.querySelectorAll('.design-item').forEach(function (item) {
        item.classList.toggle('hidden', f !== 'all' && item.getAttribute('data-category') !== f);
      });
    });
  });
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbCap = document.getElementById('lightbox-caption');
  function openLightbox(item) {
    var img = item.querySelector('img'), cap = item.querySelector('figcaption');
    if (!img || !lightbox) return;
    lbImg.src = img.src; lbImg.alt = img.alt;
    lbCap.textContent = cap ? cap.textContent : img.alt;
    lightbox.hidden = false; document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true; lbImg.src = ''; document.body.style.overflow = '';
  }
  document.querySelectorAll('.design-item').forEach(function (item) {
    item.addEventListener('click', function () { openLightbox(item); });
    item.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(item); } });
  });
  var lbClose = document.getElementById('lightbox-close');
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
})();
