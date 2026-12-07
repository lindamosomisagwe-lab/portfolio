(function () {
  'use strict';

  // Dormant by default. Only activate with ?feedback=1 or #feedback.
  var params = new URLSearchParams(window.location.search || '');
  var hash = window.location.hash || '';
  var active = params.get('feedback') === '1' || hash === '#feedback';
  if (!active) { return; }

  var STORAGE_KEY = 'portfolio-feedback-notes';
  var notes = loadNotes();
  var currentTarget = null;
  var outlined = null;
  var hoverLabel = null;

  // ---------- helpers ----------

  function loadNotes() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) { return []; }
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) { return []; }
  }

  function saveNotes() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes)); } catch (e) { /* storage unavailable, notes stay in memory */ }
  }

  function snippet(el, max) {
    var text = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    if (text.length > max) { text = text.slice(0, max).trim() + '...'; }
    return text;
  }

  function sectionOf(el) {
    var sec = el.closest ? el.closest('section') : null;
    if (!sec) { return 'page'; }
    return sec.id || sec.getAttribute('aria-label') || 'section';
  }

  function describeEl(el) {
    var tag = (el.tagName || 'element').toLowerCase();
    var cls = (el.className && typeof el.className === 'string') ? el.className.trim().split(/\s+/).join('.') : '';
    return tag + (cls ? '.' + cls : '');
  }

  // Simple human-readable, greppable selector: tag + id / first class + nth-of-type, up to 4 levels.
  function buildSelector(el) {
    var parts = [];
    var node = el;
    while (node && node.nodeType === 1 && parts.length < 4) {
      var tag = node.tagName.toLowerCase();
      var part = tag;
      if (node.id) {
        part = tag + '#' + node.id;
        parts.unshift(part);
        break;
      }
      var cls = (node.className && typeof node.className === 'string') ? node.className.trim().split(/\s+/)[0] : '';
      if (cls) { part = tag + '.' + cls; }
      var parent = node.parentElement;
      if (parent) {
        var siblings = Array.prototype.filter.call(parent.children, function (c) { return c.tagName === node.tagName; });
        if (siblings.length > 1) {
          part += ':nth-of-type(' + (siblings.indexOf(node) + 1) + ')';
        }
      }
      parts.unshift(part);
      node = parent;
      if (node === document.body) { break; }
    }
    return parts.join(' > ');
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ---------- UI: toolbar ----------

  var toolbar = document.createElement('div');
  toolbar.className = 'fb-toolbar';
  toolbar.setAttribute('role', 'region');
  toolbar.setAttribute('aria-label', 'Feedback mode');
  toolbar.innerHTML =
    '<strong>Feedback mode ON</strong>' +
    '<span class="fb-hint">Click any element to leave a note</span>' +
    '<span class="fb-count" id="fbCount">0 notes</span>' +
    '<button type="button" id="fbCopy">Copy all feedback</button>' +
    '<button type="button" class="fb-ghost" id="fbClear">Clear</button>' +
    '<button type="button" class="fb-ghost" id="fbDone">Done / Exit</button>' +
    '<span class="fb-copied" id="fbCopied" hidden>Copied</span>';
  document.body.appendChild(toolbar);

  // ---------- UI: note panel ----------

  var panel = document.createElement('div');
  panel.className = 'fb-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Leave a note');
  panel.innerHTML =
    '<h2>Leave a note</h2>' +
    '<div class="fb-target" id="fbTarget"></div>' +
    '<label for="fbNote">Your note</label>' +
    '<textarea id="fbNote" placeholder="What should change here?"></textarea>' +
    '<div class="fb-row">' +
    '<button type="button" id="fbSave">Save note</button>' +
    '<button type="button" class="fb-ghost" id="fbCancel">Cancel</button>' +
    '</div>' +
    '<p id="fbSavedMsg" hidden>Note saved.</p>' +
    '<h2 style="margin-top:16px">Saved notes</h2>' +
    '<ul class="fb-notes" id="fbList"></ul>' +
    '<textarea class="fb-copybox" id="fbCopyBox" readonly hidden aria-label="Feedback markdown, copy manually if needed"></textarea>';
  document.body.appendChild(panel);

  var countEl = toolbar.querySelector('#fbCount');
  var copiedEl = toolbar.querySelector('#fbCopied');
  var targetEl = panel.querySelector('#fbTarget');
  var noteInput = panel.querySelector('#fbNote');
  var listEl = panel.querySelector('#fbList');
  var copyBox = panel.querySelector('#fbCopyBox');
  var savedMsg = panel.querySelector('#fbSavedMsg');

  function isFeedbackUi(el) {
    return !!(el && el.closest && el.closest('.fb-toolbar, .fb-panel, .fb-hover-label'));
  }

  function updateCount() {
    countEl.textContent = notes.length + (notes.length === 1 ? ' note' : ' notes');
  }

  function renderList() {
    updateCount();
    if (!notes.length) {
      listEl.innerHTML = '<li>No notes yet. Click an element on the page to add one.</li>';
      return;
    }
    listEl.innerHTML = notes.map(function (n, i) {
      return '<li><strong>#' + (i + 1) + ' ' + escapeHtml(n.section) + '</strong><br>' +
        '<code>' + escapeHtml(n.selector) + '</code><br>' +
        '<span>' + escapeHtml(n.textSnippet) + '</span><br>' +
        '<span class="fb-note-text">' + escapeHtml(n.note) + '</span><br>' +
        '<button type="button" data-fb-delete="' + i + '">Delete</button></li>';
    }).join('');
  }

  function openPanel(el) {
    currentTarget = el;
    var rect = el.getBoundingClientRect();
    targetEl.innerHTML =
      '<strong>' + escapeHtml(sectionOf(el)) + '</strong> - ' + escapeHtml(describeEl(el)) + '<br>' +
      '<code>' + escapeHtml(buildSelector(el)) + '</code><br>' +
      '<span>' + escapeHtml(snippet(el, 80) || '(no visible text)') + '</span><br>' +
      '<span>Position: x ' + Math.round(rect.left + window.scrollX) + ', y ' + Math.round(rect.top + window.scrollY) +
      ', viewport ' + window.innerWidth + ' x ' + window.innerHeight + '</span>';
    noteInput.value = '';
    savedMsg.hidden = true;
    copyBox.hidden = true;
    panel.hidden = false;
    renderList();
    noteInput.focus();
  }

  function closePanel() {
    panel.hidden = true;
    currentTarget = null;
    clearOutline();
  }

  // ---------- hover outline ----------

  function clearOutline() {
    if (outlined) { outlined.classList.remove('fb-outline'); outlined = null; }
    if (hoverLabel) { hoverLabel.remove(); hoverLabel = null; }
  }

  document.addEventListener('mouseover', function (e) {
    if (panel.hidden === false) { return; }
    var t = e.target;
    if (!t || t.nodeType !== 1 || isFeedbackUi(t)) { clearOutline(); return; }
    if (t === document.body || t === document.documentElement) { clearOutline(); return; }
    if (outlined === t) { return; }
    clearOutline();
    outlined = t;
    t.classList.add('fb-outline');
    hoverLabel = document.createElement('div');
    hoverLabel.className = 'fb-hover-label';
    hoverLabel.textContent = describeEl(t) + ' - ' + sectionOf(t);
    document.body.appendChild(hoverLabel);
    var x = Math.min(e.clientX + 12, window.innerWidth - 180);
    var y = Math.max(e.clientY - 34, 8);
    hoverLabel.style.left = x + 'px';
    hoverLabel.style.top = y + 'px';
  }, true);

  document.addEventListener('mouseout', function (e) {
    if (outlined && e.relatedTarget !== outlined) { clearOutline(); }
  }, true);

  // ---------- click to annotate: capture phase, block normal actions ----------

  document.addEventListener('click', function (e) {
    if (isFeedbackUi(e.target)) { return; }
    if (panel.hidden === false) {
      // Panel open: only the panel / toolbar may be used. Ignore page clicks.
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    var t = e.target;
    if (!t || t.nodeType !== 1) { return; }
    e.preventDefault();
    e.stopPropagation();
    openPanel(t);
  }, true);

  // ---------- panel actions ----------

  panel.querySelector('#fbSave').addEventListener('click', function () {
    if (!currentTarget) { return; }
    var text = noteInput.value.trim();
    if (!text) {
      noteInput.focus();
      return;
    }
    var rect = currentTarget.getBoundingClientRect();
    notes.push({
      number: notes.length + 1,
      section: sectionOf(currentTarget),
      tag: describeEl(currentTarget),
      selector: buildSelector(currentTarget),
      textSnippet: snippet(currentTarget, 120),
      position: {
        x: Math.round(rect.left + window.scrollX),
        y: Math.round(rect.top + window.scrollY),
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight
      },
      note: text,
      url: window.location.href,
      savedAt: new Date().toISOString()
    });
    saveNotes();
    savedMsg.hidden = false;
    noteInput.value = '';
    renderList();
  });

  panel.querySelector('#fbCancel').addEventListener('click', closePanel);

  listEl.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-fb-delete]') : null;
    if (!btn) { return; }
    var idx = parseInt(btn.getAttribute('data-fb-delete'), 10);
    if (!isNaN(idx)) {
      notes.splice(idx, 1);
      saveNotes();
      renderList();
    }
  });

  // ---------- toolbar actions ----------

  function buildMarkdown() {
    var lines = [];
    lines.push('# Portfolio feedback - ' + new Date().toISOString().slice(0, 10));
    lines.push('');
    lines.push('Page: ' + window.location.href.split('?')[0].split('#')[0]);
    lines.push('Notes: ' + notes.length);
    lines.push('');
    notes.forEach(function (n, i) {
      lines.push('## Note ' + (i + 1));
      lines.push('- Section: ' + n.section);
      lines.push('- Element: ' + n.tag);
      lines.push('- Selector: `' + n.selector + '`');
      lines.push('- Text: "' + n.textSnippet + '"');
      lines.push('- Position: x ' + n.position.x + ', y ' + n.position.y + ', viewport ' + n.position.viewportWidth + ' x ' + n.position.viewportHeight);
      lines.push('- Note: ' + n.note);
      lines.push('');
    });
    if (!notes.length) { lines.push('No notes yet.'); }
    return lines.join('\n');
  }

  toolbar.querySelector('#fbCopy').addEventListener('click', function () {
    var md = buildMarkdown();
    panel.hidden = false;
    copyBox.hidden = true;
    copiedEl.hidden = true;
    function showFallback() {
      copyBox.value = md;
      copyBox.hidden = false;
      copyBox.focus();
      copyBox.select();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(md).then(function () {
        copiedEl.hidden = false;
        setTimeout(function () { copiedEl.hidden = true; }, 2500);
      }, showFallback);
    } else {
      showFallback();
    }
    renderList();
  });

  toolbar.querySelector('#fbClear').addEventListener('click', function () {
    notes = [];
    saveNotes();
    renderList();
  });

  toolbar.querySelector('#fbDone').addEventListener('click', function () {
    var url = new URL(window.location.href);
    url.searchParams.delete('feedback');
    url.hash = '';
    window.location.href = url.toString();
  });

  // Show the saved list on load so Linda can review / copy without clicking first.
  renderList();
})();
