(function () {
  'use strict';

  function meta() { return window.GAME.meta || {}; }

  var GRADES = [[95, 'S'], [85, 'A'], [70, 'B'], [55, 'C'], [40, 'D'], [0, 'F']];

  function compute(d) {
    var reg = (window.GAME && window.GAME.clues) || {};
    var total = Object.keys(reg).filter(function (k) { return reg[k].counts; }).length || 1;
    var found = Conditions.countingClues(d);
    var guilty = (window.GAME.config && window.GAME.config.guiltyAt) || 10;
    var end = (meta().endings || {})[d.ending];
    var outcome = end ? end.score : 0.3;
    var clues = Math.min(1, found / total);
    // Some stories have no meaningful suspicion, so they score on their own rows instead.
    var showCalm = !meta().hideSuspicion;
    var calm = showCalm ? 1 - Math.min(1, Math.max(0, d.suspicion || 0) / guilty) : 1;
    var extra = (meta().scoreRows || []).map(function (r) {
      return { label: r.label, weight: r.weight || 1, v: Math.min(1, Math.max(0, r.value(d))) };
    });
    var rowWeight = extra.reduce(function (a, r) { return a + r.weight; }, 0);
    var raw;
    if (extra.length) {
      var bonus = extra.reduce(function (a, r) { return a + r.v * r.weight; }, 0) / rowWeight;
      raw = showCalm ? 0.35 * outcome + 0.2 * clues + 0.1 * calm + 0.35 * bonus : 0.4 * outcome + 0.2 * clues + 0.4 * bonus;
    } else {
      raw = 0.5 * outcome + 0.3 * clues + 0.2 * calm;
    }
    var score = Math.round(100 * raw);
    var grade = GRADES.filter(function (g) { return score >= g[0]; })[0][1];
    var rows = [
      { label: (end && end.text) || 'The case closed', value: Math.round(outcome * 100), note: 'Outcome' },
      { label: found + ' of ' + total + ' clues found', value: Math.round(clues * 100), note: 'Evidence' },
    ];
    if (showCalm) rows.push({ label: meta().suspicionLabel || 'Suspicion', value: Math.round(calm * 100), note: 'Reputation' });
    extra.forEach(function (r) { rows.push({ label: r.label, value: Math.round(r.v * 100), note: 'Conduct' }); });
    return { score: score, grade: grade, rows: rows };
  }

  // Soft coral at 0, warm gold at 50, sage green at 100.
  var STOPS = [[217, 138, 122], [227, 194, 125], [143, 191, 159]];

  function colour(v) {
    var t = Math.min(100, Math.max(0, v)) / 50;
    var i = t >= 1 ? 1 : 0;
    var f = t - i;
    var a = STOPS[i];
    var b = STOPS[i + 1];
    return 'rgb(' + [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * f); }).join(',') + ')';
  }

  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function confetti(host, tint) {
    var hues = [tint, '#e6e1d6', '#e3c27d', '#8fbf9f', '#d98a7a'];
    for (var i = 0; i < 42; i++) {
      var p = h('i', 'score-bit');
      p.style.background = hues[i % hues.length];
      p.style.left = '50%';
      p.style.top = '38%';
      host.appendChild(p);
      var ang = Math.random() * Math.PI * 2;
      var dist = 120 + Math.random() * 220;
      var dx = Math.cos(ang) * dist;
      var dy = Math.sin(ang) * dist - 80;
      p.animate([
        { transform: 'translate(-50%, -50%) rotate(0deg) scale(0.4)', opacity: 1 },
        { transform: 'translate(' + dx + 'px, ' + dy + 'px) rotate(' + (Math.random() * 720 - 360) + 'deg) scale(1)', opacity: 1, offset: 0.6 },
        { transform: 'translate(' + dx * 1.1 + 'px, ' + (dy + 160) + 'px) rotate(' + (Math.random() * 900) + 'deg) scale(0.8)', opacity: 0 }
      ], { duration: 1500 + Math.random() * 700, delay: Math.random() * 200, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    }
  }

  function show(d, opts) {
    opts = opts || {};
    if (!d || !d.ending) { if (opts.onClose) opts.onClose(); return null; }
    var res = compute(d);
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var R = 52;
    var C = 2 * Math.PI * R;

    var overlay = h('div', 'score-overlay');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Final score');
    var card = h('div', 'score-card');
    card.appendChild(h('h2', 'score-title', 'Team score'));

    var ringWrap = h('div', 'score-ring');
    ringWrap.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="score-track" cx="60" cy="60" r="' + R + '"/>' +
      '<circle class="score-fill" cx="60" cy="60" r="' + R + '" transform="rotate(-90 60 60)" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"/></svg>';
    var fill = ringWrap.querySelector('.score-fill');
    var center = h('div', 'score-center');
    var grade = h('div', 'score-grade', calm ? res.grade : '');
    var num = h('div', 'score-num', calm ? res.score + ' / 100' : '0 / 100');
    center.appendChild(grade);
    center.appendChild(num);
    ringWrap.appendChild(center);
    card.appendChild(ringWrap);

    var list = h('ul', 'score-rows');
    res.rows.forEach(function (r) {
      var li = h('li', 'score-row');
      var top = h('div', 'score-row-top');
      top.appendChild(h('span', null, r.label));
      top.appendChild(h('b', null, r.value + '%'));
      var bar = h('div', 'score-bar');
      var inner = h('i');
      inner.style.background = colour(r.value);
      inner.style.width = calm ? r.value + '%' : '0%';
      bar.appendChild(inner);
      li.appendChild(top);
      li.appendChild(bar);
      li.dataset.value = r.value;
      list.appendChild(li);
    });
    card.appendChild(list);

    var done = h('button', 'btn score-close', opts.label || 'Continue');
    done.type = 'button';
    card.appendChild(done);
    overlay.appendChild(card);
    document.body.appendChild(overlay);

    function finish() {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (opts.onClose) opts.onClose();
    }
    done.addEventListener('click', function () {
      if (calm || !overlay.animate) { finish(); return; }
      overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).onfinish = finish;
    });

    var tint = colour(res.score);
    if (calm) {
      fill.style.strokeDashoffset = C * (1 - res.score / 100);
      fill.style.stroke = tint;
      grade.style.color = tint;
      done.focus();
      return overlay;
    }

    overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: 'ease-out' });
    card.animate([
      { transform: 'translateY(40px) scale(0.6) rotate(-4deg)', opacity: 0 },
      { transform: 'translateY(0) scale(1.04) rotate(1deg)', opacity: 1, offset: 0.7 },
      { transform: 'translateY(0) scale(1) rotate(0)', opacity: 1 }
    ], { duration: 650, easing: 'cubic-bezier(.34,1.3,.64,1)' });

    var rows = list.querySelectorAll('.score-row');
    Array.prototype.forEach.call(rows, function (li, i) {
      li.animate([{ transform: 'translateX(-28px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }],
        { duration: 450, delay: 500 + i * 160, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'backwards' });
      var inner = li.querySelector('.score-bar i');
      inner.animate([{ width: '0%' }, { width: li.dataset.value + '%' }],
        { duration: 900, delay: 700 + i * 160, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'backwards' });
      inner.style.width = li.dataset.value + '%';
    });

    var start = null;
    var DUR = 2200;
    function frame(ts) {
      if (start === null) start = ts;
      var t = Math.min(1, (ts - start) / DUR);
      var v = res.score * ease(t);
      fill.style.strokeDashoffset = C * (1 - v / 100);
      var c = colour(v);
      fill.style.stroke = c;
      num.textContent = Math.round(v) + ' / 100';
      if (t < 1) { requestAnimationFrame(frame); return; }
      grade.textContent = res.grade;
      grade.style.color = tint;
      grade.animate([
        { transform: 'scale(0) rotate(-25deg)', opacity: 0 },
        { transform: 'scale(1.5) rotate(8deg)', opacity: 1, offset: 0.6 },
        { transform: 'scale(1) rotate(0)', opacity: 1 }
      ], { duration: 650, easing: 'cubic-bezier(.3,1.4,.5,1)' });
      ringWrap.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 450, easing: 'ease-out' });
      if (res.score >= 70) confetti(overlay, tint);
      else if (res.score < 40) card.animate([
        { transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(9px)' },
        { transform: 'translateX(-6px)' }, { transform: 'translateX(0)' }
      ], { duration: 420, easing: 'ease-out' });
    }
    // The grade letter stays hidden until the ring finishes so it lands as a reveal.
    grade.style.opacity = '0';
    setTimeout(function () { grade.style.opacity = ''; }, DUR + 40);
    requestAnimationFrame(frame);
    done.focus({ preventScroll: true });
    return overlay;
  }

  window.Score = { compute: compute, show: show };
})();
