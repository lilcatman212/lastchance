(function () {
  'use strict';

  var dlg = null;
  var state = { tab: 'cast', who: null, room: null, you: null };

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

  function chars() { return window.GAME.characters || {}; }
  function label(id) { var c = chars()[id]; return c ? (c.who || c.role || '') : ''; }

  function mineOf(room, you) {
    return window.GAME.roles.filter(function (r) { return room.assignments[r.id] === you; });
  }

  function section(title, items) {
    var box = h('div', 'card-sec');
    box.appendChild(h('h4', null, title));
    if (Array.isArray(items)) {
      var ul = h('ul');
      items.forEach(function (t) { ul.appendChild(h('li', null, t)); });
      box.appendChild(ul);
    } else box.appendChild(h('p', null, items));
    return box;
  }

  function castPanel(panel) {
    if (state.who) {
      var c = chars()[state.who] || {};
      panel.appendChild(btn('\u2039 Back to cast', function () { state.who = null; paint(); }, 'cast-back'));
      panel.appendChild(h('h3', 'cast-name', (c.name || state.who) + (c.age ? ', ' + c.age : '')));
      panel.appendChild(h('p', 'cast-who', label(state.who)));
      if (c.intro || c.summary) panel.appendChild(h('p', null, c.intro || c.summary));
      return;
    }
    var list = h('ul', 'cast-list');
    window.GAME.roles.forEach(function (r) {
      var c = chars()[r.id] || {};
      var li = h('li');
      var b = h('button', 'cast-row');
      b.type = 'button';
      b.appendChild(h('span', 'cast-mono', (c.name || r.name || '?').replace(/[^A-Za-z]/g, '').slice(0, 1).toUpperCase()));
      var text = h('span', 'cast-text');
      text.appendChild(h('span', 'cast-name', r.name));
      text.appendChild(h('span', 'cast-who', label(r.id)));
      b.appendChild(text);
      b.appendChild(h('span', 'cast-chev', '\u203a'));
      b.addEventListener('click', function () { state.who = r.id; paint(); });
      li.appendChild(b);
      list.appendChild(li);
    });
    panel.appendChild(list);
  }

  function minePanel(panel) {
    var roles = mineOf(state.room, state.you);
    panel.appendChild(h('p', 'vote-sub', 'Only you can see this tab.'));
    roles.forEach(function (r) {
      var c = chars()[r.id] || {};
      var k = (window.GAME.cards || {})[r.id] || {};
      var card = h('article', 'role-card cast-mine');
      card.appendChild(h('h3', 'cast-name', r.name + (c.age ? ', ' + c.age : '')));
      card.appendChild(h('p', 'cast-who', k.title || c.role || ''));
      if (c.summary) card.appendChild(h('p', 'role-summary', c.summary));
      card.appendChild(section('Your first line', 'You have ' + r.lines + (r.lines === 1 ? ' line' : ' lines') + '. When it is your turn the Continue button lights up. Read your line aloud, in character, then tap Continue to pass the turn.'));
      if (k.personality) card.appendChild(section('Personality', k.personality));
      if (k.voice) card.appendChild(section('Voice', k.voice));
      if (k.wants) card.appendChild(section('Wants', k.wants));
      if (k.fears) card.appendChild(section('Fears', k.fears));
      if (k.ties) card.appendChild(section('Relationships', k.ties));
      if (k.tips) card.appendChild(section('Acting tips', k.tips));
      if (k.secret) {
        var s = section('Secret (only you can see this)', k.secret);
        s.classList.add('card-secret');
        card.appendChild(s);
      }
      panel.appendChild(card);
    });
  }

  function paint() {
    var roles = mineOf(state.room, state.you);
    if (state.tab === 'mine' && !roles.length) state.tab = 'cast';
    var scroll = dlg.scrollTop;
    dlg.innerHTML = '';
    dlg.appendChild(h('h2', null, 'Who\u2019s who'));
    var tabs = h('div', 'journal-tabs');
    tabs.setAttribute('role', 'tablist');
    [['cast', 'Cast']].concat(roles.length ? [['mine', roles.length > 1 ? 'My characters' : 'My character']] : []).forEach(function (t) {
      var b = h('button', 'journal-tab' + (state.tab === t[0] ? ' on' : ''), t[1]);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', state.tab === t[0] ? 'true' : 'false');
      b.addEventListener('click', function () { state.tab = t[0]; state.who = null; paint(); });
      tabs.appendChild(b);
    });
    dlg.appendChild(tabs);
    var panel = h('div', 'cast-panel');
    dlg.appendChild(panel);
    if (state.tab === 'mine') minePanel(panel); else castPanel(panel);
    var form = h('form');
    form.method = 'dialog';
    var close = h('button', 'btn sheet-close', 'Back to story');
    close.type = 'submit';
    form.appendChild(close);
    dlg.appendChild(form);
    dlg.scrollTop = scroll;
  }

  // Opens over whatever the player is doing; closing returns to the same place with nothing changed.
  function open(room, you, tab) {
    if (!dlg) {
      dlg = h('dialog', 'mp-sheet mp-cast');
      dlg.setAttribute('aria-label', 'Who\u2019s who');
      document.body.appendChild(dlg);
    }
    state.room = room;
    state.you = you;
    state.who = null;
    state.tab = tab === 'mine' && mineOf(room, you).length ? 'mine' : 'cast';
    paint();
    if (!dlg.open) dlg.showModal();
  }

  window.MPCast = { open: open, mineOf: mineOf };
})();
