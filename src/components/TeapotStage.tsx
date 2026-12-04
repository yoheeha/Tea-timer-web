import { useEffect, useState, type CSSProperties } from 'react';
import { Play, Pause, RotateCcw, Check, RefreshCw } from 'lucide-react';
import {
  formatSeconds,
  getSteepLabel,
  getSteepSubtitle,
} from '../lib/teaPresets';

interface TeapotStageProps {
  teaName: string;
  steeps: number[];
  currentSteepIndex: number;
  remainingSeconds: number;
  isRunning: boolean;
  isFinished: boolean;
  completedSteeps: boolean[];
  theme: 'dark' | 'light';
  burstTrigger: number;
  onToggleRun: () => void;
  onResetCurrent: () => void;
  onResetAll: () => void;
  onSelectSteep: (index: number) => void;
}

const RING_RADIUS = 122;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const BURST_RAYS = Array.from({ length: 12 }, (_, idx) => ({
  angle: idx * 30,
  delay: (idx % 3) * 35,
  length: idx % 2 === 0 ? 54 : 38,
}));

const BURST_SPARKS = Array.from({ length: 18 }, (_, idx) => {
  const rad = ((idx * 20 + (idx % 2 === 0 ? 6 : -4)) * Math.PI) / 180;
  const dist = 104 + (idx % 4) * 20;
  return {
    dx: Math.round(Math.cos(rad) * dist),
    dy: Math.round(Math.sin(rad) * dist),
    size: idx % 3 === 0 ? 6 : idx % 2 === 0 ? 4.5 : 3.5,
    delay: (idx % 5) * 28,
    isJade: idx % 4 === 1,
  };
});

const FINISH_MOTES = [
  { cx: 92, cy: 132, r: 2.2, delay: '0s' },
  { cx: 188, cy: 126, r: 2.5, delay: '0.5s' },
  { cx: 112, cy: 102, r: 1.9, delay: '1.1s' },
  { cx: 168, cy: 100, r: 2.1, delay: '1.5s' },
  { cx: 78, cy: 160, r: 1.8, delay: '0.8s' },
  { cx: 202, cy: 158, r: 2.0, delay: '1.9s' },
];

