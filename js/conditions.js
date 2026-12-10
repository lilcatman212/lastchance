(function () {
  'use strict';

  function countingClues(d) {
    var reg = (window.GAME && window.GAME.clues) || {};
    return d.clues.filter(function (c) { return reg[c] && reg[c].counts; }).length;
  }

  function check(req) {
    if (!req) return true;
    var d = State.data;
    if (typeof req === 'function') return !!req(d);
    if (req.lead && (d.lead || (window.GAME.meta && window.GAME.meta.protagonist)) !== req.lead) return false;
    if (req.notLead && (d.lead || (window.GAME.meta && window.GAME.meta.protagonist)) === req.notLead) return false;
    if (req.flags && !req.flags.every(function (f) { return d.flags[f]; })) return false;
    if (req.notFlags && req.notFlags.some(function (f) { return d.flags[f]; })) return false;
    if (req.clues && !req.clues.every(function (c) { return d.clues.indexOf(c) !== -1; })) return false;
    if (req.anyClues && !req.anyClues.some(function (c) { return d.clues.indexOf(c) !== -1; })) return false;
    if (req.trust) {
      for (var k in req.trust) {
        if ((d.trust[k] || 0) < req.trust[k]) return false;
      }
    }
    if (req.countingMin != null && countingClues(d) < req.countingMin) return false;
    if (req.suspicionMin != null && d.suspicion < req.suspicionMin) return false;
    if (req.suspicionMax != null && d.suspicion > req.suspicionMax) return false;
    if (req.actionsMin != null && d.actions < req.actionsMin) return false;
    if (req.actionsMax != null && d.actions > req.actionsMax) return false;
    return true;
  }

  window.Conditions = { check: check, countingClues: countingClues };
})();
