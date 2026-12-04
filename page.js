/* Bayt Kfarchima, the page version: renders every room and card from content.js, with the voice-overs. */
{
  const ROOMS = window.BAYT_ROOMS;
  const VOICE = window.BAYT_VOICE;
  const ART = window.ART;
  const { audio, pluck, playPhrase, drum, maqsoum } = window.BaytSound;
  const $ = (id) => document.getElementById(id);

  $('anna-big').innerHTML = ART.ghost(false);

  // the picture next to each room: its most characteristic prop (not a lantern or a plant)
  const skip = new Set([ART.S.lantern, ART.S.plant]);
  const picFor = (room) => (room.props.find((p) => !skip.has(p.art)) || room.props[0] || {}).art || '';

  const play = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 2l9 5-9 5z" fill="currentColor"/></svg>';
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

  $('room-nav').innerHTML = ROOMS.map((r, i) => `<a href="#${r.id}">${i + 1}. ${r.en}</a>`).join('');
  $('rooms').innerHTML = ROOMS.map((room, i) => `
    <section class="room" id="${room.id}" aria-labelledby="h-${room.id}">
      <div class="page">
        <div class="room-head">
          <p class="no">Room ${i + 1} of ${ROOMS.length}</p>
          <span class="ar" lang="ar">${room.ar}</span>
          <h2 id="h-${room.id}">${room.en}</h2>
          <div class="pic" aria-hidden="true">${picFor(room)}</div>
        </div>
        <div>
          ${room.pois.map((poi) => {
            const v = poi.voice && VOICE[poi.voice];
            const who = poi.speaker === 'teacher' ? 'Mrs. Safadi' : 'Anna';
            return `<article class="card">
              <header><p class="who">${who} says</p><h3>${poi.title}</h3><p class="tar" lang="ar" dir="rtl">${poi.ar || ''}</p></header>
              <div class="flat">${poi.html.replace(/<p class="muted">Walk with[\s\S]*?<\/p>/, '')}</div>
              ${v ? `<div class="listen"><button type="button" data-voice="${poi.voice}">${play}<span>Listen</span></button><span class="len">${fmt(v)}</span></div>` : ''}
            </article>`;
          }).join('')}
        </div>
      </div>
    </section>`).join('');

  /* ---------- voice-overs: one player, one card at a time ---------- */
  const voiceEl = new Audio();
  voiceEl.preload = 'none';
  let current = null;
  let queue = null;                 // keys still to play in "Listen from the start"
  const order = ROOMS.flatMap((r) => r.pois.map((p) => p.voice)).filter((k) => k && VOICE[k]);

  function setPlaying(btn, on) {
    if (!btn) return;
    btn.classList.toggle('playing', on);
    btn.querySelector('span').textContent = on ? 'Pause' : 'Listen';
  }
  function start(key, scroll) {
    const btn = document.querySelector(`[data-voice="${key}"]`);
    setPlaying(current, false);
    current = btn;
    voiceEl.src = `audio/${key}.m4a`;
    const p = voiceEl.play();
    if (p && p.catch) p.catch(() => { setPlaying(btn, false); queue = null; });
    setPlaying(btn, true);
    if (scroll && btn) btn.closest('.card').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  }
  voiceEl.addEventListener('ended', () => {
    setPlaying(current, false);
    if (queue && queue.length) start(queue.shift(), true);
    else { queue = null; $('play-all').textContent = 'Listen from the start'; }
  });
  $('play-all').addEventListener('click', () => {
    if (queue) { queue = null; voiceEl.pause(); setPlaying(current, false); $('play-all').textContent = 'Listen from the start'; return; }
    queue = order.slice(1);
    $('play-all').textContent = 'Stop listening';
    start(order[0], true);
  });

  /* ---------- clicks: voices, oud, drum, plates, 3D school ---------- */
  const arDlg = $('ar-dialog');
  let mvLoading = false;
  function openAR() {
    arDlg.showModal();
    if (customElements.get('model-viewer') || mvLoading) return;
    mvLoading = true;
    const sc = document.createElement('script');
    sc.type = 'module';
    sc.src = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@3/dist/model-viewer.min.js';
    sc.onerror = () => { mvLoading = false; $('ar-note').textContent = 'The 3D viewer could not load. Check your internet connection and try again.'; };
    document.head.appendChild(sc);
  }
  arDlg.querySelector('[data-close]').addEventListener('click', () => arDlg.close());
  arDlg.addEventListener('click', (e) => { if (e.target === arDlg) arDlg.close(); });

  document.addEventListener('click', (e) => {
    const t = e.target;
    const vb = t.closest('[data-voice]');
    if (vb) {
      queue = null; $('play-all').textContent = 'Listen from the start';
      if (vb === current && !voiceEl.paused) { voiceEl.pause(); setPlaying(vb, false); }
      else start(vb.dataset.voice, false);
      return;
    }
    const plate = t.closest('[data-plate]');
    if (plate) { plate.classList.toggle('flip'); return; }
    if (t.closest('[data-ar]')) { openAR(); return; }
    if (t.closest('[data-play]')) { audio(); playPhrase(t.closest('.card')); return; }
    if (t.closest('[data-dum]')) { audio(); drum('dum'); return; }
    if (t.closest('[data-tek]')) { audio(); drum('tek'); return; }
    if (t.closest('[data-rhythm]')) { audio(); maqsoum(); return; }
    const str = t.closest('[data-strings]');
    if (str) {
      const r = str.getBoundingClientRect();
      audio();
      pluck(Math.max(0, Math.min(7, Math.floor((e.clientX - r.left) / r.width * 8))), str.closest('.card'));
    }
  });

  /* ---------- highlight the room you are reading in the top bar ---------- */
  const links = [...document.querySelectorAll('#room-nav a')];
  const seen = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
      const on = links.find((a) => a.classList.contains('on'));
      if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('.room').forEach((s) => seen.observe(s));
}