export function TeapotStage({
  teaName,
  steeps,
  currentSteepIndex,
  remainingSeconds,
  isRunning,
  isFinished,
  completedSteeps,
  theme,
  burstTrigger,
  onToggleRun,
  onResetCurrent,
  onResetAll,
  onSelectSteep,
}: TeapotStageProps) {
  const [activeBurstId, setActiveBurstId] = useState(0);

  useEffect(() => {
    if (burstTrigger <= 0) return;
    setActiveBurstId(burstTrigger);
    const timer = window.setTimeout(() => {
      setActiveBurstId(0);
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [burstTrigger]);

  const totalSeconds = steeps[currentSteepIndex] ?? 0;
  const steepCount = steeps.length;
  const currentLabel = getSteepLabel(currentSteepIndex);
  const isLight = theme === 'light';
  const isBursting = activeBurstId > 0;

  const progressRatio =
    totalSeconds === 0
      ? isFinished
        ? 1
        : 0
      : Math.min(1, Math.max(0, (totalSeconds - remainingSeconds) / totalSeconds));

  const dashOffset = RING_CIRCUMFERENCE * (1 - progressRatio);
  const isPausedMidway =
    !isRunning && !isFinished && remainingSeconds < totalSeconds && remainingSeconds > 0;

  let statusText = '準備就緒 · 注水後開始倒數';
  let primaryLabel = '開始計時';
  if (isFinished) {
    statusText = '茶湯已成 · 請點擊確定出湯';
    primaryLabel = currentSteepIndex < steepCount - 1 ? '確定 · 下一泡' : '確定 · 重回第一泡';
  } else if (isRunning) {
    statusText = '熱水浸潤 · 茶葉舒展沖泡中';
    primaryLabel = '暫停計時';
  } else if (isPausedMidway) {
    statusText = '已暫停沖泡';
    primaryLabel = '繼續計時';
  } else if (totalSeconds === 0) {
    statusText = '本泡設定為 0 秒（略過）';
    primaryLabel = '完成本泡';
  }

  return (
    <section
      aria-label="茶壺倒數主舞台"
      className="relative overflow-hidden flex flex-col justify-between rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-8 transition-colors duration-200"
    >
      {/* Classical Chinese stage atmospheric backdrop: delicate ink mountains + corner fretwork */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Subtle ink-wash mountain range along lower backdrop */}
        <svg
          viewBox="0 0 600 320"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[56%] w-full"
          style={{ opacity: isLight ? 0.2 : 0.16 }}
        >
          <defs>
            <linearGradient id="stageHillBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isLight ? '#486858' : '#73B08F'} stopOpacity="0.65" />
              <stop offset="100%" stopColor={isLight ? '#486858' : '#171D1A'} stopOpacity="0" />
            </linearGradient>
            <linearGradient id="stageHillFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isLight ? '#2D5240' : '#4D9A72'} stopOpacity="0.55" />
              <stop offset="100%" stopColor={isLight ? '#2D5240' : '#171D1A'} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 248 C75 186, 152 174, 232 214 C312 254, 382 146, 474 176 C532 195, 568 224, 600 208 L600 320 L0 320 Z"
            fill="url(#stageHillBack)"
          />
          <path
            d="M0 278 C96 236, 174 218, 266 254 C354 288, 434 214, 520 238 C560 249, 582 260, 600 256 L600 320 L0 320 Z"
            fill="url(#stageHillFront)"
          />
        </svg>

        {/* Classical Chinese corner lattice accents (回紋角飾) */}
        <svg
          viewBox="0 0 36 36"
          className="absolute left-3.5 top-3.5 h-6 w-6"
          style={{ color: isFinished ? 'var(--amber)' : 'var(--accent)', opacity: isLight ? 0.34 : 0.24 }}
        >
          <path d="M2 24 V2 H24 M7 17 V7 H17 V12 H12" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        <svg
          viewBox="0 0 36 36"
          className="absolute right-3.5 top-3.5 h-6 w-6 -scale-x-100"
          style={{ color: isFinished ? 'var(--amber)' : 'var(--accent)', opacity: isLight ? 0.34 : 0.24 }}
        >
          <path d="M2 24 V2 H24 M7 17 V7 H17 V12 H12" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        <svg
          viewBox="0 0 36 36"
          className="absolute left-3.5 bottom-3.5 h-6 w-6 -scale-y-100"
          style={{ color: isFinished ? 'var(--amber)' : 'var(--accent)', opacity: isLight ? 0.34 : 0.24 }}
        >
          <path d="M2 24 V2 H24 M7 17 V7 H17 V12 H12" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        <svg
          viewBox="0 0 36 36"
          className="absolute right-3.5 bottom-3.5 h-6 w-6 -scale-x-100 -scale-y-100"
          style={{ color: isFinished ? 'var(--amber)' : 'var(--accent)', opacity: isLight ? 0.34 : 0.24 }}
        >
          <path d="M2 24 V2 H24 M7 17 V7 H17 V12 H12" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </div>

      {/* Top unboxed steep progress indicator */}
      <div className="relative z-10 flex items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-semibold text-[var(--text-primary)] text-sm truncate">
            {teaName} · {currentLabel}
          </span>
          <span aria-hidden="true" className="hidden sm:inline shrink-0">·</span>
          <span className="hidden sm:inline truncate">{getSteepSubtitle(currentSteepIndex)}</span>
        </div>
        <span className="tabular-nums shrink-0">
          {completedSteeps.filter(Boolean).length} / {steepCount} 泡已完成
        </span>
      </div>

      {/* Classical Moon-Window + Chinese Yixing Teapot + Glow Aura + Burst Dispersion */}
      <div className="relative z-10 my-5 flex flex-col items-center justify-center">
        <div className="relative flex h-[284px] w-[284px] sm:h-[308px] sm:w-[308px] items-center justify-center">
          {/* Luminous radial glow aura behind teapot */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-2 rounded-full transition-opacity duration-500 ${
              isFinished
                ? 'aura-finished opacity-100'
                : isRunning
                  ? 'aura-brewing opacity-85'
                  : 'opacity-40'
            }`}
            style={{
              background: isFinished
                ? isLight
                  ? 'radial-gradient(circle, rgba(226, 162, 62, 0.52) 0%, rgba(212, 155, 84, 0.22) 48%, transparent 74%)'
                  : 'radial-gradient(circle, rgba(250, 206, 114, 0.56) 0%, rgba(212, 155, 84, 0.22) 48%, transparent 74%)'
                : isLight
                  ? 'radial-gradient(circle, rgba(46, 122, 84, 0.26) 0%, rgba(46, 122, 84, 0.07) 54%, transparent 74%)'
                  : 'radial-gradient(circle, rgba(77, 154, 114, 0.3) 0%, rgba(77, 154, 114, 0.08) 54%, transparent 74%)',
            }}
          />

          {/* Radiant burst-and-disperse animation layer on confirm */}
          {isBursting && (
            <div
              key={activeBurstId}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-visible"
            >
              {/* Core golden bloom */}
              <div
                className="burst-core absolute h-44 w-44 rounded-full"
                style={{
                  background: isLight
                    ? 'radial-gradient(circle, rgba(245, 202, 108, 0.85) 0%, rgba(212, 155, 84, 0.38) 48%, transparent 74%)'
                    : 'radial-gradient(circle, rgba(255, 232, 166, 0.92) 0%, rgba(228, 174, 86, 0.42) 46%, transparent 74%)',
                }}
              />

              {/* Expanding luminous halo rings */}
              <div
                className="burst-ring-1 absolute h-52 w-52 rounded-full border-2"
                style={{
                  borderColor: isLight ? 'rgba(202, 140, 44, 0.78)' : 'rgba(248, 211, 128, 0.85)',
                  boxShadow: isLight
                    ? '0 0 18px rgba(202, 140, 44, 0.4)'
                    : '0 0 24px rgba(248, 211, 128, 0.55)',
                }}
              />
              <div
                className="burst-ring-2 absolute h-52 w-52 rounded-full border"
                style={{
                  borderColor: isLight ? 'rgba(46, 122, 84, 0.55)' : 'rgba(130, 212, 168, 0.65)',
                }}
              />

              {/* 12 radiating golden light rays */}
              {BURST_RAYS.map((ray, idx) => (
                <span
                  key={`ray-${idx}`}
                  className="burst-ray absolute rounded-full"
                  style={
                    {
                      width: idx % 2 === 0 ? '3px' : '2px',
                      height: `${ray.length}px`,
                      background: isLight
                        ? 'linear-gradient(to top, rgba(202, 140, 44, 0), rgba(226, 164, 62, 0.95), rgba(255, 236, 180, 0.95))'
                        : 'linear-gradient(to top, rgba(235, 182, 92, 0), rgba(252, 216, 134, 0.96), rgba(255, 248, 220, 1))',
                      animationDelay: `${ray.delay}ms`,
                      '--ray-angle': `${ray.angle}deg`,
                    } as CSSProperties
                  }
                />
              ))}

              {/* 18 dispersing golden & jade light motes */}
              {BURST_SPARKS.map((sp, idx) => (
                <span
                  key={`spark-${idx}`}
                  className="burst-spark absolute rounded-full"
                  style={
                    {
                      width: `${sp.size}px`,
                      height: `${sp.size}px`,
                      backgroundColor: sp.isJade
                        ? isLight
                          ? '#2E7A54'
                          : '#8FDAB2'
                        : isLight
                          ? '#D49232'
                          : '#FFE39E',
                      boxShadow: sp.isJade
                        ? '0 0 10px rgba(108, 198, 152, 0.8)'
                        : '0 0 12px rgba(248, 206, 114, 0.9)',
                      animationDelay: `${sp.delay}ms`,
                      '--dx': `${sp.dx}px`,
                      '--dy': `${sp.dy}px`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          )}

          <svg
            viewBox="0 0 280 280"
            className="relative z-10 h-full w-full overflow-visible"
            role="img"
            aria-label={`${teaName} ${currentLabel} 倒數進度 ${Math.round(progressRatio * 100)}%`}
          >
            <defs>
              {/* Circular moon-window clip path */}
              <clipPath id="moonWindowClip">
                <circle cx="140" cy="140" r="113" />
              </clipPath>

              {/* Moon-window soft ink-wash sky */}
              <radialGradient id="moonSkyGrad" cx="50%" cy="34%" r="65%">
                <stop
                  offset="0%"
                  stopColor={isFinished ? (isLight ? '#E7CFA1' : '#3C301E') : isLight ? '#CFD9D1' : '#1E2A24'}
                  stopOpacity={isFinished ? '0.92' : '0.78'}
                />
                <stop
                  offset="100%"
                  stopColor={isLight ? '#C6D1C8' : '#131916'}
                  stopOpacity="0.92"
                />
              </radialGradient>

              {/* Classical Yixing / Celadon teapot body gradient */}
              <radialGradient id="teapotBodyGrad" cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor={isFinished ? '#FCE09B' : isLight ? '#528F70' : '#4E9470'} />
                <stop offset="48%" stopColor={isFinished ? '#D59842' : isLight ? '#31644B' : '#2C5E44'} />
                <stop offset="86%" stopColor={isFinished ? '#9A6320' : isLight ? '#204533' : '#1B3D2C'} />
                <stop offset="100%" stopColor={isFinished ? '#744814' : '#132C1F'} />
              </radialGradient>

              {/* Teapot lid domed glaze gradient */}
              <linearGradient id="teapotLidGrad" x1="112" y1="98" x2="168" y2="120" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isFinished ? '#FFE8B0' : '#65B28B'} />
                <stop offset="55%" stopColor={isFinished ? '#D99E49' : '#397657'} />
                <stop offset="100%" stopColor={isFinished ? '#9D6724' : '#224C37'} />
              </linearGradient>

              {/* Wooden tea coaster / stand (壺承) gradient */}
              <linearGradient id="teaStandGrad" x1="88" y1="196" x2="192" y2="210" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isFinished ? '#6C4A22' : '#433327'} />
                <stop offset="50%" stopColor={isFinished ? '#8E622E' : '#5A4434'} />
                <stop offset="100%" stopColor={isFinished ? '#513617' : '#2F231B'} />
              </linearGradient>

              {/* Rising fragrant steam gradient */}
              <linearGradient id="steamGrad" x1="140" y1="34" x2="140" y2="102" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isFinished ? '#FFE4A3' : isLight ? '#2E6B4B' : '#F2F5F3'} stopOpacity="0" />
                <stop
                  offset="45%"
                  stopColor={
                    isFinished
                      ? isLight
                        ? '#B9781E'
                        : '#FCE0A2'
                      : isLight
                        ? '#2E6B4B'
                        : '#CBEAD8'
                  }
                  stopOpacity={isLight ? '0.72' : '0.88'}
                />
                <stop
                  offset="100%"
                  stopColor={isFinished ? '#E4A84F' : isLight ? '#2E6B4B' : '#94C9AD'}
                  stopOpacity="0.12"
                />
              </linearGradient>

              {/* Finished teapot golden inner bloom */}
              <radialGradient id="teapotGoldBloom" cx="50%" cy="48%" r="55%">
                <stop offset="0%" stopColor="#FFF4CC" stopOpacity="0.58" />
                <stop offset="55%" stopColor="#F0B85A" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#D49B54" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Classical Moon-Window Scenic Interior (月洞窗山水竹影) */}
            <g clipPath="url(#moonWindowClip)">
              <circle cx="140" cy="140" r="113" fill="url(#moonSkyGrad)" />

              {/* Soft pale moon disc */}
              <circle
                cx="176"
                cy="82"
                r="22"
                fill={isFinished ? '#F8D488' : isLight ? '#EBF1EC' : '#DCECE3'}
                fillOpacity={isFinished ? (isLight ? '0.45' : '0.32') : isLight ? '0.58' : '0.13'}
              />

              {/* Distant ink-wash mountains inside moon window */}
              <path
                d="M20 202 C54 166, 86 154, 124 176 C158 196, 192 146, 232 166 C250 175, 260 188, 266 196 L266 258 L20 258 Z"
                fill={isLight ? '#668072' : '#2C4236'}
                fillOpacity={isLight ? '0.28' : '0.48'}
              />
              <path
                d="M20 218 C64 192, 102 184, 146 202 C188 220, 224 184, 266 204 L266 258 L20 258 Z"
                fill={isLight ? '#4A6858' : '#213329'}
                fillOpacity={isLight ? '0.32' : '0.62'}
              />

              {/* Delicate auspicious cloud scroll (祥雲細線) on left */}
              <path
                d="M42 104 C48 97, 58 97, 63 103 C68 99, 77 100, 80 106 C85 106, 89 109, 89 113 C89 117, 84 119, 78 119 L48 119"
                fill="none"
                stroke={isFinished ? (isLight ? '#B67B28' : '#E7BC72') : isLight ? '#4A6858' : '#7BA68F'}
                strokeOpacity={isLight ? '0.38' : '0.3'}
                strokeWidth="1.35"
                strokeLinecap="round"
              />

              {/* Slender ink bamboo sprig peeking from upper right */}
              <g
                stroke={isLight ? '#3B5C4B' : '#6FA186'}
                fill={isLight ? '#3B5C4B' : '#6FA186'}
                opacity={isLight ? '0.34' : '0.28'}
              >
                <path d="M236 56 C222 76, 212 92, 198 112" fill="none" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M214 86 C203 78, 193 78, 185 84 C194 87, 204 88, 214 86 Z" />
                <path d="M208 95 C218 93, 228 96, 236 103 C226 103, 217 101, 208 95 Z" />
                <path d="M222 72 C214 62, 206 58, 198 60 C205 66, 212 70, 222 72 Z" />
                <path d="M200 107 C191 103, 182 104, 175 110 C184 111, 192 111, 200 107 Z" />
              </g>
            </g>

            {/* Inner moon-window fine frame ring */}
            <circle
              cx="140"
              cy="140"
              r="113"
              fill="none"
              stroke={isFinished ? 'var(--amber)' : 'var(--border-strong)'}
              strokeOpacity={isFinished ? '0.45' : '0.55'}
              strokeWidth="1"
            />

            {/* Outer track circle */}
            <circle
              cx="140"
              cy="140"
              r={RING_RADIUS}
              fill="none"
              stroke="var(--ring-track)"
              strokeWidth="4.5"
            />

            {/* Traditional 12 Shichen (十二時辰) tick marks */}
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const isCardinal = i % 3 === 0;
              const innerR = isCardinal ? 113.5 : 115.5;
              const x1 = 140 + Math.cos(angle) * innerR;
              const y1 = 140 + Math.sin(angle) * innerR;
              const x2 = 140 + Math.cos(angle) * 118;
              const y2 = 140 + Math.sin(angle) * 118;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isFinished ? 'var(--amber)' : 'var(--ring-tick)'}
                  strokeOpacity={isFinished ? '0.65' : '1'}
                  strokeWidth={isCardinal ? '1.8' : '1.2'}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Active countdown progress arc */}
            <circle
              cx="140"
              cy="140"
              r={RING_RADIUS}
              fill="none"
              stroke={isFinished ? 'var(--amber)' : 'var(--accent)'}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 140 140)"
              style={{
                transition: 'stroke-dashoffset 280ms linear, stroke 300ms ease',
              }}
            />

            {/* Rising tea steam wisps */}
            <g
              className="transition-opacity duration-500"
              style={{ opacity: isRunning ? 1 : isFinished ? 0.78 : 0 }}
            >
              <path
                className="steam-wisp-1"
                d="M123 94 C116 80, 130 69, 122 54 C117 44, 124 37, 127 32"
                fill="none"
                stroke="url(#steamGrad)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                className="steam-wisp-2"
                d="M140 89 C149 74, 132 62, 142 46 C147 37, 140 30, 138 26"
                fill="none"
                stroke="url(#steamGrad)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                className="steam-wisp-3"
                d="M157 94 C151 82, 163 72, 155 56 C151 48, 156 40, 159 35"
                fill="none"
                stroke="url(#steamGrad)"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              {/* Wisp rising delicately from the three-bend spout */}
              <path
                className="steam-wisp-2"
                d="M62 119 C56 107, 65 97, 58 84"
                fill="none"
                stroke="url(#steamGrad)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>

            {/* Floating golden shimmer motes while finished & awaiting confirmation */}
            {isFinished && (
              <g>
                {FINISH_MOTES.map((m, idx) => (
                  <circle
                    key={idx}
                    cx={m.cx}
                    cy={m.cy}
                    r={m.r}
                    fill={isLight ? '#D48F2A' : '#FFE49E'}
                    className="finish-mote"
                    style={{ animationDelay: m.delay }}
                  />
                ))}
              </g>
            )}

            {/* Classical carved wooden tea saucer / pot stand (壺承) */}
            <g>
              <ellipse
                cx="140"
                cy="206"
                rx="58"
                ry="8.5"
                fill={isLight ? 'rgba(24, 38, 30, 0.18)' : 'rgba(0, 0, 0, 0.45)'}
              />
              <path
                d="M84 196 C88 205, 108 209, 140 209 C172 209, 192 205, 196 196 L189 194 C183 200, 165 203, 140 203 C115 203, 97 200, 91 194 Z"
                fill="url(#teaStandGrad)"
                stroke={isFinished ? '#C58E43' : '#735844'}
                strokeWidth="1.1"
              />
              <ellipse
                cx="140"
                cy="195"
                rx="52"
                ry="6"
                fill={isFinished ? '#5D3F1C' : '#35281F'}
                stroke={isFinished ? '#D9A65C' : '#6A513F'}
                strokeWidth="1"
              />
            </g>

            {/* Classical Chinese Yixing Teapot (宜興西施/仿古紫砂青瓷壺) — glows when finished */}
            <g className={isFinished ? 'teapot-glow-finished' : ''}>
              {/* Inverted Ear Handle (倒把 / 耳形把) on right */}
              <path
                d="M179 128 C201 124, 217 136, 216 155 C215 172, 200 183, 180 182 C176 182, 174 176, 179 175 C195 175, 206 167, 207 154 C208 142, 197 134, 180 137 Z"
                fill="url(#teapotBodyGrad)"
                stroke={isFinished ? '#F5C878' : '#74C099'}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M185 131 C202 129, 212 139, 212 153"
                fill="none"
                stroke={isFinished ? 'rgba(255, 245, 214, 0.55)' : 'rgba(242, 245, 243, 0.28)'}
                strokeWidth="1.6"
                strokeLinecap="round"
              />

              {/* Three-Bend S-Curve Spout (三彎流) on left */}
              <path
                d="M99 168 C84 166, 75 156, 71 143 C68 134, 64 127, 57 124 C56 121, 59 118, 63 119 C71 122, 76 130, 80 140 C84 148, 91 153, 102 152 Z"
                fill="url(#teapotBodyGrad)"
                stroke={isFinished ? '#F5C878' : '#74C099'}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {/* Spout lip ring */}
              <ellipse
                cx="60"
                cy="121.5"
                rx="3.4"
                ry="1.8"
                transform="rotate(-38 60 121.5)"
                fill={isFinished ? '#FFE8B0' : '#A9DBC0'}
              />

              {/* Sculpted Foot Ring (圈足) */}
              <path
                d="M111 190 L114 196 C122 198.5, 158 198.5, 166 196 L169 190 Z"
                fill={isFinished ? '#7F521B' : '#163324'}
                stroke={isFinished ? '#E2AE60' : '#58A27C'}
                strokeWidth="1.2"
              />

              {/* Main Plump Teapot Belly (西施壺身) */}
              <path
                d="M107 118 C96 128, 91 142, 92 157 C93 177, 109 193, 140 193 C171 193, 187 177, 188 157 C189 142, 184 128, 173 118 C164 114, 152 112, 140 112 C128 112, 116 114, 107 118 Z"
                fill="url(#teapotBodyGrad)"
                stroke={isFinished ? '#FAD084' : '#74C099'}
                strokeWidth="1.8"
              />

              {/* Inner warm golden radiance overlay when finished */}
              {isFinished && (
                <path
                  d="M107 118 C96 128, 91 142, 92 157 C93 177, 109 193, 140 193 C171 193, 187 177, 188 157 C189 142, 184 128, 173 118 C164 114, 152 112, 140 112 C128 112, 116 114, 107 118 Z"
                  fill="url(#teapotGoldBloom)"
                />
              )}

              {/* Delicate Chinese Shoulder Collar Band & Cloud-Fret Engraving (肩部回紋描金) */}
              <path
                d="M103 125 C115 130, 165 130, 177 125"
                fill="none"
                stroke={isFinished ? '#FFF0C2' : '#B9DEC9'}
                strokeOpacity={isFinished ? '0.82' : '0.45'}
                strokeWidth="1.15"
              />
              <path
                d="M101 131 C114 136, 166 136, 179 131"
                fill="none"
                stroke={isFinished ? '#FFF0C2' : '#B9DEC9'}
                strokeOpacity={isFinished ? '0.62' : '0.32'}
                strokeWidth="0.9"
                strokeDasharray="4 3"
              />

              {/* Subtle carved Chinese plum-branch / tea-sprig & tiny square seal on belly */}
              <g
                stroke={isFinished ? '#FFF2C8' : '#C3E6D3'}
                fill="none"
                opacity={isFinished ? '0.78' : '0.42'}
              >
                <path d="M126 173 C133 162, 142 155, 156 149" strokeWidth="1.25" strokeLinecap="round" />
                <path d="M139 158 C135 151, 130 148, 124 148" strokeWidth="1" strokeLinecap="round" />
                {/* Three tiny delicate blossoms */}
                <circle cx="155" cy="148" r="2.1" fill={isFinished ? '#FFF2C8' : '#C3E6D3'} />
                <circle cx="144" cy="153" r="1.6" fill={isFinished ? '#FFF2C8' : '#C3E6D3'} />
                <circle cx="124" cy="148" r="1.5" fill={isFinished ? '#FFF2C8' : '#C3E6D3'} />
                {/* Miniature square ceramic maker's seal (落款方印) */}
                <rect
                  x="154"
                  y="164"
                  width="9"
                  height="9"
                  rx="1.5"
                  stroke={isFinished ? '#FFE8A6' : '#D28B72'}
                  strokeWidth="1"
                  fill={isFinished ? 'rgba(255, 226, 148, 0.25)' : 'rgba(196, 92, 68, 0.38)'}
                />
                <path
                  d="M156.5 166.8 H160.5 M158.5 166.8 V171 M156.5 169.3 H160.5"
                  stroke={isFinished ? '#FFF5D4' : '#F4D8CE'}
                  strokeWidth="0.8"
                  strokeLinecap="round"
                />
              </g>

              {/* Specular ceramic glaze highlight */}
              <path
                d="M104 146 C105 136, 111 129, 119 125"
                fill="none"
                stroke={isFinished ? 'rgba(255, 250, 232, 0.72)' : 'rgba(242, 245, 243, 0.36)'}
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Recessed Lid Seam (子母口線) */}
              <path
                d="M108 117 C118 121, 162 121, 172 117"
                fill="none"
                stroke={isFinished ? '#8E5A1A' : '#11291D'}
                strokeWidth="1.5"
              />

              {/* Domed Embedded Lid (截蓋) */}
              <path
                d="M111 116 C116 104, 127 99, 140 99 C153 99, 164 104, 169 116 C159 119.5, 121 119.5, 111 116 Z"
                fill="url(#teapotLidGrad)"
                stroke={isFinished ? '#FCE09B' : '#96D1B2'}
                strokeWidth="1.5"
              />

              {/* Finial Neck & Pearl Knob (珠鈕) */}
              <path
                d="M136 99 C136 96.5, 144 96.5, 144 99"
                fill="none"
                stroke={isFinished ? '#E2A64F' : '#58A27C'}
                strokeWidth="2.2"
              />
              <circle
                cx="140"
                cy="92.5"
                r="5.8"
                fill={isFinished ? '#FFE8AD' : '#CDE8D9'}
                stroke={isFinished ? '#E2A64F' : '#65B28B'}
                strokeWidth="1.2"
              />
              <circle
                cx="138.2"
                cy="90.8"
                r="1.8"
                fill="#FFFFFF"
                fillOpacity="0.78"
              />
            </g>
          </svg>
        </div>

        {/* Ink-wash calligraphy countdown readout */}
        <div className="mt-1 text-center">
          <div className="relative inline-flex flex-col items-center">
            <div
              className={`ink-countdown inline-flex items-baseline justify-center text-[3.75rem] sm:text-[4.5rem] select-none transition-all duration-300 ${
                isFinished ? 'ink-countdown-finished' : ''
              }`}
              aria-live="polite"
              aria-label={`剩餘時間 ${formatSeconds(remainingSeconds)}`}
            >
              {formatSeconds(remainingSeconds)
                .split('')
                .map((ch, idx) => (
                  <span
                    key={idx}
                    className={`inline-flex justify-center ${
                      ch === ':' ? 'w-[0.34em] -translate-y-[0.06em]' : 'w-[0.62em]'
                    }`}
                  >
                    {ch}
                  </span>
                ))}
            </div>
            {/* Delicate hand-brushed ink stroke wash beneath the numerals */}
            <svg
              viewBox="0 0 210 14"
              aria-hidden="true"
              className="pointer-events-none -mt-1.5 h-3.5 w-44 sm:w-52"
              style={{ opacity: isFinished ? 0.58 : isLight ? 0.34 : 0.28 }}
            >
              <path
                d="M12 9 C48 4, 112 3, 198 7 C154 10, 74 11, 22 10 Z"
                fill={isFinished ? 'var(--amber)' : isLight ? '#243A2E' : '#9CC9B1'}
              />
            </svg>
          </div>
          <p
            className={`mt-2 text-sm font-medium transition-colors duration-200 ${
              isFinished
                ? 'text-[var(--amber-text)]'
                : isRunning
                  ? 'text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)]'
            }`}
          >
            {statusText}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)] tabular-nums">
            本泡設定 {totalSeconds} 秒 · 鍵盤空白鍵可開始、暫停或確定出湯
          </p>
        </div>
      </div>

      {/* Bottom ergonomic controls & dynamic steep quick switcher */}
      <div className="relative z-10 space-y-5">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onToggleRun}
            className={`inline-flex min-h-[48px] min-w-[156px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98] cursor-pointer ${
              isFinished
                ? 'bg-[var(--amber)] text-[var(--amber-fg)] hover:bg-[var(--amber-hover)] focus-visible:ring-[var(--amber)] shadow-[0_0_24px_rgba(212,155,84,0.38)]'
                : 'bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] focus-visible:ring-[var(--accent)]'
            }`}
          >
            {isFinished ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : isRunning ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{primaryLabel}</span>
          </button>

          <button
            type="button"
            onClick={onResetCurrent}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[var(--bg-elevated-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>重設本泡</span>
          </button>

          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-transparent px-4 py-3 text-sm font-medium text-[var(--text-secondary)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[var(--bg-hover-subtle)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>重設全部</span>
          </button>
        </div>

        {/* Dynamic steep quick selector strip */}
        <div
          role="tablist"
          aria-label="快速切換泡數"
          className="flex items-center gap-1.5 overflow-x-auto border-t border-[var(--border-subtle)] pt-4 pb-1"
        >
          {steeps.map((sec, idx) => {
            const isActive = idx === currentSteepIndex;
            const isDone = completedSteeps[idx];
            const label = getSteepLabel(idx);
            return (
              <button
                key={`${label}-${idx}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectSteep(idx)}
                title={`${label} · ${sec} 秒`}
                className={`min-h-[42px] shrink-0 rounded-lg px-3 py-2 text-center text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
                  isActive
                    ? 'bg-[var(--bg-active-strong)] text-[var(--text-primary)] border border-[var(--border-accent)]'
                    : isDone
                      ? 'bg-[var(--bg-elevated)] text-[var(--accent-text)] border border-transparent hover:bg-[var(--bg-elevated-hover)]'
                      : 'bg-transparent text-[var(--text-secondary)] border border-transparent hover:bg-[var(--bg-hover-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
