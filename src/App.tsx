/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { TeapotStage } from './components/TeapotStage';
import { SteepControlPanel } from './components/SteepControlPanel';
import { GitHubDeployPanel } from './components/GitHubDeployPanel';
import {
  MAX_STEEP_SECONDS,
  MIN_STEEP_SECONDS,
  TEA_PRESETS,
} from './lib/teaPresets';
import {
  playGuoyueMelody,
  playStartCue,
  type GuoyueVoice,
} from './lib/guoyueAudio';
import { buildStandaloneGitHubHtml } from './lib/standaloneHtml';

type ActiveTab = 'timer' | 'github';

const STORAGE_KEY_STEEPS = 'tea_timer_steeps_v1';
const STORAGE_KEY_AUDIO = 'tea_timer_audio_v1';

function loadSavedSteeps(): [number, number, number, number, number] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_STEEPS);
    if (!raw) return [...TEA_PRESETS[0].steeps];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === 5) {
      const normalized = parsed.map((n) =>
        Math.max(MIN_STEEP_SECONDS, Math.min(MAX_STEEP_SECONDS, Math.round(Number(n) || 0))),
      );
      return normalized as [number, number, number, number, number];
    }
  } catch {
    // Ignore storage read errors
  }
  return [...TEA_PRESETS[0].steeps];
}

