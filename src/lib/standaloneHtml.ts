import { TEA_PRESETS } from './teaPresets';

/**
 * Builds a 100% self-contained single-file HTML version of 茶韻計時 · 泡茶倒數器
 * with zero external JS/CSS build dependencies, ready to upload directly to GitHub Pages.
 */
export function buildStandaloneGitHubHtml(initialSteeps: [number, number, number, number, number]): string {
  const presetsJson = JSON.stringify(TEA_PRESETS);
  const initialSteepsJson = JSON.stringify(initialSteeps);

  return `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>茶韻計時 · 泡茶倒數器</title>
  <meta name="description" content="五泡功夫茶倒數計時器，支援0至150秒各泡自訂、茶壺蒸氣與發光光暈動畫、國樂提示音。" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23111513'/%3E%3Ccircle cx='32' cy='35' r='16' fill='%234D9A72'/%3E%3Ccircle cx='32' cy='18' r='3' fill='%23D9EFE2'/%3E%3C/svg%3E" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #111513;
      --surface: #171D1A;
      --surface-elev: #1E2722;
      --border: rgba(242, 245, 243, 0.09);
      --text: #F2F5F3;
      --muted: #98AAA0;
      --jade: #4D9A72;
      --jade-bright: #67B98D;
      --amber: #D49B54;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: "Plus Jakarta Sans", "Noto Sans TC", -apple-system, BlinkMacSystemFont, sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }
    .container { max-width: 1120px; margin: 0 auto; padding: 24px 20px 56px; }
    header {
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
      padding-bottom: 20px; border-bottom: 1px solid var(--border); margin-bottom: 28px;
    }
    .brand { font-size: 1.15rem; font-weight: 700; letter-spacing: 0.03em; }
    .meta { font-size: 0.82rem; color: var(--muted); }
    .grid { display: grid; grid-template-columns: 1fr; gap: 24px; }
    @media (min-width: 960px) { .grid { grid-template-columns: 1.05fr 1fr; align-items: stretch; } }
    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 28px;
    }
    .stage { display: flex; flex-direction: column; align-items: center; justify-content: space-between; text-align: center; }
    .pot-wrap { position: relative; width: 280px; height: 280px; display: flex; align-items: center; justify-content: center; margin: 8px 0 12px; }
    .aura {
      position: absolute; inset: 22px; border-radius: 50%;
      background: radial-gradient(circle, rgba(77,154,114,0.34) 0%, rgba(77,154,114,0.08) 54%, transparent 74%);
      opacity: 0.35; transition: opacity 0.4s ease, background 0.4s ease;
    }
    .pot-wrap.running .aura { opacity: 0.85; animation: breath 3.4s ease-in-out infinite; }
    .pot-wrap.finished .aura {
      background: radial-gradient(circle, rgba(212,155,84,0.44) 0%, rgba(212,155,84,0.12) 55%, transparent 74%);
      opacity: 0.9; animation: breath 2.2s ease-in-out infinite;
    }
    .steam { opacity: 0; transition: opacity 0.35s ease; }
    .pot-wrap.running .steam { opacity: 1; }
    .wisp-1 { animation: rise 3.2s ease-out infinite; }
    .wisp-2 { animation: rise 3.9s ease-out 0.9s infinite; }
    .wisp-3 { animation: rise 3.5s ease-out 1.7s infinite; }
    @keyframes rise {
      0% { opacity: 0; transform: translateY(10px); }
      30% { opacity: 0.65; }
      100% { opacity: 0; transform: translateY(-28px); }
    }
    @keyframes breath {
      0%, 100% { transform: scale(0.96); opacity: 0.55; }
      50% { transform: scale(1.06); opacity: 0.92; }
    }
    @media (prefers-reduced-motion: reduce) {
      .wisp-1, .wisp-2, .wisp-3, .pot-wrap.running .aura, .pot-wrap.finished .aura { animation: none; }
    }
    .steep-info { font-size: 0.9rem; color: var(--muted); margin-bottom: 4px; }
    .countdown {
      font-variant-numeric: tabular-nums;
      font-size: clamp(3rem, 6vw, 4.25rem);
      font-weight: 700; letter-spacing: -0.02em; line-height: 1.05; margin-bottom: 6px;
    }
    .status-text { font-size: 0.92rem; color: var(--jade-bright); min-height: 24px; margin-bottom: 22px; }
    .status-text.finished { color: var(--amber); font-weight: 600; }
    .btn-row { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; width: 100%; }
    button {
      font: inherit; border: none; border-radius: 12px; cursor: pointer;
      min-height: 46px; padding: 0 20px; font-size: 0.92rem; font-weight: 600;
      transition: transform 0.14s ease, background-color 0.16s ease;
    }
    button:active { transform: scale(0.98); }
    .btn-primary { background: var(--jade); color: #0B130F; min-width: 144px; }
    .btn-primary:hover { background: var(--jade-bright); }
    .btn-secondary { background: var(--surface-elev); color: var(--text); border: 1px solid var(--border); }
    .btn-secondary:hover { background: #26322C; }
    .section-title { font-size: 1rem; font-weight: 600; margin-bottom: 12px; }
    .preset-bar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
    .preset-btn {
      min-height: 36px; padding: 0 12px; font-size: 0.82rem; font-weight: 500;
      background: var(--surface-elev); color: var(--muted); border: 1px solid transparent; border-radius: 9px;
    }
    .preset-btn.active { background: rgba(77,154,114,0.18); color: var(--text); border-color: rgba(77,154,114,0.45); }
    .preset-note { font-size: 0.82rem; color: var(--muted); margin-bottom: 18px; }
    .steep-list { border-top: 1px solid var(--border); }
    .steep-row {
      display: grid; grid-template-columns: 74px 1fr 94px; align-items: center; gap: 12px;
      padding: 13px 10px; border-bottom: 1px solid var(--border); border-radius: 10px; cursor: pointer;
      transition: background-color 0.15s ease;
    }
    .steep-row.active { background: rgba(77,154,114,0.12); }
    .steep-name { font-size: 0.92rem; font-weight: 600; }
    .steep-state { font-size: 0.74rem; color: var(--muted); }
    .steep-row.active .steep-state { color: var(--jade-bright); }
    input[type="range"] { width: 100%; accent-color: var(--jade); cursor: pointer; }
    .sec-box { display: flex; align-items: center; justify-content: flex-end; gap: 6px; font-variant-numeric: tabular-nums; font-size: 0.88rem; }
    .sec-input {
      width: 56px; text-align: right; background: var(--bg); color: var(--text);
      border: 1px solid var(--border); border-radius: 8px; padding: 5px 7px; font: inherit; font-variant-numeric: tabular-nums;
    }
    .sound-bar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--border); }
    .voice-group { display: flex; gap: 6px; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="brand">茶韻計時</div>
      <div class="meta">五泡功夫茶倒數器 · 0–150 秒自訂 · 國樂提示音</div>
    </header>

    <div class="grid">
      <section class="panel stage">
        <div class="pot-wrap" id="potWrap">
          <div class="aura"></div>
          <svg width="268" height="268" viewBox="0 0 268 268" fill="none" aria-label="茶壺倒數動畫">
            <circle cx="134" cy="134" r="118" stroke="rgba(242,245,243,0.09)" stroke-width="5" />
            <circle id="progressRing" cx="134" cy="134" r="118" stroke="#4D9A72" stroke-width="5"
              stroke-linecap="round" stroke-dasharray="741.4" stroke-dashoffset="0"
              transform="rotate(-90 134 134)" style="transition: stroke-dashoffset 0.3s linear, stroke 0.3s ease;" />
            <g class="steam">
              <path class="wisp-1" d="M118 92 C112 78, 126 68, 118 52" stroke="#B6DBC6" stroke-width="2.2" stroke-linecap="round" opacity="0.65" />
              <path class="wisp-2" d="M134 88 C142 74, 126 62, 136 44" stroke="#D9EFE2" stroke-width="2.4" stroke-linecap="round" opacity="0.7" />
              <path class="wisp-3" d="M150 92 C144 79, 156 68, 148 54" stroke="#B6DBC6" stroke-width="2" stroke-linecap="round" opacity="0.55" />
            </g>
            <path d="M174 128 C196 128, 206 142, 204 158 C202 172, 189 180, 170 178" stroke="#6BB990" stroke-width="7" stroke-linecap="round" />
            <path d="M96 150 C78 144, 68 132, 62 118" stroke="#6BB990" stroke-width="7.5" stroke-linecap="round" />
            <ellipse cx="134" cy="186" rx="46" ry="7" fill="rgba(0,0,0,0.38)" />
            <path d="M92 144 C92 119, 110 108, 134 108 C158 108, 176 119, 176 144 C176 171, 160 185, 134 185 C108 185, 92 171, 92 144 Z" fill="#2F664A" stroke="#76C49B" stroke-width="2" />
            <path d="M107 112 C113 100, 122 96, 134 96 C146 96, 155 100, 161 112" fill="#438764" stroke="#A6D9BE" stroke-width="2" />
            <circle cx="134" cy="91" r="6" fill="#D9EFE2" />
          </svg>
        </div>

        <div>
          <div class="steep-info" id="steepInfo">第一泡 / 共五泡 · 設定 50 秒</div>
          <div class="countdown" id="countdownText">00:50</div>
          <div class="status-text" id="statusText">準備就緒，注水後點擊開始</div>
        </div>

        <div class="btn-row">
          <button class="btn-primary" id="primaryBtn">開始計時</button>
          <button class="btn-secondary" id="resetOneBtn">重設本泡</button>
          <button class="btn-secondary" id="resetAllBtn">重設五泡</button>
        </div>
      </section>

      <section class="panel">
        <div class="section-title">茶種預設與五泡自訂（0 – 150 秒）</div>
        <div class="preset-bar" id="presetBar"></div>
        <div class="preset-note" id="presetNote"></div>
        <div class="steep-list" id="steepList"></div>

        <div class="sound-bar">
          <div class="voice-group" id="voiceGroup">
            <button class="preset-btn active" data-voice="guzheng">古箏五聲</button>
            <button class="preset-btn" data-voice="bianzhong">編鐘雅韻</button>
            <button class="preset-btn" data-voice="dizi">竹笛清音</button>
          </div>
          <button class="btn-secondary" id="testSoundBtn" style="min-height:38px;padding:0 14px;font-size:0.84rem;">試聽國樂音</button>
        </div>
      </section>
    </div>
  </div>

  <script>
    const PRESETS = ${presetsJson};
    const STEEP_NAMES = ['第一泡', '第二泡', '第三泡', '第四泡', '第五泡'];
    const STORAGE_KEY = 'gongfu_tea_timer_standalone_v1';
    const CIRCUMFERENCE = 2 * Math.PI * 118;

    let steeps = ${initialSteepsJson};
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length === 5) steeps = saved.map(n => Math.max(0, Math.min(150, Number(n) || 0)));
    } catch {}

    let currentIdx = 0;
    let remaining = steeps[0];
    let running = false;
    let finished = false;
    let completed = [false, false, false, false, false];
    let voice = 'guzheng';
    let timerId = null;
    let audioCtx = null;

    const potWrap = document.getElementById('potWrap');
    const progressRing = document.getElementById('progressRing');
    const steepInfo = document.getElementById('steepInfo');
    const countdownText = document.getElementById('countdownText');
    const statusText = document.getElementById('statusText');
    const primaryBtn = document.getElementById('primaryBtn');
    const presetBar = document.getElementById('presetBar');
    const presetNote = document.getElementById('presetNote');
    const steepList = document.getElementById('steepList');

    function fmt(sec) {
      const s = Math.max(0, Math.round(sec));
      return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }

    function saveSteeps() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(steeps)); } catch {}
    }

    function playGuoyue(v) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime + 0.03;
      const notes = v === 'bianzhong'
        ? [[329.63,0,2.0],[440,0.45,2.1],[587.33,0.9,2.4],[440,1.45,2.2]]
        : v === 'dizi'
          ? [[587.33,0,0.46],[659.25,0.42,0.42],[739.99,0.82,0.52],[880,1.34,0.85],[587.33,2.15,1.0]]
          : [[440,0,1.1],[493.88,0.14,1.1],[587.33,0.28,1.2],[659.25,0.44,1.2],[739.99,0.62,1.4],[880,0.86,1.8],[587.33,1.2,2.2]];
      notes.forEach(([freq, offset, dur]) => {
        const t = now + offset;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = v === 'guzheng' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.22, t + (v === 'dizi' ? 0.08 : 0.012));
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.04);
      });
    }

    function stopInterval() {
      if (timerId) { clearInterval(timerId); timerId = null; }
      running = false;
    }

    function renderStage() {
      const total = steeps[currentIdx];
      const elapsedRatio = total === 0 ? (finished ? 1 : 0) : Math.min(1, Math.max(0, (total - remaining) / total));
      progressRing.style.strokeDasharray = String(CIRCUMFERENCE);
      progressRing.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - elapsedRatio));
      progressRing.style.stroke = finished ? '#D49B54' : '#4D9A72';
      potWrap.className = 'pot-wrap' + (running ? ' running' : '') + (finished ? ' finished' : '');
      steepInfo.textContent = STEEP_NAMES[currentIdx] + ' / 共五泡 · 設定 ' + total + ' 秒';
      countdownText.textContent = fmt(remaining);
      statusText.className = 'status-text' + (finished ? ' finished' : '');
      if (finished) {
        statusText.textContent = '茶湯已成，請立即出湯';
        primaryBtn.textContent = currentIdx < 4 ? '前往下一泡' : '重回第一泡';
      } else if (running) {
        statusText.textContent = '茶葉舒展沖泡中…';
        primaryBtn.textContent = '暫停計時';
      } else if (remaining < total && remaining > 0) {
        statusText.textContent = '已暫停沖泡';
        primaryBtn.textContent = '繼續計時';
      } else {
        statusText.textContent = total === 0 ? '此泡設為 0 秒（略過）' : '準備就緒，注水後點擊開始';
        primaryBtn.textContent = '開始計時';
      }
    }

    function renderSteeps() {
      steepList.innerHTML = '';
      steeps.forEach((sec, idx) => {
        const row = document.createElement('div');
        row.className = 'steep-row' + (idx === currentIdx ? ' active' : '');
        const stateLabel = idx === currentIdx ? (running ? '沖泡中' : finished ? '已出湯' : '目前選取') : (completed[idx] ? '已完成' : sec === 0 ? '略過' : '待泡');
        row.innerHTML =
          '<div><div class="steep-name">' + STEEP_NAMES[idx] + '</div><div class="steep-state">' + stateLabel + '</div></div>' +
          '<input type="range" min="0" max="150" value="' + sec + '" aria-label="' + STEEP_NAMES[idx] + '秒數" />' +
          '<div class="sec-box"><input class="sec-input" type="number" min="0" max="150" value="' + sec + '" /><span>秒</span></div>';
        row.addEventListener('click', (e) => {
          if (e.target.tagName === 'INPUT') return;
          selectSteep(idx);
        });
        const range = row.querySelector('input[type="range"]');
        const num = row.querySelector('input[type="number"]');
        const updateVal = (val) => {
          const clamped = Math.max(0, Math.min(150, parseInt(val, 10) || 0));
          steeps[idx] = clamped;
          range.value = String(clamped);
          num.value = String(clamped);
          saveSteeps();
          if (idx === currentIdx && !running) { remaining = clamped; finished = false; renderStage(); }
          renderPresets();
        };
        range.addEventListener('input', (e) => updateVal(e.target.value));
        num.addEventListener('change', (e) => updateVal(e.target.value));
        steepList.appendChild(row);
      });
    }

    function renderPresets() {
      presetBar.innerHTML = '';
      let matched = null;
      PRESETS.forEach((p) => {
        const isMatch = p.steeps.every((v, i) => v === steeps[i]);
        if (isMatch) matched = p;
        const btn = document.createElement('button');
        btn.className = 'preset-btn' + (isMatch ? ' active' : '');
        btn.textContent = p.name;
        btn.addEventListener('click', () => {
          steeps = [...p.steeps];
          completed = [false, false, false, false, false];
          saveSteeps();
          selectSteep(0);
        });
        presetBar.appendChild(btn);
      });
      presetNote.textContent = matched
        ? matched.temp + ' · 茶水比 ' + matched.ratio + ' · ' + matched.note
        : '自訂五泡秒數 · 已自動儲存於瀏覽器';
    }

    function selectSteep(idx) {
      stopInterval();
      currentIdx = idx;
      remaining = steeps[idx];
      finished = false;
      renderPresets();
      renderSteeps();
      renderStage();
    }

    function finishSteep() {
      stopInterval();
      remaining = 0;
      finished = true;
      completed[currentIdx] = true;
      playGuoyue(voice);
      renderSteeps();
      renderStage();
    }

    primaryBtn.addEventListener('click', () => {
      if (finished) {
        selectSteep((currentIdx + 1) % 5);
        return;
      }
      if (steeps[currentIdx] === 0) {
        finishSteep();
        return;
      }
      if (running) {
        stopInterval();
        renderSteeps();
        renderStage();
      } else {
        running = true;
        let last = Date.now();
        timerId = setInterval(() => {
          const now = Date.now();
          if (now - last >= 1000) {
            const diff = Math.floor((now - last) / 1000);
            last += diff * 1000;
            remaining = Math.max(0, remaining - diff);
            if (remaining <= 0) { finishSteep(); } else { renderStage(); }
          }
        }, 120);
        renderSteeps();
        renderStage();
      }
    });

    document.getElementById('resetOneBtn').addEventListener('click', () => selectSteep(currentIdx));
    document.getElementById('resetAllBtn').addEventListener('click', () => {
      completed = [false, false, false, false, false];
      selectSteep(0);
    });
    document.getElementById('testSoundBtn').addEventListener('click', () => playGuoyue(voice));
    document.querySelectorAll('#voiceGroup button').forEach((btn) => {
      btn.addEventListener('click', () => {
        voice = btn.dataset.voice;
        document.querySelectorAll('#voiceGroup button').forEach((b) => b.classList.toggle('active', b === btn));
        playGuoyue(voice);
      });
    });

    renderPresets();
    renderSteeps();
    renderStage();
  </script>
</body>
</html>`;
}
