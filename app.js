const GOAL_COP = 14000000;
const STORE_KEY = 'softea_2000s_records_v3';
const BG_LIST = ['bg-lace-check', 'bg-forest-plaid', 'bg-newsprint-dots'];

const TAROT_CARDS = [
  { num: 'XVII', icon: '🌟', name: 'THE STAR', msg: 'Your Indonesia 2027 path is aligning. Keep stacking pesos & learning.' },
  { num: 'III', icon: '👑', name: 'THE EMPRESS', msg: 'Abundance, creativity, and romanticizing every study session.' },
  { num: 'VI', icon: '🦢', name: 'THE LOVERS', msg: 'Choose the path that excites your spirit, not the safe boring one.' },
  { num: 'XXI', icon: '🌍', name: 'THE WORLD', msg: 'A major chapter closes soon and a brand-new country opens up.' },
  { num: 'IX', icon: '🕯️', name: 'THE HERMIT', msg: 'Cozy night in with tea, headphones, and your favorite web novel.' }
];

const FORTUNES = [
  '“A surprise opportunity will arrive before the year ends.”',
  '“Your future self in Jogja is already proud of how hard you are saving.”',
  '“Drink water, steep some rose tea, and romanticize today.”',
  '“Good luck in exams, scholarships, and job hunting!”'
];

const defaultData = {
  vibe: 'vibe-berry-moss',
  bgIndex: 0,
  customBg: '',
  spinning: true,
  meters: { chaos: 92, tea: 85, y2k: 100 },
  fields: {
    mood: 'chaotic & caffeinated 🍵',
    song: '2000s pop & ost',
    tea: 'iced rose matcha',
    polaroidCap: 'memory captured // 2026'
  },
  photos: {},
  top4: [
    { title: 'Barbie & Bratz', img: '' },
    { title: 'Fav Danmei / Baihe', img: '' },
    { title: 'Comfort 2000s Film', img: '' },
    { title: 'Indonesia 2027', img: '' }
  ],
  playlists: [
    { id: 'pl-1', name: '🥀 Berry & OSTs', tracks: [] },
    { id: 'pl-2', name: '💋 Bratz 2000s Pop', tracks: [] }
  ],
  activePlaylistId: 'pl-1',
  records: [],
  transactions: [],
  notes: [
    {
      id: 1,
      tag: '🍵 tea',
      text: 'Every photo, MP3/playlist, video clip, or custom item you upload gets saved in the Records Archive!',
      date: 'Today'
    }
  ],
  quests: [
    { id: 1, text: 'Finish driving theory classes (by Dec 9)', done: false },
    { id: 2, text: 'Run Google Takeout for Play Books EPUBs', done: false },
    { id: 3, text: 'Contact 2 professors for KNB recommendation letters', done: false }
  ],
  closet: {},
  closetStash: [],
  diary: [],
  dvdLibrary: [],
  epubLibrary: [],
  epubBookmarks: [],
  epubHighlights: []
};

function cloneDefaults() {
  return JSON.parse(JSON.stringify(defaultData));
}

function loadDB() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return cloneDefaults();
    return Object.assign(cloneDefaults(), JSON.parse(raw));
  } catch (err) {
    return cloneDefaults();
  }
}

let db = loadDB();

function formatCOP(n) {
  return '$' + Math.round(n).toLocaleString('es-CO') + ' COP';
}

/* ==================== RECORDS ARCHIVE HELPER ==================== */
function addRecordItem(title, type, note, previewDataUrl) {
  db.records.unshift({
    id: Date.now() + Math.floor(Math.random() * 999),
    title: title || 'Untitled Upload',
    type: type || '🖼️ Photo',
    note: note || '',
    preview: previewDataUrl && previewDataUrl.startsWith('data:') && previewDataUrl.length < 350000 ? previewDataUrl : '',
    date: new Date().toLocaleDateString('es-CO')
  });
  if (db.records.length > 120) db.records = db.records.slice(0, 120);
  saveDB();
  renderRecords();
}

function renderRecords() {
  const grid = document.getElementById('rec-grid');
  const badge = document.getElementById('rec-count-badge');
  const searchEl = document.getElementById('rec-search');
  const filterEl = document.getElementById('rec-filter-type');
  if (!grid || !badge) return;

  const searchVal = (searchEl ? searchEl.value : '').toLowerCase().trim();
  const typeVal = filterEl ? filterEl.value : 'ALL';
  badge.textContent = db.records.length + (db.records.length === 1 ? ' RECORD' : ' RECORDS');

  const filtered = db.records.filter((r) => {
    const typeMatch = typeVal === 'ALL' || r.type === typeVal;
    const textMatch =
      !searchVal ||
      r.title.toLowerCase().includes(searchVal) ||
      r.note.toLowerCase().includes(searchVal) ||
      r.type.toLowerCase().includes(searchVal);
    return typeMatch && textMatch;
  });

  grid.innerHTML = '';
  if (!filtered.length) {
    grid.innerHTML = '<div class="rec-card"><div class="rec-note">No records match yet. Upload a pic, add a track, or log an item above!</div></div>';
    return;
  }

  filtered.forEach((r) => {
    const card = document.createElement('div');
    card.className = 'rec-card';
    const thumbHtml = r.preview ? `<img class="rec-thumb" src="${r.preview}" alt="${r.title}" />` : '';
    card.innerHTML = `
      <div>
        ${thumbHtml}
        <span class="rec-badge">${r.type}</span>
        <div class="rec-title">${r.title}</div>
        ${r.note ? `<div class="rec-note">${r.note}</div>` : ''}
      </div>
      <div class="rec-foot">
        <span>${r.date}</span>
        <button type="button" class="tiny-sq" data-rm-rec="${r.id}">✕</button>
      </div>
    `;
    grid.appendChild(card);
  });

  grid.querySelectorAll('[data-rm-rec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.rmRec);
      db.records = db.records.filter((item) => item.id !== id);
      saveDB();
      renderRecords();
    });
  });
}

function initRecordsLibrary() {
  let attachedPreview = '';
  const fileInp = document.getElementById('rec-file-input');
  const form = document.getElementById('rec-form');
  const searchInp = document.getElementById('rec-search');
  const filterSel = document.getElementById('rec-filter-type');

  fileInp?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const titleInp = document.getElementById('rec-title');
    if (titleInp && !titleInp.value.trim()) titleInp.value = file.name;
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => { attachedPreview = reader.result; };
      reader.readAsDataURL(file);
    } else {
      attachedPreview = '';
    }
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('rec-title').value.trim();
    const type = document.getElementById('rec-type').value;
    const note = document.getElementById('rec-note').value.trim();
    if (!title) return;
    addRecordItem(title, type, note, attachedPreview);
    attachedPreview = '';
    e.target.reset();
  });

  searchInp?.addEventListener('input', renderRecords);
  filterSel?.addEventListener('change', renderRecords);
  renderRecords();
}

/* ==================== 1. CLOCK & MOON PHASE ==================== */
function initClock() {
  const clockEl = document.getElementById('live-clock');
  const dateEl = document.getElementById('live-date');
  const moonEl = document.getElementById('moon-phase');
  const moons = ['🌑 NEW MOON', '🌒 WAXING', '🌓 FIRST QTR', '🌔 GIBBOUS', '🌕 FULL MOON', '🌖 WANING'];
  if (moonEl) moonEl.textContent = moons[Math.floor(Date.now() / 86400000) % moons.length];

  function tick() {
    const now = new Date();
    if (clockEl) clockEl.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    if (dateEl) dateEl.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
  }
  tick();
  setInterval(tick, 1000);
}

/* ==================== 2. VIBE & WALLPAPER ==================== */
function applyVibe() {
  document.body.className = db.vibe || 'vibe-berry-moss';
  document.body.setAttribute('data-bg', BG_LIST[db.bgIndex % BG_LIST.length]);
  const bgLayer = document.getElementById('custom-bg-layer');
  if (bgLayer) bgLayer.style.backgroundImage = db.customBg ? `url("${db.customBg}")` : 'none';
  document.querySelectorAll('[data-vibe]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.vibe === db.vibe);
  });
}

function initVibeControls() {
  applyVibe();
  document.querySelectorAll('[data-vibe]').forEach((btn) => {
    btn.addEventListener('click', () => {
      db.vibe = btn.dataset.vibe;
      applyVibe();
      saveDB();
    });
  });

  document.getElementById('btn-cycle-bg')?.addEventListener('click', () => {
    db.customBg = '';
    db.bgIndex = (db.bgIndex + 1) % BG_LIST.length;
    applyVibe();
    saveDB();
  });

  document.getElementById('bg-upload')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      db.customBg = reader.result;
      applyVibe();
      saveDB();
      addRecordItem(file.name, '🖼️ Photo', 'Custom wallpaper background', reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/* ==================== 3. CLICKABLE PHOTO SLOTS ==================== */

let pendingSlotKey = null;
const photoSessionUrls = {};

async function getPhotoSrc(slotKey, fallbackDataUrl) {
  if (photoSessionUrls[slotKey]) return photoSessionUrls[slotKey];
  const blob = await idbGet(IDB_PHOTO_STORE, slotKey).catch(() => null);
  if (blob instanceof Blob) {
    const url = URL.createObjectURL(blob);
    photoSessionUrls[slotKey] = url;
    return url;
  }
  return fallbackDataUrl || '';
}

async function renderPhotos() {
  const keys = new Set([
    ...Object.keys(db.photos || {}),
    ...Array.from(document.querySelectorAll('[data-slot]')).map((el) => el.dataset.slot)
  ]);

  for (const slotKey of keys) {
    if (slotKey.startsWith('poster-')) continue;
    const imgEl = document.getElementById('img-' + slotKey);
    const phEl = document.getElementById('ph-' + slotKey);
    if (!imgEl) continue;
    const src = await getPhotoSrc(slotKey, db.photos?.[slotKey]);
    if (src) {
      imgEl.src = src;
      imgEl.classList.remove('hidden');
      if (phEl) phEl.classList.add('hidden');
    }
  }
}

function initPhotoSlots() {
  const picker = document.getElementById('universal-photo-picker');
  if (!picker) return;

  document.querySelectorAll('[data-slot]').forEach((box) => {
    box.addEventListener('click', () => {
      pendingSlotKey = box.dataset.slot;
      picker.value = '';
      picker.click();
    });
  });

  picker.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file || !pendingSlotKey) return;
    const slotKey = pendingSlotKey;

    if (photoSessionUrls[slotKey]) {
      URL.revokeObjectURL(photoSessionUrls[slotKey]);
      delete photoSessionUrls[slotKey];
    }
    await idbPut(IDB_PHOTO_STORE, slotKey, file).catch(() => {});
    photoSessionUrls[slotKey] = URL.createObjectURL(file);

   if (slotKey.startsWith('poster-')) {
   const idx = Number(slotKey.split('-')[1]);
   db.top4[idx].img = '';
   db.top4[idx].hasImg = true;
   renderTop4();
 } else {
      db.photos[slotKey] = true;
      await renderPhotos();
    }
    saveDB();

    const reader = new FileReader();
    reader.onload = () => {
      addRecordItem(file.name, '🖼️ Photo', 'Frame: ' + slotKey, reader.result);
    };
    reader.readAsDataURL(file);
  });

  renderPhotos();
}

