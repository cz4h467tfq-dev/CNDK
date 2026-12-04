/* Bayt Kfarchima: a first-person walk through a Lebanese house, guided by Anna the ghost.
   Built with CSS 3D. World units are CSS pixels: x east, z south, y down (floor at y = 0). */
(() => {
  'use strict';

  const S = 500, H = 650, EYE = 330, RADIUS = 130;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ART = window.ART;
  const { audio, pluck, playPhrase, drum, maqsoum } = window.BaytSound;

  /* =====================================================================
     CONTENT. u runs west to east (0–1500), v north to south (0–1500) inside a room.
     decor hangs on walls, props stand in the room, pois are what Anna shows you.
     ===================================================================== */
  const ROOMS = window.BAYT_ROOMS;
  const ROOMS_N = ROOMS.length;
  const COLS = ROOMS_N * 4 + 1;

  /* ---------- progress: which rooms Anna has finished showing ---------- */
  const done = (() => {
    try { const v = JSON.parse(localStorage.getItem('bayt-anna') || '[]'); if (Array.isArray(v)) return v; } catch {}
    return [];
  })();
  const saveDone = () => { try { localStorage.setItem('bayt-anna', JSON.stringify(done)); } catch {} };
  const unlocked = (i) => i === 0 || !!done[i - 1];

  /* ---------- grid ---------- */
  const walkable = (x, z) => {
    const c = Math.floor(x / S), r = Math.floor(z / S);
    if (r < 1 || r > 3 || c < 1 || c >= COLS - 1) return false;
    if (c % 4 !== 0) return true;
    return r === 2 && !!done[c / 4 - 1];        // doorway, open once the room before it is read
  };
  const roomAt = (x) => Math.max(0, Math.min(ROOMS_N - 1, Math.floor((x / S - 1) / 4 + 0.125)));
  const x0Of = (i) => (4 * i + 1) * S;
  const standZ = () => (innerWidth < innerHeight ? 3.6 : 3.1) * S;

  /* =====================================================================
     BUILD THE WORLD
     ===================================================================== */
  const scene = document.getElementById('scene');
  const faces = [];       // { el, rooms }
  const boards = [];      // billboards: { el, x, y, z, q, rooms }
  const DPR = window.devicePixelRatio || 1;
  const Q_TEX = DPR >= 2 ? 3.5 : 1.5;   // big surfaces, drawn small and scaled up to save memory
  const Q_TXT = DPR >= 2 ? 2 : 1;       // surfaces with lettering

  function face(cls, w, h, x, y, z, ry, rx, rooms, extra = {}) {
    const q = extra.q || Q_TEX;
    const el = document.createElement('div');
    el.className = 'f';
    el.style.width = (w / q) + 'px';
    el.style.height = (h / q) + 'px';
    el.style.marginLeft = (-w / q / 2) + 'px';
    el.style.marginTop = (-h / q / 2) + 'px';
    el.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${q})`;
    const inner = document.createElement('div');
    inner.className = 'fi ' + cls;
    inner.style.width = w + 'px';
    inner.style.height = h + 'px';
    inner.style.transform = `scale(${1 / q})`;
    if (extra.bg) inner.style.background = extra.bg;
    if (extra.html) inner.innerHTML = extra.html;
    el.appendChild(inner);
    scene.appendChild(el);
    faces.push({ el, rooms });
    return { el, inner, q };
  }

  function board(cls, w, h, x, y, z, rooms, html) {
    const f = face(cls, w, h, x, y, z, 0, 0, rooms, { html, q: Q_TXT });
    const b = { el: f.el, inner: f.inner, x, y, z, q: f.q, rooms };
    boards.push(b);
    return b;
  }

  const archBG = (() => {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${S} ${H}' preserveAspectRatio='none'>
      <defs><pattern id='p' width='160' height='160' patternUnits='userSpaceOnUse'>
        <rect width='160' height='160' fill='#D9D2BF'/><path d='M0 79H160M0 159H160M1 0V79M81 80V159' stroke='#BAB199' stroke-width='3'/></pattern></defs>
      <path fill-rule='evenodd' fill='url(#p)' d='M0 0H${S}V${H}H0Z M92 ${H} V330 Q92 232 250 168 Q408 232 408 330 V${H} Z'/>
      <path fill='none' stroke='#C4BBA4' stroke-width='22' d='M92 ${H} V330 Q92 232 250 168 Q408 232 408 330 V${H}'/>
      <path fill='none' stroke='#A99F86' stroke-width='3' d='M80 ${H} V330 Q80 222 250 154 Q420 222 420 330 V${H}'/>
      <rect x='0' y='${H - 120}' width='80' height='120' fill='#6A4A33'/><rect x='${S - 80}' y='${H - 120}' width='80' height='120' fill='#6A4A33'/>
      <rect x='0' y='${H - 126}' width='80' height='6' fill='#4F3624'/><rect x='${S - 80}' y='${H - 126}' width='80' height='6' fill='#4F3624'/>
    </svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  })();

  const wallSpot = (i, wall, at) => {
    const x0 = x0Of(i), off = 5;
    if (wall === 'N') return { x: x0 + at, z: S + off, ry: 0 };
    if (wall === 'S') return { x: x0 + at, z: 4 * S - off, ry: 180 };
    if (wall === 'W') return { x: x0 + off, z: S + at, ry: 90 };
    return { x: x0 + 3 * S - off, z: S + at, ry: -90 };
  };

  const veils = [];
  ROOMS.forEach((room, i) => {
    const x0 = x0Of(i), cx = x0 + 1.5 * S;
    const r = [i];
    const wallCls = room.terrace ? 'wall view' : 'wall dado';

    face('floor', 3 * S, 3 * S, cx, 0, 2.5 * S, 0, 90, r);
    face(room.terrace ? 'sky' : 'ceiling', 3 * S, 3 * S, cx, -H, 2.5 * S, 0, -90, r);
    face(wallCls, 3 * S, H, cx, -H / 2, S, 0, 0, r);
    face(wallCls, 3 * S, H, cx, -H / 2, 4 * S, 180, 0, r);
    for (const side of ['W', 'E']) {
      const x = side === 'W' ? x0 : x0 + 3 * S;
      const ry = side === 'W' ? 90 : -90;
      const solid = (side === 'W' && i === 0) || (side === 'E' && i === ROOMS_N - 1);
      if (solid) face(wallCls, 3 * S, H, x, -H / 2, 2.5 * S, ry, 0, r);
      else {
        face(wallCls, S, H, x, -H / 2, 1.5 * S, ry, 0, r);
        face(wallCls, S, H, x, -H / 2, 3.5 * S, ry, 0, r);
        face('arch', S, H, x, -H / 2, 2.5 * S, ry, 0, r, { bg: archBG });
      }
    }
    if (i < ROOMS_N - 1) {
      const tx = (4 * i + 4.5) * S, both = [i, i + 1];
      face('floor', S, S, tx, 0, 2.5 * S, 0, 90, both);
      face('ceiling', S, S, tx, -H, 2.5 * S, 0, -90, both);
      face('wall', S, H, tx, -H / 2, 2 * S, 0, 0, both);
      face('wall', S, H, tx, -H / 2, 3 * S, 180, 0, both);
      const v = face('veil', 320, 480, (4 * i + 4) * S - 6, -240, 2.5 * S, -90, 0, [i], { q: 2 });
      v.inner.innerHTML = '<span>Read everything in this room to open the arch</span>';
      veils[i] = v.inner;
    }

    room.decor.forEach((d) => {
      const p = wallSpot(i, d.wall, d.at);
      face('decor', d.w, d.h, p.x, d.y, p.z, p.ry, 0, r, { html: d.html, q: d.txt ? Q_TXT : Q_TEX / 1.5 });
    });
    room.props.forEach((p) => {
      p.x = x0 + p.u; p.z = S + p.v; p.yy = p.y != null ? p.y : -p.h / 2;
      p.board = board('prop', p.w, p.h, p.x, p.yy, p.z, r, p.art);
    });
  });

  function refreshVeils() {
    veils.forEach((inner, i) => { if (inner) inner.classList.toggle('open', !!done[i]); });
  }
  refreshVeils();

  /* ---------- Anna ---------- */
  const anna = board('ghost', 240, 300, 0, -420, 0, [], ART.ghost(true));
  anna.inner.setAttribute('title', 'Anna');
  const annaPos = { x: x0Of(0) + 1050, y: -430, z: S + 650 };
  const annaGoal = { ...annaPos };

  /* ---------- the teacher: a ghost too, waiting behind her desk in the Welcome room ---------- */
  const teach = board('ghost teach', 300, 400, 0, -330, 0, [], ART.teacher());
  teach.inner.setAttribute('title', 'Mrs. Safadi');
  const teachHome = (i = 0) => ({ x: x0Of(i) + 440, y: -330, z: S + 340 });
  const teachPos = teachHome();
  const teachGoal = { ...teachPos };
  const sendTeacherHome = () => Object.assign(teachGoal, teachHome());

  /* ---------- talking: mouths follow how loud the recording is (lipsync.js) ---------- */
  const LIPS = window.BAYT_LIPS || {};
  const mouths = { anna: [anna.inner.querySelector('.mo')], teacher: [teach.inner.querySelector('.mo')] };
  const talkers = { anna: anna.inner, teacher: teach.inner };
  let speaker = 'anna';
  let mouthV = 0;

  /* =====================================================================
     CAMERA, RENDER, CULLING
     ===================================================================== */
  const view = document.getElementById('viewport');
  const cam = { x: x0Of(0) + 750, z: standZ(), yaw: 0, pitch: 0.05 };
  let persp = 800;
  function resize() {
    const h = view.clientHeight, w = view.clientWidth;
    persp = Math.round((h / 2) / Math.tan((w < h ? 104 : 70) * Math.PI / 360));
    view.style.perspective = persp + 'px';
  }
  resize();
  addEventListener('resize', resize);

  let currentRoom = -1;
  function updateRoom() {
    const ri = roomAt(cam.x);
    if (ri === currentRoom) return;
    currentRoom = ri;
    for (const f of faces) {
      if (f.el === anna.el) continue;
      if (f.el === teach.el) { f.el.classList.toggle('hidden', ri > 1); continue; }
      const d = Math.min(...f.rooms.map((k) => Math.abs(k - ri)));
      f.el.classList.toggle('hidden', d > 1);
    }
    const room = ROOMS[ri];
    document.getElementById('room-label').innerHTML = `${ri + 1}. ${room.en} &nbsp;<b lang="ar" dir="rtl">${room.ar}</b>`;
    if (started) showToast(room);
    if (!tour && done[ri]) idleAnna();
  }

  function render(t) {
    scene.style.transform =
      `translateZ(${persp}px) rotateX(${cam.pitch}rad) rotateY(${cam.yaw}rad) translate3d(${-cam.x}px,${EYE}px,${-cam.z}px)`;
    for (const k of ['x', 'y', 'z']) annaPos[k] += (annaGoal[k] - annaPos[k]) * 0.06;   // Anna drifts towards her goal
    anna.x = annaPos.x; anna.z = annaPos.z;
    anna.y = annaPos.y + (REDUCED ? 0 : Math.sin(t / 420) * 14);
    for (const k of ['x', 'y', 'z']) teachPos[k] += (teachGoal[k] - teachPos[k]) * 0.05;
    teach.x = teachPos.x; teach.z = teachPos.z;
    teach.y = teachPos.y + (REDUCED ? 0 : Math.sin(t / 510 + 1.7) * 12);
    // the speaking ghost's mouth opens with the loudness of her recording
    let target = 0;
    if (!voiceEl.paused) {
      const m = /audio\/([^/?]+)\.m4a/.exec(voiceEl.src), env = m && LIPS[m[1]];
      if (env) target = (+env[Math.floor(voiceEl.currentTime / 0.08)] || 0) / 9;
    }
    mouthV += (target - mouthV) * 0.45;
    for (const who of ['anna', 'teacher']) {
      const v = who === speaker ? mouthV : 0;
      for (const mo of mouths[who]) if (mo) mo.style.transform = `scaleY(${v.toFixed(2)})`;
      talkers[who].classList.toggle('talking', who === speaker && !voiceEl.paused);
    }
    const turn = `rotateY(${-cam.yaw}rad)`;
    for (const b of boards) {
      if (b.el.classList.contains('hidden')) continue;
      b.el.style.transform = `translate3d(${b.x}px,${b.y}px,${b.z}px) ${turn} scale(${b.q})`;
    }
  }

  /* =====================================================================
     MOVEMENT
     ===================================================================== */
  const keys = new Set();
  const move = { f: 0, s: 0 };
  let tween = null;
  let bumpCooldown = 0;

  function tryMove(dx, dz) {
    const ok = (x, z) => walkable(x - RADIUS, z - RADIUS) && walkable(x + RADIUS, z - RADIUS) &&
      walkable(x - RADIUS, z + RADIUS) && walkable(x + RADIUS, z + RADIUS);
    if (ok(cam.x + dx, cam.z)) cam.x += dx;
    else {
      const ri = roomAt(cam.x);
      const atArch = Math.abs(cam.z - 2.5 * S) < 0.75 * S && dx > 0 && cam.x > x0Of(ri) + 2.4 * S && ri < ROOMS_N - 1;
      if (atArch && !done[ri]) {
        if (bumpCooldown <= 0) { bumpCooldown = 3; annaSays('Wait! Let me show you this room first.'); }
      } else if (Math.abs(dx) > Math.abs(dz) && Math.abs(cam.z - 2.5 * S) < 0.75 * S) {
        const pull = Math.sign(2.5 * S - cam.z) * Math.min(Math.abs(2.5 * S - cam.z), Math.abs(dx) * 1.2);
        if (ok(cam.x, cam.z + pull)) cam.z += pull;
      }
    }
    if (ok(cam.x, cam.z + dz)) cam.z += dz;
  }

  function step(dt) {
    let f = move.f, s = move.s, turn = 0;
    if (keys.has('w') || keys.has('arrowup')) f += 1;
    if (keys.has('s') || keys.has('arrowdown')) f -= 1;
    if (keys.has('d')) s += 1;
    if (keys.has('a')) s -= 1;
    if (keys.has('arrowright') || keys.has('e')) turn += 1;
    if (keys.has('arrowleft') || keys.has('q')) turn -= 1;
    cam.yaw += turn * 1.9 * dt;
    const len = Math.hypot(f, s);
    if (len > 0) {
      const speed = (keys.has('shift') ? 1250 : 650) * Math.min(1, len) / len;
      const sin = Math.sin(cam.yaw), cos = Math.cos(cam.yaw);
      tryMove((f * sin + s * cos) * speed * dt, (-f * cos + s * sin) * speed * dt);
      tween = null;
      hideHint();
    }
  }

  function goToRoom(i) {
    if (!unlocked(i)) return;
    const target = { x: x0Of(i) + 750, z: standZ(), yaw: Math.round(cam.yaw / (2 * Math.PI)) * 2 * Math.PI, pitch: 0.05 };
    if (REDUCED) { Object.assign(cam, target); return; }
    tween = { from: { ...cam }, to: target, t: 0, dur: Math.min(2.2, 0.6 + Math.abs(i - roomAt(cam.x)) * 0.25) };
  }

  function lookAt(px, py, pz, then, from) {
    const cx = from ? from.x : cam.x, cz = from ? from.z : cam.z;
    const dx = px - cx, dz = pz - cz;
    let yaw = Math.atan2(dx, -dz);
    while (yaw - cam.yaw > Math.PI) yaw -= 2 * Math.PI;
    while (yaw - cam.yaw < -Math.PI) yaw += 2 * Math.PI;
    // aim a little low so the thing sits in the upper part of the screen, above Anna's card
    const pitch = Math.max(-0.6, Math.min(0.5, Math.atan2(-(py + EYE), Math.hypot(dx, dz)) - 0.22));
    if (from && from.yawOff) yaw += from.yawOff;
    const to = { x: cx, z: cz, yaw, pitch: from && from.pitch != null ? from.pitch : pitch };
    if (REDUCED) { Object.assign(cam, to); if (then) then(); return; }
    tween = { from: { ...cam }, to, t: 0, dur: 0.75, then };
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    bumpCooldown -= dt;
    if (tween) {
      tween.t += dt / tween.dur;
      const k = tween.t >= 1 ? 1 : 0.5 - Math.cos(Math.PI * tween.t) / 2;
      for (const key of ['x', 'z', 'yaw', 'pitch']) cam[key] = tween.from[key] + (tween.to[key] - tween.from[key]) * k;
      if (tween.t >= 1) { const then = tween.then; tween = null; if (then) then(); }
    } else if (!cardOpen) {
      step(dt);
      applyGyro();
    }
    render(now);
    updateRoom();
    checkTourStart();
    drawMap();
    requestAnimationFrame(frame);
  }

  /* =====================================================================
     ANNA'S TOUR
     ===================================================================== */
  let tour = null;          // { room, idx, replay }
  let cardOpen = false;

  function poiPoint(i, poi) {
    const [kind, a, b] = poi.look;
    if (kind === 'P') { const p = ROOMS[i].props[a]; return { x: p.x, y: p.yy, z: p.z }; }
    if (kind === 'T') { const h = teachHome(i); return { x: h.x, y: -330, z: h.z }; }
    const s = wallSpot(i, kind, a);
    return { x: s.x, y: b, z: s.z };
  }

  // put a ghost between you and the thing, a little to one side (side: -1 = Anna's usual spot, +1 = the other side)
  function placeBeside(goal, pt, side = -1, spread = 230, near = 480) {
    const dx = pt.x - cam.x, dz = pt.z - cam.z, d = Math.hypot(dx, dz) || 1;
    const fx = dx / d, fz = dz / d;           // towards the thing
    const rx = -fz, rz = fx;                  // to its right, seen from the camera
    const back = Math.min(380, d * 0.45);
    const x0 = x0Of(currentRoom);
    goal.x = Math.max(x0 + 140, Math.min(x0 + 3 * S - 140, pt.x - fx * back + side * rx * spread));
    goal.z = Math.max(S + 140, Math.min(4 * S - 140, pt.z - fz * back + side * rz * spread));
    goal.y = Math.min(-300, pt.y - 40);
    // never float right up against the camera
    const ax = goal.x - cam.x, az = goal.z - cam.z, ad = Math.hypot(ax, az) || 1;
    if (ad < near) {
      goal.x = Math.max(x0 + 140, Math.min(x0 + 3 * S - 140, cam.x + ax / ad * near));
      goal.z = Math.max(S + 140, Math.min(4 * S - 140, cam.z + az / ad * near));
    }
  }
  const placeAnnaBeside = (pt) => placeBeside(annaGoal, pt, -1);

  function idleAnna() {
    const x0 = x0Of(currentRoom);
    annaGoal.x = x0 + 1150; annaGoal.z = S + 520; annaGoal.y = -440;
    sendTeacherHome();
  }

  function checkTourStart() {
    if (!started || tour || cardOpen) return;
    const i = roomAt(cam.x), x0 = x0Of(i);
    if (done[i]) return;
    if (cam.x > x0 + 120 && cam.x < x0 + 3 * S - 120) startTour(i);
  }

  function startTour(i, replay = false) {
    tour = { room: i, idx: 0, replay };
    hideHint();
    showPoi();
  }

  let wideCard = false;
  function showPoi() {
    const room = ROOMS[tour.room];
    const poi = room.pois[tour.idx];
    const pt = poiPoint(tour.room, poi);
    keys.clear(); move.f = move.s = 0;
    cardOpen = true;
    const byTeacher = poi.speaker === 'teacher';
    // the teacher floats out from behind her desk and comes to stand next to Anna
    const placeBoth = () => {
      if (!byTeacher) { placeAnnaBeside(pt); sendTeacherHome(); return; }
      // the teacher floats out in front of her desk; Anna comes to her side, both facing you
      const h = teachHome(tour.room);
      const dx = cam.x - h.x, dz = cam.z - h.z, d = Math.hypot(dx, dz) || 1;
      const fx = dx / d, fz = dz / d, rx = fz, rz = -fx;
      Object.assign(teachGoal, { x: h.x + fx * 90 - rx * 120, y: -400, z: h.z + fz * 90 - rz * 120 });
      Object.assign(annaGoal, { x: h.x + fx * 130 + rx * 170, y: -420, z: h.z + fz * 130 + rz * 170 });
    };
    if (byTeacher) {
      teach.inner.classList.remove('hello'); void teach.inner.offsetWidth; teach.inner.classList.add('hello');
    }
    // for the teacher, you step back a little so both ghosts fit above the card
    let from = null;
    if (byTeacher) {
      const h = teachHome(tour.room);
      from = { x: h.x + 160, z: 4 * S - 170 };
      // tilt so the tops of their heads sit just below the top of the screen, clear of the card
      const d = Math.hypot(h.x - from.x, h.z - from.z) - 120;
      const half = (innerWidth < innerHeight ? 104 : 70) * Math.PI / 360;
      // on a wide screen her card sits on the right and the two ghosts float on the left
      wideCard = innerWidth >= 900 && innerWidth > innerHeight * 1.15;
      from.pitch = Math.max(-0.6, Math.atan((640 - EYE) / d) - Math.atan((wideCard ? 0.7 : 0.86) * Math.tan(half)));
      if (wideCard) from.yawOff = 0.3;
    }
    placeBoth();
    lookAt(pt.x, pt.y, pt.z, () => {
      placeBoth();
      setTimeout(() => openCard(room, poi, tour.idx, room.pois.length), REDUCED ? 0 : 450);
    }, from);
  }

  function nextPoi() {
    closeCard();
    if (!tour) return;
    tour.idx++;
    const room = ROOMS[tour.room];
    if (tour.idx < room.pois.length) { showPoi(); return; }
    const i = tour.room;
    const first = !done[i];
    done[i] = true; saveDone(); refreshVeils();
    tour = null;
    idleAnna();
    renderRoomsMenu();
    if (i < ROOMS_N - 1) annaSays(first ? 'Yalla! The arch is open. Walk east to the next room.' : 'The arch to the next room is open.');
    else annaSays('That’s the whole house. Tap me any time to hear a room again.');
  }

  /* ---------- the card that pops up in front of you ---------- */
  const card = document.getElementById('card');
  const cardBody = document.getElementById('card-body');
  const cardTitle = document.getElementById('card-title');
  const cardAr = document.getElementById('card-ar');
  const cardStep = document.getElementById('card-step');
  const btnNext = document.getElementById('card-next');
  const btnHear = document.getElementById('card-hear');
  const cardGhost = card.querySelector('.card-ghost');
  let readTimer = null;

  function openCard(room, poi, idx, total) {
    speaker = poi.speaker === 'teacher' ? 'teacher' : 'anna';
    cardGhost.innerHTML = speaker === 'teacher' ? ART.teacher() : ART.ghost(false);
    cardGhost.classList.toggle('is-teacher', speaker === 'teacher');
    card.classList.toggle('side', speaker === 'teacher' && wideCard);
    mouths[speaker][1] = cardGhost.querySelector('.mo');
    cardTitle.textContent = poi.title;
    cardAr.textContent = poi.ar || '';
    cardBody.innerHTML = poi.html;
    cardStep.textContent = total > 1 ? `${idx + 1} of ${total} in ${room.en}` : room.en;
    const lastOne = idx + 1 >= total;
    btnNext.textContent = !lastOne ? 'Next' : (tour && tour.room < ROOMS_N - 1 ? 'Open the arch' : 'Done');
    card.hidden = false;
    card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');

    // you have to read it (and hear it): Next waits for the reading time, or for Anna's recording to end
    const words = (poi.title + ' ' + cardBody.textContent).split(/\s+/).filter(Boolean).length;
    const forced = tour && !tour.replay;
    const readMs = forced ? Math.max(2500, Math.min(9000, words * 230)) : 500;
    const clip = voiceFor(room, idx);
    btnHear.hidden = !clip;
    let ms = readMs;
    if (clip && voiceOn) {
      if (forced) ms = Math.max(readMs, clip.s * 1000 + 300);
      playVoice(clip, () => { if (forced) armNext(readMs); });   // could not play: fall back to reading time
    } else {
      stopVoice();
    }
    armNext(ms);
    cardBody.scrollTop = 0;
  }

  function armNext(ms) {
    btnNext.disabled = true;
    btnNext.style.setProperty('--wait', ms + 'ms');
    btnNext.classList.remove('filling'); void btnNext.offsetWidth; btnNext.classList.add('filling');
    clearTimeout(readTimer);
    readTimer = setTimeout(() => { btnNext.disabled = false; btnNext.focus({ preventScroll: true }); }, ms);
  }

  function closeCard() {
    card.hidden = true;
    cardOpen = false;
    clearTimeout(readTimer);
    stopVoice();
  }

  /* ---------- Anna's voice: recordings in audio/<room>-<card>.m4a ---------- */
  const VOICE = window.BAYT_VOICE;
  const voiceEl = new Audio();
  voiceEl.preload = 'auto';
  let voiceOn = true;
  const voiceFor = (room, idx) => {
    const poi = room && room.pois[idx];
    const key = poi && poi.voice;
    return key && VOICE[key] ? { src: `audio/${key}.m4a`, s: VOICE[key] } : null;
  };
  function playVoice(clip, onFail) {
    voiceEl.pause();
    if (!voiceEl.src.endsWith(clip.src)) voiceEl.src = clip.src;
    voiceEl.currentTime = 0;
    const p = voiceEl.play();
    if (p && p.catch) p.catch(() => { if (onFail) onFail(); });
  }
  function stopVoice() { voiceEl.pause(); }
  const btnVoice = document.getElementById('btn-voice');
  const setVoiceLabel = () => { btnVoice.textContent = voiceOn ? 'Voices: on' : 'Voices: off'; btnVoice.setAttribute('aria-pressed', String(voiceOn)); };
  setVoiceLabel();
  btnVoice.addEventListener('click', () => { voiceOn = !voiceOn; setVoiceLabel(); if (!voiceOn) stopVoice(); });
  // the next room's first recording loads while you read
  voiceEl.addEventListener('ended', () => {
    if (!tour) return;
    const next = voiceFor(ROOMS[tour.room], tour.idx + 1) || voiceFor(ROOMS[Math.min(ROOMS_N - 1, tour.room + 1)], 0);
    if (next) { const pre = new Audio(); pre.preload = 'auto'; pre.src = next.src; }
  });

  btnNext.addEventListener('click', () => { if (!btnNext.disabled) nextPoi(); });
  // Skip: go to the next card straight away, without waiting for the reading time or the voice
  document.getElementById('card-skip').addEventListener('click', () => { if (cardOpen) nextPoi(); });
  btnHear.addEventListener('click', () => {
    const room = ROOMS[tour ? tour.room : currentRoom];
    const clip = tour && voiceFor(room, tour.idx);
    if (clip) playVoice(clip);
  });
  addEventListener('keydown', (e) => {
    if (!cardOpen || card.hidden) return;
    if ((e.key === 'Enter' || e.key === ' ') && !btnNext.disabled && !e.target.closest('button:not(#card-next), a, iframe')) { e.preventDefault(); nextPoi(); }
  });

  /* ---------- short lines from Anna ---------- */
  const toast = document.getElementById('toast');
  const sayBox = document.getElementById('anna-says');
  let toastTimer, sayTimer;
  function showToast(room) {
    toast.innerHTML = `<span class="ar" lang="ar">${room.ar}</span><span class="en">${room.en}</span>`;
    toast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('on'), 1800);
  }
  function annaSays(msg) {
    sayBox.innerHTML = `<b>Anna</b>${msg}`;
    sayBox.classList.add('on');
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => sayBox.classList.remove('on'), 3800);
  }

  /* =====================================================================
     INPUT
     ===================================================================== */
  const typing = (e) => e.target.closest && e.target.closest('input, textarea, dialog[open]');
  addEventListener('keydown', (e) => {
    if (typing(e) || !started || cardOpen) return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'q', 'e', 'shift', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      keys.add(k);
      if (k.startsWith('arrow')) e.preventDefault();
    }
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());

  const stick = document.getElementById('stick');
  const knob = document.getElementById('stick-knob');
  let look = null, walk = null, lastDrag = 0;
  const isTouch = () => matchMedia('(pointer: coarse)').matches;

  view.addEventListener('pointerdown', (e) => {
    if (!started || cardOpen) return;
    if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.45 && !walk) {
      const r = stick.getBoundingClientRect();
      walk = { id: e.pointerId, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
      updateStick(e);
    } else if (!look) {
      look = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
      view.classList.add('dragging');
    }
  });
  addEventListener('pointermove', (e) => {
    if (walk && e.pointerId === walk.id) updateStick(e);
    if (look && e.pointerId === look.id && !cardOpen) {
      const dx = e.clientX - look.x, dy = e.clientY - look.y;
      look.x = e.clientX; look.y = e.clientY;
      look.moved += Math.abs(dx) + Math.abs(dy);
      const k = e.pointerType === 'touch' ? 0.006 : 0.0045;
      cam.yaw += dx * k;
      cam.pitch = Math.max(-0.75, Math.min(0.75, cam.pitch - dy * k));
      if (gyro.on) gyro.yawOffset += dx * k;
      tween = null;
      if (look.moved > 30) hideHint();
    }
  });
  const endPointer = (e) => {
    if (walk && e.pointerId === walk.id) { walk = null; move.f = move.s = 0; knob.style.transform = ''; }
    if (look && e.pointerId === look.id) { lastDrag = look.moved; look = null; view.classList.remove('dragging'); }
  };
  addEventListener('pointerup', endPointer);
  addEventListener('pointercancel', endPointer);
  function updateStick(e) {
    const max = 46;
    let dx = e.clientX - walk.cx, dy = e.clientY - walk.cy;
    const d = Math.hypot(dx, dy);
    if (d > max) { dx *= max / d; dy *= max / d; }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    if (!cardOpen) { move.s = dx / max; move.f = -dy / max; }
  }

  // tap Anna to hear this room again
  anna.inner.addEventListener('click', () => {
    if (lastDrag > 8 || cardOpen || tour) return;
    startTour(currentRoom, !!done[currentRoom]);
  });

  /* ---------- gyro ---------- */
  const gyro = { on: false, base: null, yawOffset: 0, alpha: null, beta: null };
  const onOrient = (e) => { gyro.alpha = e.alpha; gyro.beta = e.beta; };
  function applyGyro() {
    if (!gyro.on || gyro.alpha == null) return;
    if (gyro.base == null) { gyro.base = gyro.alpha; gyro.yawOffset = cam.yaw; }
    let d = gyro.alpha - gyro.base;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    cam.yaw = gyro.yawOffset - d * Math.PI / 180;
    cam.pitch = Math.max(-0.75, Math.min(0.75, (gyro.beta - 80) * Math.PI / 180));
  }
  const btnGyro = document.getElementById('btn-gyro');
  if ('DeviceOrientationEvent' in window && isTouch()) btnGyro.hidden = false;
  btnGyro.addEventListener('click', async () => {
    if (gyro.on) { gyro.on = false; removeEventListener('deviceorientation', onOrient); btnGyro.textContent = 'Look with phone'; return; }
    try {
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        if ((await DeviceOrientationEvent.requestPermission()) !== 'granted') throw new Error('denied');
      }
      gyro.on = true; gyro.base = null;
      addEventListener('deviceorientation', onOrient);
      btnGyro.textContent = 'Stop phone look';
    } catch {
      annaSays('Motion access is off. Allow it in your browser settings to look around by moving your phone.');
    }
  });

  /* ---------- minimap ---------- */
  const map = document.getElementById('minimap');
  const mctx = map.getContext('2d');
  const MW = map.width, MH = map.height, mk = MW / (COLS * S);
  function drawMap() {
    mctx.clearRect(0, 0, MW, MH);
    const top = (MH - 3 * S * mk) / 2 - S * mk;
    ROOMS.forEach((room, i) => {
      mctx.fillStyle = i === currentRoom ? '#B3261E' : !unlocked(i) ? '#2C3330' : room.terrace ? '#3F78A8' : '#5E6B65';
      mctx.fillRect((4 * i + 1) * S * mk, top + S * mk, 3 * S * mk - 1, 3 * S * mk);
      if (i < ROOMS_N - 1) { mctx.fillStyle = done[i] ? '#5E6B65' : '#2C3330'; mctx.fillRect((4 * i + 4) * S * mk, top + 2 * S * mk, S * mk, S * mk); }
    });
    const px = cam.x * mk, pz = top + cam.z * mk;
    mctx.fillStyle = 'rgba(242,182,50,.35)';
    mctx.beginPath(); mctx.moveTo(px, pz);
    mctx.arc(px, pz, 16, cam.yaw - Math.PI / 2 - 0.6, cam.yaw - Math.PI / 2 + 0.6); mctx.fill();
    mctx.fillStyle = '#F2B632';
    mctx.beginPath(); mctx.arc(px, pz, 3.5, 0, 7); mctx.fill();
  }
  map.addEventListener('click', (e) => {
    if (cardOpen) return;
    const r = map.getBoundingClientRect();
    const i = roomAt((e.clientX - r.left) / r.width * MW / mk);
    if (unlocked(i)) goToRoom(i); else annaSays('That room is still closed. Finish the rooms before it first.');
  });

  /* ---------- rooms menu ---------- */
  const roomsDlg = document.getElementById('rooms-dialog');
  const list = document.getElementById('rooms-list');
  function renderRoomsMenu() {
    list.innerHTML = '';
    ROOMS.forEach((room, i) => {
      const li = document.createElement('li');
      const open = unlocked(i);
      li.innerHTML = `<button type="button" ${open ? '' : 'disabled'}><span>${room.en}${open ? '' : ' <small>(closed)</small>'}</span><span class="ar" lang="ar">${room.ar}</span></button>`;
      li.firstChild.addEventListener('click', () => { roomsDlg.close(); goToRoom(i); });
      list.appendChild(li);
    });
  }
  renderRoomsMenu();
  document.getElementById('btn-rooms').addEventListener('click', () => { if (!cardOpen) roomsDlg.showModal(); });
  function resetTour() {
    done.length = 0; saveDone(); refreshVeils(); renderRoomsMenu();
    if (cardOpen) closeCard();
    tour = null; tween = null; keys.clear();
    Object.assign(cam, { x: x0Of(0) + 750, z: standZ(), yaw: 0, pitch: 0.05 });
    currentRoom = -1; updateRoom(); idleAnna();
    Object.assign(teachPos, teachHome());
    annaSays('Back to the start! Let’s begin again.');
  }
  document.getElementById('btn-restart').addEventListener('click', () => { roomsDlg.close(); resetTour(); });
  document.getElementById('btn-reset').addEventListener('click', resetTour);

  /* ---------- AR ---------- */
  const arDlg = document.getElementById('ar-dialog');
  let mvLoading = false;
  function openAR() {
    arDlg.showModal();
    if (customElements.get('model-viewer') || mvLoading) return;
    mvLoading = true;
    const sc = document.createElement('script');
    sc.type = 'module';
    sc.src = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@3/dist/model-viewer.min.js';
    sc.onerror = () => { mvLoading = false; document.getElementById('ar-note').textContent = 'The 3D viewer could not load. Check your internet connection and try again.'; };
    document.head.appendChild(sc);
  }
  document.getElementById('btn-ar').addEventListener('click', () => { if (!cardOpen) openAR(); });

  /* ---------- classic page (for teachers) ---------- */
  const classicDlg = document.getElementById('classic-dialog');
  const classicBody = document.getElementById('classic-body');
  let classicBuilt = false;
  document.getElementById('btn-intro-classic').addEventListener('click', (e) => {
    if (e.currentTarget.tagName === 'A') return;          // the page version lives at page.html
    if (!classicBuilt) {
      classicBody.innerHTML = ROOMS.map((room, i) => `
        <section>
          <h3 class="room-title">${i + 1}. ${room.en}<span class="ar" lang="ar">${room.ar}</span></h3>
          ${room.pois.map((p) => `<article class="flat"><h4>${p.title}</h4>${p.html}</article>`).join('')}
        </section>`).join('');
      classicBuilt = true;
    }
    classicDlg.showModal();
  });
  document.querySelectorAll('dialog [data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
  document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  /* ---------- things you can play with inside cards ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const plate = t.closest('[data-plate]');
    if (plate) { plate.classList.toggle('flip'); return; }
    if (t.closest('[data-ar]')) { openAR(); return; }
    if (t.closest('[data-play]')) { playPhrase(t.closest('.flat, #card')); return; }
    if (t.closest('[data-dum]')) { drum('dum'); return; }
    if (t.closest('[data-tek]')) { drum('tek'); return; }
    if (t.closest('[data-rhythm]')) { maqsoum(); return; }
    const str = t.closest('[data-strings]');
    if (str) {
      const r = str.getBoundingClientRect();
      pluck(Math.max(0, Math.min(7, Math.floor((e.clientX - r.left) / r.width * 8))), str.closest('.flat, #card'));
    }
  });

  /* ---------- hints ---------- */
  const hint = document.getElementById('hint');
  let hintHidden = false;
  function hideHint() { if (!hintHidden) { hintHidden = true; hint.style.opacity = 0; } }

  /* =====================================================================
     START
     ===================================================================== */
  let started = false;
  const touch = isTouch();
  if (touch) document.body.classList.add('touch');
  document.getElementById('intro-keys').textContent = touch
    ? 'Left thumb walks, right thumb looks around. Anna the ghost will show you everything.'
    : 'Walk with W A S D or the arrow keys and drag to look. Anna the ghost will show you everything.';
  hint.textContent = touch ? 'Left thumb: walk · Right thumb: look' : 'W A S D to walk · drag to look';

  document.getElementById('btn-enter').addEventListener('click', () => {
    started = true;
    document.getElementById('intro').classList.add('gone');
    document.getElementById('hud').hidden = false;
    audio();
    // iPhone only lets a page play sound it started from a tap: start (and stop) Anna's player now
    voiceEl.src = 'audio/1-2.m4a';
    const p = voiceEl.play();
    if (p && p.then) p.then(() => voiceEl.pause()).catch(() => {});
    showToast(ROOMS[currentRoom]);
  });

  updateRoom();
  idleAnna();
  Object.assign(annaPos, annaGoal);
  Object.assign(teachPos, teachGoal);
  render(0);
  requestAnimationFrame(frame);

  window.__bayt = { cam, done, get tour() { return tour; }, get cardOpen() { return cardOpen; } };
  const q = new URLSearchParams(location.search);
  if (q.has('at')) {                                  // for testing: ?at=room&yaw=deg&start
    const i = +q.get('at');
    for (let k = 0; k < i; k++) done[k] = true;
    refreshVeils(); renderRoomsMenu();
    cam.x = x0Of(i) + 750; cam.z = +(q.get('z') || 2.5) * S; cam.yaw = (+q.get('yaw') || 0) * Math.PI / 180;
    if (q.has('notour')) done[i] = true;
    if (q.has('start')) document.getElementById('btn-enter').click();
  }
})();
