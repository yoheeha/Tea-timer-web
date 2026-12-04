import { Settings, Check } from 'lucide-react';
import {
  formatSecondsReadable,
  getSteepLabel,
  getSteepSubtitle,
  type TeaProfile,
} from '../lib/teaPresets';

interface SteepControlPanelProps {
  teas: TeaProfile[];
  activeTea: TeaProfile;
  currentSteepIndex: number;
  isRunning: boolean;
  isFinished: boolean;
  completedSteeps: boolean[];
  onSelectTea: (teaId: string) => void;
  onSelectSteep: (index: number) => void;
  onOpenSettings: () => void;
}

export function SteepControlPanel({
  teas,
  activeTea,
  currentSteepIndex,
  isRunning,
  isFinished,
  completedSteeps,
  onSelectTea,
  onSelectSteep,
  onOpenSettings,
}: SteepControlPanelProps) {
  return (
    <section
      aria-label="茶種選擇與泡數清單"
      className="flex flex-col justify-between rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-8 transition-colors duration-200"
    >
      <div>
        {/* Header with Gear Settings Button */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">茶種與泡數節奏</h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
              共 {activeTea.steeps.length} 泡 · 點選任一泡即可切換倒數
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="開啟設定"
            title="設定（茶種、提示音、外觀）"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-body)] shrink-0 transition-colors duration-150 hover:bg-[var(--bg-elevated-hover)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tea selector buttons (built-in + user custom teas, reflecting user order) */}
        <div
          role="group"
          aria-label="選擇茶種"
          className="mt-4 flex flex-wrap items-center gap-1.5"
        >
          {teas.map((tea) => {
            const isSelected = tea.id === activeTea.id;
            return (
              <button
                key={tea.id}
                type="button"
                onClick={() => onSelectTea(tea.id)}
                className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--bg-active-strong)] text-[var(--text-primary)] border border-[var(--border-accent)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated-hover)]'
                }`}
              >
                {tea.name}
              </button>
            );
          })}
        </div>

        {/* Unboxed tea metadata line */}
        <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          <span className="font-medium text-[var(--text-body)]">
            {activeTea.isBuiltIn ? '內建茶種' : '自訂茶種'}
          </span>
          {activeTea.temp && (
            <>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="text-[var(--text-body)]">{activeTea.temp}</span>
            </>
          )}
          {activeTea.ratio && (
            <>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="text-[var(--text-body)]">茶水比 {activeTea.ratio}</span>
            </>
          )}
          {activeTea.note && (
            <>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{activeTea.note}</span>
            </>
          )}
        </p>

        {/* Clean read-only steep schedule list */}
        <div className="mt-5 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)] max-h-[430px] overflow-y-auto pr-0.5">
          {activeTea.steeps.map((seconds, idx) => {
            const isCurrent = idx === currentSteepIndex;
            const isDone = completedSteeps[idx];
            const label = getSteepLabel(idx);

            let stateText = '待泡';
            if (isCurrent) {
              stateText = isRunning ? '沖泡中' : isFinished ? '已出湯' : '目前選取';
            } else if (isDone) {
              stateText = '已完成';
            } else if (seconds === 0) {
              stateText = '略過';
            }

            return (
              <button
                key={`${label}-${idx}`}
                type="button"
                onClick={() => onSelectSteep(idx)}
                className={`flex w-full min-h-[54px] items-center justify-between gap-4 px-3 py-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] cursor-pointer ${
                  isCurrent ? 'bg-[var(--bg-active-soft)]' : 'hover:bg-[var(--bg-hover-subtle)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 text-xs font-mono tabular-nums text-[var(--text-muted)] shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-semibold truncate ${
                        isCurrent ? 'text-[var(--text-primary)]' : 'text-[var(--text-body)]'
                      }`}
                    >
                      {label}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] truncate">
                      {getSteepSubtitle(idx)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 text-xs whitespace-nowrap ${
                      isCurrent
                        ? isFinished
                          ? 'text-[var(--amber-text)] font-medium'
                          : 'text-[var(--accent-text)] font-medium'
                        : isDone
                          ? 'text-[var(--accent-text)]'
                          : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {isDone && !isCurrent && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{stateText}</span>
                  </span>

                  <span className="min-w-[72px] text-right font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                    {formatSecondsReadable(seconds)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