/* ==================== 4. PROFILE, METERS, TAROT & FORTUNE ==================== */
function initProfileAndChaosWidgets() {
  const map = { 'field-mood': 'mood', 'field-song': 'song', 'field-tea': 'tea', 'polaroid-cap': 'polaroidCap' };
  Object.keys(map).forEach((elId) => {
    const key = map[elId];
    const el = document.getElementById(elId);
    if (!el) return;
    el.value = db.fields[key] || '';
    el.addEventListener('input', () => {
      db.fields[key] = el.value;
      saveDB();
    });
  });

  ['chaos', 'tea', 'y2k'].forEach((mKey) => {
    const rng = document.getElementById('rng-' + mKey);
    const val = document.getElementById('val-' + mKey);
    if (!rng || !val) return;
    rng.value = db.meters[mKey] || 80;
    val.textContent = rng.value + '%';
    rng.addEventListener('input', () => {
      db.meters[mKey] = Number(rng.value);
      val.textContent = rng.value + '%';
      saveDB();
    });
  });

  document.getElementById('btn-draw-tarot')?.addEventListener('click', () => {
    const c = TAROT_CARDS[Math.floor(Math.random() * TAROT_CARDS.length)];
    document.getElementById('tarot-display').innerHTML =
      `<div class="tarot-num">${c.num}</div><div class="tarot-icon">${c.icon}</div><div class="tarot-name">${c.name}</div><p class="tarot-msg">${c.msg}</p>`;
  });

  document.getElementById('btn-fortune')?.addEventListener('click', () => {
    document.getElementById('fortune-text').textContent = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
  });
}

/* ==================== 5. VIDEO TV ==================== */
function initVideoTV() {
  const screen = document.getElementById('tv-screen');
  const ytBtn = document.getElementById('btn-load-yt');
  const ytInput = document.getElementById('yt-url');
  const vidPicker = document.getElementById('local-vid-picker');
  if (!screen) return;

  let activeTvUrl = '';
  const setTvUrl = (nextUrl) => {
    if (activeTvUrl) URL.revokeObjectURL(activeTvUrl);
    activeTvUrl = nextUrl;
  };

  async function restoreVideoOfTheDay() {
    if (db.videoOfTheDay?.kind === 'yt' && db.videoOfTheDay.ytId) {
      screen.innerHTML = `<iframe src="https://www.youtube.com/embed/${db.videoOfTheDay.ytId}" allowfullscreen></iframe>`;
      return;
    }
    if (db.videoOfTheDay?.kind === 'local') {
      const blob = await idbGet(IDB_TV_STORE, TV_ACTIVE_KEY).catch(() => null);
      if (blob) {
        const url = URL.createObjectURL(blob);
        setTvUrl(url);
        screen.innerHTML = `<video src="${url}" controls loop playsinline></video>`;
      }
    }
  }

  ytBtn?.addEventListener('click', () => {
    const url = ytInput.value.trim();
    const match = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
    if (!match) return alert('Paste a valid YouTube link!');
    setTvUrl('');
    db.videoOfTheDay = { kind: 'yt', ytId: match[1] };
    saveDB();
    screen.innerHTML = `<iframe src="https://www.youtube.com/embed/${match[1]}" allowfullscreen></iframe>`;
    addRecordItem(`YouTube Clip (${match[1]})`, '📼 Video', url, '');
  });

  vidPicker?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    await idbPut(IDB_TV_STORE, TV_ACTIVE_KEY, file);
    db.videoOfTheDay = { kind: 'local', name: file.name };
    saveDB();
    const vidUrl = URL.createObjectURL(file);
    setTvUrl(vidUrl);
    screen.innerHTML = `<video src="${vidUrl}" controls autoplay loop playsinline></video>`;
    addRecordItem(file.name, '📼 Video', 'Local video clip', '');
  });

  restoreVideoOfTheDay();
}
/* ==================== 6. MULTI-PLAYLIST WINAMP ==================== */
const sessionUrls = {};
let trackIndex = 0;

function getActivePlaylist() {
  if (!db.playlists || !db.playlists.length) {
    db.playlists = [{ id: 'pl-1', name: '🥀 Default Mix', tracks: [] }];
    db.activePlaylistId = 'pl-1';
  }
  let found = db.playlists.find((p) => p.id === db.activePlaylistId);
  if (!found) {
    found = db.playlists[0];
    db.activePlaylistId = found.id;
  }
  return found;
}

