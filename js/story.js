(function () {
  'use strict';

  var PREF = 'lastshift.story';
  var RESET = { scenes: {}, characters: {}, clues: {}, evidence: {}, cards: {}, choiceLines: {}, config: null, art: null, roles: null, meta: null };
  var manifest = null;
  var current = null;
  var queue = Promise.resolve();

  function entry(id) {
    return manifest.stories.filter(function (s) { return s.id === id; })[0];
  }

  function inject(src) {
    return new Promise(function (resolve, reject) {
      var el = document.createElement('script');
      el.src = src;
      el.async = false;
      el.onload = function () { el.remove(); resolve(); };
      el.onerror = function () { el.remove(); reject(new Error('Could not load ' + src)); };
      document.head.appendChild(el);
    });
  }

  // Home-screen name and web manifest follow the chosen story.
  function applyAppMeta(e) {
    var title = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (title && e.title) title.setAttribute('content', e.title);
    var link = document.querySelector('link[rel="manifest"]');
    if (link && e.webmanifest) link.setAttribute('href', e.webmanifest);
  }

  function loadNow(id) {
    var e = entry(id);
    if (!e) return Promise.reject(new Error('Unknown story: ' + id));
    if (current === id) return Promise.resolve();
    Object.keys(RESET).forEach(function (k) {
      var v = RESET[k];
      window.GAME[k] = v === null ? undefined : {};
    });
    var files = e.files.map(function (f) { return e.dir + '/' + f + '.js'; })
      .concat(e.scenes.map(function (s) { return e.dir + '/scenes/' + s + '.js'; }));
    return files.reduce(function (p, src) { return p.then(function () { return inject(src); }); }, Promise.resolve()).then(function () {
      current = id;
      State.setStory(id);
      if (window.GAME.meta) document.title = window.GAME.meta.title;
      applyAppMeta(e);
    });
  }

  var Story = {
    boot: function () {
      return fetch('stories/manifest.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (m) {
        manifest = m;
        return Story.load(Story.preferred());
      });
    },

    list: function () { return manifest ? manifest.stories : []; },

    current: function () { return current; },

    preferred: function () {
      var id = null;
      try { id = localStorage.getItem(PREF); } catch (e) { /* ignore */ }
      return id && entry(id) ? id : manifest.default;
    },

    choose: function (id) {
      try { localStorage.setItem(PREF, id); } catch (e) { /* ignore */ }
      return Story.load(id);
    },

    // Loads run one at a time so a quick second request never interleaves scripts.
    load: function (id) {
      var run = queue.then(function () { return loadNow(id); });
      queue = run.catch(function () {});
      return run;
    },

    // Each mystery has its own content warning; Last Shift keeps its original key.
    acknowledged: function (id) {
      try { return localStorage.getItem(id === 'last-shift' ? 'lastshift.warned' : 'lastshift.warned.' + id) === '1'; } catch (e) { return false; }
    },

    acknowledge: function (id) {
      try { localStorage.setItem(id === 'last-shift' ? 'lastshift.warned' : 'lastshift.warned.' + id, '1'); } catch (e) { /* ignore */ }
    },

    asset: function (kind, name) {
      var meta = window.GAME.meta;
      var base = (meta && meta.assets && meta.assets[kind]) || ('assets/' + kind + '/');
      return base + name + '.png';
    }
  };

  window.Story = Story;
})();
