/* ============================================================
   Bintang Kecil — Checklist Kegiatan Anak
   Aplikasi web (PWA) sederhana, data tersimpan di perangkat.
   ============================================================ */
(() => {
  'use strict';

  /* ---------- Konstanta ---------- */
  const STORE_KEY = 'bintang-kecil-v1';
  const CIRC = 2 * Math.PI * 40;

  const PERIODS = {
    pagi:  { label: 'Pagi',  icon: '🌅', accent: '#FF9A1F', bg: '#FFFBF0', tint: '#FFEFC7' },
    siang: { label: 'Siang', icon: '☀️', accent: '#0FB5A6', bg: '#F2FFFB', tint: '#CFF6F0' },
    sore:  { label: 'Sore',  icon: '🌤️', accent: '#FF5A9E', bg: '#FFF5FA', tint: '#FFDCEC' },
    malam: { label: 'Malam', icon: '🌙', accent: '#7C5CFF', bg: '#F6F4FF', tint: '#E4DCFF' },
  };
  const PERIOD_ORDER = ['pagi', 'siang', 'sore', 'malam'];

  const EMOJIS = [
    '⭐️','🌞','🦷','🛏️','🛁','🍳','🍎',
    '🎒','📚','✏️','⚽️','🚲','🎈','🎨',
    '🎵','🧸','🍛','😴','🧹','🍽️','📖',
    '🌙','🙏','💧','🐶','🌱','🌻','🎹',
    '🤸','🚿','👕','🗑️','🥛','🧮','🏊',
  ];

  const DEFAULT_POINTS = 10;

  const DEFAULTS = [
    { name: 'Bangun pagi',            emoji: '🌞', time: '06:00', points: 5 },
    { name: 'Rapikan tempat tidur',   emoji: '🛏️', time: '06:15', points: 5 },
    { name: 'Mandi pagi',             emoji: '🛁', time: '06:30', points: 5 },
    { name: 'Sikat gigi',             emoji: '🦷', time: '06:50', points: 5 },
    { name: 'Sarapan sehat',          emoji: '🍳', time: '07:00', points: 5 },
    { name: 'Berangkat sekolah',      emoji: '🎒', time: '07:30', points: 10 },
    { name: 'Makan siang',            emoji: '🍛', time: '13:00', points: 5 },
    { name: 'Tidur siang',            emoji: '😴', time: '14:00', points: 5 },
    { name: 'Kerjakan PR / belajar',  emoji: '📚', time: '16:00', points: 20 },
    { name: 'Bermain di luar',        emoji: '⚽', time: '16:30', points: 5 },
    { name: 'Bantu orang tua',        emoji: '🧹', time: '18:00', points: 10 },
    { name: 'Makan malam',            emoji: '🍽️', time: '19:00', points: 5 },
    { name: 'Baca buku',              emoji: '📖', time: '19:30', points: 10 },
    { name: 'Sikat gigi & tidur',     emoji: '🌙', time: '20:00', points: 5 },
  ];

  /* ---------- Elemen DOM ---------- */
  const $ = (id) => document.getElementById(id);
  const els = {
    greet: $('greet'), dateLine: $('dateLine'),
    ringFg: $('ringFg'), pctText: $('pctText'), progMsg: $('progMsg'), progSub: $('progSub'),
    streakPill: $('streakPill'), streakText: $('streakText'), progressCard: $('progressCard'),
    weekRange: $('weekRange'), weekTotal: $('weekTotal'), weekChart: $('weekChart'), todayPtsText: $('todayPtsText'),
    taskArea: $('taskArea'), addBtn: $('addBtn'), settingsBtn: $('settingsBtn'),
    taskOverlay: $('taskOverlay'), taskSheet: $('taskSheet'), taskSheetTitle: $('taskSheetTitle'),
    previewEmoji: $('previewEmoji'), fName: $('fName'), emojiGrid: $('emojiGrid'), fTime: $('fTime'),
    fPoints: $('fPoints'), ptsMinus: $('ptsMinus'), ptsPlus: $('ptsPlus'), ptsPresets: $('ptsPresets'),
    saveTaskBtn: $('saveTaskBtn'), deleteTaskBtn: $('deleteTaskBtn'), cancelTaskBtn: $('cancelTaskBtn'),
    settingsOverlay: $('settingsOverlay'), settingsSheet: $('settingsSheet'),
    sName: $('sName'), sSound: $('sSound'),
    saveSettingsBtn: $('saveSettingsBtn'), resetTodayBtn: $('resetTodayBtn'), closeSettingsBtn: $('closeSettingsBtn'),
    confirmOverlay: $('confirmOverlay'), confirmEmoji: $('confirmEmoji'), confirmTitle: $('confirmTitle'),
    confirmText: $('confirmText'), confirmOk: $('confirmOk'), confirmCancel: $('confirmCancel'),
    toast: $('toast'), fx: $('fx'),
  };

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Utilitas tanggal ---------- */
  const pad2 = (n) => String(n).padStart(2, '0');
  function dateKey(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }
  const todayKey = () => dateKey(new Date());
  const uid = () => 't-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);

  const clampPoints = (n) => {
    n = Math.round(Number(n));
    if (!Number.isFinite(n)) return DEFAULT_POINTS;
    return Math.max(1, Math.min(999, n));
  };

  function defaultTemplates() {
    return DEFAULTS.map((d) => ({
      id: uid(), name: d.name, emoji: d.emoji, time: d.time, points: d.points,
    }));
  }

  function periodOf(time) {
    const h = parseInt(String(time).slice(0, 2), 10);
    if (h >= 4 && h < 11) return 'pagi';
    if (h >= 11 && h < 15) return 'siang';
    if (h >= 15 && h < 18) return 'sore';
    return 'malam';
  }

  function suggestTime() {
    const d = new Date();
    let mins = Math.ceil((d.getHours() * 60 + d.getMinutes() + 1) / 15) * 15;
    if (mins >= 24 * 60) mins = 8 * 60;
    return `${pad2(Math.floor(mins / 60) % 24)}:${pad2(mins % 60)}`;
  }

  /** Tampilkan jam dengan format 24 jam, mis. "06:30" */
  const timeLabel = (t) => (t || '08:00').slice(0, 5);

  /* ---------- Penyimpanan (localStorage) ---------- */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || !Array.isArray(s.templates)) return null;
      const templates = s.templates
        .filter((t) => t && t.id && typeof t.name === 'string' && t.name.trim())
        .map((t) => ({
          id: String(t.id),
          name: t.name.trim().slice(0, 40),
          emoji: (typeof t.emoji === 'string' && t.emoji) ? t.emoji : '⭐️',
          time: /^\d{2}:\d{2}$/.test(t.time) ? t.time : '08:00',
          points: (Number.isFinite(Number(t.points)) && Number(t.points) >= 1)
            ? Math.min(999, Math.round(Number(t.points)))
            : DEFAULT_POINTS,
        }));
      const done = {};
      if (s.done && typeof s.done === 'object') {
        Object.keys(s.done).forEach((k) => {
          if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Array.isArray(s.done[k])) {
            done[k] = s.done[k].filter((x) => typeof x === 'string');
          }
        });
      }
      return {
        name: (typeof s.name === 'string' && s.name.trim()) ? s.name.trim().slice(0, 20) : 'Adik',
        sound: s.sound !== false,
        templates,
        done,
      };
    } catch (err) {
      return null;
    }
  }

  let state = loadState() || {
    name: 'Adik',
    sound: true,
    templates: defaultTemplates(),
    done: {},
  };

  function pruneDone() {
    const keys = Object.keys(state.done);
    if (keys.length <= 60) return;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 60);
    const cut = dateKey(cutoff);
    keys.forEach((k) => { if (k < cut) delete state.done[k]; });
  }

  function save() {
    try {
      pruneDone();
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (err) { /* penyimpanan penuh / diblokir: abaikan */ }
  }

  /* ---------- Set kegiatan selesai hari ini ---------- */
  const templateIds = () => new Set(state.templates.map((t) => t.id));
  function doneToday() {
    const ids = templateIds();
    return new Set((state.done[todayKey()] || []).filter((id) => ids.has(id)));
  }
  /** Total poin yang sudah dikumpulkan pada tanggal tertentu (YYYY-MM-DD) */
  function pointsOn(key) {
    const pts = new Map(state.templates.map((t) => [t.id, t.points]));
    return (state.done[key] || []).reduce((sum, id) => sum + (pts.has(id) ? pts.get(id) : 0), 0);
  }

  /* ---------- Poin mingguan (Senin – Minggu) ---------- */
  const DAY_SHORT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  function weekDays() {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7)); // Senin = 0
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
    }
    return days;
  }
  function weekRangeLabel(days) {
    const a = days[0], b = days[6];
    const month = (d) => {
      try { return new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(d); }
      catch (err) { return String(d.getMonth() + 1); }
    };
    if (a.getFullYear() !== b.getFullYear()) {
      return `${a.getDate()} ${month(a)} ${a.getFullYear()} – ${b.getDate()} ${month(b)} ${b.getFullYear()}`;
    }
    if (a.getMonth() !== b.getMonth()) {
      return `${a.getDate()} ${month(a)} – ${b.getDate()} ${month(b)} ${b.getFullYear()}`;
    }
    return `${a.getDate()} – ${b.getDate()} ${month(b)} ${b.getFullYear()}`;
  }
  function updateWeekly() {
    const days = weekDays();
    const values = days.map((d) => pointsOn(dateKey(d)));
    const total = values.reduce((a, b) => a + b, 0);
    const max = Math.max(10, ...values);
    const todayK = todayKey();

    els.weekTotal.textContent = total;
    els.weekRange.textContent = weekRangeLabel(days);

    els.weekChart.innerHTML = '';
    days.forEach((d, i) => {
      const k = dateKey(d);
      const v = values[i];
      const col = document.createElement('div');
      col.className = 'week-col' + (k === todayK ? ' today' : '') + (v > 0 ? ' has-pts' : '');
      col.title = `${DAY_SHORT[i]} ${d.getDate()}: ${v} poin`;
      if (k === todayK) col.setAttribute('aria-current', 'date');

      const val = document.createElement('span');
      val.className = 'week-val';
      val.textContent = v;

      const track = document.createElement('div');
      track.className = 'week-track';
      const bar = document.createElement('div');
      bar.className = 'week-bar';
      bar.style.height = (v > 0 ? Math.max(10, Math.round((v / max) * 62)) : 5) + 'px';
      track.appendChild(bar);

      const day = document.createElement('span');
      day.className = 'week-day';
      day.textContent = DAY_SHORT[i];

      col.append(val, track, day);
      els.weekChart.appendChild(col);
    });

    els.weekChart.setAttribute(
      'aria-label',
      `Poin minggu ini ${total} poin. ` + days.map((d, i) => `${DAY_SHORT[i]} ${values[i]} poin`).join(', ')
    );
  }
  function isAllDone() {
    const total = state.templates.length;
    return total > 0 && doneToday().size >= total;
  }
  function calcStreak() {
    const total = state.templates.length;
    if (!total) return 0;
    const ids = templateIds();
    const completeOn = (d) => {
      const s = new Set((state.done[dateKey(d)] || []).filter((id) => ids.has(id)));
      return s.size >= total;
    };
    let streak = 0;
    const d = new Date();
    if (!completeOn(d)) d.setDate(d.getDate() - 1);
    while (completeOn(d) && streak < 366) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  /* ---------- Efek konfeti ---------- */
  const fx = (() => {
    const canvas = els.fx;
    const ctx = canvas.getContext('2d');
    const COLORS = ['#FFC94D', '#FF6FAE', '#7C5CFF', '#2FD3C0', '#53B9FF', '#FF9A3D', '#B8F26B'];
    let W = 0, H = 0, DPR = 1, raf = null;
    const parts = [];

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    window.addEventListener('resize', resize);
    resize();

    function piece(x, y, vx, vy, opts) {
      const o = opts || {};
      parts.push({
        x, y, vx, vy,
        g: o.g != null ? o.g : 0.24 + Math.random() * 0.12,
        drag: o.drag != null ? o.drag : 0.985,
        w: 7 + Math.random() * 7,
        h: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.4,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        shape: Math.random() < 0.35 ? 'circle' : 'rect',
        life: 0,
        max: o.max || 65 + Math.random() * 45,
      });
    }

    function kick() {
      if (!raf) raf = requestAnimationFrame(tick);
    }

    /** Ledakan kecil dari sebuah titik (mis. kotak centang) */
    function burst(x, y, count, power) {
      if (reduceMotion) return;
      const n = count || 18, p = power || 6.5;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = p * (0.45 + Math.random() * 0.85);
        piece(x, y, Math.cos(a) * v, Math.sin(a) * v - 1.6);
      }
      kick();
    }

    /** Hujan konfeti dari atas layar */
    function celebrate() {
      if (reduceMotion) return;
      for (let i = 0; i < 120; i++) {
        piece(
          Math.random() * W,
          -20 - Math.random() * H * 0.55,
          (Math.random() - 0.5) * 2.4,
          2.4 + Math.random() * 2.8,
          { g: 0.07, drag: 0.999, max: 9999 }
        );
      }
      kick();
    }

    function tick() {
      ctx.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.vy += p.g;
        p.vx *= p.drag;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life++;
        if (p.life > p.max || p.y > H + 40 || p.x < -60 || p.x > W + 60) {
          parts.splice(i, 1);
          continue;
        }
        const fade = p.max - p.life < 22 ? Math.max(0, (p.max - p.life) / 22) : 1;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      if (parts.length) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
        ctx.clearRect(0, 0, W, H);
      }
    }

    return { burst, celebrate };
  })();

  /* ---------- Suara ceria (Web Audio) ---------- */
  let actx = null;
  function tone(freq, startOffset, dur, type, vol) {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type || 'triangle';
    o.frequency.value = freq;
    const t = actx.currentTime + startOffset;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.16, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(actx.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  function audioReady() {
    if (!state.sound) return false;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended') actx.resume();
      return true;
    } catch (err) { return false; }
  }
  function playChime() {
    if (!audioReady()) return;
    try {
      tone(783.99, 0, 0.26, 'triangle', 0.16);
      tone(1046.5, 0.09, 0.3, 'triangle', 0.14);
    } catch (err) { /* abaikan */ }
  }
  function playFanfare() {
    if (!audioReady()) return;
    try {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        tone(f, i * 0.11, 0.34, 'triangle', 0.16);
      });
    } catch (err) { /* abaikan */ }
  }

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2300);
  }

  /* ---------- Overlay & sheet ---------- */
  let activeDialog = null;
  let closeTimer = null;
  function openSheet(sheet, overlay) {
    clearTimeout(closeTimer);
    if (activeDialog && activeDialog.sheet !== sheet) {
      activeDialog.sheet.hidden = true;
      activeDialog.sheet.classList.remove('show');
      activeDialog.overlay.hidden = true;
      activeDialog.overlay.classList.remove('show');
    }
    activeDialog = { sheet, overlay };
    overlay.hidden = false;
    sheet.hidden = false;
    requestAnimationFrame(() => {
      overlay.classList.add('show');
      sheet.classList.add('show');
    });
    document.body.style.overflow = 'hidden';
  }
  function closeSheet() {
    if (!activeDialog) return;
    const { sheet, overlay } = activeDialog;
    activeDialog = null;
    sheet.classList.remove('show');
    overlay.classList.remove('show');
    document.body.style.overflow = '';
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      sheet.hidden = true;
      overlay.hidden = true;
    }, 340);
  }

  /* ---------- Dialog konfirmasi dalam aplikasi ---------- */
  let confirmCb = null;
  function askConfirm(opts) {
    els.confirmEmoji.textContent = opts.emoji || '❓';
    els.confirmTitle.textContent = opts.title || 'Yakin?';
    els.confirmText.textContent = opts.text || '';
    els.confirmOk.textContent = opts.okText || 'Ya';
    confirmCb = opts.onOk || null;
    els.confirmOverlay.hidden = false;
    requestAnimationFrame(() => els.confirmOverlay.classList.add('show'));
    setTimeout(() => { try { els.confirmCancel.focus({ preventScroll: true }); } catch (err) {} }, 120);
  }
  function closeConfirm() {
    if (els.confirmOverlay.hidden) return;
    els.confirmOverlay.classList.remove('show');
    confirmCb = null;
    setTimeout(() => { els.confirmOverlay.hidden = true; }, 220);
    if (!activeDialog) document.body.style.overflow = '';
  }
  function acceptConfirm() {
    if (els.confirmOverlay.hidden) return;
    const cb = confirmCb;
    els.confirmOverlay.classList.remove('show');
    confirmCb = null;
    setTimeout(() => { els.confirmOverlay.hidden = true; }, 220);
    if (cb) cb();
  }

  /* ---------- Sapaan & tanggal ---------- */
  function greetingWord(h) {
    if (h >= 4 && h < 11) return 'Selamat pagi';
    if (h >= 11 && h < 15) return 'Selamat siang';
    if (h >= 15 && h < 18) return 'Selamat sore';
    return 'Selamat malam';
  }
  function updateGreeting() {
    const now = new Date();
    els.greet.textContent = `${greetingWord(now.getHours())}, ${state.name}! 👋`;
    try {
      els.dateLine.textContent = '📅 ' + new Intl.DateTimeFormat('id-ID', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      }).format(now);
    } catch (err) {
      els.dateLine.textContent = '📅 ' + now.toLocaleDateString();
    }
  }

  /* ---------- Kemajuan hari ini ---------- */
  function updateProgress() {
    const total = state.templates.length;
    const done = doneToday().size;
    const ratio = total ? done / total : 0;
    const pct = Math.round(ratio * 100);

    els.ringFg.style.strokeDashoffset = String(CIRC * (1 - ratio));
    els.pctText.textContent = pct + '%';
    els.todayPtsText.textContent = `${pointsOn(todayKey())} poin`;
    els.progSub.textContent = total
      ? `${done} dari ${total} kegiatan selesai`
      : 'Belum ada kegiatan';
    els.progMsg.textContent =
      !total ? 'Yuk tambah kegiatan seru! ✨' :
      pct === 100 ? 'Hebat! Semua selesai! 🎉' :
      pct >= 75 ? 'Sedikit lagi, pasti bisa! 🎈' :
      pct >= 40 ? 'Wah, semangat terus! 💪' :
      pct > 0 ? 'Bagus! Lanjutkan ya! 🌟' :
      'Ayo mulai hari seru ini! 🚀';
    els.progressCard.classList.toggle('complete', total > 0 && pct === 100);

    const streak = calcStreak();
    if (streak >= 1) {
      els.streakPill.hidden = false;
      els.streakText.textContent = `${streak} hari beruntun`;
    } else {
      els.streakPill.hidden = true;
    }
  }

  /* ---------- Render daftar kegiatan ---------- */
  const PENCIL_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4.2L19.3 8.9a2 2 0 0 0 0-2.8l-1.4-1.4a2 2 0 0 0-2.8 0L4 15.8V20z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M13.5 6.3l4.2 4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function taskEl(t, done, meta) {
    const li = document.createElement('li');
    li.className = 'task' + (done ? ' done' : '');
    li.dataset.id = t.id;
    li.style.setProperty('--accent', meta.accent);
    li.style.setProperty('--bg', meta.bg);
    li.style.setProperty('--tint', meta.tint);

    const main = document.createElement('button');
    main.type = 'button';
    main.className = 'task-main';
    main.setAttribute('role', 'checkbox');
    main.setAttribute('aria-checked', done ? 'true' : 'false');
    main.innerHTML =
      '<span class="check" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
      '<span class="emoji" aria-hidden="true"></span>' +
      '<span class="info"><span class="name"></span><span class="meta"><span class="time"></span><span class="pts"></span></span></span>';
    main.querySelector('.emoji').textContent = t.emoji;
    main.querySelector('.name').textContent = t.name;
    main.querySelector('.time').textContent = '🕒 ' + timeLabel(t.time);
    main.querySelector('.pts').textContent = '⭐ ' + t.points + ' poin';
    main.addEventListener('click', () => onToggle(t.id, li, main));

    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'edit-btn';
    edit.setAttribute('aria-label', `Ubah kegiatan ${t.name}`);
    edit.innerHTML = PENCIL_SVG;
    edit.addEventListener('click', () => openTaskSheet(t));

    li.append(main, edit);
    return li;
  }

  function updateSectionCount(sec) {
    if (!sec) return;
    const tasks = sec.querySelectorAll('.task');
    let done = 0;
    tasks.forEach((el) => { if (el.classList.contains('done')) done++; });
    const badge = sec.querySelector('.sec-count');
    if (badge) {
      badge.textContent = `${done}/${tasks.length}`;
      badge.setAttribute('aria-label', `${done} dari ${tasks.length} selesai`);
    }
  }

  function renderTasks() {
    const area = els.taskArea;
    area.innerHTML = '';

    if (!state.templates.length) {
      area.innerHTML =
        '<div class="empty">' +
          '<span class="big" aria-hidden="true">🌟</span>' +
          '<h3>Belum ada kegiatan</h3>' +
          '<p>Tekan tombol <b>Tambah Kegiatan</b> di bawah untuk membuat daftar kegiatan seru si kecil.</p>' +
        '</div>';
      return;
    }

    const doneSet = doneToday();
    const groups = {};
    state.templates.forEach((t) => {
      const p = periodOf(t.time);
      (groups[p] = groups[p] || []).push(t);
    });

    PERIOD_ORDER.forEach((p) => {
      const items = (groups[p] || []).slice().sort((a, b) => a.time.localeCompare(b.time));
      if (!items.length) return;
      const meta = PERIODS[p];

      const sec = document.createElement('section');
      sec.className = 'period';
      sec.dataset.period = p;
      sec.style.setProperty('--accent', meta.accent);
      sec.style.setProperty('--tint', meta.tint);

      const head = document.createElement('div');
      head.className = 'section-head';
      const icon = document.createElement('span');
      icon.className = 'sec-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = meta.icon;
      const h3 = document.createElement('h3');
      h3.textContent = meta.label;
      const count = document.createElement('span');
      count.className = 'sec-count';
      const doneCount = items.filter((t) => doneSet.has(t.id)).length;
      count.textContent = `${doneCount}/${items.length}`;
      count.setAttribute('aria-label', `${doneCount} dari ${items.length} selesai`);
      head.append(icon, h3, count);

      const ul = document.createElement('ul');
      ul.className = 'tasks';
      items.forEach((t) => ul.appendChild(taskEl(t, doneSet.has(t.id), meta)));

      sec.append(head, ul);
      area.appendChild(sec);
    });
  }

  /* ---------- Centang kegiatan ---------- */
  function onToggle(id, li, main) {
    // Jika hari sudah berganti saat aplikasi masih terbuka, segarkan dulu
    if (renderedKey !== todayKey()) {
      renderAll();
      li = document.querySelector(`.task[data-id="${CSS.escape(id)}"]`);
      if (!li) return;
      main = li.querySelector('.task-main');
    }
    const key = todayKey();
    const set = new Set(state.done[key] || []);
    const nowDone = !set.has(id);
    if (nowDone) set.add(id); else set.delete(id);
    state.done[key] = [...set];
    save();

    li.classList.toggle('done', nowDone);
    main.setAttribute('aria-checked', nowDone ? 'true' : 'false');
    updateSectionCount(li.closest('.period'));
    updateProgress();
    updateWeekly();

    if (nowDone) {
      const check = li.querySelector('.check');
      check.classList.remove('pop');
      void check.offsetWidth;
      check.classList.add('pop');

      playChime();
      if (navigator.vibrate) { try { navigator.vibrate(15); } catch (err) {} }

      const r = check.getBoundingClientRect();
      fx.burst(r.left + r.width / 2, r.top + r.height / 2, 18, 6.5);

      if (isAllDone()) {
        setTimeout(() => {
          playFanfare();
          fx.celebrate();
          toast(`🎉 Semua selesai! Kamu dapat ${pointsOn(todayKey())} poin hari ini!`);
        }, 220);
      }
    }
  }

  /* ---------- Sheet: tambah / ubah kegiatan ---------- */
  let editingId = null;
  let selectedEmoji = '⭐️';

  function buildEmojiGrid() {
    EMOJIS.forEach((e) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'emoji-opt';
      b.textContent = e;
      b.dataset.emoji = e;
      b.setAttribute('aria-label', `Pilih ikon ${e}`);
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => selectEmoji(e));
      els.emojiGrid.appendChild(b);
    });
  }

  function selectEmoji(e) {
    selectedEmoji = e;
    els.previewEmoji.textContent = e;
    els.emojiGrid.querySelectorAll('.emoji-opt').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.emoji === e ? 'true' : 'false');
    });
    els.previewEmoji.style.transform = 'scale(1.12) rotate(-6deg)';
    setTimeout(() => { els.previewEmoji.style.transform = ''; }, 160);
  }

  /* ---------- Pengatur poin di sheet ---------- */
  function markPreset() {
    const cur = Number(els.fPoints.value);
    els.ptsPresets.querySelectorAll('.preset').forEach((b) => {
      b.setAttribute('aria-pressed', Number(b.dataset.pts) === cur ? 'true' : 'false');
    });
  }
  function setPoints(n) {
    const p = clampPoints(n);
    els.fPoints.value = String(p);
    els.ptsMinus.disabled = p <= 1;
    els.ptsPlus.disabled = p >= 999;
    markPreset();
  }
  const currentPoints = () => clampPoints(els.fPoints.value);

  function openTaskSheet(task) {
    editingId = task ? task.id : null;
    els.taskSheetTitle.textContent = task ? 'Ubah Kegiatan ✏️' : 'Tambah Kegiatan ✨';
    els.fName.value = task ? task.name : '';
    els.fName.classList.remove('shake');
    els.fTime.value = task ? timeLabel(task.time) : suggestTime();
    setPoints(task ? task.points : DEFAULT_POINTS);
    selectEmoji(task ? task.emoji : '⭐️');
    els.deleteTaskBtn.hidden = !task;
    openSheet(els.taskSheet, els.taskOverlay);
  }

  function saveTask() {
    const raw = els.fName.value.trim().replace(/\s+/g, ' ');
    if (!raw) {
      els.fName.classList.remove('shake');
      void els.fName.offsetWidth;
      els.fName.classList.add('shake');
      els.fName.focus();
      toast('Tulis nama kegiatannya dulu ya 🙂');
      return;
    }
    const name = raw.slice(0, 40);
    const time = /^\d{2}:\d{2}/.test(els.fTime.value) ? els.fTime.value.slice(0, 5) : '08:00';
    const points = clampPoints(els.fPoints.value);

    if (editingId) {
      const t = state.templates.find((x) => x.id === editingId);
      if (!t) { closeSheet(); return; }
      t.name = name;
      t.emoji = selectedEmoji;
      t.time = time;
      t.points = points;
      save();
      renderAll();
      closeSheet();
      toast('Kegiatan diperbarui ✨');
    } else {
      state.templates.push({ id: uid(), name, emoji: selectedEmoji, time, points });
      save();
      renderAll();
      closeSheet();
      toast(`Kegiatan baru ditambahkan (+${points} poin) 🎉`);
    }
  }

  function deleteTask() {
    if (!editingId) return;
    const id = editingId;
    const t = state.templates.find((x) => x.id === id);
    if (!t) return;
    askConfirm({
      emoji: '🗑️',
      title: 'Hapus kegiatan?',
      text: `Kegiatan "${t.name}" akan dihapus dari daftar.`,
      okText: 'Ya, hapus',
      onOk: () => {
        state.templates = state.templates.filter((x) => x.id !== id);
        Object.keys(state.done).forEach((k) => {
          state.done[k] = state.done[k].filter((x) => x !== id);
        });
        save();
        renderAll();
        closeSheet();
        toast('Kegiatan dihapus 🗑️');
      },
    });
  }

  /* ---------- Sheet: pengaturan ---------- */
  function openSettings() {
    els.sName.value = state.name;
    els.sSound.checked = !!state.sound;
    openSheet(els.settingsSheet, els.settingsOverlay);
  }

  function saveSettings() {
    const n = els.sName.value.trim().replace(/\s+/g, ' ');
    state.name = n ? n.slice(0, 20) : 'Adik';
    state.sound = els.sSound.checked;
    save();
    renderAll();
    closeSheet();
    toast('Pengaturan disimpan ✅');
  }

  function resetToday() {
    if (!doneToday().size) { toast('Belum ada yang dicentang hari ini 🙂'); return; }
    askConfirm({
      emoji: '🔄',
      title: 'Reset centang hari ini?',
      text: 'Semua centang hari ini akan dihapus. Daftar kegiatannya tetap ada.',
      okText: 'Ya, reset',
      onOk: () => {
        delete state.done[todayKey()];
        save();
        renderAll();
        closeSheet();
        toast('Centang hari ini sudah direset 🔄');
      },
    });
  }

  /* ---------- Render keseluruhan ---------- */
  let renderedKey = '';
  function renderAll() {
    renderedKey = todayKey();
    updateGreeting();
    renderTasks();
    updateProgress();
    updateWeekly();
  }

  /* ---------- Event listener ---------- */
  els.addBtn.addEventListener('click', () => openTaskSheet(null));
  els.settingsBtn.addEventListener('click', openSettings);
  els.saveTaskBtn.addEventListener('click', saveTask);
  els.cancelTaskBtn.addEventListener('click', closeSheet);
  els.deleteTaskBtn.addEventListener('click', deleteTask);
  els.saveSettingsBtn.addEventListener('click', saveSettings);
  els.closeSettingsBtn.addEventListener('click', closeSheet);
  els.resetTodayBtn.addEventListener('click', resetToday);

  els.fName.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); saveTask(); }
  });
  els.ptsMinus.addEventListener('click', () => setPoints(currentPoints() - 5));
  els.ptsPlus.addEventListener('click', () => setPoints(currentPoints() + 5));
  els.ptsPresets.querySelectorAll('.preset').forEach((b) => {
    b.addEventListener('click', () => setPoints(Number(b.dataset.pts)));
  });
  els.fPoints.addEventListener('input', markPreset);
  els.fPoints.addEventListener('blur', () => setPoints(els.fPoints.value));
  els.fPoints.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); saveTask(); }
  });
  els.taskOverlay.addEventListener('click', closeSheet);
  els.settingsOverlay.addEventListener('click', closeSheet);
  els.confirmCancel.addEventListener('click', closeConfirm);
  els.confirmOk.addEventListener('click', acceptConfirm);
  els.confirmOverlay.addEventListener('click', (e) => {
    if (e.target === els.confirmOverlay) closeConfirm();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!els.confirmOverlay.hidden) closeConfirm();
      else closeSheet();
    }
  });

  // Ganti hari saat aplikasi masih terbuka
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && renderedKey !== todayKey()) renderAll();
  });
  setInterval(() => {
    if (renderedKey && renderedKey !== todayKey()) renderAll();
  }, 60000);

  /* ---------- Mulai ---------- */
  buildEmojiGrid();
  renderAll();

  // Muat font ceria (Fredoka) tanpa memblokir tampilan; jika offline, pakai font sistem
  const fontLink = document.createElement('link');
  fontLink.rel = 'stylesheet';
  fontLink.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap';
  document.head.appendChild(fontLink);

  // Service worker hanya didaftarkan saat diakses lewat http(s)
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