function loadSavedAudio(): { voice: GuoyueVoice; muted: boolean; volume: number } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_AUDIO);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<{
        voice: GuoyueVoice;
        muted: boolean;
        volume: number;
      }>;
      const validVoice: GuoyueVoice =
        parsed.voice === 'bianzhong' || parsed.voice === 'dizi' ? parsed.voice : 'guzheng';
      return {
        voice: validVoice,
        muted: Boolean(parsed.muted),
        volume:
          typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 1
            ? parsed.volume
            : 0.8,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { voice: 'guzheng', muted: false, volume: 0.8 };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('timer');
  const [steeps, setSteeps] = useState<[number, number, number, number, number]>(loadSavedSteeps);
  const [currentSteepIndex, setCurrentSteepIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => loadSavedSteeps()[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [completedSteeps, setCompletedSteeps] = useState<boolean[]>([false, false, false, false, false]);

  const initialAudio = loadSavedAudio();
  const [voice, setVoice] = useState<GuoyueVoice>(initialAudio.voice);
  const [muted, setMuted] = useState<boolean>(initialAudio.muted);
  const [volume, setVolume] = useState<number>(initialAudio.volume);

  const endTimestampRef = useRef<number | null>(null);
  const soundConfigRef = useRef({ voice, muted, volume });

  useEffect(() => {
    soundConfigRef.current = { voice, muted, volume };
    try {
      window.localStorage.setItem(STORAGE_KEY_AUDIO, JSON.stringify({ voice, muted, volume }));
    } catch {
      // Ignore storage write errors
    }
  }, [voice, muted, volume]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_STEEPS, JSON.stringify(steeps));
    } catch {
      // Ignore storage write errors
    }
  }, [steeps]);

  const completeCurrentSteep = useCallback((steepIdx: number) => {
    endTimestampRef.current = null;
    setIsRunning(false);
    setRemainingSeconds(0);
    setIsFinished(true);
    setCompletedSteeps((prev) => {
      const next = [...prev];
      next[steepIdx] = true;
      return next;
    });
    const cfg = soundConfigRef.current;
    if (!cfg.muted) {
      playGuoyueMelody(cfg.voice, cfg.volume);
    }
  }, []);

  // Drift-resistant countdown interval
  useEffect(() => {
    if (!isRunning) return;

    const timerId = window.setInterval(() => {
      if (endTimestampRef.current === null) return;
      const msLeft = endTimestampRef.current - Date.now();
      if (msLeft <= 0) {
        completeCurrentSteep(currentSteepIndex);
      } else {
        setRemainingSeconds(Math.ceil(msLeft / 1000));
      }
    }, 120);

    return () => window.clearInterval(timerId);
  }, [isRunning, currentSteepIndex, completeCurrentSteep]);

  // Update browser tab title during active brewing
  useEffect(() => {
    if (isRunning) {
      const mins = Math.floor(remainingSeconds / 60);
      const secs = remainingSeconds % 60;
      const fmt = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      document.title = `${fmt} · 第${currentSteepIndex + 1}泡 · 茶韻計時`;
    } else if (isFinished) {
      document.title = `請出湯 · 第${currentSteepIndex + 1}泡 · 茶韻計時`;
    } else {
      document.title = '茶韻計時 · 泡茶倒數器';
    }
  }, [isRunning, isFinished, remainingSeconds, currentSteepIndex]);

  const handleSelectSteep = useCallback(
    (index: number) => {
      endTimestampRef.current = null;
      setIsRunning(false);
      setIsFinished(false);
      setCurrentSteepIndex(index);
      setRemainingSeconds(steeps[index]);
    },
    [steeps],
  );

  const handleToggleRun = useCallback(() => {
    if (isFinished) {
      const nextIdx = (currentSteepIndex + 1) % 5;
      handleSelectSteep(nextIdx);
      return;
    }

    const targetDuration = steeps[currentSteepIndex];
    if (targetDuration === 0) {
      completeCurrentSteep(currentSteepIndex);
      return;
    }

    if (isRunning) {
      // Pause
      if (endTimestampRef.current !== null) {
        const left = Math.max(1, Math.ceil((endTimestampRef.current - Date.now()) / 1000));
        setRemainingSeconds(left);
      }
      endTimestampRef.current = null;
      setIsRunning(false);
    } else {
      // Start or resume
      const startFrom = remainingSeconds > 0 ? remainingSeconds : targetDuration;
      endTimestampRef.current = Date.now() + startFrom * 1000;
      setRemainingSeconds(startFrom);
      setIsRunning(true);
      if (!muted) {
        playStartCue(volume);
      }
    }
  }, [
    isFinished,
    currentSteepIndex,
    handleSelectSteep,
    steeps,
    completeCurrentSteep,
    isRunning,
    remainingSeconds,
    muted,
    volume,
  ]);

  const handleResetCurrent = useCallback(() => {
    endTimestampRef.current = null;
    setIsRunning(false);
    setIsFinished(false);
    setRemainingSeconds(steeps[currentSteepIndex]);
  }, [steeps, currentSteepIndex]);

  const handleResetAll = useCallback(() => {
    endTimestampRef.current = null;
    setIsRunning(false);
    setIsFinished(false);
    setCompletedSteeps([false, false, false, false, false]);
    setCurrentSteepIndex(0);
    setRemainingSeconds(steeps[0]);
  }, [steeps]);

  const handleUpdateSteep = useCallback(
    (index: number, rawSeconds: number) => {
      const clamped = Math.max(
        MIN_STEEP_SECONDS,
        Math.min(MAX_STEEP_SECONDS, Math.round(rawSeconds)),
      );
      setSteeps((prev) => {
        const next = [...prev] as [number, number, number, number, number];
        next[index] = clamped;
        return next;
      });
      if (index === currentSteepIndex && !isRunning) {
        setRemainingSeconds(clamped);
        setIsFinished(false);
      }
    },
    [currentSteepIndex, isRunning],
  );

  const handleApplyPreset = useCallback((presetSteeps: [number, number, number, number, number]) => {
    endTimestampRef.current = null;
    setIsRunning(false);
    setIsFinished(false);
    setSteeps([...presetSteeps]);
    setCompletedSteeps([false, false, false, false, false]);
    setCurrentSteepIndex(0);
    setRemainingSeconds(presetSteeps[0]);
  }, []);

  const handleChangeVoice = useCallback(
    (nextVoice: GuoyueVoice) => {
      setVoice(nextVoice);
      if (!muted) {
        playGuoyueMelody(nextVoice, volume);
      }
    },
    [muted, volume],
  );

  const handleChangeVolume = useCallback((nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolume(clamped);
    setMuted(clamped === 0);
  }, []);

  const handleTestSound = useCallback(() => {
    const effectiveVol = muted ? 0.7 : Math.max(0.2, volume);
    if (muted) setMuted(false);
    playGuoyueMelody(voice, effectiveVol);
  }, [muted, volume, voice]);

  const handleDownloadStandaloneHtml = useCallback(() => {
    const html = buildStandaloneGitHubHtml(steeps);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'index.html';
    link.click();
    URL.revokeObjectURL(url);
  }, [steeps]);

  // Keyboard shortcuts when viewing the timer tab
  useEffect(() => {
    if (activeTab !== 'timer') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleToggleRun();
      } else if (e.key === 'r' || e.key === 'R') {
        handleResetCurrent();
      } else if (e.key >= '1' && e.key <= '5') {
        handleSelectSteep(Number(e.key) - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, handleToggleRun, handleResetCurrent, handleSelectSteep]);

  return (
    <div className="min-h-screen bg-[#111513] text-[#F2F5F3] flex flex-col">
      {/* Clean 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#111513]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 sm:gap-8 px-5 sm:px-8 h-16">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('timer');
            }}
            className="text-base sm:text-lg font-bold tracking-wide text-[#F2F5F3] whitespace-nowrap shrink-0"
          >
            茶韻計時
          </a>

          {/* Zone 2: Clean single-line text navigation */}
          <nav aria-label="主導覽" className="flex items-center gap-5 sm:gap-7 overflow-x-auto">
            {(
              [
                { id: 'timer', label: '倒數計時' },
                { id: 'github', label: 'GitHub 部署' },
              ] as const
            ).map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:text-[#7BCAA0] cursor-pointer ${
                    active ? 'text-[#F2F5F3]' : 'text-[#8F9F96] hover:text-[#D5E1DA]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#4D9A72]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadStandaloneHtml}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#4D9A72] px-3.5 sm:px-4 py-2 text-xs font-semibold text-[#0B130F] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#5CAE83] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">下載單檔 HTML</span>
              <span className="sm:hidden">單檔 HTML</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main id="top" className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8 py-7 sm:py-10">
        {/* Quiet editorial heading strip */}
        <div className="mb-7 flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F2F5F3] text-balance">
              {activeTab === 'timer' ? '五泡功夫茶倒數器' : 'GitHub Pages 網頁部署'}
            </h1>
            <p className="mt-1 text-sm text-[#92A399]">
              {activeTab === 'timer'
                ? '純靜態網頁架構 · 0 至 150 秒各泡獨立微調 · 瀏覽器即時合成國樂提示音'
                : '支援單檔 index.html 直接上傳，或透過 GitHub Actions 自動建置上線'}
            </p>
          </div>
          <div className="text-xs text-[#7E9085] tabular-nums">
            GitHub Pages 就緒 · 無需伺服器與金鑰
          </div>
        </div>

        {activeTab === 'timer' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col [&>section]:flex-1">
              <TeapotStage
                currentSteepIndex={currentSteepIndex}
                totalSeconds={steeps[currentSteepIndex]}
                remainingSeconds={remainingSeconds}
                isRunning={isRunning}
                isFinished={isFinished}
                completedSteeps={completedSteeps}
                onToggleRun={handleToggleRun}
                onResetCurrent={handleResetCurrent}
                onResetAll={handleResetAll}
                onSelectSteep={handleSelectSteep}
              />
            </div>

            <div className="lg:col-span-6 flex flex-col [&>section]:flex-1">
              <SteepControlPanel
                steeps={steeps}
                currentSteepIndex={currentSteepIndex}
                isRunning={isRunning}
                isFinished={isFinished}
                completedSteeps={completedSteeps}
                voice={voice}
                muted={muted}
                volume={volume}
                onSelectSteep={handleSelectSteep}
                onUpdateSteep={handleUpdateSteep}
                onApplyPreset={handleApplyPreset}
                onChangeVoice={handleChangeVoice}
                onToggleMute={() => setMuted((m) => !m)}
                onChangeVolume={handleChangeVolume}
                onTestSound={handleTestSound}
              />
            </div>
          </div>
        )}

        {activeTab === 'github' && (
          <GitHubDeployPanel onDownloadStandaloneHtml={handleDownloadStandaloneHtml} />
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer className="border-t border-white/[0.06] py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 sm:px-8 text-xs text-[#798B80]">
          <span>茶韻計時 · 五泡功夫茶倒數器</span>
          <span>純前端靜態網頁 · 支援 GitHub Pages 直接運行</span>
        </div>
      </footer>
    </div>
  );
}
