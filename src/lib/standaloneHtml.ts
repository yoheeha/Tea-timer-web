import { BUILT_IN_TEAS, type TeaProfile } from './teaPresets';

/**
 * Builds a 100% self-contained single-file HTML version of 茶韻計時 · 泡茶倒數器
 * matching the clean main timer view + popup Tea Manager Modal (custom teas & built-in 6th+ steeps).
 */
export function buildStandaloneGitHubHtml(teas: TeaProfile[], activeTeaId: string): string {
  const teasJson = JSON.stringify(teas);
  const builtInsJson = JSON.stringify(BUILT_IN_TEAS);
  const activeIdJson = JSON.stringify(activeTeaId);

  return `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>茶韻計時 · 泡茶倒數器</title>
  <meta name="description" content="功夫茶倒數計時器，支援自訂茶種與第六泡以上系統建議秒數、茶壺蒸氣與發光光暈動畫、國樂提示音。" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23111513'/%3E%3Ccircle cx='32' cy='35' r='16' fill='%234D9A72'/%3E%3Ccircle cx='32' cy='18' r='3' fill='%23D9EFE2'/%3E%3C/svg%3E" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #111513;
      --surface: #171D1A;
      --surface-dark: #131816;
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
    @media (min-width: 960px) { .grid { grid-template-columns: 1fr 1fr; align-items: stretch; } }
    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 28px;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .stage { align-items: center; text-align: center; }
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
      min-height: 44px; padding: 0 18px; font-size: 0.9rem; font-weight: 600;
      transition: transform 0.14s ease, background-color 0.16s ease;
    }
    button:active { transform: scale(0.98); }
    .btn-primary { background: var(--jade); color: #0B130F; min-width: 144px; }
    .btn-primary:hover { background: var(--jade-bright); }
    .btn-primary:disabled { background: #2A312D; color: #6D7D74; border: 1px solid rgba(242,245,243,0.06); cursor: not-allowed; transform: none; }
    .btn-secondary { background: var(--surface-elev); color: var(--text); border: 1px solid var(--border); }
    .btn-secondary:hover { background: #26322C; }
    .btn-manage { min-height: 38px; padding: 0 14px; font-size: 0.82rem; background: #203028; color: #D9EFE2; border: 1px solid rgba(77,154,114,0.45); }
    .btn-manage:hover { background: #293E33; }
    .panel-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
    .section-title { font-size: 1rem; font-weight: 600; }
    .preset-bar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
    .preset-btn {
      min-height: 38px; padding: 0 13px; font-size: 0.82rem; font-weight: 500;
      background: var(--surface-elev); color: var(--muted); border: 1px solid transparent; border-radius: 9px;
    }
    .preset-btn.active { background: rgba(77,154,114,0.18); color: var(--text); border-color: rgba(77,154,114,0.45); }
    .preset-note { font-size: 0.8rem; color: var(--muted); margin-bottom: 16px; }
    .steep-list { border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); max-height: 330px; overflow-y: auto; }
    .steep-row {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      width: 100%; background: transparent; border-radius: 0; border-bottom: 1px solid var(--border);
      padding: 12px 10px; text-align: left; color: var(--text); min-height: 50px;
    }
    .steep-row:last-child { border-bottom: none; }
    .steep-row:hover { background: rgba(255,255,255,0.03); }
    .steep-row.active { background: rgba(77,154,114,0.13); }
    .steep-left { display: flex; align-items: center; gap: 12px; }
    .steep-idx { font-family: monospace; font-size: 0.78rem; color: #7C8E83; width: 22px; }
    .steep-name { font-size: 0.92rem; font-weight: 600; }
    .steep-right { display: flex; align-items: center; gap: 16px; }
    .steep-state { font-size: 0.78rem; color: var(--muted); }
    .steep-row.active .steep-state { color: var(--jade-bright); }
    .steep-sec { font-family: monospace; font-variant-numeric: tabular-nums; font-size: 0.9rem; font-weight: 600; min-width: 68px; text-align: right; }
    .sound-bar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--border); }
    .voice-group { display: flex; gap: 6px; }

    /* Modal */
    .modal-backdrop {
      position: fixed; inset: 0; z-index: 60; background: rgba(0,0,0,0.75); backdrop-filter: blur(4px);
      display: none; align-items: center; justify-content: center; padding: 16px;
    }
    .modal-backdrop.open { display: flex; }
    .modal {
      width: 100%; max-width: 840px; max-height: 90vh; background: var(--surface); border: 1px solid rgba(242,245,243,0.12);
      border-radius: 20px; display: flex; flex-direction: column; overflow: hidden;
    }
    .modal-head { display: flex; align-items: center; justify-content: space-between; padding: 18px 22px; border-bottom: 1px solid var(--border); }
    .modal-body { display: grid; grid-template-columns: 1fr; flex: 1; overflow: hidden; }
    @media (min-width: 720px) { .modal-body { grid-template-columns: 230px 1fr; } }
    .modal-side { background: var(--surface-dark); border-right: 1px solid var(--border); padding: 16px; overflow-y: auto; }
    .modal-main { padding: 20px 22px; overflow-y: auto; }
    .side-btn {
      width: 100%; min-height: 42px; padding: 8px 10px; border-radius: 10px; background: transparent;
      color: #B9C8BF; display: flex; justify-content: space-between; align-items: center; gap: 8px;
      font-size: 0.86rem; font-weight: 500; margin-bottom: 4px; cursor: grab;
    }
    .side-btn:hover { background: rgba(255,255,255,0.04); color: var(--text); }
    .side-btn.active { background: rgba(77,154,114,0.2); color: var(--text); border: 1px solid rgba(77,154,114,0.45); }
    .side-btn.dragging { opacity: 0.45; cursor: grabbing; }
    .side-btn.drag-over { border: 1px solid var(--jade-bright); background: rgba(77,154,114,0.25); }
    .side-label { font-size: 0.74rem; color: #7C8E83; margin: 14px 4px 6px; }
    .field-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }
    .field-full { grid-column: 1 / -1; }
    .field label { display: block; font-size: 0.76rem; color: var(--muted); margin-bottom: 5px; }
    .field input {
      width: 100%; height: 40px; background: var(--bg); color: var(--text); border: 1px solid var(--border);
      border-radius: 10px; padding: 0 12px; font: inherit; font-size: 0.88rem;
    }
    .guidance {
      font-size: 0.78rem; color: #C5DDD0; background: #1B2721; border: 1px solid rgba(77,154,114,0.3);
      border-radius: 12px; padding: 10px 12px; margin: 10px 0 16px;
    }
    .edit-row {
      display: grid; grid-template-columns: 92px 1fr 78px 34px; align-items: center; gap: 10px;
      padding: 10px 0; border-bottom: 1px solid var(--border);
    }
    .edit-row input[type="range"] { width: 100%; accent-color: var(--jade); }
    .edit-row input[type="number"] {
      width: 72px; height: 36px; text-align: right; background: var(--bg); color: var(--text);
      border: 1px solid var(--border); border-radius: 8px; padding: 0 8px; font: inherit; font-variant-numeric: tabular-nums;
    }
    .add-steep-btn {
      width: 100%; margin-top: 12px; min-height: 42px; background: rgba(27,39,33,0.7); color: #D4ECDF;
      border: 1px dashed rgba(77,154,114,0.48); font-size: 0.82rem;
    }
    .modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 22px; border-top: 1px solid var(--border); background: var(--surface-dark); }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="brand">茶韻計時</div>
      <div class="meta">功夫茶倒數器 · 自訂茶種與第六泡以上建議秒數 · 國樂提示音</div>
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
          <div class="steep-info" id="steepInfo"></div>
          <div class="countdown" id="countdownText">00:50</div>
          <div class="status-text" id="statusText">準備就緒，注水後點擊開始</div>
        </div>

        <div class="btn-row">
          <button class="btn-primary" id="primaryBtn">開始計時</button>
          <button class="btn-secondary" id="resetOneBtn">重設本泡</button>
          <button class="btn-secondary" id="resetAllBtn">重設全部</button>
        </div>
      </section>

      <section class="panel">
        <div>
          <div class="panel-head">
            <div class="section-title">茶種與泡數節奏</div>
            <button class="btn-manage" id="openModalBtn" type="button">管理茶種與秒數</button>
          </div>
          <div class="preset-bar" id="presetBar"></div>
          <div class="preset-note" id="presetNote"></div>
          <div class="steep-list" id="steepList"></div>
        </div>

        <div class="sound-bar">
          <div class="voice-group" id="voiceGroup">
            <button class="preset-btn active" type="button" data-voice="guzheng">古箏五聲</button>
            <button class="preset-btn" type="button" data-voice="bianzhong">編鐘雅韻</button>
            <button class="preset-btn" type="button" data-voice="dizi">竹笛清音</button>
          </div>
          <button class="btn-secondary" type="button" id="testSoundBtn" style="min-height:38px;padding:0 14px;font-size:0.84rem;">試聽國樂音</button>
        </div>
      </section>
    </div>
  </div>

  <!-- Tea Manager Modal -->
  <div class="modal-backdrop" id="modalBackdrop">
    <div class="modal" role="dialog" aria-modal="true" aria-label="茶種與秒數管理">
      <div class="modal-head">
        <div>
          <div class="section-title">茶種與各泡秒數管理</div>
          <div class="meta">可新增自訂茶種，或為內建茶種新增第六泡以後的系統建議秒數</div>
        </div>
        <button class="btn-secondary" id="closeModalBtn" type="button" style="min-height:38px;padding:0 12px;">關閉</button>
      </div>
      <div class="modal-body">
        <div class="modal-side" id="modalSide"></div>
        <div class="modal-main" id="modalMain"></div>
      </div>
      <div class="modal-foot">
        <button class="btn-secondary" id="modalCancelBtn" type="button" style="min-height:40px;">取消</button>
        <button class="btn-primary" id="modalSaveBtn" type="button" style="min-height:40px;">確認並返回倒數</button>
      </div>
    </div>
  </div>

  <script>
    const BUILT_INS = ${builtInsJson};
    const CN = ['一','二','三','四','五','六','七','八','九','十','十一','十二'];
    const STORAGE_KEY = 'gongfu_tea_timer_profiles_standalone_v3';
    const CIRCUMFERENCE = 2 * Math.PI * 118;

    function steepLabel(i) { return i < CN.length ? '第' + CN[i] + '泡' : '第 ' + (i + 1) + ' 泡'; }
    function clamp(n) { return Math.max(0, Math.min(300, Math.round(Number(n) || 0))); }
    function fmt(sec) { const s = Math.max(0, Math.round(sec)); return String(Math.floor(s/60)).padStart(2,'0') + ':' + String(s%60).padStart(2,'0'); }
    function fmtReadable(sec) { const s = Math.max(0, Math.round(sec)); if (s < 60) return s + ' 秒'; const m = Math.floor(s/60), r = s%60; return r === 0 ? m + ' 分' : m + ' 分 ' + r + ' 秒'; }
    function recommendedNext(tea, nextIdx) {
      if (tea.isBuiltIn && Array.isArray(tea.recommendedExtended) && nextIdx >= 5) {
        const ei = nextIdx - 5;
        if (ei < tea.recommendedExtended.length) return tea.recommendedExtended[ei];
        return clamp((tea.steeps[tea.steeps.length - 1] || 180) + 30);
      }
      return clamp((tea.steeps[tea.steeps.length - 1] || 45) + 15);
    }

    let teas = ${teasJson};
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length > 0) teas = saved;
    } catch {}

    let activeTeaId = ${activeIdJson};
    if (!teas.some((t) => t.id === activeTeaId)) activeTeaId = teas[0].id;
    let currentIdx = 0;
    let remaining = (teas.find((t) => t.id === activeTeaId) || teas[0]).steeps[0] || 0;
    let running = false;
    let finished = false;
    let completed = (teas.find((t) => t.id === activeTeaId) || teas[0]).steeps.map(() => false);
    let voice = 'guzheng';
    let timerId = null;
    let audioCtx = null;

    // Modal draft state
    let modalDraft = null;
    let modalIsCreating = false;
    let modalPrevTeaId = activeTeaId;

    const potWrap = document.getElementById('potWrap');
    const progressRing = document.getElementById('progressRing');
    const steepInfo = document.getElementById('steepInfo');
    const countdownText = document.getElementById('countdownText');
    const statusText = document.getElementById('statusText');
    const primaryBtn = document.getElementById('primaryBtn');
    const presetBar = document.getElementById('presetBar');
    const presetNote = document.getElementById('presetNote');
    const steepList = document.getElementById('steepList');
    const modalBackdrop = document.getElementById('modalBackdrop');
    const modalSide = document.getElementById('modalSide');
    const modalMain = document.getElementById('modalMain');

    function getActiveTea() { return teas.find((t) => t.id === activeTeaId) || teas[0]; }
    function saveTeas() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(teas)); } catch {} }
    function stopInterval() { if (timerId) { clearInterval(timerId); timerId = null; } running = false; }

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

    function renderStage() {
      const tea = getActiveTea();
      const total = tea.steeps[currentIdx] || 0;
      const ratio = total === 0 ? (finished ? 1 : 0) : Math.min(1, Math.max(0, (total - remaining) / total));
      progressRing.style.strokeDasharray = String(CIRCUMFERENCE);
      progressRing.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - ratio));
      progressRing.style.stroke = finished ? '#D49B54' : '#4D9A72';
      potWrap.className = 'pot-wrap' + (running ? ' running' : '') + (finished ? ' finished' : '');
      steepInfo.textContent = tea.name + ' · ' + steepLabel(currentIdx) + ' / 共 ' + tea.steeps.length + ' 泡 · 設定 ' + total + ' 秒';
      countdownText.textContent = fmt(remaining);
      statusText.className = 'status-text' + (finished ? ' finished' : '');
      if (finished) {
        statusText.textContent = '茶湯已成，請立即出湯';
        primaryBtn.textContent = currentIdx < tea.steeps.length - 1 ? '前往下一泡' : '重回第一泡';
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

    function renderRightPanel() {
      const tea = getActiveTea();
      presetBar.innerHTML = '';
      teas.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-btn' + (item.id === tea.id ? ' active' : '');
        btn.textContent = item.name;
        btn.addEventListener('click', () => {
          stopInterval();
          activeTeaId = item.id;
          currentIdx = 0;
          remaining = item.steeps[0] || 0;
          finished = false;
          completed = item.steeps.map(() => false);
          renderRightPanel();
          renderStage();
        });
        presetBar.appendChild(btn);
      });
      presetNote.textContent = [tea.isBuiltIn ? '內建茶種' : '自訂茶種', tea.temp, tea.ratio ? '茶水比 ' + tea.ratio : '', tea.note].filter(Boolean).join(' · ');

      steepList.innerHTML = '';
      tea.steeps.forEach((sec, idx) => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'steep-row' + (idx === currentIdx ? ' active' : '');
        const stateText = idx === currentIdx ? (running ? '沖泡中' : finished ? '已出湯' : '目前選取') : (completed[idx] ? '已完成' : sec === 0 ? '略過' : '待泡');
        row.innerHTML =
          '<span class="steep-left"><span class="steep-idx">' + String(idx + 1).padStart(2, '0') + '</span><span class="steep-name">' + steepLabel(idx) + '</span></span>' +
          '<span class="steep-right"><span class="steep-state">' + stateText + '</span><span class="steep-sec">' + fmtReadable(sec) + '</span></span>';
        row.addEventListener('click', () => {
          stopInterval();
          currentIdx = idx;
          remaining = sec;
          finished = false;
          renderRightPanel();
          renderStage();
        });
        steepList.appendChild(row);
      });
    }

    function renderModal() {
      modalSide.innerHTML = '';
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn-manage';
      addBtn.style.width = '100%';
      addBtn.textContent = '+ 新增自訂茶種';
      addBtn.addEventListener('click', () => {
        modalIsCreating = true;
        modalDraft = { id: 'custom-' + Date.now(), name: '', isBuiltIn: false, temp: '95°C', ratio: '1 : 18', note: '', steeps: [45, 35, 45, 60, 80] };
        renderModal();
      });
      modalSide.appendChild(addBtn);

      const lbl = document.createElement('div');
      lbl.className = 'side-label';
      lbl.textContent = '全部茶種（按住可上下拖拉排序）';
      modalSide.appendChild(lbl);

      let dragFromIdx = null;
      teas.forEach((t, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.draggable = true;
        b.className = 'side-btn' + (!modalIsCreating && modalDraft && modalDraft.id === t.id ? ' active' : '');
        b.innerHTML =
          '<span style="display:flex;align-items:center;gap:8px;min-width:0;">' +
            '<span style="color:#6F8378;font-size:0.9rem;">⋮⋮</span>' +
            '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + t.name + '</span>' +
          '</span>' +
          '<span style="font-family:monospace;font-size:0.75rem;opacity:0.75;flex-shrink:0;">' + t.steeps.length + ' 泡</span>';
        b.addEventListener('click', () => {
          modalIsCreating = false;
          modalPrevTeaId = t.id;
          modalDraft = JSON.parse(JSON.stringify(t));
          renderModal();
        });
        b.addEventListener('dragstart', () => {
          dragFromIdx = idx;
          b.classList.add('dragging');
        });
        b.addEventListener('dragend', () => {
          dragFromIdx = null;
          b.classList.remove('dragging');
          modalSide.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
        });
        b.addEventListener('dragover', (e) => {
          e.preventDefault();
          if (dragFromIdx !== null && dragFromIdx !== idx) b.classList.add('drag-over');
        });
        b.addEventListener('dragleave', () => b.classList.remove('drag-over'));
        b.addEventListener('drop', (e) => {
          e.preventDefault();
          b.classList.remove('drag-over');
          if (dragFromIdx === null || dragFromIdx === idx) return;
          const [moved] = teas.splice(dragFromIdx, 1);
          teas.splice(idx, 0, moved);
          dragFromIdx = null;
          saveTeas();
          renderRightPanel();
          renderModal();
        });
        modalSide.appendChild(b);
      });

      modalMain.innerHTML = '';
      if (modalDraft.isBuiltIn) {
        const top = document.createElement('div');
        top.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;"><strong style="font-size:1.05rem;">' + modalDraft.name + '</strong><button id="resetBuiltInBtn" class="btn-secondary" type="button" style="min-height:34px;padding:0 12px;font-size:0.78rem;">還原五泡預設</button></div>';
        modalMain.appendChild(top);
        top.querySelector('#resetBuiltInBtn').addEventListener('click', () => {
          const orig = BUILT_INS.find((b) => b.id === modalDraft.id);
          if (orig) { modalDraft = JSON.parse(JSON.stringify(orig)); renderModal(); }
        });
        if (modalDraft.extendedGuidance) {
          const g = document.createElement('div');
          g.className = 'guidance';
          g.textContent = modalDraft.extendedGuidance;
          modalMain.appendChild(g);
        }
      } else {
        const fields = document.createElement('div');
        fields.className = 'field-grid';
        fields.innerHTML =
          '<div class="field field-full"><label>茶種名稱（必填）</label><input id="dName" maxlength="20" placeholder="例如：日月潭紅玉" value="' + (modalDraft.name || '').replace(/"/g, '&quot;') + '" /></div>' +
          '<div class="field"><label>建議水溫</label><input id="dTemp" value="' + (modalDraft.temp || '').replace(/"/g, '&quot;') + '" /></div>' +
          '<div class="field"><label>茶水比</label><input id="dRatio" value="' + (modalDraft.ratio || '').replace(/"/g, '&quot;') + '" /></div>';
        modalMain.appendChild(fields);
        fields.querySelector('#dName').addEventListener('input', (e) => { modalDraft.name = e.target.value; });
        fields.querySelector('#dTemp').addEventListener('input', (e) => { modalDraft.temp = e.target.value; });
        fields.querySelector('#dRatio').addEventListener('input', (e) => { modalDraft.ratio = e.target.value; });
      }

      modalDraft.steeps.forEach((sec, idx) => {
        const row = document.createElement('div');
        row.className = 'edit-row';
        const canDel = modalDraft.isBuiltIn ? idx >= 5 : modalDraft.steeps.length > 1;
        row.innerHTML =
          '<div><div style="font-size:0.86rem;font-weight:600;">' + steepLabel(idx) + '</div><div style="font-size:0.72rem;color:#7E9085;">' + fmtReadable(sec) + '</div></div>' +
          '<input type="range" min="0" max="300" step="5" value="' + sec + '" />' +
          '<input type="number" min="0" max="300" value="' + sec + '" />' +
          '<button type="button" style="min-height:34px;padding:0;background:transparent;color:#8EA096;"' + (canDel ? '' : ' disabled') + '>×</button>';
        const r = row.querySelector('input[type="range"]');
        const n = row.querySelector('input[type="number"]');
        const update = (v) => {
          const c = clamp(v);
          modalDraft.steeps[idx] = c;
          r.value = String(c);
          n.value = String(c);
          row.querySelector('div div:last-child').textContent = fmtReadable(c);
        };
        r.addEventListener('input', (e) => update(e.target.value));
        n.addEventListener('change', (e) => update(e.target.value));
        row.querySelector('button').addEventListener('click', () => {
          if (!canDel) return;
          modalDraft.steeps.splice(idx, 1);
          renderModal();
        });
        modalMain.appendChild(row);
      });

      if (modalDraft.steeps.length < 12) {
        const nextIdx = modalDraft.steeps.length;
        const rec = recommendedNext(modalDraft, nextIdx);
        const addSteepBtn = document.createElement('button');
        addSteepBtn.type = 'button';
        addSteepBtn.className = 'add-steep-btn';
        addSteepBtn.textContent = modalDraft.isBuiltIn && nextIdx >= 5
          ? '+ 新增' + steepLabel(nextIdx) + '（系統建議 ' + rec + ' 秒）'
          : '+ 新增' + steepLabel(nextIdx) + '（預設 ' + rec + ' 秒）';
        addSteepBtn.addEventListener('click', () => {
          modalDraft.steeps.push(rec);
          renderModal();
        });
        modalMain.appendChild(addSteepBtn);
      }

      if (modalIsCreating) {
        const createBar = document.createElement('div');
        createBar.className = 'guidance';
        createBar.style.display = 'flex';
        createBar.style.alignItems = 'center';
        createBar.style.justifyContent = 'space-between';
        createBar.style.gap = '10px';
        createBar.style.marginTop = '16px';
        createBar.innerHTML = '<span>新增後會留在管理頁面，可直接在左側拖拉調整茶種順序</span><button id="confirmAddTeaBtn" class="btn-primary" type="button" style="min-height:38px;min-width:auto;padding:0 14px;font-size:0.82rem;">+ 新增此茶種</button>';
        createBar.querySelector('#confirmAddTeaBtn').addEventListener('click', () => {
          const trimmed = (modalDraft.name || '').trim();
          if (!trimmed) return;
          modalDraft.name = trimmed.slice(0, 20);
          teas.push(modalDraft);
          saveTeas();
          modalIsCreating = false;
          renderRightPanel();
          renderModal();
        });
        modalMain.appendChild(createBar);
      }
      const saveBtn = document.getElementById('modalSaveBtn');
      if (saveBtn) saveBtn.disabled = modalIsCreating;
    }

    function openModal() {
      modalIsCreating = false;
      modalPrevTeaId = getActiveTea().id;
      modalDraft = JSON.parse(JSON.stringify(getActiveTea()));
      modalBackdrop.classList.add('open');
      renderModal();
    }
    function closeModal() { modalBackdrop.classList.remove('open'); }

    document.getElementById('openModalBtn').addEventListener('click', openModal);
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    document.getElementById('modalCancelBtn').addEventListener('click', () => {
      if (modalIsCreating) {
        modalIsCreating = false;
        const prev = teas.find((t) => t.id === modalPrevTeaId) || getActiveTea();
        modalDraft = JSON.parse(JSON.stringify(prev));
        renderModal();
        return;
      }
      closeModal();
    });
    modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });

    document.getElementById('modalSaveBtn').addEventListener('click', () => {
      if (modalIsCreating || !modalDraft) return;
      const trimmed = (modalDraft.name || '').trim();
      if (trimmed) {
        modalDraft.name = trimmed.slice(0, 20);
        teas = teas.map((t) => (t.id === modalDraft.id ? modalDraft : t));
        activeTeaId = modalDraft.id;
      }
      saveTeas();
      const targetTea = getActiveTea();
      stopInterval();
      currentIdx = 0;
      remaining = targetTea.steeps[0] || 0;
      finished = false;
      completed = targetTea.steeps.map(() => false);
      closeModal();
      renderRightPanel();
      renderStage();
    });

    function finishSteep() {
      stopInterval();
      remaining = 0;
      finished = true;
      completed[currentIdx] = true;
      playGuoyue(voice);
      renderRightPanel();
      renderStage();
    }

    primaryBtn.addEventListener('click', () => {
      const tea = getActiveTea();
      if (finished) {
        currentIdx = (currentIdx + 1) % tea.steeps.length;
        remaining = tea.steeps[currentIdx] || 0;
        finished = false;
        renderRightPanel();
        renderStage();
        return;
      }
      if ((tea.steeps[currentIdx] || 0) === 0) { finishSteep(); return; }
      if (running) {
        stopInterval();
        renderRightPanel();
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
        renderRightPanel();
        renderStage();
      }
    });

    document.getElementById('resetOneBtn').addEventListener('click', () => {
      stopInterval();
      remaining = getActiveTea().steeps[currentIdx] || 0;
      finished = false;
      renderRightPanel();
      renderStage();
    });
    document.getElementById('resetAllBtn').addEventListener('click', () => {
      stopInterval();
      const tea = getActiveTea();
      completed = tea.steeps.map(() => false);
      currentIdx = 0;
      remaining = tea.steeps[0] || 0;
      finished = false;
      renderRightPanel();
      renderStage();
    });
    document.getElementById('testSoundBtn').addEventListener('click', () => playGuoyue(voice));
    document.querySelectorAll('#voiceGroup button').forEach((btn) => {
      btn.addEventListener('click', () => {
        voice = btn.dataset.voice;
        document.querySelectorAll('#voiceGroup button').forEach((b) => b.classList.toggle('active', b === btn));
        playGuoyue(voice);
      });
    });

    renderRightPanel();
    renderStage();
  </script>
</body>
</html>`;
}
