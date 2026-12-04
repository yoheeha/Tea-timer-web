import { SlidersHorizontal, Volume2, VolumeX, Music, Check } from 'lucide-react';
import {
  formatSecondsReadable,
  getSteepLabel,
  getSteepSubtitle,
  type TeaProfile,
} from '../lib/teaPresets';
import { GUOYUE_OPTIONS, type GuoyueVoice } from '../lib/guoyueAudio';

interface SteepControlPanelProps {
  teas: TeaProfile[];
  activeTea: TeaProfile;
  currentSteepIndex: number;
  isRunning: boolean;
  isFinished: boolean;
  completedSteeps: boolean[];
  voice: GuoyueVoice;
  muted: boolean;
  volume: number;
  onSelectTea: (teaId: string) => void;
  onSelectSteep: (index: number) => void;
  onOpenTeaManager: (mode: 'edit-current' | 'create-new') => void;
  onChangeVoice: (voice: GuoyueVoice) => void;
  onToggleMute: () => void;
  onChangeVolume: (volume: number) => void;
  onTestSound: () => void;
}

export function SteepControlPanel({
  teas,
  activeTea,
  currentSteepIndex,
  isRunning,
  isFinished,
  completedSteeps,
  voice,
  muted,
  volume,
  onSelectTea,
  onSelectSteep,
  onOpenTeaManager,
  onChangeVoice,
  onToggleMute,
  onChangeVolume,
  onTestSound,
}: SteepControlPanelProps) {
  return (
    <section
      aria-label="茶種選擇與泡數清單"
      className="flex flex-col justify-between rounded-2xl bg-[#171D1A] border border-white/[0.08] p-6 sm:p-8"
    >
      <div>
        {/* Header with Tea Manager Modal trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#F2F5F3]">茶種與泡數節奏</h2>
            <p className="mt-0.5 text-xs text-[#8E9F95] tabular-nums">
              共 {activeTea.steeps.length} 泡 · 點選任一泡即可切換倒數
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenTeaManager('edit-current')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#4D9A72]/45 bg-[#203028] px-3.5 py-2 text-xs font-semibold text-[#D9EFE2] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#293E33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#7BCAA0]" aria-hidden="true" />
            <span>管理茶種與秒數</span>
          </button>
        </div>

        {/* Tea selector buttons (built-in + user custom teas) */}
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
                className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer ${
                  isSelected
                    ? 'bg-[#4D9A72]/20 text-[#F2F5F3] border border-[#4D9A72]/50'
                    : 'bg-[#1E2622] text-[#A2B3A9] border border-transparent hover:text-[#F2F5F3] hover:bg-[#25302A]'
                }`}
              >
                {tea.name}
              </button>
            );
          })}
        </div>

        {/* Unboxed tea metadata line */}
        <p className="mt-3 text-xs leading-relaxed text-[#92A399]">
          <span className="text-[#C8D8CE]">{activeTea.isBuiltIn ? '內建茶種' : '自訂茶種'}</span>
          {activeTea.temp && (
            <>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="text-[#C8D8CE]">{activeTea.temp}</span>
            </>
          )}
          {activeTea.ratio && (
            <>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="text-[#C8D8CE]">茶水比 {activeTea.ratio}</span>
            </>
          )}
          {activeTea.note && (
            <>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{activeTea.note}</span>
            </>
          )}
        </p>

        {/* Clean read-only steep schedule list (NO seconds sliders or editors on main page) */}
        <div className="mt-5 divide-y divide-white/[0.08] border-t border-b border-white/[0.08] max-h-[340px] overflow-y-auto pr-0.5">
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
                className={`flex w-full min-h-[54px] items-center justify-between gap-4 px-3 py-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4D9A72] cursor-pointer ${
                  isCurrent ? 'bg-[#4D9A72]/[0.12]' : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 text-xs font-mono tabular-nums text-[#7C8E83] shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-semibold truncate ${
                        isCurrent ? 'text-[#F2F5F3]' : 'text-[#D4DFD8]'
                      }`}
                    >
                      {label}
                    </div>
                    <div className="text-xs text-[#7E9085] truncate">
                      {getSteepSubtitle(idx)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 text-xs whitespace-nowrap ${
                      isCurrent
                        ? isFinished
                          ? 'text-[#E3B06B] font-medium'
                          : 'text-[#7BCAA0] font-medium'
                        : isDone
                          ? 'text-[#77AF90]'
                          : 'text-[#7C8E83]'
                    }`}
                  >
                    {isDone && !isCurrent && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{stateText}</span>
                  </span>

                  <span className="min-w-[72px] text-right font-mono text-sm font-semibold tabular-nums text-[#F2F5F3]">
                    {formatSecondsReadable(seconds)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Quiet shortcut row to open modal for adding 6th+ steep or custom tea */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#899B91]">
          <span>需要新增自訂茶種或擴充第六泡以上設定？</span>
          <button
            type="button"
            onClick={() => onOpenTeaManager('create-new')}
            className="font-medium text-[#7BCAA0] hover:text-[#98DAB6] hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] rounded px-1 py-0.5 cursor-pointer"
          >
            + 新增自訂茶種
          </button>
        </div>
      </div>

      {/* Guoyue traditional Chinese sound controls */}
      <div className="mt-6 border-t border-white/[0.08] pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F2F5F3]">
            <Music className="h-4 w-4 text-[#6BC094]" aria-hidden="true" />
            <span>國樂提示音</span>
          </div>
          <span className="text-xs text-[#899B91]">
            {GUOYUE_OPTIONS.find((o) => o.id === voice)?.description}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="國樂音色選擇" className="flex items-center gap-1.5">
            {GUOYUE_OPTIONS.map((option) => {
              const active = option.id === voice;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChangeVoice(option.id)}
                  className={`min-h-[40px] rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer ${
                    active
                      ? 'bg-[#4D9A72]/20 text-[#F2F5F3] border border-[#4D9A72]/50'
                      : 'bg-[#1E2622] text-[#A2B3A9] border border-transparent hover:text-[#F2F5F3]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? '取消靜音' : '靜音'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.1] bg-[#1E2622] text-[#D8E3DC] transition-colors hover:bg-[#26322B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-[#97A89E]" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#7BCAA0]" aria-hidden="true" />
              )}
            </button>

            <input
              type="range"
              min={0}
              max={100}
              value={muted ? 0 : Math.round(volume * 100)}
              aria-label="提示音量"
              onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
              className="tea-slider w-20 cursor-pointer"
            />

            <button
              type="button"
              onClick={onTestSound}
              className="min-h-[40px] rounded-lg border border-white/[0.1] bg-[#1E2622] px-3.5 py-2 text-xs font-medium text-[#E4EBE7] whitespace-nowrap shrink-0 transition-colors hover:bg-[#27332C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer"
            >
              試聽提示音
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
