/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { TeapotStage } from './components/TeapotStage';
import { SteepControlPanel } from './components/SteepControlPanel';
import {
  TeaManagerModal,
  type AppTheme,
  type SavedAudioConfig,
} from './components/TeaManagerModal';
import { GitHubDeployPanel } from './components/GitHubDeployPanel';
import {
  BUILT_IN_TEAS,
  clampSeconds,
  cloneBuiltInTeas,
  getSteepLabel,
  type TeaProfile,
} from './lib/teaPresets';
import {
  playGuoyueMelody,
  playStartCue,
  type GuoyueVoice,
} from './lib/guoyueAudio';
import { buildStandaloneGitHubHtml } from './lib/standaloneHtml';

type ActiveTab = 'timer' | 'github';

const STORAGE_KEY_TEAS = 'tea_timer_profiles_v3';
const STORAGE_KEY_ACTIVE_TEA = 'tea_timer_active_tea_v3';
const STORAGE_KEY_AUDIO = 'tea_timer_audio_v1';
const STORAGE_KEY_THEME = 'tea_timer_theme_v1';

function loadSavedTeas(): TeaProfile[] {
  const defaults = cloneBuiltInTeas();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_TEAS);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return defaults;

    // Preserve exact saved order while refreshing built-in recommendedExtended metadata
    const builtInMap = new Map(defaults.map((b) => [b.id, b]));
    const seenIds = new Set<string>();
    const ordered: TeaProfile[] = [];

    parsed.forEach((item) => {
      if (!item || typeof item.id !== 'string' || seenIds.has(item.id)) return;
      const baseBuiltIn = builtInMap.get(item.id);
      if (baseBuiltIn) {
        seenIds.add(baseBuiltIn.id);
        ordered.push({
          ...baseBuiltIn,
          steeps:
            Array.isArray(item.steeps) && item.steeps.length >= 5
              ? item.steeps.slice(0, 12).map((s: unknown) => clampSeconds(Number(s)))
              : [...baseBuiltIn.steeps],
        });
      } else if (
        typeof item.name === 'string' &&
        item.name.trim() &&
        Array.isArray(item.steeps) &&
        item.steeps.length > 0
      ) {
        seenIds.add(item.id);
        ordered.push({
          id: item.id,
          name: item.name.trim().slice(0, 20),
          isBuiltIn: false,
          temp: typeof item.temp === 'string' ? item.temp : '',
          ratio: typeof item.ratio === 'string' ? item.ratio : '',
          note: typeof item.note === 'string' ? item.note : '',
          steeps: item.steeps.slice(0, 12).map((s: unknown) => clampSeconds(Number(s))),
        });
      }
    });

    // Append any newly added built-in teas not yet present in saved storage
    defaults.forEach((base) => {
      if (!seenIds.has(base.id)) {
        ordered.push(base);
      }
    });

    return ordered.length > 0 ? ordered : defaults;
  } catch {
    return defaults;
  }
}

function loadSavedActiveTeaId(teas: TeaProfile[]): string {
  try {
    const savedId = window.localStorage.getItem(STORAGE_KEY_ACTIVE_TEA);
    if (savedId && teas.some((t) => t.id === savedId)) {
      return savedId;
    }
  } catch {
    // Ignore storage errors
  }
  return teas[0].id;
}

function loadSavedAudio(): SavedAudioConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_AUDIO);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedAudioConfig>;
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