function initWinampAndVinyl() {
  const audio = document.getElementById('audio-engine');
  const record = document.getElementById('vinyl-record');
  const titleEl = document.getElementById('lcd-title');
  const statusEl = document.getElementById('lcd-status');
  const eqEl = document.getElementById('lcd-eq');
  const queueEl = document.getElementById('amp-queue');
  const playBtn = document.getElementById('amp-play');
  const plSelect = document.getElementById('pl-select');
  if (!plSelect || !queueEl) return;

  function syncPlayerUI() {
    const isPlaying = Boolean(audio && !audio.paused && audio.src);
    if (playBtn) {
      playBtn.textContent = isPlaying ? '❚❚ PAUSE' : '▶ PLAY';
      playBtn.classList.toggle('is-playing', isPlaying);
    }
    if (eqEl) eqEl.classList.toggle('active', isPlaying);
    if (statusEl) statusEl.textContent = isPlaying ? 'PLAYING • STEREO' : 'PAUSED • READY';
    if (record) record.classList.toggle('spinning', Boolean(db.spinning && isPlaying));
  }

  function renderPlaylistDropdown() {
    plSelect.innerHTML = '';
    const active = getActivePlaylist();
    db.playlists.forEach((pl) => {
      const opt = document.createElement('option');
      opt.value = pl.id;
      opt.textContent = `${pl.name} (${pl.tracks.length})`;
      if (pl.id === active.id) opt.selected = true;
      plSelect.appendChild(opt);
    });
  }

  function renderQueue() {
    const active = getActivePlaylist();
    queueEl.innerHTML = '';
    if (!active.tracks.length) {
      queueEl.innerHTML = '<li style="opacity:0.7;cursor:default;">Empty playlist — click + MP3!</li>';
      return;
    }
    active.tracks.forEach((tr, idx) => {
      const li = document.createElement('li');
      li.textContent = `${idx + 1}. ${tr.name}`;
      if (idx === trackIndex) li.className = 'playing';
      li.addEventListener('click', () => loadAndPlay(idx));
      queueEl.appendChild(li);
    });
  }

  function loadAndPlay(idx) {
    const active = getActivePlaylist();
    if (!active.tracks.length || !audio) return;
    trackIndex = ((idx % active.tracks.length) + active.tracks.length) % active.tracks.length;
    const tr = active.tracks[trackIndex];
    const srcUrl = sessionUrls[tr.id];
    if (!srcUrl) {
      alert(`Audio file "${tr.name}" needs to be re-selected from your device for playback in this session.`);
      if (titleEl) titleEl.textContent = tr.name;
      return;
    }
    audio.src = srcUrl;
    if (titleEl) titleEl.textContent = tr.name;
    audio.play().then(syncPlayerUI).catch(syncPlayerUI);
    renderQueue();
  }

  plSelect.addEventListener('change', () => {
    db.activePlaylistId = plSelect.value;
    trackIndex = 0;
    saveDB();
    renderPlaylistDropdown();
    renderQueue();
  });

  document.getElementById('btn-new-pl')?.addEventListener('click', () => {
    const modal = document.getElementById('music-modal');
    if (modal) {
      modal.classList.remove('hidden');
      document.getElementById('music-new-pl-name')?.focus();
    }
  });

  document.getElementById('btn-del-pl')?.addEventListener('click', () => {
    if (db.playlists.length <= 1) return alert('Keep at least one playlist!');
    const active = getActivePlaylist();
    db.playlists = db.playlists.filter((p) => p.id !== active.id);
    db.activePlaylistId = db.playlists[0].id;
    trackIndex = 0;
    saveDB();
    renderPlaylistDropdown();
    renderQueue();
  });

  document.getElementById('mp3-picker')?.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const active = getActivePlaylist();
    const startIdx = active.tracks.length;
    files.forEach((f) => {
      const tid = 'trk-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
      sessionUrls[tid] = URL.createObjectURL(f);
      saveTrackBlob(tid, f);
      active.tracks.push({ id: tid, name: f.name });
      addRecordItem(f.name, '🎵 Music/PL', 'Playlist: ' + active.name, '');
    });
    saveDB();
    renderPlaylistDropdown();
    loadAndPlay(startIdx);
  });

  if (playBtn && audio) {
    playBtn.addEventListener('click', () => {
      const active = getActivePlaylist();
      if (!audio.src && active.tracks.length) return loadAndPlay(trackIndex);
      if (!audio.src) return alert('Load an MP3 or click a track in your playlist first!');
      if (audio.paused) audio.play().then(syncPlayerUI).catch(syncPlayerUI);
      else { audio.pause(); syncPlayerUI(); }
    });
    audio.addEventListener('play', syncPlayerUI);
    audio.addEventListener('pause', syncPlayerUI);
    audio.addEventListener('ended', () => loadAndPlay(trackIndex + 1));
  }

  document.getElementById('amp-prev')?.addEventListener('click', () => loadAndPlay(trackIndex - 1));
  document.getElementById('amp-next')?.addEventListener('click', () => loadAndPlay(trackIndex + 1));
  document.getElementById('btn-spin-toggle')?.addEventListener('click', () => {
    db.spinning = !db.spinning;
    saveDB();
    syncPlayerUI();
  });

  const spotifyBox = document.getElementById('spotify-box');
  document.getElementById('btn-spotify')?.addEventListener('click', () => {
    const raw = document.getElementById('spotify-link').value.trim();
    const m = raw.match(/open\.spotify\.com\/(track|playlist|album)\/([a-zA-Z0-9]+)/);
    if (!m) return alert('Paste a valid Spotify track, album, or playlist URL!');
    if (titleEl) titleEl.textContent = 'SPOTIFY STREAM';
    if (spotifyBox) {
      spotifyBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
          <a href="${raw}" target="_blank" rel="noopener" class="amp-key" style="text-decoration:none;">↗ Open in Spotify</a>
          <button type="button" class="tiny-sq" id="btn-clear-spotify" title="Remove Spotify box">✕</button>
        </div>
        <iframe src="https://open.spotify.com/embed/${m[1]}/${m[2]}?theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>
      `;
      spotifyBox.querySelector('#btn-clear-spotify')?.addEventListener('click', () => {
        spotifyBox.innerHTML = '';
        document.getElementById('spotify-link').value = '';
      });
    }
    addRecordItem(`Spotify ${m[1]} (${m[2]})`, '🔗 Link', raw, '');
  });

  renderPlaylistDropdown();
  renderQueue();
  syncPlayerUI();
}

/* ==================== 7. $14M SAVINGS TRACKER ==================== */
function renderSavings() {
  const totalEl = document.getElementById('sav-total');
  const leftEl = document.getElementById('sav-left');
  const pctEl = document.getElementById('sav-pct');
  const barEl = document.getElementById('sav-bar');
  const log = document.getElementById('sav-log');
  if (!totalEl || !log) return;

  const saved = Math.max(0, db.transactions.reduce((acc, t) => (t.type === 'income' ? acc + t.amount : acc - t.amount), 0));
  const left = Math.max(0, GOAL_COP - saved);
  const pct = Math.min(100, (saved / GOAL_COP) * 100);

  totalEl.textContent = formatCOP(saved);
  leftEl.textContent = formatCOP(left);
  pctEl.textContent = pct.toFixed(1) + '%';
  barEl.style.width = pct + '%';

  log.innerHTML = '';
  if (!db.transactions.length) {
    log.innerHTML = '<li><span>No entries logged yet</span></li>';
    return;
  }

  db.transactions.slice().reverse().forEach((t) => {
    const li = document.createElement('li');
    const sign = t.type === 'income' ? '+' : '-';
    const color = t.type === 'income' ? '#a3f7bf' : '#ff9ed2';
    li.innerHTML = `<span>${t.note} <small style="opacity:0.7;">(${t.category})</small></span><span><strong style="color:${color};">${sign}${formatCOP(t.amount)}</strong><button type="button" class="tiny-sq" data-rm-tx="${t.id}" style="margin-left:5px;">✕</button></span>`;
    log.appendChild(li);
  });

  log.querySelectorAll('[data-rm-tx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.rmTx);
      db.transactions = db.transactions.filter((t) => t.id !== id);
      saveDB();
      renderSavings();
    });
  });
}

function initSavings() {
  document.getElementById('sav-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.getElementById('sav-type').value;
    const amount = Number(document.getElementById('sav-amount').value);
    const category = document.getElementById('sav-cat').value;
    const note = document.getElementById('sav-note').value.trim();
    if (!amount || !note) return;
    db.transactions.push({ id: Date.now(), type, amount, category, note });
    saveDB();
    renderSavings();
    e.target.reset();
  });

  document.getElementById('sav-demo')?.addEventListener('click', () => {
    db.transactions = [
      { id: 1, type: 'income', amount: 3400000, category: '🎓 Indonesia Fund', note: 'Indonesia Savings Stash' },
      { id: 2, type: 'income', amount: 1850000, category: '💼 Paycheck / Gig', note: 'Monthly Paycheck' },
      { id: 3, type: 'expense', amount: 150000, category: '📜 IELTS & Docs', note: 'Document Translation' }
    ];
    saveDB();
    renderSavings();
  });
}

/* ==================== 8. TOP 4, ZINE, QUESTS & VAULT ==================== */
function renderTop4() {
  const row = document.getElementById('posters-row');
  if (!row) return;
  row.innerHTML = '';
  const picker = document.getElementById('universal-photo-picker');

  const loopItems = db.top4.concat(db.top4);
  loopItems.forEach((item, i) => {
    const idx = i % db.top4.length;
    const posterKey = 'poster-' + idx;
    const cachedSrc = photoSessionUrls[posterKey] || item.img || '';

    const card = document.createElement('div');
    card.className = 'poster-item';
    card.innerHTML =
      `<div class="poster-pic" data-poster-idx="${idx}" title="Click to upload poster/cover">` +
      (cachedSrc
        ? `<img src="${cachedSrc}" alt="${escapeHtml(item.title)}" style="width:100%;height:100%;object-fit:cover;" />`
        : '<div class="slot-placeholder"><span>🎬</span><small>+ cover</small></div>') +
      `</div><span class="poster-title" title="Click to rename">${escapeHtml(item.title)}</span>`;

    if (!cachedSrc && item.hasImg) {
      const imgEl = card.querySelector('.poster-pic img') || (() => {
        const el = document.createElement('img');
        el.alt = item.title;
        el.style.cssText = 'width:100%;height:100%;object-fit:cover;';
        const pic = card.querySelector('.poster-pic');
        pic.innerHTML = '';
        pic.appendChild(el);
        return el;
      })();
      getPhotoSrc(posterKey, '').then((src) => {
        if (src) imgEl.src = src;
      });
    }

    card.querySelector('[data-poster-idx]').addEventListener('click', () => {
      pendingSlotKey = posterKey;
      picker.value = '';
      picker.click();
    });

    const titleEl = card.querySelector('.poster-title');
    titleEl.addEventListener('click', () => {
      if (card.querySelector('.poster-rename-input')) return;

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'poster-rename-input';
      input.value = db.top4[idx].title;
      input.setAttribute('aria-label', 'Rename favorite');

      let done = false;
      const finish = (save) => {
        if (done) return;
        done = true;
        const next = input.value.trim();
        if (save && next) {
          db.top4[idx].title = next;
          saveDB();
          renderTop4();
        } else {
          input.replaceWith(titleEl);
        }
      };

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          finish(true);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          finish(false);
        }
      });
      input.addEventListener('blur', () => finish(true));

      titleEl.replaceWith(input);
      input.focus();
      input.select();
    });

    row.appendChild(card);
  });
}
function renderZineAndQuests() {
  const feed = document.getElementById('zine-feed');
  if (feed) {
    feed.innerHTML = '';
    db.notes.slice().reverse().forEach((n) => {
      const div = document.createElement('div');
      div.className = 'zine-card';
      div.innerHTML = `<div class="zine-meta"><span>${n.tag} • ${n.date}</span><button type="button" class="tiny-sq" data-rm-note="${n.id}">✕</button></div><div>${n.text}</div>`;
      feed.appendChild(div);
    });
    feed.querySelectorAll('[data-rm-note]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.rmNote);
        db.notes = db.notes.filter((n) => n.id !== id);
        saveDB();
        renderZineAndQuests();
      });
    });
  }

  const qList = document.getElementById('q-list');
  if (qList) {
    qList.innerHTML = '';
    db.quests.forEach((q) => {
      const li = document.createElement('li');
      if (q.done) li.className = 'done';
      li.innerHTML = `<label style="display:flex;align-items:center;gap:5px;cursor:pointer;"><input type="checkbox" ${q.done ? 'checked' : ''} data-q-chk="${q.id}" style="width:auto;" /><span>${q.text}</span></label><button type="button" class="tiny-sq" data-q-rm="${q.id}">✕</button>`;
      qList.appendChild(li);
    });
    qList.querySelectorAll('[data-q-chk]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = Number(cb.dataset.qChk);
        const item = db.quests.find((q) => q.id === id);
        if (item) item.done = cb.checked;
        saveDB();
        renderZineAndQuests();
      });
    });
    qList.querySelectorAll('[data-q-rm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.qRm);
        db.quests = db.quests.filter((q) => q.id !== id);
        saveDB();
        renderZineAndQuests();
      });
    });
  }
}

function initZineQuestsAndVault() {
  document.getElementById('btn-post-zine')?.addEventListener('click', () => {
    const ta = document.getElementById('zine-text');
    const text = ta.value.trim();
    if (!text) return;
    db.notes.push({ id: Date.now(), tag: document.getElementById('zine-tag').value, text, date: new Date().toLocaleDateString('es-CO') });
    ta.value = '';
    saveDB();
    renderZineAndQuests();
  });

  document.getElementById('q-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('q-input');
    const text = inp.value.trim();
    if (!text) return;
    db.quests.push({ id: Date.now(), text, done: false });
    inp.value = '';
    saveDB();
    renderZineAndQuests();
  });

  const modal = document.getElementById('vault-modal');
  document.getElementById('btn-open-vault')?.addEventListener('click', () => modal.classList.remove('hidden'));
  document.getElementById('btn-close-vault')?.addEventListener('click', () => modal.classList.add('hidden'));

  document.getElementById('btn-export')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'softea-room-records-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
  });

  document.getElementById('input-import')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        db = Object.assign(cloneDefaults(), JSON.parse(reader.result));
        saveDB();
        applyVibe();
        renderPhotos();
        renderSavings();
        renderTop4();
        renderZineAndQuests();
        renderRecords();
        alert('Backup restored! ✨');
      } catch (err) {
        alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  });
}

/* ==================== PWA & INDEXEDDB MEDIA ==================== */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

const IDB_NAME = 'softea_media_db';
const IDB_STORE = 'tracks';
const IDB_DVD_STORE = 'dvd_discs';
const IDB_EPUB_STORE = 'epubs';
const IDB_TV_STORE = 'tv_clips';
const IDB_PHOTO_STORE = 'photos';
const TV_ACTIVE_KEY = 'video-of-the-day';
if (!Array.isArray(db.dvdLibrary)) db.dvdLibrary = [];
if (!Array.isArray(db.epubLibrary)) db.epubLibrary = [];
if (!Array.isArray(db.epubBookmarks)) db.epubBookmarks = [];
if (!Array.isArray(db.epubHighlights)) db.epubHighlights = [];
if (!Array.isArray(db.closetStash)) db.closetStash = [];

function openMediaDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 4);
    req.onupgradeneeded = () => {
      const idb = req.result;
      if (!idb.objectStoreNames.contains(IDB_STORE)) idb.createObjectStore(IDB_STORE);
      if (!idb.objectStoreNames.contains(IDB_DVD_STORE)) idb.createObjectStore(IDB_DVD_STORE);
      if (!idb.objectStoreNames.contains(IDB_EPUB_STORE)) idb.createObjectStore(IDB_EPUB_STORE);
      if (!idb.objectStoreNames.contains(IDB_TV_STORE)) idb.createObjectStore(IDB_TV_STORE);
      if (!idb.objectStoreNames.contains(IDB_PHOTO_STORE)) idb.createObjectStore(IDB_PHOTO_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbPut(storeName, key, val) {
  return openMediaDB().then((idb) => new Promise((resolve, reject) => {
    const tx = idb.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(val, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  }));
}

function idbGet(storeName, key) {
  return openMediaDB().then((idb) => new Promise((resolve, reject) => {
    const tx = idb.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
}

function idbDelete(storeName, key) {
  return openMediaDB().then((idb) => new Promise((resolve, reject) => {
    const tx = idb.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  }));
}

function saveTrackBlob(trackId, blob) { return idbPut(IDB_STORE, trackId, blob); }
function getTrackBlob(trackId) { return idbGet(IDB_STORE, trackId); }

async function hydrateOfflineTracks() {
  if (!db.playlists) return;
  for (const pl of db.playlists) {
    for (const tr of pl.tracks) {
      if (!sessionUrls[tr.id]) {
        const blob = await getTrackBlob(tr.id).catch(() => null);
        if (blob) sessionUrls[tr.id] = URL.createObjectURL(blob);
      }
    }
  }
}

/* ==================== DVD PLAYER ==================== */
function srtToVtt(text) {
  const clean = text.replace(/\r+/g, '').trim();
  if (clean.startsWith('WEBVTT')) return clean;
  return 'WEBVTT\n\n' + clean.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
}

function initDVDPlayer() {
  const screen = document.getElementById('dvd-screen');
  const titleInp = document.getElementById('dvd-title-inp');
  const ytBtn = document.getElementById('dvd-yt-btn');
  const ytInp = document.getElementById('dvd-yt-url');
  const fileInp = document.getElementById('dvd-file');
  const subInput = document.getElementById('dvd-sub-file');
  const toggleBtn = document.getElementById('dvd-sub-toggle');
  const statusEl = document.getElementById('dvd-sub-status');
  const gridEl = document.getElementById('dvd-library-grid');
  if (!screen) return;

  let ccEnabled = true, activeDiscId = null, activeVideoUrl = '', activeSubUrl = '';

  function attachSubToVideo(vid, subUrl) {
    if (!vid || !subUrl) return;
    vid.querySelectorAll('track').forEach((t) => t.remove());
    const track = document.createElement('track');
    track.kind = 'subtitles'; track.label = 'Loaded Subs'; track.srclang = 'en'; track.src = subUrl; track.default = ccEnabled;
    vid.appendChild(track);
    if (vid.textTracks[0]) vid.textTracks[0].mode = ccEnabled ? 'showing' : 'hidden';
  }

  async function playDisc(disc) {
    activeDiscId = disc.id;
    if (activeVideoUrl) URL.revokeObjectURL(activeVideoUrl);
    if (activeSubUrl) URL.revokeObjectURL(activeSubUrl);
    activeVideoUrl = ''; activeSubUrl = '';

    if (disc.kind === 'yt' && disc.ytId) {
      screen.innerHTML = `<iframe src="https://www.youtube.com/embed/${disc.ytId}" allowfullscreen></iframe>`;
      if (statusEl) statusEl.textContent = `Playing YT disc: ${disc.title}`;
      return;
    }
    const blob = await idbGet(IDB_DVD_STORE, disc.id).catch(() => null);
    if (!blob) return alert('Local video file missing—re-add this disc.');
    activeVideoUrl = URL.createObjectURL(blob);
    screen.innerHTML = `<video src="${activeVideoUrl}" controls autoplay playsinline></video>`;
    const vid = screen.querySelector('video');
    if (disc.subText) {
      activeSubUrl = URL.createObjectURL(new Blob([srtToVtt(disc.subText)], { type: 'text/vtt' }));
      attachSubToVideo(vid, activeSubUrl);
      if (statusEl) statusEl.textContent = `Playing ${disc.title} + subs`;
    } else if (statusEl) statusEl.textContent = `Playing ${disc.title} (no subs attached)`;
  }

  function renderLibrary() {
    if (!gridEl) return;
    gridEl.innerHTML = '';
    if (!db.dvdLibrary.length) {
      gridEl.innerHTML = '<div class="dvd-disc-card">No discs saved yet. Load a YouTube link or MP4/WebM above!</div>';
      return;
    }
    db.dvdLibrary.forEach((disc) => {
      const card = document.createElement('div');
      card.className = 'dvd-disc-card';
      const badge = disc.kind === 'yt' ? 'YT' : disc.subText ? 'MP4+SUB' : 'MP4';
      card.innerHTML = `<span>[${badge}]</span><div class="dvd-disc-title">${disc.title}</div><div class="dvd-disc-actions"><button type="button" class="cutout-btn" data-play="${disc.id}">▶ Play</button><button type="button" class="tiny-sq" data-del="${disc.id}">✕</button></div>`;
      card.querySelector('[data-play]').addEventListener('click', () => playDisc(disc));
      card.querySelector('[data-del]').addEventListener('click', async () => {
        db.dvdLibrary = db.dvdLibrary.filter((x) => x.id !== disc.id);
        await idbDelete(IDB_DVD_STORE, disc.id).catch(() => {});
        saveDB();
        renderLibrary();
      });
      gridEl.appendChild(card);
    });
  }

  ytBtn?.addEventListener('click', () => {
    const raw = ytInp.value.trim();
    const m = raw.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
    if (!m) return alert('Paste a valid YouTube link!');
    const disc = { id: 'dvd-' + Date.now(), kind: 'yt', ytId: m[1], title: (titleInp?.value || '').trim() || `YouTube (${m[1]})`, subText: '' };
    db.dvdLibrary.unshift(disc); saveDB(); renderLibrary(); playDisc(disc);
  });

  fileInp?.addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const disc = { id: 'dvd-' + Date.now(), kind: 'local', title: (titleInp?.value || '').trim() || f.name, subText: '' };
    await idbPut(IDB_DVD_STORE, disc.id, f);
    db.dvdLibrary.unshift(disc); saveDB(); renderLibrary(); playDisc(disc);
  });

  subInput?.addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const vtt = srtToVtt(await f.text());
    if (activeSubUrl) URL.revokeObjectURL(activeSubUrl);
    activeSubUrl = URL.createObjectURL(new Blob([vtt], { type: 'text/vtt' }));
    attachSubToVideo(screen.querySelector('video'), activeSubUrl);
    if (activeDiscId) {
      const target = db.dvdLibrary.find((d) => d.id === activeDiscId);
      if (target) { target.subText = vtt; saveDB(); renderLibrary(); }
    }
    if (statusEl) statusEl.textContent = `Loaded subs: ${f.name}`;
  });

  toggleBtn?.addEventListener('click', () => {
    ccEnabled = !ccEnabled;
    toggleBtn.textContent = ccEnabled ? 'CC: ON' : 'CC: OFF';
    const vid = screen.querySelector('video');
    if (vid && vid.textTracks[0]) vid.textTracks[0].mode = ccEnabled ? 'showing' : 'hidden';
  });

  renderLibrary();
}

/* ==================== CLUELESS CLOSET + STORED RACK ==================== */
function initCluelessCloset() {
  if (!db.closet) db.closet = {};
  if (!Array.isArray(db.closetStash)) db.closetStash = [];
  const picker = document.getElementById('closet-photo-picker');
  const rack = document.getElementById('closet-rack-grid');
  const slots = ['top', 'bottom', 'shoes', 'acc'];
  let activeClosetKey = null;
  let activeFilter = 'all';

  function renderCloset() {
    slots.forEach((k) => {
      const img = document.getElementById('c-img-' + k);
      const ph = document.getElementById('c-ph-' + k);
      if (!img || !ph) return;
      if (db.closet[k]) {
        img.src = db.closet[k]; img.classList.remove('hidden'); ph.classList.add('hidden');
      } else {
        img.classList.add('hidden'); ph.classList.remove('hidden');
      }
    });
    renderRack();
  }

  function renderRack() {
    if (!rack) return;
    const items = activeFilter === 'all' ? db.closetStash : db.closetStash.filter((x) => x.category === activeFilter);
    rack.innerHTML = '';
    if (!items.length) {
      rack.innerHTML = '<div style="font-family:var(--f-pixel);font-size:11px;opacity:0.8;">No stored items in this category yet—upload above!</div>';
      return;
    }
    items.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'closet-rack-item';
      card.innerHTML = `<img src="${item.src}" alt="${item.name}" title="Click to equip" /><div class="closet-rack-foot"><span>${item.category.toUpperCase()}</span><button type="button" class="tiny-sq" data-del-stash="${item.id}">✕</button></div>`;
      card.querySelector('img').addEventListener('click', () => {
        db.closet[item.category] = item.src;
        saveDB();
        renderCloset();
      });
      card.querySelector('[data-del-stash]').addEventListener('click', () => {
        db.closetStash = db.closetStash.filter((x) => x.id !== item.id);
        saveDB();
        renderRack();
      });
      rack.appendChild(card);
    });
  }

  document.querySelectorAll('[data-closet]').forEach((el) => {
    el.addEventListener('click', () => {
      activeClosetKey = el.dataset.closet;
      if (picker) { picker.value = ''; picker.click(); }
    });
  });

  document.querySelectorAll('[data-closet-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.closetFilter;
      document.querySelectorAll('[data-closet-filter]').forEach((b) => b.classList.toggle('active', b === btn));
      renderRack();
    });
  });

  picker?.addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f || !activeClosetKey) return;
    const cat = activeClosetKey;
    const r = new FileReader();
    r.onload = () => {
      db.closet[cat] = r.result;
      db.closetStash.unshift({ id: 'cl-' + Date.now(), category: cat, name: f.name, src: r.result });
      activeClosetKey = null;
      saveDB();
      renderCloset();
    };
    r.readAsDataURL(f);
  });

  document.getElementById('closet-shuffle')?.addEventListener('click', () => {
    slots.forEach((k) => {
      const pool = db.closetStash.filter((x) => x.category === k);
      if (pool.length) db.closet[k] = pool[Math.floor(Math.random() * pool.length)].src;
    });
    saveDB();
    renderCloset();
  });

  document.getElementById('closet-clear')?.addEventListener('click', () => {
    db.closet = {};
    saveDB();
    renderCloset();
  });

  renderCloset();
}

/* ==================== SECRET JOURNAL ==================== */
function initSecretJournal() {
  if (!db.diary) db.diary = [];
  const list = document.getElementById('dj-list');
  if (!list) return;

  function renderDiary() {
    list.innerHTML = db.diary.slice().reverse().map((d) => `<li><strong>${d.title}</strong> <small>(${d.date})</small><br/>${d.body}</li>`).join('');
  }

  document.getElementById('dj-save')?.addEventListener('click', () => {
    const title = document.getElementById('dj-title').value.trim() || 'Untitled';
    const body = document.getElementById('dj-body').value.trim();
    if (!body) return;
    db.diary.push({ title, body, date: new Date().toLocaleDateString('es-CO') });
    document.getElementById('dj-title').value = '';
    document.getElementById('dj-body').value = '';
    saveDB(); renderDiary();
  });

  renderDiary();
}

/* ==================== ARCADE ==================== */
function initMiniGame() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('game-score');
  const livesEl = document.getElementById('game-lives');
  let mode = 'breaker', rafId = null, score = 0, lives = 3, running = false;
  const paddle = { w: 96, h: 14, x: 230, y: canvas.height - 28 };
  const ball = { x: 280, y: 260, r: 7, dx: 3.2, dy: -3.4 };
  let bricks = [], basketX = 240, drops = [];

  function resetBricks() {
    bricks = [];
    const cols = 8, rows = 4, pad = 6, bw = (canvas.width - pad * (cols + 1)) / cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      bricks.push({ x: pad + c * (bw + pad), y: 36 + r * 24, w: bw, h: 16, alive: true, color: ['#ff4fa0', '#ffd166', '#00f5d4', '#b84279'][r % 4] });
    }
  }

  function setPointerX(clientX) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, x - paddle.w / 2));
    basketX = Math.max(0, Math.min(canvas.width - 44, x - 22));
  }

  canvas.addEventListener('mousemove', (e) => setPointerX(e.clientX));
  canvas.addEventListener('touchmove', (e) => { if (e.touches[0]) setPointerX(e.touches[0].clientX); }, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { paddle.x -= 24; basketX -= 24; }
    if (e.key === 'ArrowRight') { paddle.x += 24; basketX += 24; }
  });

  document.getElementById('mode-breaker')?.addEventListener('click', () => { mode = 'breaker'; running = false; });
  document.getElementById('mode-matcha')?.addEventListener('click', () => { mode = 'matcha'; running = false; });

  document.getElementById('game-start')?.addEventListener('click', () => {
    cancelAnimationFrame(rafId);
    score = 0; lives = 3; drops = []; running = true;
    if (scoreEl) scoreEl.textContent = '0'; if (livesEl) livesEl.textContent = '3';
    paddle.x = (canvas.width - paddle.w) / 2; ball.x = canvas.width / 2; ball.y = canvas.height - 55; ball.dx = 3.2; ball.dy = -3.4;
    resetBricks(); loop();
  });

  function loop() {
    if (!running) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (mode === 'breaker') {
      bricks.forEach((b) => {
        if (!b.alive) return;
        ctx.fillStyle = b.color; ctx.fillRect(b.x, b.y, b.w, b.h);
        if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
          b.alive = false; ball.dy *= -1; score += 25; if (scoreEl) scoreEl.textContent = score;
        }
      });
      ctx.fillStyle = '#ffd166'; ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
      ball.x += ball.dx; ball.y += ball.dy;
      if (ball.x - ball.r < 0 || ball.x + ball.r > canvas.width) ball.dx *= -1;
      if (ball.y - ball.r < 0) ball.dy *= -1;
      if (ball.y + ball.r >= paddle.y && ball.x >= paddle.x && ball.x <= paddle.x + paddle.w && ball.dy > 0) {
        ball.dx = ((ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2)) * 4.6;
        ball.dy = -Math.abs(ball.dy);
      }
      if (ball.y - ball.r > canvas.height) {
        lives -= 1; if (livesEl) livesEl.textContent = lives;
        if (lives <= 0) { running = false; return; }
        ball.x = paddle.x + paddle.w / 2; ball.y = paddle.y - 16; ball.dy = -3.4;
      }
      ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fillStyle = '#00f5d4'; ctx.fill();
    } else {
      if (Math.random() < 0.04) drops.push({ x: Math.random() * (canvas.width - 24), y: 0, icon: Math.random() > 0.5 ? '🍵' : '🌟' });
      ctx.font = '26px serif'; ctx.fillText('🧺', basketX, canvas.height - 12);
      drops = drops.filter((d) => {
        d.y += 2.7; ctx.fillText(d.icon, d.x, d.y);
        if (d.y > canvas.height - 32 && d.x > basketX - 16 && d.x < basketX + 42) { score += 10; if (scoreEl) scoreEl.textContent = score; return false; }
        return d.y < canvas.height + 24;
      });
    }
    rafId = requestAnimationFrame(loop);
  }
}

/* ==================== FULL-PAGE VIEW SWITCHER ==================== */
function initViewTabs() {
  const tabs = document.querySelectorAll('.view-tab');
  const views = document.querySelectorAll('.page-view');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.dataset.view;
      tabs.forEach((t) => t.classList.toggle('active', t === tab));
      views.forEach((v) => v.classList.toggle('hidden', v.id !== targetId));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

/* ==================== EPUB LOUNGE + ZIP IMPORTER + HIGHLIGHTS ==================== */
function initEpubReader() {
  const picker = document.getElementById('epub-picker');
  const zipPicker = document.getElementById('epub-zip-picker');
  const searchInp = document.getElementById('epub-search');
  const shelf = document.getElementById('epub-shelf');
  const shelfWrap = shelf ? shelf.parentElement : null;
  const shelfLeftBtn = document.getElementById('epub-shelf-left');
  const shelfRightBtn = document.getElementById('epub-shelf-right');
  const stageWrap = document.getElementById('epub-stage-wrap');
  const exitFsBtn = document.getElementById('epub-exit-fs');
  const fsHud = document.getElementById('epub-fs-hud');
  const fsTitle = document.getElementById('epub-fs-title');
  const fsPrev = document.getElementById('epub-fs-prev');
  const fsNext = document.getElementById('epub-fs-next');
  const fsNoteInp = document.getElementById('epub-fs-note-inp');
  const fsSaveHl = document.getElementById('epub-fs-save-hl');
  const fsBookmark = document.getElementById('epub-fs-bookmark');
  const fsNotesToggle = document.getElementById('epub-fs-notes-toggle');
  const fsDrawer = document.getElementById('epub-fs-drawer');
  const fsDrawerClose = document.getElementById('epub-fs-drawer-close');
  const fsHlList = document.getElementById('epub-fs-hl-list');
  const fsBtn = document.getElementById('epub-fullscreen');
  const viewerEl = document.getElementById('epub-viewer');
  const metaBox = document.getElementById('epub-book-meta');
  const fontSel = document.getElementById('epub-font');
  const themeSel = document.getElementById('epub-theme');
  const lineSel = document.getElementById('epub-line-height');
  const dirSel = document.getElementById('epub-dir');
  const statusEl = document.getElementById('epub-status');
  const bmBtn = document.getElementById('epub-bookmark-btn');
  const noteInp = document.getElementById('epub-note-inp');
  const hlBtn = document.getElementById('epub-save-hl');
  const bmList = document.getElementById('epub-bookmarks-list');
  const hlList = document.getElementById('epub-highlights-list');
  const bmScope = document.getElementById('epub-bm-scope');
  const hlScope = document.getElementById('epub-hl-scope');
  if (!picker || !shelf || !viewerEl || typeof ePub === 'undefined') return;

  let book = null;
  let rendition = null;
  let fontSize = 108;
  let activeBook = null;
  let currentCfi = '';
  let selectedText = '';
  let selectedCfi = '';
  let hlColor = '#ffd166';

  function isEpubViewActive() {
    const sec = document.getElementById('view-epub');
    return sec && !sec.classList.contains('hidden');
  }

  function applyReaderStyle() {
    if (stageWrap) {
      stageWrap.className = 'epub-stage ' + (themeSel ? themeSel.value : 'theme-paper');
    }
    if (!rendition) return;
    const night = themeSel && themeSel.value === 'theme-night';
    const dirVal = dirSel ? dirSel.value : 'ltr';

    rendition.themes.fontSize(fontSize + '%');
    rendition.themes.font(fontSel ? fontSel.value : 'Georgia, serif');
    rendition.themes.override('line-height', lineSel ? lineSel.value : '1.75');
    rendition.themes.override('color', night ? '#f6e7ff' : '#241320');
    rendition.themes.override('background', 'transparent');

    if (dirVal === 'vertical-rl') {
      rendition.themes.override('writing-mode', 'vertical-rl');
      rendition.themes.override('text-orientation', 'mixed');
    } else {
      rendition.themes.override('writing-mode', 'horizontal-tb');
      rendition.themes.override('text-orientation', 'mixed');
      try { rendition.direction(dirVal); } catch {}
    }
  }

  function setHighlightColor(color) {
    hlColor = color || '#ffd166';
    document.querySelectorAll('.hl-swatch').forEach((b) => {
      b.classList.toggle('active', b.dataset.hlColor === hlColor);
    });
  }

  function captureIframeSelection() {
    if (!rendition) return;
    const contentsList = rendition.getContents?.() || [];
    for (const c of contentsList) {
      const sel = c?.window?.getSelection?.();
      const txt = sel ? sel.toString().trim() : '';
      if (txt) {
        selectedText = txt;
        try {
          const range = sel.getRangeAt(0);
          const cfi = c.cfiFromRange?.(range);
          if (cfi) selectedCfi = cfi;
        } catch {}
        return;
      }
    }
  }

  function renderFsHighlights() {
    if (!fsHlList) return;
    const items = activeBook ? db.epubHighlights.filter((h) => h.bookId === activeBook.id) : [];
    fsHlList.innerHTML = items.length ? '' : '<li><span>No highlights in this book yet.</span></li>';

    items.forEach((h) => {
      const li = document.createElement('li');
      li.style.borderLeft = `6px solid ${h.color || '#ffd166'}`;
      li.innerHTML = `<div><strong>“${h.quote}”</strong>${h.note ? `<br/><small>💬 ${h.note}</small>` : ''}</div><span style="display:flex;flex-direction:column;gap:4px;"><button type="button" class="tiny-sq" data-edit-fs-hl="${h.id}">Edit</button><button type="button" class="tiny-sq" data-del-fs-hl="${h.id}">✕</button></span>`;
      li.querySelector('[data-edit-fs-hl]')?.addEventListener('click', () => {
        const nextNote = prompt('Edit comment for this highlight:', h.note || '');
        if (nextNote === null) return;
        h.note = nextNote.trim();
        saveDB();
        renderAnnotations();
        renderFsHighlights();
      });
      li.querySelector('[data-del-fs-hl]')?.addEventListener('click', () => {
        if (rendition && h.cfi) {
          try { rendition.annotations.remove(h.cfi, 'highlight'); } catch {}
        }
        db.epubHighlights = db.epubHighlights.filter((x) => x.id !== h.id);
        saveDB();
        renderAnnotations();
        renderFsHighlights();
        renderMeta();
      });
      fsHlList.appendChild(li);
    });
  }

  function saveHighlight(sourceInput) {
    if (!activeBook) return alert('Open an EPUB first!');
    captureIframeSelection();
    const typed = (sourceInput?.value || '').trim();
    const quote = selectedText || typed;
    if (!quote) return alert('Highlight text inside the book or type a comment first!');
    const note = selectedText ? typed : '';
    const cfi = selectedCfi || currentCfi;

    if (cfi && rendition) {
      try {
        rendition.annotations.highlight(cfi, {}, () => {}, 'hl', {
          fill: hlColor,
          'fill-opacity': '0.45'
        });
      } catch {}
    }

    db.epubHighlights.unshift({
      id: 'hl-' + Date.now(),
      bookId: activeBook.id,
      bookTitle: activeBook.title,
      cfi,
      quote,
      note,
      color: hlColor
    });
    if (sourceInput) sourceInput.value = '';
    if (noteInp) noteInp.value = '';
    if (fsNoteInp) fsNoteInp.value = '';
    selectedText = '';
    selectedCfi = '';
    saveDB();
    renderAnnotations();
    renderFsHighlights();
    renderMeta();
    if (statusEl) statusEl.textContent = 'Saved highlight & comment!';
  }

  function syncFullscreenButton() {
    const activeFs = document.fullscreenElement === stageWrap || document.webkitFullscreenElement === stageWrap;
    if (fsBtn) fsBtn.textContent = activeFs ? '🗗 Exit Reader' : '⛶ Fullscreen';
    if (exitFsBtn) exitFsBtn.classList.toggle('hidden', !activeFs);
    if (fsHud) fsHud.classList.toggle('hidden', !activeFs);
    if (fsTitle) fsTitle.textContent = activeBook?.title || 'EPUB Reader';
    if (!activeFs) {
      fsDrawer?.classList.add('hidden');
    } else {
      renderFsHighlights();
    }
    if (rendition) {
      setTimeout(() => {
        try { rendition.resize(); } catch {}
      }, 80);
    }
  }

  function renderMeta() {
    if (!metaBox) return;
    if (!activeBook) {
      metaBox.textContent = 'No book selected yet.';
      if (bmScope) bmScope.textContent = '';
      if (hlScope) hlScope.textContent = '';
      return;
    }
    const hlCount = db.epubHighlights.filter((h) => h.bookId === activeBook.id).length;
    const bmCount = db.epubBookmarks.filter((b) => b.bookId === activeBook.id).length;
    metaBox.innerHTML = `<strong>${activeBook.title}</strong> — ${hlCount} highlight(s) • ${bmCount} bookmark(s) • Saved CFI: <code>${activeBook.cfi ? activeBook.cfi.slice(0, 28) + '…' : 'start'}</code>`;
    if (bmScope) bmScope.textContent = `(${activeBook.title})`;
    if (hlScope) hlScope.textContent = `(${activeBook.title})`;
  }

  function renderAnnotations() {
    if (bmList) {
      const items = activeBook ? db.epubBookmarks.filter((b) => b.bookId === activeBook.id) : [];
      bmList.innerHTML = activeBook
        ? (items.length ? '' : '<li><span>No bookmarks in this book yet</span></li>')
        : '<li><span>Select a book to view its bookmarks</span></li>';

      items.forEach((b) => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${b.label}</span><span><button type="button" class="tiny-sq" data-go="${b.cfi}">Go</button> <button type="button" class="tiny-sq" data-del-bm="${b.id}">✕</button></span>`;
        li.querySelector('[data-go]')?.addEventListener('click', () => rendition?.display(b.cfi));
        li.querySelector('[data-del-bm]')?.addEventListener('click', () => {
          db.epubBookmarks = db.epubBookmarks.filter((x) => x.id !== b.id);
          saveDB();
          renderAnnotations();
          renderMeta();
        });
        bmList.appendChild(li);
      });
    }

    if (hlList) {
      const items = activeBook ? db.epubHighlights.filter((h) => h.bookId === activeBook.id) : [];
      hlList.innerHTML = activeBook
        ? (items.length ? '' : '<li><span>Select text in this book, pick a color, add a comment, and click Save Highlight.</span></li>')
        : '<li><span>Select a book to view its highlights</span></li>';

      items.forEach((h) => {
        const li = document.createElement('li');
        li.style.borderLeft = `6px solid ${h.color || '#ffd166'}`;
        li.innerHTML = `<div><strong>“${h.quote}”</strong>${h.note ? `<br/><small>💬 ${h.note}</small>` : ''}</div><span><button type="button" class="tiny-sq" data-edit-hl="${h.id}">Edit</button> <button type="button" class="tiny-sq" data-go-hl="${h.cfi}">Go</button> <button type="button" class="tiny-sq" data-del-hl="${h.id}">✕</button></span>`;
        li.querySelector('[data-edit-hl]')?.addEventListener('click', () => {
          const nextNote = prompt('Edit comment for this highlight:', h.note || '');
          if (nextNote === null) return;
          h.note = nextNote.trim();
          saveDB();
          renderAnnotations();
          renderFsHighlights();
        });
        li.querySelector('[data-go-hl]')?.addEventListener('click', () => {
          if (h.cfi) rendition?.display(h.cfi);
        });
        li.querySelector('[data-del-hl]')?.addEventListener('click', () => {
          if (rendition && h.cfi) {
            try { rendition.annotations.remove(h.cfi, 'highlight'); } catch {}
          }
          db.epubHighlights = db.epubHighlights.filter((x) => x.id !== h.id);
          saveDB();
          renderAnnotations();
          renderFsHighlights();
          renderMeta();
        });
        hlList.appendChild(li);
      });
    }
  }

  async function blobToSmallDataUrl(blob) {
    if (!blob) return '';
    const dataUrl = await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(typeof r.result === 'string' ? r.result : '');
      r.onerror = () => resolve('');
      r.readAsDataURL(blob);
    });
    if (!dataUrl.startsWith('data:image/')) return '';

    return await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 180 / img.width);
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => resolve('');
      img.src = dataUrl;
    });
  }

  async function extractCoverDataUrl(arrayBuffer) {
    let tempBook = null;
    try {
      tempBook = ePub(arrayBuffer.slice(0));
      await tempBook.ready;

      const coverUrl = await tempBook.coverUrl();
      if (coverUrl) {
        if (/^(blob:|data:|https?:)/i.test(coverUrl)) {
          const fetched = await fetch(coverUrl).then((r) => r.blob()).catch(() => null);
          const out = await blobToSmallDataUrl(fetched);
          if (out) return out;
        }
        const blob = await tempBook.archive?.getBlob?.(coverUrl).catch(() => null);
        const out = await blobToSmallDataUrl(blob);
        if (out) return out;
      }

      if (typeof JSZip !== 'undefined') {
        const zip = await JSZip.loadAsync(arrayBuffer.slice(0));
        const files = Object.values(zip.files).filter((f) => !f.dir);
        const coverEntry =
          files.find((f) => /\.(jpe?g|png|webp)$/i.test(f.name) && /cover|jacket|front/i.test(f.name)) ||
          files.find((f) => /\.(jpe?g|png|webp)$/i.test(f.name));
        if (coverEntry) {
          return await blobToSmallDataUrl(await coverEntry.async('blob'));
        }
      }
      return '';
    } catch {
      return '';
    } finally {
      try { tempBook?.destroy?.(); } catch {}
    }
  }

  async function backfillMissingCovers() {
    let changed = false;
    for (const meta of db.epubLibrary) {
      if (meta.cover) continue;
      const buf = await idbGet(IDB_EPUB_STORE, meta.id).catch(() => null);
      if (!buf) continue;
      const cover = await extractCoverDataUrl(buf);
      if (cover) {
        meta.cover = cover;
        changed = true;
      }
    }
    if (changed) {
      saveDB();
      
      renderShelf();
    }
  }

  function handleArrowKey(e) {
    if (!isEpubViewActive() || !rendition) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      rendition.next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      rendition.prev();
    } else if (e.key === 'Escape' && (document.fullscreenElement || document.webkitFullscreenElement)) {
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)?.catch?.(() => {});
    }
  }

  function bindRenditionKeys() {
    if (!rendition) return;
    rendition.on('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (e.key === 'ArrowRight') rendition.next();
        if (e.key === 'ArrowLeft') rendition.prev();
      }
    });
  }

  async function openBook(meta) {
    activeBook = meta;
    selectedText = '';
    selectedCfi = '';
    renderShelf();
    renderAnnotations();
    renderFsHighlights();
    renderMeta();
    syncFullscreenButton();

    const buf = await idbGet(IDB_EPUB_STORE, meta.id).catch(() => null);
    if (!buf) {
      if (statusEl) statusEl.textContent = 'File missing in storage—re-add ' + meta.title;
      return;
    }

    if (book) book.destroy();
    viewerEl.innerHTML = '';
    book = ePub(buf);
    rendition = book.renderTo(viewerEl, { width: '100%', height: '100%', flow: 'paginated' });
    await rendition.display(meta.cfi || undefined);
    applyReaderStyle();
    bindRenditionKeys();

    db.epubHighlights
      .filter((h) => h.bookId === meta.id && h.cfi)
      .forEach((h) => {
        try {
          rendition.annotations.highlight(h.cfi, {}, () => {}, 'hl', {
            fill: h.color || '#ffd166',
            'fill-opacity': '0.45'
          });
        } catch {}
      });

    rendition.on('relocated', (loc) => {
      currentCfi = loc.start.cfi;
      meta.cfi = currentCfi;
      saveDB();
      renderMeta();
    });

    rendition.on('selected', (cfiRange, contents) => {
      selectedCfi = cfiRange;
      selectedText = contents.window.getSelection().toString().trim();
      if (selectedText && statusEl) {
        statusEl.textContent = 'Selected: “' + selectedText.slice(0, 48) + '”';
      }
    });

    if (statusEl) statusEl.textContent = 'Reading: ' + meta.title;
  }
