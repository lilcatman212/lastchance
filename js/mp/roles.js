(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MPRoles = api;
})(this, function () {
  'use strict';

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(list, rng) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Players who take on roles: everyone except the narrator, plus the narrator when they also play.
  function pool(players, narratorId, narratorPlays) {
    return players.filter(function (p) { return p.id !== narratorId || narratorPlays; });
  }

  // Most roles one player may hold so the load stays even (10 roles, 5 players -> 2).
  function cap(roleCount, poolSize) {
    return poolSize ? Math.ceil(roleCount / poolSize) : 0;
  }

  /*
   * Conflicts are { roles: [a, b], level: 'never' | 'avoid' }. A 'never' pair may not share a player;
   * an 'avoid' pair is kept apart when possible.
   */
  function clashes(conflicts, held, roleId) {
    var res = { never: false, avoid: false };
    (conflicts || []).forEach(function (c) {
      var other = c.roles[0] === roleId ? c.roles[1] : c.roles[1] === roleId ? c.roles[0] : null;
      if (other === null || held.indexOf(other) === -1) return;
      if (c.level === 'avoid') res.avoid = true; else res.never = true;
    });
    return res;
  }

  function canHold(conflicts, held, roleId) {
    return !clashes(conflicts, held, roleId).never;
  }

  // How many 'avoid' pairs one set of roles contains.
  function avoidPairs(conflicts, held) {
    return (conflicts || []).filter(function (c) {
      return c.level === 'avoid' && held.indexOf(c.roles[0]) !== -1 && held.indexOf(c.roles[1]) !== -1;
    }).length;
  }

  // Fewest players that can all hold a share of the roles without breaking a 'never' pair.
  function minPlayers(roleIds, conflicts) {
    var total = roleIds.length;
    function fits(n) {
      var limit = Math.ceil(total / n);
      var groups = [];
      for (var g = 0; g < n; g++) groups.push([]);
      function place(i) {
        if (i === total) return true;
        for (var k = 0; k < n; k++) {
          if (groups[k].length >= limit || !canHold(conflicts, groups[k], roleIds[i])) continue;
          groups[k].push(roleIds[i]);
          if (place(i + 1)) return true;
          groups[k].pop();
          if (!groups[k].length) break;
        }
        return false;
      }
      return place(0);
    }
    for (var n = 1; n < total; n++) if (fits(n)) return n;
    return total;
  }

  /*
   * Spread roles over the pool, keeping existing claims. Roles listed in opts.priority are placed first, then the
   * heaviest; each goes to an eligible player (under the cap, no 'never' clash), preferring no 'avoid' clash and
   * then the lightest load. Returns { roleId: playerId } for every role it could place; the rest stay with the game.
   */
  function assign(poolPlayers, roles, opts) {
    opts = opts || {};
    var rng = opts.rng || Math.random;
    var conflicts = opts.conflicts || [];
    var priority = opts.priority || [];
    var out = {};
    if (!poolPlayers.length) return out;

    var limit = cap(roles.length, poolPlayers.length);
    var count = {};
    var load = {};
    var held = {};
    poolPlayers.forEach(function (p) { count[p.id] = 0; load[p.id] = 0; held[p.id] = []; });

    var fixed = opts.fixed || {};
    var open = [];
    roles.forEach(function (r) {
      var owner = fixed[r.id];
      if (owner && count[owner] !== undefined) {
        out[r.id] = owner;
        count[owner] += 1;
        load[owner] += r.lines || 0;
        held[owner].push(r.id);
      } else {
        open.push(r);
      }
    });

    function rank(r) { var i = priority.indexOf(r.id); return i === -1 ? priority.length : i; }
    shuffle(open, rng).sort(function (a, b) {
      return rank(a) - rank(b) || (b.lines || 0) - (a.lines || 0);
    }).forEach(function (r) {
      var best = null;
      var bestAvoid = false;
      shuffle(poolPlayers, rng).forEach(function (p) {
        if (count[p.id] >= limit) return;
        var c = clashes(conflicts, held[p.id], r.id);
        if (c.never) return;
        if (!best || (bestAvoid && !c.avoid) || (bestAvoid === c.avoid && load[p.id] < load[best.id])) { best = p; bestAvoid = c.avoid; }
      });
      if (!best) return;
      out[r.id] = best.id;
      count[best.id] += 1;
      load[best.id] += r.lines || 0;
      held[best.id].push(r.id);
    });
    return out;
  }

  // Who reads a given role: its player, or the narrator when nobody claimed it.
  function owner(assignments, roleId, narratorId) {
    return (roleId && assignments[roleId]) || narratorId;
  }

  // Who delivers a line: narration and reassigned lines go to the narrator; unclaimed roles are played by the game.
  function beatOwner(assignments, beat, narratorId) {
    if (!beat.who || beat.who === 'narrator' || beat.who === 'rebecca') return narratorId;
    return assignments[beat.who] || 'game';
  }

  // Consecutive lines with the same deliverer are one turn; returns the index after the turn that starts at `from`.
  function runEnd(beats, assignments, narratorId, from) {
    var who = beatOwner(assignments, beats[from], narratorId);
    var i = from + 1;
    while (i < beats.length && beatOwner(assignments, beats[i], narratorId) === who) i += 1;
    return i;
  }

  // Index where the final turn begins; options open once play reaches it.
  function lastTurnStart(beats, assignments, narratorId) {
    if (!beats.length) return 0;
    var i = beats.length - 1;
    var who = beatOwner(assignments, beats[i], narratorId);
    while (i > 0 && beatOwner(assignments, beats[i - 1], narratorId) === who) i -= 1;
    return i;
  }

  return {
    assign: assign, pool: pool, cap: cap, clashes: clashes, canHold: canHold, avoidPairs: avoidPairs, minPlayers: minPlayers, owner: owner, beatOwner: beatOwner, runEnd: runEnd, lastTurnStart: lastTurnStart,
    mulberry32: mulberry32, shuffle: shuffle
  };
});