function loadSavedTheme(): AppTheme {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_THEME);
    if (raw === 'light' || raw === 'dark') {
      return raw;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'dark';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('timer');
  const [teas, setTeas] = useState<TeaProfile[]>(loadSavedTeas);
  const [activeTeaId, setActiveTeaId] = useState<string>(() => loadSavedActiveTeaId(loadSavedTeas()));

  const activeTea = useMemo(
    () => teas.find((t) => t.id === activeTeaId) ?? teas[0],
    [teas, activeTeaId],
  );

  const [currentSteepIndex, setCurrentSteepIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => activeTea.steeps[0] ?? 0);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [completedSteeps, setCompletedSteeps] = useState<boolean[]>(() =>
    activeTea.steeps.map(() => false),
  );

  const [modalOpen, setModalOpen] = useState(false);

  const initialAudio = useMemo(loadSavedAudio, []);
  const [voice, setVoice] = useState<GuoyueVoice>(initialAudio.voice);
  const [muted, setMuted] = useState<boolean>(initialAudio.muted);
  const [volume, setVolume] = useState<number>(initialAudio.volume);

  const [theme, setTheme] = useState<AppTheme>(loadSavedTheme);
  const [previewTheme, setPreviewTheme] = useState<AppTheme | null>(null);
  const displayTheme: AppTheme = previewTheme ?? theme;

  const endTimestampRef = useRef<number | null>(null);
  const soundConfigRef = useRef({ voice, muted, volume });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('theme-light', displayTheme === 'light');
    root.classList.toggle('dark', displayTheme === 'dark');
  }, [displayTheme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_THEME, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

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
      window.localStorage.setItem(STORAGE_KEY_TEAS, JSON.stringify(teas));
    } catch {
      // Ignore storage write errors
    }
  }, [teas]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_ACTIVE_TEA, activeTea.id);
    } catch {
      // Ignore storage write errors
    }
  }, [activeTea.id]);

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
    const steepLabel = getSteepLabel(currentSteepIndex);
    if (isRunning) {
      const mins = Math.floor(remainingSeconds / 60);
      const secs = remainingSeconds % 60;
      const fmt = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      document.title = `${fmt} · ${activeTea.name} ${steepLabel} · 茶韻計時`;
    } else if (isFinished) {
      document.title = `請出湯 · ${activeTea.name} ${steepLabel} · 茶韻計時`;
    } else {
      document.title = '茶韻計時 · 泡茶倒數器';
    }
  }, [isRunning, isFinished, remainingSeconds, currentSteepIndex, activeTea.name]);

  const switchToTea = useCallback((tea: TeaProfile) => {
    endTimestampRef.current = null;
    setIsRunning(false);
    setIsFinished(false);
    setActiveTeaId(tea.id);
    setCurrentSteepIndex(0);
    setRemainingSeconds(tea.steeps[0] ?? 0);
    setCompletedSteeps(tea.steeps.map(() => false));
  }, []);

  const handleSelectTeaById = useCallback(
    (teaId: string) => {
      const found = teas.find((t) => t.id === teaId);
      if (found) switchToTea(found);
    },
    [teas, switchToTea],
  );

  const handleSelectSteep = useCallback(
    (index: number) => {
      if (index < 0 || index >= activeTea.steeps.length) return;
      endTimestampRef.current = null;
      setIsRunning(false);
      setIsFinished(false);
      setCurrentSteepIndex(index);
      setRemainingSeconds(activeTea.steeps[index] ?? 0);
    },
    [activeTea.steeps],
  );

  const handleToggleRun = useCallback(() => {
    if (isFinished) {
      const nextIdx = (currentSteepIndex + 1) % activeTea.steeps.length;
      handleSelectSteep(nextIdx);
      return;
    }

    const targetDuration = activeTea.steeps[currentSteepIndex] ?? 0;
    if (targetDuration === 0) {
      completeCurrentSteep(currentSteepIndex);
      return;
    }

    if (isRunning) {
      if (endTimestampRef.current !== null) {
        const left = Math.max(1, Math.ceil((endTimestampRef.current - Date.now()) / 1000));
        setRemainingSeconds(left);
      }
      endTimestampRef.current = null;
      setIsRunning(false);
    } else {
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
    activeTea.steeps,
    handleSelectSteep,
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
    setRemainingSeconds(activeTea.steeps[currentSteepIndex] ?? 0);
  }, [activeTea.steeps, currentSteepIndex]);

  const handleResetAll = useCallback(() => {
    endTimestampRef.current = null;
    setIsRunning(false);
    setIsFinished(false);
    setCompletedSteeps(activeTea.steeps.map(() => false));
    setCurrentSteepIndex(0);
    setRemainingSeconds(activeTea.steeps[0] ?? 0);
  }, [activeTea.steeps]);

  const handleSaveTea = useCallback(
    (updatedTea: TeaProfile, selectAfterSave = false) => {
      setTeas((prev) => prev.map((t) => (t.id === updatedTea.id ? updatedTea : t)));

      if (selectAfterSave) {
        switchToTea(updatedTea);
      } else if (updatedTea.id === activeTea.id) {
        // Sync current steep bounds and remaining time when editing active tea
        const nextIndex = Math.min(currentSteepIndex, updatedTea.steeps.length - 1);
        setCurrentSteepIndex(nextIndex);
        setCompletedSteeps((prev) =>
          updatedTea.steeps.map((_, idx) => Boolean(prev[idx])),
        );
        if (!isRunning) {
          setRemainingSeconds(updatedTea.steeps[nextIndex] ?? 0);
          setIsFinished(false);
        }
      }
    },
    [activeTea.id, currentSteepIndex, isRunning, switchToTea],
  );

  const handleCreateTea = useCallback(
    (newTea: TeaProfile) => {
      setTeas((prev) => [...prev, newTea]);
      switchToTea(newTea);
    },
    [switchToTea],
  );

  const handleDeleteTea = useCallback(
    (teaId: string) => {
      setTeas((prev) => {
        const next = prev.filter((t) => t.id !== teaId);
        if (teaId === activeTea.id && next[0]) {
          switchToTea(next[0]);
        }
        return next;
      });
    },
    [activeTea.id, switchToTea],
  );

  const handleResetBuiltInTea = useCallback(
    (teaId: string) => {
      const original = BUILT_IN_TEAS.find((t) => t.id === teaId);
      if (!original) return;
      const restored: TeaProfile = {
        ...original,
        steeps: [...original.steeps],
        recommendedExtended: original.recommendedExtended
          ? [...original.recommendedExtended]
          : undefined,
      };
      setTeas((prev) => prev.map((t) => (t.id === teaId ? restored : t)));
      if (teaId === activeTea.id) {
        switchToTea(restored);
      }
    },
    [activeTea.id, switchToTea],
  );

  const handleReorderTeas = useCallback((nextTeas: TeaProfile[]) => {
    setTeas(nextTeas);
  }, []);

  const handleSaveAudio = useCallback((nextAudio: SavedAudioConfig) => {
    setVoice(nextAudio.voice);
    setMuted(nextAudio.muted);
    setVolume(nextAudio.volume);
  }, []);

  const handlePreviewTheme = useCallback((nextTheme: AppTheme) => {
    setPreviewTheme(nextTheme);
  }, []);

  const handleSaveTheme = useCallback((nextTheme: AppTheme) => {
    setTheme(nextTheme);
    setPreviewTheme(null);
  }, []);

  const handleCloseModal = useCallback(() => {
    setPreviewTheme(null);
    setModalOpen(false);
  }, []);

  const handleDownloadStandaloneHtml = useCallback(() => {
    const html = buildStandaloneGitHubHtml(
      teas,
      activeTea.id,
      { voice, muted, volume },
      theme,
    );
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'index.html';
    link.click();
    URL.revokeObjectURL(url);
  }, [teas, activeTea.id, voice, muted, volume, theme]);

  // Keyboard shortcuts when viewing the timer tab and modal is closed
  useEffect(() => {
    if (activeTab !== 'timer' || modalOpen) return;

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
      } else if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        if (idx < activeTea.steeps.length) {
          handleSelectSteep(idx);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, modalOpen, handleToggleRun, handleResetCurrent, handleSelectSteep, activeTea.steeps.length]);

  const audioConfig = useMemo<SavedAudioConfig>(
    () => ({ voice, muted, volume }),
    [voice, muted, volume],
  );

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200">
      {/* Clean 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 sm:gap-8 px-5 sm:px-8 h-16">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('timer');
            }}
            className="text-base sm:text-lg font-bold tracking-wide text-[var(--text-primary)] whitespace-nowrap shrink-0"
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
                  className={`relative py-5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:text-[var(--accent-text)] cursor-pointer ${
                    active
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-body)]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--accent)]"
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
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 sm:px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[var(--accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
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
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] text-balance">
              {activeTab === 'timer' ? '功夫茶倒數計時器' : 'GitHub Pages 網頁部署'}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {activeTab === 'timer'
                ? '專注品茗倒數 · 點擊右上角齒輪可管理茶種秒數、國樂提示音與深淺色外觀'
                : '支援單檔 index.html 直接上傳，或透過 GitHub Actions 自動建置上線'}
            </p>
          </div>
          <div className="text-xs text-[var(--text-muted)] tabular-nums">
            GitHub Pages 就緒 · 無需伺服器與金鑰
          </div>
        </div>

        {activeTab === 'timer' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col [&>section]:flex-1">
              <TeapotStage
                teaName={activeTea.name}
                steeps={activeTea.steeps}
                currentSteepIndex={currentSteepIndex}
                remainingSeconds={remainingSeconds}
                isRunning={isRunning}
                isFinished={isFinished}
                completedSteeps={completedSteeps}
                theme={displayTheme}
                onToggleRun={handleToggleRun}
                onResetCurrent={handleResetCurrent}
                onResetAll={handleResetAll}
                onSelectSteep={handleSelectSteep}
              />
            </div>

            <div className="lg:col-span-6 flex flex-col [&>section]:flex-1">
              <SteepControlPanel
                teas={teas}
                activeTea={activeTea}
                currentSteepIndex={currentSteepIndex}
                isRunning={isRunning}
                isFinished={isFinished}
                completedSteeps={completedSteeps}
                onSelectTea={handleSelectTeaById}
                onSelectSteep={handleSelectSteep}
                onOpenSettings={() => setModalOpen(true)}
              />
            </div>
          </div>
        )}

        {activeTab === 'github' && (
          <GitHubDeployPanel onDownloadStandaloneHtml={handleDownloadStandaloneHtml} />
        )}
      </main>

      {/* 3-Tab Settings Modal */}
      <TeaManagerModal
        isOpen={modalOpen}
        teas={teas}
        activeTeaId={activeTea.id}
        audioConfig={audioConfig}
        theme={theme}
        onClose={handleCloseModal}
        onSaveTea={handleSaveTea}
        onCreateTea={handleCreateTea}
        onDeleteTea={handleDeleteTea}
        onResetBuiltInTea={handleResetBuiltInTea}
        onReorderTeas={handleReorderTeas}
        onSaveAudio={handleSaveAudio}
        onPreviewTheme={handlePreviewTheme}
        onSaveTheme={handleSaveTheme}
      />

      {/* Quiet minimal footer */}
      <footer className="border-t border-[var(--border-subtle)] py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 sm:px-8 text-xs text-[var(--text-muted)]">
          <span>茶韻計時 · 功夫茶倒數計時器</span>
          <span>純前端靜態網頁 · 支援 GitHub Pages 直接運行</span>
        </div>
      </footer>
    </div>
  );
}