async function removeEpubBook(bookId) {
    db.epubLibrary = db.epubLibrary.filter((b) => b.id !== bookId);
    db.epubBookmarks = db.epubBookmarks.filter((b) => b.bookId !== bookId);
    db.epubHighlights = db.epubHighlights.filter((h) => h.bookId !== bookId);
    await idbDelete(IDB_EPUB_STORE, bookId).catch(() => {});

    if (activeBook && activeBook.id === bookId) {
      activeBook = null;
      currentCfi = '';
      selectedText = '';
      selectedCfi = '';
      try { book?.destroy?.(); } catch {}
      book = null;
      rendition = null;
      viewerEl.innerHTML = '';
      if (statusEl) statusEl.textContent = 'Book removed from shelf.';
      syncFullscreenButton();
    }

    saveDB();
    renderShelf();
    renderAnnotations();
    renderFsHighlights();
    renderMeta();
  }
  function renderShelf() {
    const q = (searchInp?.value || '').trim().toLowerCase();
    const list = q ? db.epubLibrary.filter((b) => b.title.toLowerCase().includes(q)) : db.epubLibrary;

    shelf.innerHTML = '';
    shelf.classList.add('no-spin');
    if (!list.length) {
      shelf.innerHTML = '<div style="font-family:var(--f-pixel);font-size:11px;color:#fff;opacity:0.85;">No matching books—add .epub or upload Takeout .zip.</div>';
      return;
    }

    list.forEach((meta) => {
      const card = document.createElement('div');
      card.className = 'epub-cover-card' + (activeBook && meta.id === activeBook.id ? ' active' : '');
      card.title = meta.title;
      card.innerHTML = `${
        meta.cover
          ? `<img src="${meta.cover}" alt="${meta.title}" />`
          : '<div style="height:118px;display:grid;place-items:center;font-size:26px;">📖</div>'
      }<div class="epub-cover-title">${meta.title}</div>`;
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'epub-cover-del';
      delBtn.title = 'Remove book from shelf';
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeEpubBook(meta.id);
      });
      card.appendChild(delBtn);
      card.addEventListener('click', () => openBook(meta));
      shelf.appendChild(card);
    });
  }

  async function ingestEpubBuffer(fileName, buf) {
    const id = 'epub-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    await idbPut(IDB_EPUB_STORE, id, buf);
    const cover = await extractCoverDataUrl(buf);
    const meta = { id, title: fileName.replace(/\.epub$/i, ''), cfi: '', cover };
    db.epubLibrary.unshift(meta);
    saveDB();
    renderShelf();
    return meta;
  }

  document.querySelectorAll('.hl-swatch').forEach((btn) => {
    btn.addEventListener('click', () => setHighlightColor(btn.dataset.hlColor));
  });

  bmBtn?.addEventListener('click', () => {
    if (!activeBook || !currentCfi) return alert('Open an EPUB first!');
    db.epubBookmarks.unshift({
      id: 'bm-' + Date.now(),
      bookId: activeBook.id,
      bookTitle: activeBook.title,
      cfi: currentCfi,
      label: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    saveDB();
    renderAnnotations();
    renderMeta();
  });

  hlBtn?.addEventListener('click', () => saveHighlight(noteInp));
  fsSaveHl?.addEventListener('click', () => saveHighlight(fsNoteInp));
  fsBookmark?.addEventListener('click', () => bmBtn?.click());
  fsNotesToggle?.addEventListener('click', () => {
    renderFsHighlights();
    fsDrawer?.classList.toggle('hidden');
  });
  fsDrawerClose?.addEventListener('click', () => fsDrawer?.classList.add('hidden'));

  picker.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    let last = null;
    for (const f of files) last = await ingestEpubBuffer(f.name, await f.arrayBuffer());
    if (last) await openBook(last);
    picker.value = '';
  });

  zipPicker?.addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f || typeof JSZip === 'undefined') return alert('JSZip not available.');
    if (statusEl) statusEl.textContent = 'Unpacking ' + f.name + '...';
    const zip = await JSZip.loadAsync(await f.arrayBuffer());
    const epubEntries = Object.values(zip.files).filter(
      (entry) => !entry.dir && entry.name.toLowerCase().endsWith('.epub')
    );
    if (!epubEntries.length) return alert('No .epub files found inside that .zip!');
    let last = null;
    for (const entry of epubEntries) {
      const cleanName = entry.name.split('/').pop();
      last = await ingestEpubBuffer(cleanName, await entry.async('arraybuffer'));
    }
    if (statusEl) statusEl.textContent = `Imported ${epubEntries.length} book(s) from .zip!`;
    if (last) await openBook(last);
    zipPicker.value = '';
  });

  function toggleFullscreen() {
    if (!stageWrap) return;
    const isFs = document.fullscreenElement === stageWrap || document.webkitFullscreenElement === stageWrap;
    if (isFs) {
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)?.catch?.(() => {});
    } else {
      (stageWrap.requestFullscreen || stageWrap.webkitRequestFullscreen)?.call(stageWrap)?.catch?.(() => {});
    }
  }

  fsBtn?.addEventListener('click', toggleFullscreen);
  exitFsBtn?.addEventListener('click', () => {
    (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)?.catch?.(() => {});
  });
  fsPrev?.addEventListener('click', () => rendition?.prev());
  fsNext?.addEventListener('click', () => rendition?.next());
  document.addEventListener('fullscreenchange', syncFullscreenButton);
  document.addEventListener('webkitfullscreenchange', syncFullscreenButton);

  window.addEventListener('keydown', handleArrowKey);

  shelfLeftBtn?.addEventListener('click', () => {
    shelfWrap?.scrollBy({ left: -280, behavior: 'smooth' });
  });
  shelfRightBtn?.addEventListener('click', () => {
    shelfWrap?.scrollBy({ left: 280, behavior: 'smooth' });
  });

  searchInp?.addEventListener('input', renderShelf);
  document.getElementById('epub-prev')?.addEventListener('click', () => rendition?.prev());
  document.getElementById('epub-next')?.addEventListener('click', () => rendition?.next());
  document.getElementById('epub-size-down')?.addEventListener('click', () => {
    fontSize = Math.max(75, fontSize - 10);
    applyReaderStyle();
  });
  document.getElementById('epub-size-up')?.addEventListener('click', () => {
    fontSize = Math.min(165, fontSize + 10);
    applyReaderStyle();
  });
  fontSel?.addEventListener('change', applyReaderStyle);
  themeSel?.addEventListener('change', applyReaderStyle);
  lineSel?.addEventListener('change', applyReaderStyle);
  dirSel?.addEventListener('change', applyReaderStyle);

  renderShelf();
  backfillMissingCovers();
  renderAnnotations();
  renderFsHighlights();
  renderMeta();
  syncFullscreenButton();
}

  function initNetworkStatusPill() {
  const pill = document.getElementById('net-status-pill');
  if (!pill) return;
  const sync = () => {
    const online = navigator.onLine;
    pill.textContent = online ? '● ONLINE' : '○ OFFLINE';
    pill.classList.toggle('online', online);
    pill.classList.toggle('offline', !online);
  };
  sync();
  window.addEventListener('online', sync);
  window.addEventListener('offline', sync);
}

