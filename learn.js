// 화면 전환과 리듬 학습. get / put / $ 와 영상 플레이어(p, ready)는 index.html의 것을 씁니다.
(function () {
  var SVG = 'http://www.w3.org/2000/svg';
  var COLOR = { L: '#29b6f6', R: '#ffb300' };

  var step = null, rhythm = null, speed = 'normal', withArms = false;
  var ctx = null, playing = false, t0 = 0, spb = 0, nextNo = 0, timer = 0, raf = 0, nodes = [];
  var feet = {}, arms = {}, bounds = null;
  var COUNT_IN = 4; // 시작 전 준비 박자 수
  var ARM_GAP = 22; // '앞' 글자가 들어갈 높이

  function el(tag, attrs, parent) {
    var e = document.createElementNS(SVG, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // ---------- 그림 ----------
  function buildFoot(side) {
    var g = el('g', {}, $('stage'));
    var shape = el('g', { fill: COLOR[side], stroke: COLOR[side], 'stroke-width': 3 }, g);
    // 왼발 기준(엄지가 안쪽 = 오른쪽). 오른발은 좌우 반전.
    var m = el('g', side === 'R' ? { transform: 'scale(-1,1)' } : {}, shape);
    el('path', { d: 'M2-22C14-22 20-12 18 0C16 8 10 12 11 22C12 34 6 42-3 42C-12 42-15 33-15 22C-15 8-20 2-19-8C-18-18-9-22 2-22Z' }, m);
    [[11, -33, 7], [0, -34, 4.5], [-8, -31, 4], [-14, -26, 3.5], [-19, -19, 3]].forEach(function (t) {
      el('circle', { cx: t[0], cy: t[1], r: t[2] }, m);
    });
    var label = el('text', { y: 12, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 'bold' }, g);
    label.textContent = side === 'L' ? '왼' : '오';
    feet[side] = { g: g, shape: shape, label: label };
  }

  function buildArm(side, parent) {
    arms[side] = {
      line: el('polyline', { fill: 'none', stroke: COLOR[side], 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent),
      hand: el('circle', { r: 9, fill: COLOR[side] }, parent)
    };
  }

  // 모든 프레임의 발 위치 + 발 크기(들어 올릴 때 커지는 것 포함)
  function footBounds(s) {
    var half = 0, top = 0, bottom = 0;
    s.frames.forEach(function (f) {
      ['L', 'R'].forEach(function (side) {
        half = Math.max(half, Math.abs(f[side].x) + 26);
        top = Math.min(top, f[side].y - 58);
        bottom = Math.max(bottom, f[side].y + 50);
      });
    });
    return { half: half, top: top, bottom: bottom };
  }

  function buildStage() {
    $('stage').innerHTML = '';
    bounds = footBounds(step);
    var front = el('text', { x: 0, y: bounds.top - 5, 'text-anchor': 'middle', 'font-size': 12, fill: '#888' }, $('stage'));
    front.textContent = '▲ 앞';
    // 뒤꿈치를 든 발: 앞부분만 채운다
    var defs = el('defs', {}, $('stage'));
    ['L', 'R'].forEach(function (side) {
      var g = el('linearGradient', { id: 'heel' + side, gradientUnits: 'userSpaceOnUse', x1: 0, y1: -40, x2: 0, y2: 40 }, defs);
      [1, 0].forEach(function (o) { el('stop', { offset: 0.55, 'stop-color': COLOR[side], 'stop-opacity': o }, g); });
    });
    buildFoot('L');
    buildFoot('R');
    // 팔 그림(원래 아래 끝 -95)은 '앞' 글자 위에 둔다
    var body = el('g', { id: 'body', transform: 'translate(0 ' + (bounds.top - ARM_GAP + 95) + ')' }, $('stage'));
    buildArm('L', body);
    buildArm('R', body);
    el('ellipse', { cx: 0, cy: -130, rx: 36, ry: 15, fill: '#555' }, body);
    el('circle', { cx: 0, cy: -130, r: 17, fill: '#888' }, body);
  }

  function applyArms() {
    $('body').style.display = withArms ? '' : 'none';
    var half = Math.max(bounds.half, withArms ? 75 : 0);
    var top = bounds.top - (withArms ? ARM_GAP + 88 : 20);
    $('stage').setAttribute('viewBox', [-half, top, 2 * half, bounds.bottom - top].join(' '));
    $('armnote').hidden = !withArms;
    $('feetonly').classList.toggle('on', !withArms);
    $('witharms').classList.toggle('on', withArms);
  }

  function mix(a, b, k) { return a + (b - a) * k; }

  // cur 프레임에서 next 프레임으로 k(0~1)만큼 진행한 모습
  function draw(cur, next, k) {
    ['L', 'R'].forEach(function (side) {
      var down = cur.weight === 'both' || cur.weight === side;
      var x = cur[side].x, y = cur[side].y, lift = 0;
      // 쉼: 앞 2/3는 멈추고 마지막 1/3에 이동. 찍기: 앞 절반은 바닥에 머문다
      var go = cur.rest ? Math.max(0, 3 * k - 2) : cur.tap === side ? Math.max(0, 2 * k - 1) : k;
      var tapping = cur.tap === side && k < 0.5;
      // 다음에 디딜 발이 떠 있으면 들어 올렸다가 다음 박자에 내려놓는다
      if (!down && next.move === side) {
        x = mix(x, next[side].x, go);
        y = mix(y, next[side].y, go);
        lift = Math.sin(Math.PI * go);
      }
      var f = feet[side];
      f.g.setAttribute('transform', 'translate(' + x + ' ' + (y - 8 * lift) + ') scale(' + (1 + 0.15 * lift) + ')');
      f.g.setAttribute('data-down', down ? '1' : '0');
      var stomp = tapping && !!cur.stomp, soft = tapping && !stomp;
      var heel = down && cur.heelUp === side;
      f.shape.setAttribute('fill', heel ? 'url(#heel' + side + ')' : down || tapping ? COLOR[side] : 'none');
      f.shape.setAttribute('fill-opacity', soft ? 0.3 : 1);
      f.shape.setAttribute('stroke-dasharray', soft ? '6 4' : 'none');
      f.label.setAttribute('fill', down || stomp ? '#111' : soft ? '#fff' : COLOR[side]);
      f.label.setAttribute('font-size', soft ? 15 : stomp ? 22 : 20);
      f.label.setAttribute('y', heel ? -1 : 12); // 채운 앞부분 안에 글자를 둔다
      f.label.textContent = stomp ? '쿵' : soft ? '찍기' : side === 'L' ? '왼' : '오';

      var swing = mix(cur.arms[side], next.arms[side], k);
      var s = side === 'L' ? -1 : 1;
      var sx = 34 * s, ex = 56 * s, hx = 46 * s;
      var ey = -120 - 20 * swing, hy = -147 - 25 * swing;
      arms[side].line.setAttribute('points', sx + ',-130 ' + ex + ',' + ey + ' ' + hx + ',' + hy);
      arms[side].hand.setAttribute('cx', hx);
      arms[side].hand.setAttribute('cy', hy);
    });
  }

  // 시작 전 자세 = 한 묶음이 끝났을 때의 발 위치
  function startPose() {
    var f = step.frames[step.frames.length - 1];
    return { weight: step.startWeight || 'both', L: f.L, R: f.R, arms: { L: 0, R: 0 } };
  }

  function showCount(text, ready) {
    var c = $('count');
    c.classList.toggle('ready', ready);
    if (c.textContent !== text) c.textContent = text;
  }

  function idle() {
    var pose = startPose();
    draw(pose, pose, 0);
    showCount('–', false);
  }

  // beat: 첫 박까지 남은 박자(음수). 앞 박들은 멈추고, 마지막 박에 첫 발을 옮긴다
  function countIn(beat) {
    if (beat < -COUNT_IN) return;
    showCount(String(Math.ceil(-beat)), true);
    var pose = startPose(), first = step.frames[0];
    if (beat < -1) { draw(pose, pose, 0); return; }
    // 첫 발이 뜰 수 있게 체중을 반대 발에 옮긴다
    if (first.move) pose.weight = first.move === 'L' ? 'R' : 'L';
    draw(pose, first, beat + 1);
  }

  // ---------- 박자 ----------
  // n번째(0부터) 프레임이 울리는 오디오 시계 시각
  function timeOf(n) {
    var len = step.frames.length;
    return t0 + (Math.floor(n / len) * step.beats + step.frames[n % len].at) * spb;
  }

  function click(time, accent) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = accent ? 1600 : 1000;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(accent ? 0.9 : 0.6, time + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.07);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(time);
    o.stop(time + 0.08);
    nodes.push(o);
    o.onended = function () { nodes.splice(nodes.indexOf(o), 1); };
  }

  function schedule() {
    while (timeOf(nextNo) < ctx.currentTime + 0.15) {
      click(timeOf(nextNo), step.frames[nextNo % step.frames.length].label === '1');
      nextNo++;
    }
  }

  // 지금 귀에 들리는 시점(오디오 시계에서 출력 지연을 뺀 값)
  function heard() {
    return ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0);
  }

  function render() {
    if (!playing) return;
    raf = requestAnimationFrame(render);
    var pos = (heard() - t0) / spb;
    if (pos < 0) { countIn(pos); return; }
    pos %= step.beats;
    var fr = step.frames, i = fr.length - 1;
    while (i > 0 && fr[i].at > pos) i--;
    var next = fr[(i + 1) % fr.length];
    var end = i + 1 < fr.length ? next.at : step.beats + next.at;
    draw(fr[i], next, Math.max(0, Math.min(1, (pos - fr[i].at) / (end - fr[i].at))));
    showCount(fr[i].label, false);
  }

  function start() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { $('count').textContent = '소리 불가'; return; }
    if (!ctx) ctx = new AC();
    ctx.resume();
    playing = true;
    spb = 60 / rhythm.bpm[speed];
    t0 = ctx.currentTime + 0.2 + COUNT_IN * spb;
    // 준비 박자는 한 번만, 약한 클릭음으로 미리 예약
    for (var n = COUNT_IN; n > 0; n--) click(t0 - n * spb, false);
    nextNo = 0;
    schedule();
    timer = setInterval(schedule, 25);
    raf = requestAnimationFrame(render);
    $('start').textContent = '정지';
  }

  function stop() {
    if (!playing) return;
    playing = false;
    clearInterval(timer);
    cancelAnimationFrame(raf);
    nodes.forEach(function (o) { o.onended = null; o.stop(); });
    nodes = [];
    $('start').textContent = '시작';
    idle();
  }

  function markSpeed() {
    document.querySelectorAll('[data-speed]').forEach(function (b) {
      b.classList.toggle('on', b.dataset.speed === speed);
      b.querySelector('small').textContent = rhythm.bpm[b.dataset.speed];
    });
  }

  // ---------- 화면 ----------
  function learned() { return get('learned') || {}; }

  function unchecked(s) {
    var a = [];
    if (s.check.feet !== '확정') a.push('발 순서·박자');
    if (s.check.arms !== '확정') a.push('팔 동작');
    return a.length ? '확인 필요: ' + a.join(', ') : '';
  }

  function item(href, text, sub) {
    var a = document.createElement('a');
    a.className = 'item';
    a.href = href;
    a.textContent = text;
    if (sub) {
      var s = document.createElement('small');
      s.textContent = sub;
      a.appendChild(s);
    }
    $('items').appendChild(a);
  }

  function showPick(r) {
    $('items').innerHTML = '';
    var done = learned();
    if (!r) {
      $('picktitle').textContent = '리듬 선택';
      RHYTHMS.forEach(function (x) {
        var list = STEPS.filter(function (s) { return s.rhythm === x.id; });
        if (!list.length) return;
        var n = list.filter(function (s) { return done[s.id]; }).length;
        item('#learn/' + x.id, x.name, '익힘 ' + n + ' / ' + list.length);
      });
    } else {
      $('picktitle').textContent = r.name + ' · 스텝 선택';
      STEPS.filter(function (s) { return s.rhythm === r.id; }).forEach(function (s) {
        item('#learn/' + r.id + '/' + s.id, (done[s.id] ? '✓ ' : '') + s.name,
          [done[s.id] ? '익힘' : '아직', unchecked(s)].filter(Boolean).join(' · '));
      });
    }
  }

  function showStudy(r, s) {
    rhythm = r;
    step = s;
    $('studytitle').textContent = r.name + ' · ' + s.name;
    $('check').textContent = unchecked(s);
    $('armnote').textContent = s.armNote || '';
    $('note').textContent = s.note || '';
    $('learned').checked = !!learned()[s.id];
    buildStage();
    applyArms();
    markSpeed();
    idle();
  }

  var parent = '#', depth = 0;

  function route() {
    // 앱 안에서 몇 번 들어왔는지 기록해 '뒤로' 버튼에 쓴다
    if (history.state === null) history.replaceState({ d: route.started ? depth + 1 : 0 }, '');
    depth = history.state.d;
    route.started = true;

    stop();
    var h = location.hash.slice(1).split('/');
    var r = RHYTHMS.filter(function (x) { return x.id === h[1]; })[0];
    var s = r && STEPS.filter(function (x) { return x.rhythm === r.id && x.id === h[2]; })[0];
    var view = h[0] === 'video' ? 'video' : h[0] === 'learn' ? (s ? 'study' : 'pick') : 'home';

    if (view !== 'video' && ready) p.pauseVideo();
    ['home', 'video', 'pick', 'study'].forEach(function (id) { $(id).hidden = id !== view; });
    parent = view === 'study' ? '#learn/' + r.id : view === 'pick' && r ? '#learn' : '#';
    if (view === 'pick') showPick(r);
    if (view === 'study') showStudy(r, s);
    window.scrollTo(0, 0);
  }

  document.querySelectorAll('.backbtn').forEach(function (b) {
    b.onclick = function () {
      if (depth > 0) history.back();
      else location.replace(parent);
    };
  });
  $('start').onclick = function () { playing ? stop() : start(); };
  document.querySelectorAll('[data-speed]').forEach(function (b) {
    b.onclick = function () {
      var was = playing;
      stop();
      speed = b.dataset.speed;
      markSpeed();
      if (was) start();
    };
  });
  $('feetonly').onclick = function () { withArms = false; applyArms(); };
  $('witharms').onclick = function () { withArms = true; applyArms(); };
  $('learned').onchange = function () {
    var d = learned();
    if (this.checked) d[step.id] = true;
    else delete d[step.id];
    put('learned', d);
  };
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  window.addEventListener('hashchange', route);
  route();
})();
