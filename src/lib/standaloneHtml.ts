import { BUILT_IN_TEAS, type TeaProfile } from './teaPresets';

export interface StandaloneAudioConfig {
  voice: string;
  muted: boolean;
  volume: number;
}

/**
 * Builds a 100% self-contained single-file HTML version of 茶韻計時 · 泡茶倒數器
 * with gear icon -> 3-tab Settings Modal (茶種與秒數 / 國樂提示音 / 頁面外觀)
 * and dark + soft eye-friendly celadon light theme.
 */
export function buildStandaloneGitHubHtml(
  teas: TeaProfile[],
  activeTeaId: string,
  audioConfig: StandaloneAudioConfig = { voice: 'guzheng', muted: false, volume: 0.8 },
  initialTheme: 'dark' | 'light' = 'dark',
): string {
  const teasJson = JSON.stringify(teas);
  const builtInsJson = JSON.stringify(BUILT_IN_TEAS);
  const activeIdJson = JSON.stringify(activeTeaId);
  const audioJson = JSON.stringify(audioConfig);
  const themeJson = JSON.stringify(initialTheme);

  return `<!doctype html>
<html lang="zh-Hant"${initialTheme === 'light' ? ' class="theme-light"' : ''}>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>茶韻計時 · 泡茶倒數器</title>
  <meta name="description" content="功夫茶倒數計時器，支援自訂茶種與第六泡以上系統建議秒數、國樂提示音與護眼深淺色外觀。" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23111513'/%3E%3Ccircle cx='32' cy='35' r='16' fill='%234D9A72'/%3E%3Ccircle cx='32' cy='18' r='3' fill='%23D9EFE2'/%3E%3C/svg%3E" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      color-scheme: dark;
      --bg: #111513;
      --surface: #171D1A;
      --surface-dark: #131816;
      --surface-elev: #1E2622;
      --surface-elev-hover: #26312B;
      --input-bg: #111513;
      --guidance-bg: #1B2721;
      --border: rgba(242, 245, 243, 0.09);
      --border-strong: rgba(242, 245, 243, 0.15);
      --border-accent: rgba(77, 154, 114, 0.48);
      --active-soft: rgba(77, 154, 114, 0.14);
      --active-strong: rgba(77, 154, 114, 0.22);
      --hover-subtle: rgba(255, 255, 255, 0.035);
      --text: #F2F5F3;
      --body: #D5E0D9;
      --muted: #97A89E;
      --dim: #7C8E83;
      --jade: #4D9A72;
      --jade-bright: #5CAE83;
      --jade-text: #7BCAA0;
      --jade-fg: #0B130F;
      --amber: #D49B54;
      --amber-text: #E3B06B;
      --disabled-bg: #2A312D;
      --disabled-text: #6D7D74;
      --ring-track: rgba(242, 245, 243, 0.09);
    }
    :root.theme-light {
      color-scheme: light;
      --bg: #D5DDD6;
      --surface: #DFE6E0;
      --surface-dark: #CFD8D0;
      --surface-elev: #C7D2C9;
      --surface-elev-hover: #BAC7BD;
      --input-bg: #D1DAD2;
      --guidance-bg: #D1DDD4;
      --border: rgba(24, 38, 30, 0.12);
      --border-strong: rgba(24, 38, 30, 0.2);
      --border-accent: rgba(45, 118, 82, 0.5);
      --active-soft: rgba(45, 118, 82, 0.13);
      --active-strong: rgba(45, 118, 82, 0.22);
      --hover-subtle: rgba(24, 38, 30, 0.05);
      --text: #19241E;
      --body: #2A3931;
      --muted: #43554B;
      --dim: #54685D;
      --jade: #2E7A54;
      --jade-bright: #256847;
      --jade-text: #226041;
      --jade-fg: #EEF4F0;
      --amber: #B0762B;
      --amber-text: #8C5A18;
      --disabled-bg: #C1CCC3;
      --disabled-text: #6E7F75;
      --ring-track: rgba(24, 38, 30, 0.12);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: "Plus Jakarta Sans", "Noto Sans TC", -apple-system, BlinkMacSystemFont, sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
      transition: background-color 0.22s ease, color 0.22s ease;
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
      transition: background-color 0.22s ease, border-color 0.22s ease;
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
    .status-text { font-size: 0.92rem; color: var(--jade-text); min-height: 24px; margin-bottom: 22px; }
    .status-text.finished { color: var(--amber-text); font-weight: 600; }
    .btn-row { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; width: 100%; }
    button {
      font: inherit; border: none; border-radius: 12px; cursor: pointer;
      min-height: 44px; padding: 0 18px; font-size: 0.9rem; font-weight: 600;
      transition: transform 0.14s ease, background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;
    }
    button:active { transform: scale(0.98); }
    .btn-primary { background: var(--jade); color: var(--jade-fg); min-width: 112px; }
    .btn-primary:hover { background: var(--jade-bright); }
    .btn-primary:disabled { background: var(--disabled-bg); color: var(--disabled-text); border: 1px solid var(--border); cursor: not-allowed; transform: none; }
    .btn-secondary { background: var(--surface-elev); color: var(--text); border: 1px solid var(--border); }
    .btn-secondary:hover { background: var(--surface-elev-hover); }
    .btn-accent-outline { background: var(--active-soft); color: var(--jade-text); border: 1px solid var(--border-accent); }
    .btn-accent-outline:hover { background: var(--active-strong); }
    .btn-icon {
      width: 44px; height: 44px; min-height: 44px; padding: 0;
      display: inline-flex; align-items: center; justify-content: center;
      background: var(--surface-elev); color: var(--body); border: 1px solid var(--border); border-radius: 12px;
    }
    .btn-icon:hover { background: var(--surface-elev-hover); color: var(--text); border-color: var(--border-accent); }
    .panel-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
    .section-title { font-size: 1rem; font-weight: 600; }
    .preset-bar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
    .preset-btn {
      min-height: 38px; padding: 0 13px; font-size: 0.82rem; font-weight: 500;
      background: var(--surface-elev); color: var(--muted); border: 1px solid transparent; border-radius: 9px;
    }
    .preset-btn.active { background: var(--active-soft); color: var(--text); border-color: var(--border-accent); }
    .preset-note { font-size: 0.8rem; color: var(--muted); margin-bottom: 16px; }
    .steep-list { border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); max-height: 360px; overflow-y: auto; }
    .steep-row {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      width: 100%; background: transparent; border-radius: 0; border-bottom: 1px solid var(--border);
      padding: 12px 10px; text-align: left; color: var(--text); min-height: 50px;
    }
    .steep-row:last-child { border-bottom: none; }
    .steep-row:hover { background: var(--hover-subtle); }
    .steep-row.active { background: var(--active-soft); }
    .steep-left { display: flex; align-items: center; gap: 12px; }
    .steep-idx { font-family: monospace; font-size: 0.78rem; color: var(--dim); width: 22px; }
    .steep-name { font-size: 0.92rem; font-weight: 600; }
    .steep-right { display: flex; align-items: center; gap: 16px; }
    .steep-state { font-size: 0.78rem; color: var(--muted); }
    .steep-row.active .steep-state { color: var(--jade-text); }
    .steep-sec { font-family: monospace; font-variant-numeric: tabular-nums; font-size: 0.9rem; font-weight: 600; min-width: 68px; text-align: right; }

    /* Modal */
    .modal-backdrop {
      position: fixed; inset: 0; z-index: 60; background: rgba(0,0,0,0.68); backdrop-filter: blur(4px);
      display: none; align-items: center; justify-content: center; padding: 16px;
    }
    .modal-backdrop.open { display: flex; }
    .modal {
      width: 100%; max-width: 860px; max-height: 90vh; background: var(--surface); border: 1px solid var(--border-strong);
      border-radius: 20px; display: flex; flex-direction: column; overflow: hidden;
    }
    .modal-head { display: flex; align-items: center; justify-content: space-between; padding: 16px 22px; border-bottom: 1px solid var(--border); }
    .modal-tabs { display: flex; gap: 4px; padding: 0 18px; border-bottom: 1px solid var(--border); background: var(--surface-dark); overflow-x: auto; }
    .tab-btn {
      min-height: 44px; padding: 0 16px; border-radius: 0; background: transparent;
      color: var(--muted); font-size: 0.86rem; font-weight: 600; border-bottom: 2px solid transparent; white-space: nowrap;
    }
    .tab-btn:hover { color: var(--text); }
    .tab-btn.active { color: var(--text); border-bottom-color: var(--jade); }
    .modal-body-teas { display: grid; grid-template-columns: 1fr; flex: 1; overflow: hidden; }
    @media (min-width: 720px) { .modal-body-teas { grid-template-columns: 230px 1fr; } }
    .modal-body-single { flex: 1; overflow-y: auto; padding: 22px; }
    .modal-side { background: var(--surface-dark); border-right: 1px solid var(--border); padding: 16px; overflow-y: auto; }
    .modal-main { padding: 20px 22px; overflow-y: auto; }
    .side-btn {
      width: 100%; min-height: 42px; padding: 8px 10px; border-radius: 10px; background: transparent;
      color: var(--body); display: flex; justify-content: space-between; align-items: center; gap: 8px;
      font-size: 0.86rem; font-weight: 500; margin-bottom: 4px; cursor: grab;
    }
    .side-btn:hover { background: var(--hover-subtle); color: var(--text); }
    .side-btn.active { background: var(--active-strong); color: var(--text); border: 1px solid var(--border-accent); }
    .side-btn.dragging { opacity: 0.45; cursor: grabbing; }
    .side-btn.drag-over { border: 1px solid var(--jade); background: var(--active-strong); }
    .side-label { font-size: 0.74rem; color: var(--dim); margin: 14px 4px 6px; }
    .field-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }
    .field-full { grid-column: 1 / -1; }
    .field label { display: block; font-size: 0.76rem; color: var(--muted); margin-bottom: 5px; }
    .field input {
      width: 100%; height: 40px; background: var(--input-bg); color: var(--text); border: 1px solid var(--border);
      border-radius: 10px; padding: 0 12px; font: inherit; font-size: 0.88rem;
    }
    .guidance {
      font-size: 0.78rem; color: var(--body); background: var(--guidance-bg); border: 1px solid var(--border-accent);
      border-radius: 12px; padding: 10px 12px; margin: 10px 0 16px;
    }
    .edit-row {
      display: grid; grid-template-columns: 92px 1fr 78px 34px; align-items: center; gap: 10px;
      padding: 10px 0; border-bottom: 1px solid var(--border);
    }
    .edit-row input[type="range"], .vol-slider { width: 100%; accent-color: var(--jade); }
    .edit-row input[type="number"] {
      width: 72px; height: 36px; text-align: right; background: var(--input-bg); color: var(--text);
      border: 1px solid var(--border); border-radius: 8px; padding: 0 8px; font: inherit; font-variant-numeric: tabular-nums;
    }
    .add-steep-btn {
      width: 100%; margin-top: 12px; min-height: 42px; background: var(--guidance-bg); color: var(--jade-text);
      border: 1px dashed var(--border-accent); font-size: 0.82rem;
    }
    .choice-grid { display: grid; grid-template-columns: 1fr; gap: 12px; margin-top: 12px; }
    @media (min-width: 640px) { .choice-grid.cols-3 { grid-template-columns: repeat(3, 1fr); } .choice-grid.cols-2 { grid-template-columns: repeat(2, 1fr); } }
    .choice-card {
      text-align: left; padding: 16px; border-radius: 14px; background: var(--surface-elev);
      border: 1px solid var(--border); color: var(--text); min-height: auto;
      display: flex; flex-direction: column; gap: 6px;
    }
    .choice-card:hover { background: var(--surface-elev-hover); }
    .choice-card.active { background: var(--active-soft); border-color: var(--border-accent); }
    .theme-preview {
      width: 100%; height: 76px; border-radius: 10px; padding: 10px; display: flex; flex-direction: column;
      justify-content: space-between; margin-bottom: 8px; border: 1px solid rgba(128,128,128,0.2);
    }
    .modal-foot {
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      padding: 14px 22px; border-top: 1px solid var(--border); background: var(--surface-dark);
    }
    .foot-actions { display: flex; align-items: center; gap: 8px; margin-left: auto; }
    .foot-msg { font-size: 0.8rem; color: var(--jade-text); }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="brand">茶韻計時</div>
      <div class="meta">功夫茶倒數器 · 點擊齒輪設定茶種、國樂提示音與深淺色外觀</div>
    </header>

    <div class="grid">
      <section class="panel stage">
        <div class="pot-wrap" id="potWrap">
          <div class="aura"></div>
          <svg width="268" height="268" viewBox="0 0 268 268" fill="none" aria-label="茶壺倒數動畫">
            <circle cx="134" cy="134" r="118" stroke="var(--ring-track)" stroke-width="5" />
            <circle id="progressRing" cx="134" cy="134" r="118" stroke="var(--jade)" stroke-width="5"
              stroke-linecap="round" stroke-dasharray="741.4" stroke-dashoffset="0"
              transform="rotate(-90 134 134)" style="transition: stroke-dashoffset 0.3s linear, stroke 0.3s ease;" />
            <g class="steam">
              <path class="wisp-1" d="M118 92 C112 78, 126 68, 118 52" stroke="#85B59B" stroke-width="2.2" stroke-linecap="round" opacity="0.7" />
              <path class="wisp-2" d="M134 88 C142 74, 126 62, 136 44" stroke="#6FA488" stroke-width="2.4" stroke-linecap="round" opacity="0.75" />
              <path class="wisp-3" d="M150 92 C144 79, 156 68, 148 54" stroke="#85B59B" stroke-width="2" stroke-linecap="round" opacity="0.6" />
            </g>
            <path d="M174 128 C196 128, 206 142, 204 158 C202 172, 189 180, 170 178" stroke="#6BB990" stroke-width="7" stroke-linecap="round" />
            <path d="M96 150 C78 144, 68 132, 62 118" stroke="#6BB990" stroke-width="7.5" stroke-linecap="round" />
            <ellipse cx="134" cy="186" rx="46" ry="7" fill="rgba(0,0,0,0.28)" />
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
            <button class="btn-icon" id="openModalBtn" type="button" aria-label="開啟設定" title="設定">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
            </button>
          </div>
          <div class="preset-bar" id="presetBar"></div>
          <div class="preset-note" id="presetNote"></div>
          <div class="steep-list" id="steepList"></div>
        </div>
      </section>
    </div>
  </div>

  <!-- 3-Tab Settings Modal -->
  <div class="modal-backdrop" id="modalBackdrop">
    <div class="modal" role="dialog" aria-modal="true" aria-label="設定">
      <div class="modal-head">
        <div>
          <div class="section-title">設定</div>
          <div class="meta">茶種與秒數管理、國樂提示音與頁面外觀偏好</div>
        </div>
        <button class="btn-secondary" id="closeModalBtn" type="button" style="min-height:38px;padding:0 12px;">關閉</button>
      </div>
      <div class="modal-tabs" role="tablist">
        <button class="tab-btn active" type="button" data-tab="teas">茶種與秒數</button>
        <button class="tab-btn" type="button" data-tab="audio">國樂提示音</button>
        <button class="tab-btn" type="button" data-tab="theme">頁面外觀</button>
      </div>
      <div id="modalBody" style="flex:1;display:flex;flex-direction:column;overflow:hidden;"></div>
      <div class="modal-foot">
        <span class="foot-msg" id="modalMsg"></span>
        <div class="foot-actions">
          <button class="btn-secondary" id="modalCancelBtn" type="button" style="min-height:40px;">取消</button>
          <button class="btn-accent-outline" id="modalSaveOnlyBtn" type="button" style="min-height:40px;">儲存</button>
          <button class="btn-primary" id="modalConfirmBtn" type="button" style="min-height:40px;">確認</button>
        </div>
      </div>
    </div>
  </div>

  <script>
    const BUILT_INS = ${builtInsJson};
    const CN = ['一','二','三','四','五','六','七','八','九','十','十一','十二'];
    const STORAGE_KEY_TEAS = 'gongfu_tea_timer_profiles_standalone_v3';
    const STORAGE_KEY_AUDIO = 'gongfu_tea_timer_audio_standalone_v1';
    const STORAGE_KEY_THEME = 'gongfu_tea_timer_theme_standalone_v1';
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
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_TEAS) || 'null');
      if (Array.isArray(saved) && saved.length > 0) teas = saved;
    } catch {}

    let audio = ${audioJson};
    try {
      const savedAudio = JSON.parse(localStorage.getItem(STORAGE_KEY_AUDIO) || 'null');
      if (savedAudio && typeof savedAudio.voice === 'string') audio = savedAudio;
    } catch {}

    let theme = ${themeJson};
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
      if (savedTheme === 'light' || savedTheme === 'dark') theme = savedTheme;
    } catch {}

    function applyTheme(t) {
      document.documentElement.classList.toggle('theme-light', t === 'light');
    }
    applyTheme(theme);

    let activeTeaId = ${activeIdJson};
    if (!teas.some((t) => t.id === activeTeaId)) activeTeaId = teas[0].id;
    let currentIdx = 0;
    let remaining = (teas.find((t) => t.id === activeTeaId) || teas[0]).steeps[0] || 0;
    let running = false;
    let finished = false;
    let completed = (teas.find((t) => t.id === activeTeaId) || teas[0]).steeps.map(() => false);
    let timerId = null;
    let audioCtx = null;

    // Modal state
    let modalTab = 'teas';
    let modalDraft = null;
    let modalIsCreating = false;
    let modalPrevTeaId = activeTeaId;
    let draftAudio = Object.assign({}, audio);
    let draftTheme = theme;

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
    const modalBody = document.getElementById('modalBody');
    const modalMsg = document.getElementById('modalMsg');

    function getActiveTea() { return teas.find((t) => t.id === activeTeaId) || teas[0]; }
    function saveTeas() { try { localStorage.setItem(STORAGE_KEY_TEAS, JSON.stringify(teas)); } catch {} }
    function saveAudio() { try { localStorage.setItem(STORAGE_KEY_AUDIO, JSON.stringify(audio)); } catch {} }
    function saveTheme() { try { localStorage.setItem(STORAGE_KEY_THEME, theme); } catch {} }
    function stopInterval() { if (timerId) { clearInterval(timerId); timerId = null; } running = false; }

    function playGuoyue(v, vol) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime + 0.03;
      const gainScale = Math.max(0.05, Math.min(1, typeof vol === 'number' ? vol : audio.volume)) * 0.25;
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
        gain.gain.linearRampToValueAtTime(gainScale, t + (v === 'dizi' ? 0.08 : 0.012));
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
      progressRing.style.stroke = finished ? 'var(--amber)' : 'var(--jade)';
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
      document.querySelectorAll('.tab-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.tab === modalTab);
      });
      const isCreatingOnTeas = modalTab === 'teas' && modalIsCreating;
      document.getElementById('modalConfirmBtn').disabled = isCreatingOnTeas;

      modalBody.innerHTML = '';
      if (modalTab === 'teas') {
        renderTeasTab();
      } else if (modalTab === 'audio') {
        renderAudioTab();
      } else {
        renderThemeTab();
      }
    }

    function renderTeasTab() {
      const wrap = document.createElement('div');
      wrap.className = 'modal-body-teas';
      const side = document.createElement('div');
      side.className = 'modal-side';
      const main = document.createElement('div');
      main.className = 'modal-main';
      wrap.appendChild(side);
      wrap.appendChild(main);
      modalBody.appendChild(wrap);

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn-accent-outline';
      addBtn.style.width = '100%';
      addBtn.style.minHeight = '40px';
      addBtn.textContent = '+ 新增自訂茶種';
      addBtn.addEventListener('click', () => {
        modalIsCreating = true;
        modalDraft = { id: 'custom-' + Date.now(), name: '', isBuiltIn: false, temp: '95°C', ratio: '1 : 18', note: '', steeps: [45, 35, 45, 60, 80] };
        modalMsg.textContent = '';
        renderModal();
      });
      side.appendChild(addBtn);

      const lbl = document.createElement('div');
      lbl.className = 'side-label';
      lbl.textContent = '全部茶種（按住可上下拖拉排序）';
      side.appendChild(lbl);

      let dragFromIdx = null;
      teas.forEach((t, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.draggable = true;
        b.className = 'side-btn' + (!modalIsCreating && modalDraft && modalDraft.id === t.id ? ' active' : '');
        b.innerHTML =
          '<span style="display:flex;align-items:center;gap:8px;min-width:0;">' +
            '<span style="color:var(--dim);font-size:0.9rem;">⋮⋮</span>' +
            '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + t.name + '</span>' +
          '</span>' +
          '<span style="font-family:monospace;font-size:0.75rem;opacity:0.75;flex-shrink:0;">' + t.steeps.length + ' 泡</span>';
        b.addEventListener('click', () => {
          modalIsCreating = false;
          modalPrevTeaId = t.id;
          modalDraft = JSON.parse(JSON.stringify(t));
          modalMsg.textContent = '';
          renderModal();
        });
        b.addEventListener('dragstart', () => { dragFromIdx = idx; b.classList.add('dragging'); });
        b.addEventListener('dragend', () => {
          dragFromIdx = null;
          b.classList.remove('dragging');
          side.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
        });
        b.addEventListener('dragover', (e) => { e.preventDefault(); if (dragFromIdx !== null && dragFromIdx !== idx) b.classList.add('drag-over'); });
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
        side.appendChild(b);
      });

      if (modalDraft.isBuiltIn) {
        const top = document.createElement('div');
        top.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;"><strong style="font-size:1.05rem;">' + modalDraft.name + '</strong><button id="resetBuiltInBtn" class="btn-secondary" type="button" style="min-height:34px;padding:0 12px;font-size:0.78rem;">還原五泡預設</button></div>';
        main.appendChild(top);
        top.querySelector('#resetBuiltInBtn').addEventListener('click', () => {
          const orig = BUILT_INS.find((b) => b.id === modalDraft.id);
          if (orig) { modalDraft = JSON.parse(JSON.stringify(orig)); renderModal(); }
        });
        if (modalDraft.extendedGuidance) {
          const g = document.createElement('div');
          g.className = 'guidance';
          g.textContent = modalDraft.extendedGuidance;
          main.appendChild(g);
        }
      } else {
        const fields = document.createElement('div');
        fields.className = 'field-grid';
        fields.innerHTML =
          '<div class="field field-full"><label>茶種名稱（必填）</label><input id="dName" maxlength="20" placeholder="例如：日月潭紅玉" value="' + (modalDraft.name || '').replace(/"/g, '&quot;') + '" /></div>' +
          '<div class="field"><label>建議水溫</label><input id="dTemp" value="' + (modalDraft.temp || '').replace(/"/g, '&quot;') + '" /></div>' +
          '<div class="field"><label>茶水比</label><input id="dRatio" value="' + (modalDraft.ratio || '').replace(/"/g, '&quot;') + '" /></div>';
        main.appendChild(fields);
        fields.querySelector('#dName').addEventListener('input', (e) => { modalDraft.name = e.target.value; });
        fields.querySelector('#dTemp').addEventListener('input', (e) => { modalDraft.temp = e.target.value; });
        fields.querySelector('#dRatio').addEventListener('input', (e) => { modalDraft.ratio = e.target.value; });
      }

      modalDraft.steeps.forEach((sec, idx) => {
        const row = document.createElement('div');
        row.className = 'edit-row';
        const canDel = modalDraft.isBuiltIn ? idx >= 5 : modalDraft.steeps.length > 1;
        row.innerHTML =
          '<div><div style="font-size:0.86rem;font-weight:600;">' + steepLabel(idx) + '</div><div style="font-size:0.72rem;color:var(--dim);">' + fmtReadable(sec) + '</div></div>' +
          '<input type="range" min="0" max="300" step="5" value="' + sec + '" />' +
          '<input type="number" min="0" max="300" value="' + sec + '" />' +
          '<button type="button" style="min-height:34px;padding:0;background:transparent;color:var(--muted);"' + (canDel ? '' : ' disabled') + '>×</button>';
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
        main.appendChild(row);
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
        main.appendChild(addSteepBtn);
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
          if (!trimmed) { modalMsg.textContent = '請輸入茶種名稱'; return; }
          modalDraft.name = trimmed.slice(0, 20);
          teas.push(modalDraft);
          saveTeas();
          modalIsCreating = false;
          modalPrevTeaId = modalDraft.id;
          modalMsg.textContent = '已新增茶種，可拖拉調整順序';
          renderRightPanel();
          renderModal();
        });
        main.appendChild(createBar);
      }
    }

    function renderAudioTab() {
      const box = document.createElement('div');
      box.className = 'modal-body-single';
      const voices = [
        { id: 'guzheng', name: '古箏五聲', desc: '清亮撥弦，餘韻悠長' },
        { id: 'bianzhong', name: '編鐘雅韻', desc: '渾厚莊雅，沉靜悠遠' },
        { id: 'dizi', name: '竹笛清音', desc: '清越悠揚，山林茶意' },
      ];
      box.innerHTML =
        '<div style="font-size:0.95rem;font-weight:600;">國樂提示音色</div>' +
        '<div class="meta" style="margin-top:4px;">倒數結束時會播放對應的五聲音階旋律提醒出湯。</div>' +
        '<div class="choice-grid cols-3" id="voiceChoices"></div>' +
        '<div style="margin-top:20px;padding:16px;border-radius:14px;background:var(--surface-elev);border:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">' +
          '<div style="display:flex;align-items:center;gap:12px;flex:1;min-width:200px;">' +
            '<button id="muteToggleBtn" type="button" class="btn-secondary" style="min-height:38px;padding:0 12px;font-size:0.82rem;">' + (draftAudio.muted ? '已靜音' : '開啟音效') + '</button>' +
            '<input id="volSlider" class="vol-slider" type="range" min="0" max="100" value="' + (draftAudio.muted ? 0 : Math.round(draftAudio.volume * 100)) + '" />' +
            '<span id="volText" style="font-family:monospace;font-size:0.82rem;min-width:40px;text-align:right;">' + (draftAudio.muted ? '0%' : Math.round(draftAudio.volume * 100) + '%') + '</span>' +
          '</div>' +
          '<button id="testAudioBtn" type="button" class="btn-accent-outline" style="min-height:38px;padding:0 14px;font-size:0.84rem;">試聽提示音</button>' +
        '</div>';
      modalBody.appendChild(box);

      const vc = box.querySelector('#voiceChoices');
      voices.forEach((item) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'choice-card' + (draftAudio.voice === item.id ? ' active' : '');
        card.innerHTML = '<div style="font-size:0.95rem;font-weight:600;">' + item.name + '</div><div style="font-size:0.78rem;color:var(--muted);">' + item.desc + '</div>';
        card.addEventListener('click', () => {
          draftAudio.voice = item.id;
          if (!draftAudio.muted) playGuoyue(item.id, draftAudio.volume);
          renderModal();
        });
        vc.appendChild(card);
      });

      box.querySelector('#muteToggleBtn').addEventListener('click', () => {
        draftAudio.muted = !draftAudio.muted;
        renderModal();
      });
      box.querySelector('#volSlider').addEventListener('input', (e) => {
        const v = Number(e.target.value) / 100;
        draftAudio.volume = v;
        draftAudio.muted = v === 0;
        box.querySelector('#volText').textContent = Math.round(v * 100) + '%';
        box.querySelector('#muteToggleBtn').textContent = draftAudio.muted ? '已靜音' : '開啟音效';
      });
      box.querySelector('#testAudioBtn').addEventListener('click', () => {
        const vol = draftAudio.muted ? 0.7 : Math.max(0.2, draftAudio.volume);
        if (draftAudio.muted) { draftAudio.muted = false; renderModal(); }
        playGuoyue(draftAudio.voice, vol);
      });
    }

    function renderThemeTab() {
      const box = document.createElement('div');
      box.className = 'modal-body-single';
      box.innerHTML =
        '<div style="font-size:0.95rem;font-weight:600;">頁面外觀主題</div>' +
        '<div class="meta" style="margin-top:4px;">淺色模式採用柔和的「霧嵐青灰」護眼色調，無刺眼純白底色，久看舒適不疲勞。</div>' +
        '<div class="choice-grid cols-2" id="themeChoices"></div>';
      modalBody.appendChild(box);

      const options = [
        { id: 'dark', title: '深色模式 · 墨韻青瓷', desc: '沉靜墨綠底色搭配玉綠光暈，適合夜間或低光品茗。', bg: '#111513', card: '#171D1A', accent: '#4D9A72', text: '#F2F5F3' },
        { id: 'light', title: '淺色模式 · 霧嵐青灰', desc: '低反光青灰霧面底色，杜絕純白刺眼，日間閱讀護眼柔和。', bg: '#D5DDD6', card: '#DFE6E0', accent: '#2E7A54', text: '#19241E' },
      ];
      const tc = box.querySelector('#themeChoices');
      options.forEach((opt) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'choice-card' + (draftTheme === opt.id ? ' active' : '');
        card.innerHTML =
          '<div class="theme-preview" style="background:' + opt.bg + ';">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
              '<span style="width:48px;height:8px;border-radius:4px;background:' + opt.text + ';opacity:0.8;"></span>' +
              '<span style="width:26px;height:14px;border-radius:5px;background:' + opt.accent + ';"></span>' +
            '</div>' +
            '<div style="height:28px;border-radius:7px;background:' + opt.card + ';display:flex;align-items:center;padding:0 10px;gap:8px;">' +
              '<span style="width:12px;height:12px;border-radius:50%;background:' + opt.accent + ';"></span>' +
              '<span style="width:64px;height:7px;border-radius:4px;background:' + opt.text + ';opacity:0.45;"></span>' +
            '</div>' +
          '</div>' +
          '<div style="font-size:0.95rem;font-weight:600;">' + opt.title + '</div>' +
          '<div style="font-size:0.78rem;color:var(--muted);">' + opt.desc + '</div>';
        card.addEventListener('click', () => {
          draftTheme = opt.id;
          applyTheme(draftTheme);
          renderModal();
        });
        tc.appendChild(card);
      });
    }

    function persistAllSettings(selectEditedTea) {
      if (modalDraft && !modalIsCreating) {
        const trimmed = (modalDraft.name || '').trim();
        if (trimmed) {
          modalDraft.name = trimmed.slice(0, 20);
          teas = teas.map((t) => (t.id === modalDraft.id ? JSON.parse(JSON.stringify(modalDraft)) : t));
          if (selectEditedTea) activeTeaId = modalDraft.id;
        }
      }
      saveTeas();
      audio = Object.assign({}, draftAudio);
      saveAudio();
      theme = draftTheme;
      applyTheme(theme);
      saveTheme();

      const targetTea = getActiveTea();
      if (selectEditedTea) {
        stopInterval();
        currentIdx = 0;
        remaining = targetTea.steeps[0] || 0;
        finished = false;
        completed = targetTea.steeps.map(() => false);
      } else {
        if (currentIdx >= targetTea.steeps.length) currentIdx = targetTea.steeps.length - 1;
        if (!running) { remaining = targetTea.steeps[currentIdx] || 0; finished = false; }
      }
      renderRightPanel();
      renderStage();
    }

    function openModal() {
      modalTab = 'teas';
      modalIsCreating = false;
      modalPrevTeaId = getActiveTea().id;
      modalDraft = JSON.parse(JSON.stringify(getActiveTea()));
      draftAudio = Object.assign({}, audio);
      draftTheme = theme;
      modalMsg.textContent = '';
      modalBackdrop.classList.add('open');
      renderModal();
    }
    function closeModal() {
      applyTheme(theme);
      modalBackdrop.classList.remove('open');
    }

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalTab = btn.dataset.tab;
        modalMsg.textContent = '';
        renderModal();
      });
    });

    document.getElementById('openModalBtn').addEventListener('click', openModal);
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    document.getElementById('modalCancelBtn').addEventListener('click', () => {
      if (modalTab === 'teas' && modalIsCreating) {
        modalIsCreating = false;
        const prev = teas.find((t) => t.id === modalPrevTeaId) || getActiveTea();
        modalDraft = JSON.parse(JSON.stringify(prev));
        modalMsg.textContent = '';
        renderModal();
        return;
      }
      closeModal();
    });
    modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });

    document.getElementById('modalSaveOnlyBtn').addEventListener('click', () => {
      if (modalTab === 'teas' && modalIsCreating) {
        const trimmed = (modalDraft.name || '').trim();
        if (!trimmed) { modalMsg.textContent = '請輸入茶種名稱後再儲存'; return; }
        modalDraft.name = trimmed.slice(0, 20);
        teas.push(JSON.parse(JSON.stringify(modalDraft)));
        modalIsCreating = false;
        modalPrevTeaId = modalDraft.id;
      }
      persistAllSettings(false);
      modalMsg.textContent = '設定已儲存';
      renderModal();
    });

    document.getElementById('modalConfirmBtn').addEventListener('click', () => {
      if (modalTab === 'teas' && modalIsCreating) return;
      persistAllSettings(modalTab === 'teas');
      closeModal();
    });

    function finishSteep() {
      stopInterval();
      remaining = 0;
      finished = true;
      completed[currentIdx] = true;
      if (!audio.muted) playGuoyue(audio.voice, audio.volume);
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

    renderRightPanel();
    renderStage();
  </script>
</body>
</html>`;
}