function initEditableCopy() {
  db.copy = Object.assign(
    {
      welcomeBody:
        'A chaotic corner for EPUBs, DVD nights, outfits, zine notes, and saving up for the next chapter.',
      updatesHtml:
        '<p><b>11/29/26:</b> Fixed Winamp Play/Pause, added multiple playlists + full Records Archive!</p><p><b>Goal:</b> $14M COP for Indonesia + IELTS prep + Play Books EPUBs.</p>',
      bannerBg: ''
    },
    db.copy || {}
  );

  const bodyEl = document.getElementById('welcome-body');
  const editWrap = document.getElementById('welcome-edit-wrap');
  const editBox = document.getElementById('welcome-textarea');
  const btnEdit = document.getElementById('btn-edit-welcome');
  const btnSave = document.getElementById('btn-save-welcome');
  const btnCancel = document.getElementById('btn-cancel-welcome');
  const bannerEl = document.getElementById('hero-banner-art');
  const bannerInput = document.getElementById('banner-bg-upload');

  if (bodyEl) bodyEl.textContent = db.copy.welcomeBody;
  if (bannerEl && db.copy.bannerBg) {
    bannerEl.style.backgroundImage = `url(${db.copy.bannerBg})`;
  }

  btnEdit?.addEventListener('click', () => {
    if (!editWrap || !editBox || !bodyEl) return;
    editBox.value = db.copy.welcomeBody;
    bodyEl.classList.add('hidden');
    editWrap.classList.remove('hidden');
    editBox.focus();
  });

  const closeEditor = () => {
    editWrap?.classList.add('hidden');
    bodyEl?.classList.remove('hidden');
  };

  btnSave?.addEventListener('click', () => {
    const next = editBox?.value.trim();
    if (next) {
      db.copy.welcomeBody = next;
      if (bodyEl) bodyEl.textContent = next;
      saveDB();
    }
    closeEditor();
  });
  btnCancel?.addEventListener('click', closeEditor);

  // Header banner background image upload
  bannerInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file || !bannerEl) return;
    const reader = new FileReader();
    reader.onload = () => {
      db.copy.bannerBg = reader.result;
      bannerEl.style.backgroundImage = `url(${reader.result})`;
      saveDB();
    };
    reader.readAsDataURL(file);
  });
}

  
function initRecordsModal() {
  const modal = document.getElementById('records-modal');
  const popup = document.getElementById('records-popup');
  const openBtn = document.getElementById('btn-open-records');
  const closeBtn = document.getElementById('btn-close-records');
  const handle = document.getElementById('records-drag-handle');
  if (!modal || !popup) return;

  openBtn?.addEventListener('click', () => {
    modal.classList.remove('hidden');
    renderRecords();
  });
  closeBtn?.addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  let dragging = false, startX = 0, startY = 0, origX = 0, origY = 0;
  handle?.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) return;
    dragging = true;
    const rect = popup.getBoundingClientRect();
    startX = e.clientX;
    startY = e.clientY;
    origX = rect.left;
    origY = rect.top;
    popup.style.position = 'fixed';
    popup.style.margin = '0';
    popup.style.left = origX + 'px';
    popup.style.top = origY + 'px';
  });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    popup.style.left = Math.max(8, origX + (e.clientX - startX)) + 'px';
    popup.style.top = Math.max(8, origY + (e.clientY - startY)) + 'px';
  });
  window.addEventListener('mouseup', () => { dragging = false; });
}

