import { Minus, Plus, Volume2, VolumeX, Music } from 'lucide-react';
import {
  MAX_STEEP_SECONDS,
  MIN_STEEP_SECONDS,
  STEEP_LABELS,
  TEA_PRESETS,
} from '../lib/teaPresets';
import { GUOYUE_OPTIONS, type GuoyueVoice } from '../lib/guoyueAudio';

interface SteepControlPanelProps {
  steeps: [number, number, number, number, number];
  currentSteepIndex: number;
  isRunning: boolean;
  isFinished: boolean;
  completedSteeps: boolean[];
  voice: GuoyueVoice;
  muted: boolean;
  volume: number;
  onSelectSteep: (index: number) => void;
  onUpdateSteep: (index: number, seconds: number) => void;
  onApplyPreset: (steeps: [number, number, number, number, number]) => void;
  onChangeVoice: (voice: GuoyueVoice) => void;
  onToggleMute: () => void;
  onChangeVolume: (volume: number) => void;
  onTestSound: () => void;
}

export function SteepControlPanel({
  steeps,
  currentSteepIndex,
  isRunning,
  isFinished,
  completedSteeps,
  voice,
  muted,
  volume,
  onSelectSteep,
  onUpdateSteep,
  onApplyPreset,
  onChangeVoice,
  onToggleMute,
  onChangeVolume,
  onTestSound,
}: SteepControlPanelProps) {
  const matchedPreset = TEA_PRESETS.find((preset) =>
    preset.steeps.every((val, idx) => val === steeps[idx]),
  );

  return (
    <section
      aria-label="五泡秒數與國樂音效設定"
      className="flex flex-col justify-between rounded-2xl bg-[#171D1A] border border-white/[0.08] p-6 sm:p-8"
    >
      <div>
        {/* Tea preset header & segmented selector */}
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-[#F2F5F3]">五泡秒數自訂</h2>
          <span className="text-xs text-[#8E9F95] tabular-nums">
            支援 {MIN_STEEP_SECONDS} – {MAX_STEEP_SECONDS} 秒 · 自動儲存
          </span>
        </div>

        <div
          role="group"
          aria-label="茶種預設時間"
          className="mt-4 flex flex-wrap items-center gap-1.5"
        >
          {TEA_PRESETS.map((preset) => {
            const isSelected = matchedPreset?.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset.steeps)}
                className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer ${
                  isSelected
                    ? 'bg-[#4D9A72]/20 text-[#F2F5F3] border border-[#4D9A72]/50'
                    : 'bg-[#1E2622] text-[#A2B3A9] border border-transparent hover:text-[#F2F5F3] hover:bg-[#25302A]'
                }`}
              >
                {preset.name}
              </button>
            );
          })}
        </div>

        {/* Unboxed tea metadata line */}
        <p className="mt-3 text-xs leading-relaxed text-[#92A399]">
          {matchedPreset ? (
            <>
              <span className="text-[#C8D8CE]">{matchedPreset.temp}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="text-[#C8D8CE]">茶水比 {matchedPreset.ratio}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{matchedPreset.note}</span>
            </>
          ) : (
            <span>目前為自訂五泡配方 · 點擊上方茶種可快速套用建議秒數</span>
          )}
        </p>

        {/* Five steep rows separated by hairline dividers */}
        <div className="mt-5 divide-y divide-white/[0.08] border-t border-b border-white/[0.08]">
          {steeps.map((seconds, idx) => {
            const isCurrent = idx === currentSteepIndex;
            const isDone = completedSteeps[idx];

            let stateText = '待泡';
            if (isCurrent) {
              stateText = isRunning ? '沖泡中' : isFinished ? '已出湯' : '目前選取';
            } else if (isDone) {
              stateText = '已完成';
            } else if (seconds === 0) {
              stateText = '略過';
            }

            return (
              <div
                key={STEEP_LABELS[idx]}
                className={`group flex flex-col gap-3 py-3.5 px-2.5 -mx-2.5 rounded-xl transition-colors duration-150 sm:flex-row sm:items-center sm:gap-4 ${
                  isCurrent ? 'bg-[#4D9A72]/[0.1]' : 'hover:bg-white/[0.025]'
                }`}
              >
                {/* Steep selector button */}
                <button
                  type="button"
                  onClick={() => onSelectSteep(idx)}
                  className="flex min-h-[40px] min-w-[88px] flex-col items-start justify-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] rounded-md px-1 cursor-pointer shrink-0"
                >
                  <span
                    className={`text-sm font-semibold whitespace-nowrap ${
                      isCurrent ? 'text-[#F2F5F3]' : 'text-[#D4DFD8]'
                    }`}
                  >
                    {STEEP_LABELS[idx]}
                  </span>
                  <span
                    className={`text-xs whitespace-nowrap ${
                      isCurrent
                        ? isFinished
                          ? 'text-[#E3B06B]'
                          : 'text-[#7BCAA0]'
                        : isDone
                          ? 'text-[#77AF90]'
                          : 'text-[#7C8E83]'
                    }`}
                  >
                    {stateText}
                  </span>
                </button>

                {/* Range slider (0-150s) */}
                <div className="flex flex-1 items-center gap-2.5">
                  <input
                    type="range"
                    min={MIN_STEEP_SECONDS}
                    max={MAX_STEEP_SECONDS}
                    step={1}
                    value={seconds}
                    aria-label={`${STEEP_LABELS[idx]}倒數秒數滑桿`}
                    onChange={(e) => onUpdateSteep(idx, Number(e.target.value))}
                    className="tea-slider w-full cursor-pointer"
                  />
                </div>

                {/* Fine-tune -5 / input / +5 */}
                <div className="flex items-center justify-end gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`${STEEP_LABELS[idx]}減少 5 秒`}
                    onClick={() => onUpdateSteep(idx, seconds - 5)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1E2622] text-[#B9C8BF] transition-colors hover:bg-[#27332D] hover:text-[#F2F5F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <div className="relative flex items-center">
                    <input
                      type="number"
                      min={MIN_STEEP_SECONDS}
                      max={MAX_STEEP_SECONDS}
                      value={seconds}
                      aria-label={`${STEEP_LABELS[idx]}秒數輸入`}
                      onChange={(e) => {
                        const parsed = parseInt(e.target.value, 10);
                        onUpdateSteep(idx, Number.isNaN(parsed) ? 0 : parsed);
                      }}
                      className="h-10 w-[64px] rounded-lg border border-white/[0.1] bg-[#111513] px-2 pr-6 text-right font-mono text-sm font-medium tabular-nums text-[#F2F5F3] focus:border-[#4D9A72] focus:outline-none"
                    />
                    <span className="pointer-events-none absolute right-2 text-xs text-[#7E9085]">
                      秒
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label={`${STEEP_LABELS[idx]}增加 5 秒`}
                    onClick={() => onUpdateSteep(idx, seconds + 5)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1E2622] text-[#B9C8BF] transition-colors hover:bg-[#27332D] hover:text-[#F2F5F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Guoyue traditional Chinese sound controls */}
      <div className="mt-6 pt-1">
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
