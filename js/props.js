(function () {
  'use strict';

  var root;
  var inner;
  var doneCb = null;
  var closing = false;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function applyFx(fx) {
    if (!fx) return;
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
      if (!isRead(m.id)) {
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

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
  }

  function open(spec, done) {
    root = document.getElementById('prop');
    inner = document.getElementById('prop-inner');
    inner.innerHTML = '';
    closing = false;
    doneCb = done;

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
      if (cb) cb();
    }, reduce ? 0 : 560);
  }

  window.Props = { open: open, close: close };
})();