function initMusicLibraryModal() {
  const modal = document.getElementById('music-modal');
  const vinyl = document.getElementById('vinyl-record');
  const closeBtn = document.getElementById('btn-close-music');
  const newPlInp = document.getElementById('music-new-pl-name');
  const createPlBtn = document.getElementById('music-create-pl');
  const modalPicker = document.getElementById('music-modal-mp3-picker');
  const plListEl = document.getElementById('music-pl-list');
  const trackListEl = document.getElementById('music-track-list');
  const headingEl = document.getElementById('music-active-pl-heading');
  const plActionsEl = document.getElementById('music-pl-actions');
  const renameBtn = document.getElementById('music-rename-pl');
  const deleteBtn = document.getElementById('music-delete-pl');
  const plSelect = document.getElementById('pl-select');
  const queueEl = document.getElementById('amp-queue');
  const audio = document.getElementById('audio-engine');
  const titleEl = document.getElementById('lcd-title');
  if (!modal || !vinyl || !plListEl || !trackListEl) return;

  // 'ALL' shows every track across playlists; otherwise a playlist id
  let viewPlId = getActivePlaylist().id;

  function syncWinampSelectAndQueue() {
    const active = getActivePlaylist();
    if (plSelect) {
      plSelect.innerHTML = '';
      db.playlists.forEach((pl) => {
        const opt = document.createElement('option');
        opt.value = pl.id;
        opt.textContent = `${pl.name} (${pl.tracks.length})`;
        if (pl.id === active.id) opt.selected = true;
        plSelect.appendChild(opt);
      });
    }
    if (queueEl) {
      queueEl.innerHTML = '';
      if (!active.tracks.length) {
        queueEl.innerHTML = '<li style="opacity:0.7;cursor:default;">Empty playlist — click + MP3!</li>';
      } else {
        active.tracks.forEach((tr, idx) => {
          const li = document.createElement('li');
          li.textContent = `${idx + 1}. ${tr.name}`;
          if (idx === trackIndex) li.className = 'playing';
          li.addEventListener('click', () => {
            trackIndex = idx;
            const srcUrl = sessionUrls[tr.id];
            if (!srcUrl || !audio) return;
            audio.src = srcUrl;
            if (titleEl) titleEl.textContent = tr.name;
            audio.play().catch(() => {});
            syncWinampSelectAndQueue();
          });
          queueEl.appendChild(li);
        });
      }
    }
  }

  function renderMusicModal() {
    const totalCount = db.playlists.reduce((sum, p) => sum + p.tracks.length, 0);
    plListEl.innerHTML = '';

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'music-pl-btn' + (viewPlId === 'ALL' ? ' active' : '');
    allBtn.textContent = `✦ All Songs (${totalCount})`;
    allBtn.addEventListener('click', () => {
      viewPlId = 'ALL';
      renderMusicModal();
    });
    plListEl.appendChild(allBtn);

    db.playlists.forEach((pl) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'music-pl-btn' + (viewPlId === pl.id ? ' active' : '');
      btn.textContent = `${pl.name} (${pl.tracks.length})`;
      btn.addEventListener('click', () => {
        viewPlId = pl.id;
        db.activePlaylistId = pl.id;
        trackIndex = 0;
        saveDB();
        syncWinampSelectAndQueue();
        renderMusicModal();
      });
      plListEl.appendChild(btn);
    });

    const isAll = viewPlId === 'ALL';
    const currentPl = isAll ? null : (db.playlists.find((p) => p.id === viewPlId) || getActivePlaylist());
    if (headingEl) headingEl.textContent = isAll ? `All Songs (${totalCount})` : currentPl.name;
    if (plActionsEl) plActionsEl.hidden = isAll;

    if (!isAll && !isRenamingPl) exitRenameMode();
    if (deleteBtn) deleteBtn.disabled = db.playlists.length <= 1;

    const rows = isAll
      ? db.playlists.flatMap((pl) => pl.tracks.map((tr) => ({ pl, tr })))
      : currentPl.tracks.map((tr) => ({ pl: currentPl, tr }));

    trackListEl.innerHTML = '';
    if (!rows.length) {
      trackListEl.innerHTML = '<li class="music-track-row"><span>No songs here yet. Click + Add MP3s!</span></li>';
      return;
    }

    rows.forEach(({ pl, tr }) => {
      const li = document.createElement('li');
      li.className = 'music-track-row';
      li.innerHTML = `
        <span class="music-track-meta" title="${escapeHtml(tr.name)}">
          ${escapeHtml(tr.name)}${isAll ? ` <small style="opacity:0.7;">• ${escapeHtml(pl.name)}</small>` : ''}
        </span>
        <span class="music-track-btns">
          <button type="button" class="tiny-sq" data-play-tr>▶</button>
          <button type="button" class="tiny-sq" data-rm-tr title="Remove from playlist">✕</button>
        </span>
      `;
      li.querySelector('[data-play-tr]')?.addEventListener('click', async () => {
        db.activePlaylistId = pl.id;
        trackIndex = Math.max(0, pl.tracks.findIndex((x) => x.id === tr.id));
        saveDB();
        let srcUrl = sessionUrls[tr.id];
        if (!srcUrl) {
          const blob = await getTrackBlob(tr.id).catch(() => null);
          if (blob) srcUrl = sessionUrls[tr.id] = URL.createObjectURL(blob);
        }
        if (srcUrl && audio) {
          audio.src = srcUrl;
          if (titleEl) titleEl.textContent = tr.name;
          audio.play().catch(() => {});
        }
        syncWinampSelectAndQueue();
      });
      li.querySelector('[data-rm-tr]')?.addEventListener('click', () => {
        pl.tracks = pl.tracks.filter((x) => x.id !== tr.id);
        trackIndex = 0;
        saveDB();
        syncWinampSelectAndQueue();
        renderMusicModal();
      });
      trackListEl.appendChild(li);
    });
  }

  vinyl.addEventListener('click', () => {
    viewPlId = getActivePlaylist().id;
    renderMusicModal();
    modal.classList.remove('hidden');
  });
  closeBtn?.addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  createPlBtn?.addEventListener('click', () => {
    const name = (newPlInp?.value || '').trim();
    if (!name) return;
    const id = 'pl-' + Date.now();
    db.playlists.push({ id, name, tracks: [] });
    db.activePlaylistId = id;
    viewPlId = id;
    trackIndex = 0;
    if (newPlInp) newPlInp.value = '';
    saveDB();
    syncWinampSelectAndQueue();
    renderMusicModal();
    addRecordItem(name, '🎵 Music/PL', 'Created new playlist', '');
  });

  const renameInput = document.getElementById('music-rename-input');
  const saveNameBtn = document.getElementById('music-save-pl-name');
  const cancelNameBtn = document.getElementById('music-cancel-pl-name');
  let isRenamingPl = false;

  function exitRenameMode() {
    isRenamingPl = false;
    if (renameInput) renameInput.hidden = true;
    if (saveNameBtn) saveNameBtn.hidden = true;
    if (cancelNameBtn) cancelNameBtn.hidden = true;
    if (renameBtn) renameBtn.hidden = false;
    if (deleteBtn) deleteBtn.hidden = false;
    if (headingEl) headingEl.hidden = false;
  }

  function commitPlaylistRename() {
    const pl = db.playlists.find((p) => p.id === viewPlId);
    const next = (renameInput?.value || '').trim();
    if (pl && next) {
      pl.name = next;
      saveDB();
      syncWinampSelectAndQueue();
    }
    exitRenameMode();
    renderMusicModal();
  }

  renameBtn?.addEventListener('click', () => {
    const pl = db.playlists.find((p) => p.id === viewPlId);
    if (!pl || !renameInput) return;
    isRenamingPl = true;
    renameInput.value = pl.name;
    if (headingEl) headingEl.hidden = true;
    renameBtn.hidden = true;
    if (deleteBtn) deleteBtn.hidden = true;
    renameInput.hidden = false;
    if (saveNameBtn) saveNameBtn.hidden = false;
    if (cancelNameBtn) cancelNameBtn.hidden = false;
    renameInput.focus();
    renameInput.select();
  });

  saveNameBtn?.addEventListener('click', commitPlaylistRename);
  cancelNameBtn?.addEventListener('click', exitRenameMode);
  renameInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitPlaylistRename();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      exitRenameMode();
    }
  });

  deleteBtn?.addEventListener('click', () => {
    if (db.playlists.length <= 1) return;
    db.playlists = db.playlists.filter((p) => p.id !== viewPlId);
    db.activePlaylistId = db.playlists[0].id;
    viewPlId = db.playlists[0].id;
    trackIndex = 0;
    exitRenameMode();
    saveDB();
    syncWinampSelectAndQueue();
    renderMusicModal();
  });

  modalPicker?.addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const targetPl = viewPlId === 'ALL'
      ? getActivePlaylist()
      : (db.playlists.find((p) => p.id === viewPlId) || getActivePlaylist());

    files.forEach((f) => {
      const tid = 'trk-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
      sessionUrls[tid] = URL.createObjectURL(f);
      saveTrackBlob(tid, f);
      targetPl.tracks.push({ id: tid, name: f.name });
      addRecordItem(f.name, '🎵 Music/PL', 'Playlist: ' + targetPl.name, '');
    });
    db.activePlaylistId = targetPl.id;
    viewPlId = targetPl.id;
    saveDB();
    syncWinampSelectAndQueue();
    renderMusicModal();
    modalPicker.value = '';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNetworkStatusPill();
  initMusicLibraryModal();
  initEditableCopy();
  initInlineUpdatesEditor();
  initRecordsModal();
  initClock();
  initVibeControls();
  initPhotoSlots();
  initProfileAndChaosWidgets();
  initVideoTV();
  initWinampAndVinyl();
  initSavings();
  initRecordsLibrary();
  initZineQuestsAndVault();
  renderSavings();
  renderTop4();
  renderZineAndQuests();
  hydrateOfflineTracks();
  initDVDPlayer();
  initCluelessCloset();
  initSecretJournal();
  initMiniGame();
  initViewTabs();
  initEpubReader();
});

