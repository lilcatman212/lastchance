(function () {
  'use strict';

  var root;
  var inner;
  var doneCb = null;
  var closing = false;
  var readOnly = false;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // Looking again from the journal never records clues a second time.
  function applyFx(fx) {
    if (!fx || readOnly) return;
    State.apply(fx);
    State.save();
  }

  /* Shared mail reader: a message list that opens into a message view and back. */
  function mailReader(spec, kind) {
    var wrap = el('div', 'mail mail-' + kind);
    var list = el('div', 'mail-list');
    var view = el('div', 'mail-view hidden');
    wrap.appendChild(list);
    wrap.appendChild(view);

    function isRead(id) { return State.data.read.indexOf(id) !== -1; }

    function showList() {
      view.classList.add('hidden');
      list.classList.remove('hidden');
    }

    function showMessage(m, row) {
      if (!isRead(m.id) && !readOnly) {
        State.data.read.push(m.id);
        applyFx(m.effects);
        row.classList.add('read');
      }
      view.innerHTML = '';
      var head = el('div', 'mail-head');
      head.appendChild(el('div', '', (m.dir === 'OUT' ? '' : 'From: ') + m.who));
      if (m.subject) head.appendChild(el('div', 'mail-subj', m.subject));
      head.appendChild(el('div', 'mail-time', m.time));
      view.appendChild(head);
      var body = el('div', 'mail-text');
      m.body.forEach(function (p) { body.appendChild(el('p', '', p)); });
      view.appendChild(body);
      var back = el('button', 'mail-back', 'Back');
      back.type = 'button';
      back.addEventListener('click', showList);
      view.appendChild(back);
      list.classList.add('hidden');
      view.classList.remove('hidden');
      back.focus();
    }

    spec.messages.forEach(function (m) {
      var row = el('button', 'mail-row' + (isRead(m.id) ? ' read' : ''));
      row.type = 'button';
      row.appendChild(el('span', 'mail-dir', m.dir));
      var main = el('span', 'mail-main');
      main.appendChild(el('span', 'mail-from', m.who));
      if (m.subject) main.appendChild(el('span', 'mail-preview', m.subject));
      else main.appendChild(el('span', 'mail-preview', m.body[0].slice(0, 40) + (m.body[0].length > 40 ? '...' : '')));
      row.appendChild(main);
      row.appendChild(el('span', 'mail-when', m.time));
      row.addEventListener('click', function () { showMessage(m, row); });
      list.appendChild(row);
    });

    return wrap;
  }

  var BUILD = {};

  BUILD.blackberry = function (spec, host) {
    var dev = el('div', 'bb');
    dev.appendChild(el('div', 'bb-brand', 'BlackBerry'));
    var screen = el('div', 'bb-screen');
    var status = el('div', 'bb-status');
    status.appendChild(el('span', '', 'Messages'));
    status.appendChild(el('span', '', 'T-Mobile  ||||'));
    screen.appendChild(status);
    screen.appendChild(mailReader(spec, 'bb'));
    dev.appendChild(screen);
    var keys = el('div', 'bb-keys');
    for (var i = 0; i < 20; i++) keys.appendChild(el('span', 'bb-key'));
    dev.appendChild(keys);
    dev.appendChild(el('div', 'bb-ball'));
    host.appendChild(dev);
  };

  BUILD.computer = function (spec, host) {
    var pc = el('div', 'pc');
    var screen = el('div', 'pc-screen');
    screen.appendChild(el('div', 'pc-title', 'Inbox - Mail'));
    screen.appendChild(mailReader(spec, 'pc'));
    pc.appendChild(screen);
    pc.appendChild(el('div', 'pc-chin', ''));
    host.appendChild(pc);
    host.appendChild(el('div', 'pc-stand'));
  };

  BUILD.case = function (spec, host) {
    applyFx(spec.effects);
    var wrap = el('div', 'art');
    var slots = '';
    for (var row = 0; row < 2; row++) {
      for (var col = 0; col < 15; col++) {
        var x = 52 + col * 21.5;
        var y = 184 + row * 14;
        var missing = (row === 0 && col === 5) || (row === 1 && col === 10);
        slots += '<rect x="' + x + '" y="' + y + '" width="17" height="7" rx="1.5" fill="' + (missing ? '#0b1214' : '#aebcbc') +
          '" stroke="' + (missing ? '#243033' : '#6d7b7b') + '" stroke-width="0.8"/>';
        if (!missing) slots += '<line x1="' + (x + 17) + '" y1="' + (y + 3.5) + '" x2="' + (x + 20) + '" y2="' + (y + 3.5) + '" stroke="#8a9898" stroke-width="0.8"/>';
      }
    }
    wrap.innerHTML =
      '<svg viewBox="0 0 440 300" role="img" aria-label="An open black zip case holding a boxed supply of syringes with a pharmacy label">' +
      '<rect x="8" y="8" width="424" height="284" rx="20" fill="#0f1113" stroke="#2f3338" stroke-width="2"/>' +
      '<path d="M24 26 H416" stroke="#3a3f45" stroke-width="3" stroke-dasharray="3 4"/>' +
      '<rect x="30" y="48" width="380" height="190" rx="6" fill="#c9c3b0" stroke="#8d8774"/>' +
      '<rect x="44" y="60" width="210" height="104" fill="#f0ede2" stroke="#b8b3a2"/>' +
      '<g font-family="Courier New, monospace" font-size="10" fill="#222">' +
      '<text x="52" y="76" font-weight="bold">NORTH AVE PHARMACY</text>' +
      '<text x="52" y="90">Rx 4471920         30 CT</text>' +
      '<text x="52" y="104">INSULIN SYRINGES 0.5 mL</text>' +
      '<text x="52" y="118">PT: REBECCA</text>' +
      '<text x="52" y="134" font-weight="bold">DISPENSED: 11/25/2006</text>' +
      '<text x="52" y="148" font-weight="bold">BEGIN USE: 11/27/2006</text>' +
      '<text x="52" y="160" font-size="8">Use once daily. Discard after use.</text>' +
      '</g>' +
      '<g transform="rotate(-5 330 100)"><rect x="276" y="62" width="104" height="70" fill="#d9b866"/>' +
      '<g font-family="Brush Script MT, Segoe Script, cursive" font-size="15" fill="#3a2a10">' +
      '<text x="284" y="86">old box</text><text x="284" y="106">finished</text><text x="284" y="126">11/26 7:30am</text></g></g>' +
      '<rect x="44" y="174" width="352" height="40" rx="4" fill="#6f8383" opacity="0.28" stroke="#6f8383"/>' +
      slots +
      '</svg>';
    host.appendChild(wrap);
  };

  BUILD.shoe = function (spec, host) {
    var wrap = el('div', 'art art-shoe');
    wrap.innerHTML =
      '<svg viewBox="0 0 440 260" role="img" aria-label="A white nurse\'s shoe held under a desk lamp">' +
      '<rect x="8" y="8" width="424" height="244" rx="10" fill="#0f1113" stroke="#2f3338" stroke-width="2"/>' +
      '<polygon points="206,8 234,8 400,252 40,252" fill="#e8b860" opacity="0.10"/>' +
      '<rect x="190" y="8" width="60" height="14" fill="#2a2d31"/>' +
      '<path d="M56 190 Q56 214 88 214 L340 214 Q386 214 386 188 L386 176 L56 176 Z" fill="#dcd8cb" stroke="#a9a595"/>' +
      '<path d="M66 176 L66 118 Q66 98 92 96 L176 92 Q206 88 228 108 L332 138 Q386 150 386 176 Z" fill="#f4f2ea" stroke="#bdb9aa"/>' +
      '<g stroke="#a9a595" stroke-width="2" fill="none"><path d="M150 110 l18 -8"/><path d="M168 122 l18 -8"/><path d="M186 134 l18 -8"/><path d="M204 146 l18 -8"/></g>' +
      '<ellipse cx="340" cy="168" rx="38" ry="14" fill="#cfcabb" opacity="0.5"/>' +
      '<path d="M300 186 l24 2 M110 160 l30 -3 M262 152 l16 4" stroke="#b3ae9d" stroke-width="1.5" fill="none"/>' +
      '<circle id="speck" cx="364" cy="164" r="2.6" fill="#6a2a1c"/>' +
      '<circle id="speck-hit" cx="364" cy="164" r="16" fill="transparent" style="cursor:pointer" tabindex="0" role="button" aria-label="Examine the dark spot on the toe"/>' +
      '</svg>';
    host.appendChild(wrap);

    var thought = el('div', 'prop-thought', 'Under the lamp, something on the toe catches the light.');
    thought.setAttribute('aria-live', 'polite');
    host.appendChild(thought);

    var revealed = false;
    function reveal() {
      if (revealed) return;
      revealed = true;
      var s = wrap.querySelector('#speck');
      s.setAttribute('r', '5');
      applyFx(spec.reveal.effects);
      thought.innerHTML = '';
      spec.reveal.thought.forEach(function (line) {
        if (Conditions.check(line.if)) thought.appendChild(el('p', '', line.t));
      });
    }
    var hit = wrap.querySelector('#speck-hit');
    hit.addEventListener('click', reveal);
    hit.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } });
  };

  /* ---------- Evidence: items the player studies and draws their own conclusions from ---------- */

  // Each item is recorded once, the first time the lead looks, so a second look changes nothing.
  function seenOnce(id) {
    if (readOnly || !id) return true;
    var read = State.data.read = State.data.read || [];
    if (read.indexOf(id) !== -1) return false;
    read.push(id);
    return true;
  }

  function img(src, alt, cls) {
    var i = el('img', cls || '');
    i.src = src;
    i.alt = alt || '';
    i.draggable = false;
    return i;
  }

  function photoGrid(items, cls) {
    var grid = el('div', 'photo-grid ' + (cls || ''));
    items.forEach(function (p, n) {
      var fig = el('button', 'photo');
      fig.type = 'button';
      fig.style.setProperty('--tilt', ((n % 3) - 1) * 1.4 + 'deg');
      fig.appendChild(img(p.src, p.alt));
      if (p.caption) fig.appendChild(el('span', 'photo-cap', p.caption));
      fig.addEventListener('click', function () {
        if (seenOnce(p.id)) applyFx(p.effects);
        grid.classList.toggle('zoomed', !fig.classList.contains('big'));
        Array.prototype.forEach.call(grid.children, function (c) { c.classList.remove('big'); });
        if (grid.classList.contains('zoomed')) fig.classList.add('big');
      });
      grid.appendChild(fig);
    });
    return grid;
  }

  var EVIDENCE = {};

  // Handwriting drawn in code so the words stay readable; a backhand slant and smear are part of the paper itself.
  EVIDENCE.document = function (ev, host) {
    var wrap = el('div', 'doc-wrap');
    var paper = el('div', 'doc doc-' + ev.paper);
    if (ev.paper === 'card') {
      var cover = el('div', 'doc-cover');
      cover.innerHTML = '<svg viewBox="0 0 200 150" aria-hidden="true"><g stroke="#1a1612" stroke-width="2">' +
        '<ellipse cx="55" cy="52" rx="22" ry="28" fill="#c0553b"/><ellipse cx="100" cy="40" rx="22" ry="28" fill="#e3c27d"/>' +
        '<ellipse cx="145" cy="54" rx="22" ry="28" fill="#5d8f87"/>' +
        '<path d="M55 80 C60 110 90 120 100 140 M100 68 C98 100 110 118 100 140 M145 82 C140 110 112 120 100 140" fill="none"/></g></svg>' +
        '<p class="doc-print">Happy Birthday</p>';
      var inside = el('div', 'doc-inside hidden');
      (ev.lines || []).forEach(function (t, i, all) {
        var p = el('p', 'doc-hand', t);
        if (i === all.length - 1) p.classList.add('smear');
        inside.appendChild(p);
      });
      var flip = el('button', 'btn doc-flip', 'Open the card');
      flip.type = 'button';
      flip.addEventListener('click', function () {
        var open = inside.classList.toggle('hidden');
        cover.classList.toggle('hidden', !open);
        flip.textContent = open ? 'Open the card' : 'Close the card';
      });
      paper.appendChild(cover);
      paper.appendChild(inside);
      wrap.appendChild(paper);
      wrap.appendChild(flip);
    } else {
      (ev.lines || []).forEach(function (t) { paper.appendChild(el('p', 'doc-hand', t)); });
      var s = el('div', 'doc-drag');
      s.innerHTML = '<svg viewBox="0 0 120 220" aria-hidden="true"><path d="M80 36 C58 2 20 26 34 56 C44 80 90 78 88 112 C86 132 62 140 54 132 L62 300" fill="none" stroke="#1d2a4d" stroke-width="5" stroke-linecap="round"/></svg>';
      paper.appendChild(s);
      wrap.appendChild(paper);
    }
    host.appendChild(wrap);
  };

  EVIDENCE.photos = function (ev, host) {
    host.appendChild(photoGrid(ev.items || [], 'photo-shelf'));
  };

  var PHONE_ICONS = {
    messages: '<path d="M3 6h18v12H3zM3 6l9 7 9-7"/>',
    calls: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    contacts: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    photos: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4m6-4v4"/>',
    notes: '<path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h4"/>'
  };

  function appIcon(id) {
    var w = el('span', 'bb-ico');
    w.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (PHONE_ICONS[id] || '') + '</svg>';
    return w;
  }

  // A whole phone to click through: every app is real, and nothing says which parts matter.
  EVIDENCE.phone = function (ev, host) {
    var dev = el('div', 'bb');
    dev.appendChild(el('div', 'bb-brand', 'BlackBerry'));
    var screen = el('div', 'bb-screen');
    var status = el('div', 'bb-status');
    var title = el('span', '', 'Home');
    var home = el('button', 'bb-home', 'Home');
    home.type = 'button';
    status.appendChild(title);
    status.appendChild(home);
    screen.appendChild(status);
    var body = el('div', 'bb-body');
    screen.appendChild(body);
    dev.appendChild(screen);
    var keys = el('div', 'bb-keys');
    for (var i = 0; i < 20; i++) keys.appendChild(el('span', 'bb-key'));
    dev.appendChild(keys);
    dev.appendChild(el('div', 'bb-ball'));
    host.appendChild(dev);

    function once(item) { if (seenOnce(item.id)) applyFx(item.effects); }

    function row(main, sub, onClick) {
      var r = el('button', 'app-row');
      r.type = 'button';
      r.appendChild(el('span', 'app-main', main));
      if (sub) r.appendChild(el('span', 'app-sub', sub));
      if (onClick) r.addEventListener('click', onClick); else r.disabled = true;
      return r;
    }

    var APPS = {
      messages: function (app, out) { out.appendChild(mailReader({ messages: app.messages }, 'bb')); },
      calls: function (app, out) {
        if (!app.entries || !app.entries.length) { out.appendChild(el('p', 'app-empty', app.empty || 'No calls.')); return; }
        app.entries.forEach(function (c) { out.appendChild(row(c.who, c.when + (c.note ? ' \u00b7 ' + c.note : ''), function () { once(c); })); });
      },
      contacts: function (app, out) {
        var detail = el('div', 'app-detail hidden');
        var list = el('div', 'app-list');
        app.people.forEach(function (p) {
          list.appendChild(row(p.name, p.group || '', function () {
            once(p);
            detail.innerHTML = '';
            detail.appendChild(el('h4', '', p.name));
            (p.lines || []).forEach(function (t) { detail.appendChild(el('p', '', t)); });
            var back = el('button', 'mail-back', 'Back');
            back.type = 'button';
            back.addEventListener('click', function () { detail.classList.add('hidden'); list.classList.remove('hidden'); });
            detail.appendChild(back);
            list.classList.add('hidden');
            detail.classList.remove('hidden');
          }));
        });
        out.appendChild(list);
        out.appendChild(detail);
      },
      photos: function (app, out) { out.appendChild(photoGrid(app.items || [], 'photo-phone')); },
      calendar: function (app, out) {
        (app.days || []).forEach(function (d) {
          out.appendChild(el('h4', 'app-day', d.when));
          d.items.forEach(function (it) { out.appendChild(row(it.what, it.time, function () { once(it); })); });
        });
      },
      notes: function (app, out) {
        var detail = el('div', 'app-detail hidden');
        var list = el('div', 'app-list');
        app.notes.forEach(function (n) {
          list.appendChild(row(n.title, '', function () {
            once(n);
            detail.innerHTML = '';
            detail.appendChild(el('h4', '', n.title));
            n.body.forEach(function (t) { detail.appendChild(el('p', '', t)); });
            var back = el('button', 'mail-back', 'Back');
            back.type = 'button';
            back.addEventListener('click', function () { detail.classList.add('hidden'); list.classList.remove('hidden'); });
            detail.appendChild(back);
            list.classList.add('hidden');
            detail.classList.remove('hidden');
          }));
        });
        out.appendChild(list);
        out.appendChild(detail);
      }
    };

    function showHome() {
      title.textContent = 'Home';
      home.classList.add('hidden');
      body.innerHTML = '';
      var grid = el('div', 'bb-apps');
      ev.apps.forEach(function (app) {
        var b = el('button', 'bb-app');
        b.type = 'button';
        b.appendChild(appIcon(app.kind));
        b.appendChild(el('span', '', app.name));
        b.addEventListener('click', function () { showApp(app); });
        grid.appendChild(b);
      });
      body.appendChild(grid);
    }

    function showApp(app) {
      title.textContent = app.name;
      home.classList.remove('hidden');
      body.innerHTML = '';
      var pane = el('div', 'bb-pane');
      APPS[app.kind](app, pane);
      body.appendChild(pane);
    }

    home.addEventListener('click', showHome);
    showHome();
  };

  BUILD.evidence = function (spec, host) {
    var ev = (window.GAME.evidence || {})[spec.ref];
    if (!ev) return;
    if (!readOnly) {
      applyFx({ evidence: [spec.ref] });
      applyFx(ev.effects);
    }
    EVIDENCE[ev.kind](ev, host);
  };

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
  }

  function titleOf(spec) {
    var ev = spec.type === 'evidence' && (window.GAME.evidence || {})[spec.ref];
    return ev ? ev.label : '';
  }

  // opts.readOnly: look at an item again without recording anything.
  function open(spec, done, opts) {
    root = document.getElementById('prop');
    inner = document.getElementById('prop-inner');
    inner.innerHTML = '';
    closing = false;
    doneCb = done;
    readOnly = !!(opts && opts.readOnly);

    var bar = el('div', 'prop-bar');
    bar.appendChild(el('span', 'prop-title', titleOf(spec)));
    var x = el('button', 'btn prop-x', spec.closeLabel || 'Close');
    x.type = 'button';
    x.addEventListener('click', function () { close(); });
    bar.appendChild(x);
    inner.appendChild(bar);

    BUILD[spec.type](spec, inner);

    var btn = el('button', 'btn prop-close', spec.closeLabel || 'Close');
    btn.type = 'button';
    btn.addEventListener('click', close);
    inner.appendChild(btn);

    root.classList.remove('hidden');
    root.setAttribute('aria-hidden', 'false');
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        root.classList.add('open');
        btn.focus({ preventScroll: true });
      });
    });
  }

  function close() {
    if (closing || !root) return;
    closing = true;
    root.classList.remove('open');
    document.removeEventListener('keydown', onKey);
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function () {
      root.classList.add('hidden');
      root.setAttribute('aria-hidden', 'true');
      inner.innerHTML = '';
      var cb = doneCb;
      doneCb = null;
      closing = false;
      readOnly = false;
      if (cb) cb();
    }, reduce ? 0 : 560);
  }

  window.Props = { open: open, close: close };
})();
