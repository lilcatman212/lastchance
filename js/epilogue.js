(function () {
  'use strict';

  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function btn(label, onClick, cls) {
    var b = h('button', cls || 'btn', label);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  function config() {
    var m = window.GAME && window.GAME.meta;
    return m && m.epilogue ? m : null;
  }

  function list(items) {
    var ul = h('ul', 'epi-list');
    items.forEach(function (t) { ul.appendChild(h('li', null, t)); });
    return ul;
  }

  // The solution stays behind two taps and is rendered only for the person who opens it.
  function show(d, opts) {
    var meta = config();
    if (!meta || !d || !d.ending) { if (opts && opts.onTitle) opts.onTitle(); return; }
    var end = (meta.endings || {})[d.ending];
    var evidence = meta.epilogue.evidence(d);

    var overlay = h('div', 'score-overlay epi-overlay');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Epilogue');
    var card = h('div', 'score-card epi-card');

    var head = h('div', 'epi-head');
    head.appendChild(h('span', 'epi-brand', meta.title));
    head.appendChild(h('span', 'epi-badge', 'Epilogue'));
    card.appendChild(head);
    card.appendChild(h('h2', 'epi-title', (end && end.text) || 'The case is closed'));
    card.appendChild(h('p', 'epi-sub', 'Your table has reached an ending.'));

    card.appendChild(h('h3', 'epi-h', 'Evidence your table uncovered'));
    if (evidence.length) {
      var ul = h('ul', 'epi-evidence');
      evidence.forEach(function (e) { ul.appendChild(h('li', null, e.title)); });
      card.appendChild(ul);
    } else card.appendChild(h('p', 'epi-sub', 'Your table found no clear evidence.'));

    var box = h('section', 'epi-lock');
    card.appendChild(box);

    function lockedView() {
      box.innerHTML = '';
      box.appendChild(h('h3', null, 'What really happened'));
      box.appendChild(h('p', null, 'This reveals the solution and leads your table missed.'));
      box.appendChild(btn('Reveal the full story', warnView, 'btn epi-reveal'));
    }

    function warnView() {
      box.innerHTML = '';
      var w = h('p', 'epi-warn', 'Spoilers ahead. This shows the full solution and everything your table missed. Only you will see it on your device.');
      w.setAttribute('role', 'alert');
      box.appendChild(w);
      var row = h('div', 'epi-row');
      row.appendChild(btn('Not yet', lockedView, 'btn'));
      var go = btn('Show me', revealView, 'btn epi-reveal');
      row.appendChild(go);
      box.appendChild(row);
      go.focus();
    }

    function revealView() {
      var r = meta.epilogue.reveal(d);
      box.innerHTML = '';
      box.classList.add('open');
      box.appendChild(h('h3', null, 'What happened at your table'));
      box.appendChild(list(r.branch));
      box.appendChild(h('h3', null, 'The wider mystery'));
      box.appendChild(list(r.truth));
      if (r.leads.length || r.clues.length) {
        box.appendChild(h('h3', null, 'What your table missed'));
        if (r.leads.length) box.appendChild(list(r.leads));
        if (r.clues.length) box.appendChild(list(r.clues));
      }
      box.appendChild(btn('Hide the solution', lockedView, 'btn'));
    }

    lockedView();

    var back = btn('Return to title', function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (opts && opts.onTitle) opts.onTitle();
    }, 'epi-title-link');
    card.appendChild(back);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    back.scrollIntoView({ block: 'nearest' });
  }

  window.Epilogue = {
    available: function () { return !!config(); },
    show: show,
    // Stories without an epilogue skip straight to `done`.
    after: function (d, done) {
      if (config() && d && d.ending) show(d, { onTitle: done }); else if (done) done();
    }
  };
})();