let lastStorageWarnAt = 0;

let storageQuotaHit = false;

function saveDB() {
  const payload = JSON.stringify(db);
  try {
    localStorage.setItem(STORE_KEY, payload);
    return;
  } catch (_) {}

  // Fallback: drop heavy inline previews/customBg so text & notes still save quietly
  const lite = Object.assign({}, db, {
    customBg: '',
    records: Array.isArray(db.records)
      ? db.records.map((r) => Object.assign({}, r, { preview: '' }))
      : []
  });

  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(lite));
  } catch (_) {}

  if (!storageQuotaHit) {
    storageQuotaHit = true;
    console.warn('localStorage quota reached; heavy media stays in IndexedDB without blocking popups.');
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getUpdatesLines() {
  if (Array.isArray(db.updates)) return db.updates;
  if (typeof db.updates === 'string') {
    return db.updates.split('\n').map((s) => s.trim()).filter(Boolean);
  }
  const legacyHtml = db.copy?.updatesHtml || '';
  if (legacyHtml) {
    const tmp = document.createElement('div');
    tmp.innerHTML = legacyHtml;
    return Array.from(tmp.querySelectorAll('p'))
      .map((p) => p.textContent.trim())
      .filter(Boolean);
  }
  return [
    '11/29/26: Fixed Winamp Play/Pause, added multiple playlists + full Records Archive!',
    'Goal: $14M COP for Indonesia + IELTS prep + Play Books EPUBs.'
  ];
}

function renderUpdatesLog() {
  const feedEl = document.getElementById('updates-feed');
  if (!feedEl) return;

  const lines = getUpdatesLines();
  feedEl.innerHTML = lines.length
    ? lines.map((line) => `<p class="update-entry">${escapeHtml(line)}</p>`).join('')
    : '<p class="update-entry">No updates yet.</p>';
}

function initInlineUpdatesEditor() {
  const editBtn = document.getElementById('btn-edit-updates');
  const saveBtn = document.getElementById('btn-save-updates');
  const cancelBtn = document.getElementById('btn-cancel-updates');
  const feedEl = document.getElementById('updates-feed');
  const editorEl = document.getElementById('updates-editor');
  const textareaEl = document.getElementById('updates-textarea');
  if (!editBtn || !saveBtn || !cancelBtn || !feedEl || !editorEl || !textareaEl) return;

  const closeEditor = () => {
    editorEl.hidden = true;
    feedEl.hidden = false;
    editBtn.hidden = false;
  };

  editBtn.addEventListener('click', () => {
    textareaEl.value = getUpdatesLines().join('\n');
    feedEl.hidden = true;
    editBtn.hidden = true;
    editorEl.hidden = false;
    textareaEl.focus();
  });

  saveBtn.addEventListener('click', () => {
    db.updates = textareaEl.value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    saveDB();
    renderUpdatesLog();
    closeEditor();
  });

  cancelBtn.addEventListener('click', closeEditor);
  renderUpdatesLog();
}