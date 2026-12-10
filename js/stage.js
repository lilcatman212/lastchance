(function () {
  'use strict';

  var ART = function () { return window.GAME.art; };

  function speakerFor(sceneId) {
    var rules = ART().speakers;
    for (var i = 0; i < rules.length; i++) {
      if (rules[i][0].test(sceneId)) return rules[i][1];
    }
    return null;
  }

  function bgFor(place) {
    return ART().backdrops[place] || null;
  }

  function nameOf(id) {
    return ART().names[id] || id;
  }

  function hasPortrait(id) {
    return !!id && ART().portraits.indexOf(id) !== -1;
  }

  function meta() { return window.GAME.meta || {}; }

  // The character the second-person narration is about; stories with two leads can switch it mid-game.
  function lead() {
    var d = window.State && State.data;
    return (d && d.lead) || meta().protagonist || 'beth';
  }

  // Everyone but the protagonist and the narrator-read speakers can open a sentence or be named in an attribution.
  var rx = { story: null, attribution: null, nameStart: null };

  function patterns() {
    var m = meta();
    var cacheKey = m.id + ':' + lead();
    if (rx.story === cacheKey && rx.attribution) return rx;
    var skip = [lead()].concat(m.narratorSpeakers || []);
    var names = Object.keys(ART().names).filter(function (id) { return skip.indexOf(id) === -1; });
    var alt = names.map(function (n) { return n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') || '(?!)';
    rx.story = cacheKey;
    rx.attribution = new RegExp('^(?:(' + alt + ')\\s+(?:says|said|adds|asks|asked|whispers|mutters|replies|murmurs|tells you)|(you)\\s+(?:say|ask|whisper|tell\\b[^.]*?,)|(?:he|she)\\s+(?:says|said|adds|asks|asked|whispers|mutters|replies|murmurs))\\b', 'i');
    rx.nameStart = new RegExp('^(' + alt + ')\\b', 'i');
    return rx;
  }

  function lastSentence(text) {
    var parts = text.trim().split(/(?<=[.!?])\s+/);
    return parts[parts.length - 1] || '';
  }

  /*
   * Split paragraphs into beats: spoken lines become speech bubbles, everything else is narration.
   * Speaker comes from an explicit paragraph "who", a trailing attribution ("Tony says", "you say"),
   * the previous line in the same paragraph, a name or "You" starting the sentence before the quote,
   * or else the character on stage.
   */
  function beats(paras, who) {
    var out = [];
    paras.forEach(function (p) {
      var before = out.length;
      split(p);
      if (p.only && p.only.length) {
        for (var k = before; k < out.length; k++) {
          out[k].only = p.only;
          out[k].who = p.only[0];
        }
      }
    });
    return out;

    function split(p) {
      var text = p.t;
      var quotes = (text.match(/"/g) || []).length;
      if (!quotes || quotes % 2) { out.push({ type: 'narr', text: text }); return; }

      var parts = text.split('"').map(function (s, i) { return { speech: i % 2 === 1, text: s.trim() }; })
        .filter(function (s) { return s.text; });

      function attributionAfter(i) {
        var next = parts[i + 1];
        return next && !next.speech && /,$/.test(parts[i].text) ? next.text.match(patterns().attribution) : null;
      }

      var dialogue = parts.some(function (seg, i) {
        if (!seg.speech) return false;
        var words = seg.text.split(/\s+/).length;
        return words >= 3 || /[.?!\u2026]$/.test(seg.text) || !!attributionAfter(i);
      });
      if (!dialogue) { out.push({ type: 'narr', text: text }); return; }

      var current = null;
      var result = [];
      for (var i = 0; i < parts.length; i++) {
        var seg = parts[i];
        if (!seg.speech) { result.push({ type: 'narr', text: seg.text }); continue; }

        var speaker = p.who || null;
        var m = attributionAfter(i);
        if (m) {
          if (!speaker) speaker = m[1] ? m[1].toLowerCase() : m[2] ? lead() : who;
          var nextSeg = parts[i + 1];
          if (nextSeg.text.split(/\s+/).length <= 6) parts.splice(i + 1, 1);
        }
        if (!speaker && current) speaker = current;
        if (!speaker && i > 0 && !parts[i - 1].speech) {
          var sentence = lastSentence(parts[i - 1].text);
          var nm = sentence.match(patterns().nameStart);
          if (nm) speaker = nm[1].toLowerCase();
          else if (/^you\b/i.test(sentence)) speaker = lead();
        }
        speaker = speaker || who || lead();
        current = speaker;
        result.push({ type: 'say', who: speaker, text: seg.text.replace(/,$/, '') });
      }
      out = out.concat(result);
    }
  }

  window.Stage = { speakerFor: speakerFor, bgFor: bgFor, nameOf: nameOf, hasPortrait: hasPortrait, beats: beats };
})();
