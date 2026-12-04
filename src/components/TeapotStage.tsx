import { Play, Pause, RotateCcw, SkipForward, RefreshCw } from 'lucide-react';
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
  onToggleRun: () => void;
  onResetCurrent: () => void;
  onResetAll: () => void;
  onSelectSteep: (index: number) => void;
}

const RING_RADIUS = 122;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function TeapotStage({
  teaName,
  steeps,
  currentSteepIndex,
  remainingSeconds,
  isRunning,
  isFinished,
  completedSteeps,
  theme,
  onToggleRun,
  onResetCurrent,
  onResetAll,
  onSelectSteep,
}: TeapotStageProps) {
  const totalSeconds = steeps[currentSteepIndex] ?? 0;
  const steepCount = steeps.length;
  const currentLabel = getSteepLabel(currentSteepIndex);
  const isLight = theme === 'light';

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
    statusText = '茶湯已成 · 請立即出湯';
    primaryLabel = currentSteepIndex < steepCount - 1 ? '前往下一泡' : '重回第一泡';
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
      className="flex flex-col justify-between rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-8 transition-colors duration-200"
    >
      {/* Top unboxed steep progress indicator */}
      <div className="flex items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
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

      {/* Teapot + Glow Aura + Steam + Progress Ring */}
      <div className="my-6 flex flex-col items-center justify-center">
        <div className="relative flex h-[276px] w-[276px] sm:h-[300px] sm:w-[300px] items-center justify-center">
          {/* Luminous radial glow aura */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-4 rounded-full transition-opacity duration-500 ${
              isFinished
                ? 'aura-finished opacity-95'
                : isRunning
                  ? 'aura-brewing opacity-85'
                  : 'opacity-35'
            }`}
            style={{
              background: isFinished
                ? isLight
                  ? 'radial-gradient(circle, rgba(176, 118, 43, 0.34) 0%, rgba(176, 118, 43, 0.1) 52%, transparent 72%)'
                  : 'radial-gradient(circle, rgba(212, 155, 84, 0.38) 0%, rgba(212, 155, 84, 0.1) 52%, transparent 72%)'
                : isLight
                  ? 'radial-gradient(circle, rgba(46, 122, 84, 0.28) 0%, rgba(46, 122, 84, 0.08) 54%, transparent 74%)'
                  : 'radial-gradient(circle, rgba(77, 154, 114, 0.32) 0%, rgba(77, 154, 114, 0.08) 54%, transparent 74%)',
            }}
          />

          <svg
            viewBox="0 0 280 280"
            className="relative z-10 h-full w-full"
            role="img"
            aria-label={`${teaName} ${currentLabel} 倒數進度 ${Math.round(progressRatio * 100)}%`}
          >
            <defs>
              <linearGradient id="teapotBodyGrad" x1="88" y1="112" x2="188" y2="196" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isFinished ? '#9A723B' : '#3E7E5D'} />
                <stop offset="55%" stopColor={isFinished ? '#6D4E25' : '#26533C'} />
                <stop offset="100%" stopColor={isFinished ? '#4B3418' : '#193828'} />
              </linearGradient>
              <linearGradient id="teapotLidGrad" x1="112" y1="98" x2="168" y2="118" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isFinished ? '#C89858' : '#5AA980'} />
                <stop offset="100%" stopColor={isFinished ? '#7D5C31' : '#2E664A'} />
              </linearGradient>
              <linearGradient id="steamGrad" x1="140" y1="44" x2="140" y2="104" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isLight ? '#2E6B4B' : '#F2F5F3'} stopOpacity="0" />
                <stop
                  offset="45%"
                  stopColor={
                    isFinished
                      ? isLight
                        ? '#9B6520'
                        : '#F3D2A2'
                      : isLight
                        ? '#2E6B4B'
                        : '#C6E7D5'
                  }
                  stopOpacity={isLight ? '0.68' : '0.85'}
                />
                <stop offset="100%" stopColor={isLight ? '#2E6B4B' : '#94C9AD'} stopOpacity="0.1" />
              </linearGradient>
            </defs>

            {/* Track circle */}
            <circle
              cx="140"
              cy="140"
              r={RING_RADIUS}
              fill="none"
              stroke="var(--ring-track)"
              strokeWidth="4.5"
            />

            {/* Subtle tick marks at 12 positions */}
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x1 = 140 + Math.cos(angle) * 111;
              const y1 = 140 + Math.sin(angle) * 111;
              const x2 = 140 + Math.cos(angle) * 115;
              const y2 = 140 + Math.sin(angle) * 115;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="var(--ring-tick)"
                  strokeWidth="1.5"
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
              style={{ opacity: isRunning ? 1 : isFinished ? 0.5 : 0 }}
            >
              <path
                className="steam-wisp-1"
                d="M122 98 C116 84, 130 74, 122 58 C117 48, 124 41, 127 36"
                fill="none"
                stroke="url(#steamGrad)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                className="steam-wisp-2"
                d="M140 94 C148 79, 132 67, 142 50 C147 41, 140 34, 138 30"
                fill="none"
                stroke="url(#steamGrad)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                className="steam-wisp-3"
                d="M158 98 C152 86, 164 76, 156 60 C152 52, 157 44, 160 39"
                fill="none"
                stroke="url(#steamGrad)"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <path
                className="steam-wisp-2"
                d="M68 120 C62 108, 70 98, 64 86"
                fill="none"
                stroke="url(#steamGrad)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>

            {/* Teapot base shadow */}
            <ellipse
              cx="140"
              cy="196"
              rx="50"
              ry="7.5"
              fill={isLight ? 'rgba(24, 38, 30, 0.2)' : 'rgba(0, 0, 0, 0.42)'}
            />

            {/* Handle (right) */}
            <path
              d="M180 132 C204 130, 215 144, 212 162 C210 176, 196 184, 176 182"
              fill="none"
              stroke={isFinished ? '#B68340' : '#4C9770'}
              strokeWidth="7.5"
              strokeLinecap="round"
            />
            <path
              d="M181 132 C203 130, 213 144, 210 161"
              fill="none"
              stroke="rgba(242, 245, 243, 0.25)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Spout (left) */}
            <path
              d="M99 156 C82 150, 72 138, 66 123"
              fill="none"
              stroke={isFinished ? '#B68340' : '#4C9770'}
              strokeWidth="8.5"
              strokeLinecap="round"
            />
            <path
              d="M98 154 C83 148, 74 137, 68 124"
              fill="none"
              stroke="rgba(242, 245, 243, 0.22)"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Gongfu teapot body */}
            <path
              d="M95 148 C95 123, 114 112, 140 112 C166 112, 185 123, 185 148 C185 177, 168 193, 140 193 C112 193, 95 177, 95 148 Z"
              fill="url(#teapotBodyGrad)"
              stroke={isFinished ? '#D9A762' : '#6FBD95'}
              strokeWidth="1.8"
            />

            {/* Specular glaze highlight */}
            <path
              d="M108 134 C112 123, 123 118, 134 117"
              fill="none"
              stroke="rgba(242, 245, 243, 0.34)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* Lid rim */}
            <path
              d="M111 115 C117 103, 127 99, 140 99 C153 99, 163 103, 169 115 Z"
              fill="url(#teapotLidGrad)"
              stroke={isFinished ? '#E2B474' : '#96D1B2'}
              strokeWidth="1.6"
            />

            {/* Lid knob */}
            <circle
              cx="140"
              cy="94"
              r="5.5"
              fill={isFinished ? '#EFCF9B' : '#CFE9DA'}
            />
            <circle
              cx="138.5"
              cy="92.5"
              r="1.6"
              fill="#FFFFFF"
              fillOpacity="0.65"
            />
          </svg>
        </div>

        {/* Countdown readout */}
        <div className="mt-2 text-center">
          <div
            className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]"
            aria-live="polite"
          >
            {formatSeconds(remainingSeconds)}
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
            本泡設定 {totalSeconds} 秒 · 鍵盤空白鍵可開始或暫停
          </p>
        </div>
      </div>

      {/* Bottom ergonomic controls & dynamic steep quick switcher */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onToggleRun}
            className={`inline-flex min-h-[48px] min-w-[152px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98] cursor-pointer ${
              isFinished
                ? 'bg-[var(--amber)] text-[var(--amber-fg)] hover:bg-[var(--amber-hover)] focus-visible:ring-[var(--amber)]'
                : 'bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] focus-visible:ring-[var(--accent)]'
            }`}
          >
            {isFinished ? (
              <SkipForward className="h-4 w-4" aria-hidden="true" />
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
