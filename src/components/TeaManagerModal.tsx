import { useEffect, useRef, useState } from 'react';
import { Reorder } from 'motion/react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  RotateCcw,
  Check,
  Sparkles,
  GripVertical,
  SlidersHorizontal,
  Music,
  Palette,
  Volume2,
  VolumeX,
  Moon,
  Sun,
} from 'lucide-react';
import {
  BUILT_IN_TEAS,
  clampSeconds,
  formatSecondsReadable,
  getRecommendedNextSteepSeconds,
  getSteepLabel,
  MAX_STEEP_COUNT,
  MAX_STEEP_SECONDS,
  MIN_STEEP_SECONDS,
  type TeaProfile,
} from '../lib/teaPresets';
import {
  GUOYUE_OPTIONS,
  playGuoyueMelody,
  type GuoyueVoice,
} from '../lib/guoyueAudio';

export type AppTheme = 'dark' | 'light';
type SettingsTab = 'teas' | 'audio' | 'theme';

export interface SavedAudioConfig {
  voice: GuoyueVoice;
  muted: boolean;
  volume: number;
}

interface TeaManagerModalProps {
  isOpen: boolean;
  teas: TeaProfile[];
  activeTeaId: string;
  audioConfig: SavedAudioConfig;
  theme: AppTheme;
  onClose: () => void;
  onSaveTea: (tea: TeaProfile, selectAfterSave?: boolean) => void;
  onCreateTea: (tea: TeaProfile) => void;
  onDeleteTea: (teaId: string) => void;
  onResetBuiltInTea: (teaId: string) => void;
  onReorderTeas: (nextTeas: TeaProfile[]) => void;
  onSaveAudio: (nextAudio: SavedAudioConfig) => void;
  onPreviewTheme: (nextTheme: AppTheme) => void;
  onSaveTheme: (nextTheme: AppTheme) => void;
}

function makeDraftNewTea(): TeaProfile {
  return {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    isBuiltIn: false,
    temp: '95°C',
    ratio: '1 : 18',
    note: '',
    steeps: [45, 35, 45, 60, 80],
  };
}

interface DraggableTeaItemProps {
  tea: TeaProfile;
  isSelected: boolean;
  onSelect: () => void;
}

function DraggableTeaItem({ tea, isSelected, onSelect }: DraggableTeaItemProps) {
  const [isDragging, setIsDragging] = useState(false);
  const draggedRecentlyRef = useRef(false);

  return (
    <Reorder.Item
      value={tea}
      onDragStart={() => {
        setIsDragging(true);
        draggedRecentlyRef.current = true;
      }}
      onDragEnd={() => {
        setIsDragging(false);
        window.setTimeout(() => {
          draggedRecentlyRef.current = false;
        }, 120);
      }}
      className={`list-none select-none touch-none rounded-xl border transition-colors duration-150 ${
        isDragging
          ? 'z-30 border-[var(--border-accent)] bg-[var(--bg-elevated)] shadow-xl shadow-black/30 cursor-grabbing'
          : isSelected
            ? 'border-[var(--border-accent)] bg-[var(--bg-active-strong)] text-[var(--text-primary)] cursor-grab'
            : 'border-transparent bg-transparent text-[var(--text-body)] hover:bg-[var(--bg-hover-subtle)] hover:text-[var(--text-primary)] cursor-grab'
      }`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => {
          if (draggedRecentlyRef.current) return;
          onSelect();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
          }
        }}
        className="flex min-h-[46px] w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-xl"
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripVertical
            className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="font-medium truncate">{tea.name}</div>
            <div className="text-[11px] text-[var(--text-muted)]">
              {tea.isBuiltIn ? '內建' : '自訂'}
            </div>
          </div>
        </div>
        <span className="text-xs font-mono tabular-nums text-[var(--text-muted)] shrink-0">
          {tea.steeps.length} 泡
        </span>
      </div>
    </Reorder.Item>
  );
}

export function TeaManagerModal({
  isOpen,
  teas,
  activeTeaId,
  audioConfig,
  theme,
  onClose,
  onSaveTea,
  onCreateTea,
  onDeleteTea,
  onResetBuiltInTea,
  onReorderTeas,
  onSaveAudio,
  onPreviewTheme,
  onSaveTheme,
}: TeaManagerModalProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('teas');
  const [isCreating, setIsCreating] = useState(false);
  const [selectedTeaId, setSelectedTeaId] = useState<string>(activeTeaId);
  const [draft, setDraft] = useState<TeaProfile>(() => {
    const found = teas.find((t) => t.id === activeTeaId) ?? teas[0];
    return { ...found, steeps: [...found.steeps] };
  });

  // Draft state for Audio tab and Theme tab (so 取消 can revert unsaved edits cleanly)
  const [draftAudio, setDraftAudio] = useState<SavedAudioConfig>(audioConfig);
  const [draftTheme, setDraftTheme] = useState<AppTheme>(theme);
  const committedThemeRef = useRef<AppTheme>(theme);

  const [nameError, setNameError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const wasOpenRef = useRef(false);

  // Re-initialize drafts only when modal transitions from closed to open
  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;
    if (!justOpened) return;

    setActiveTab('teas');
    setIsCreating(false);
    setSelectedTeaId(activeTeaId);
    const found = teas.find((t) => t.id === activeTeaId) ?? teas[0];
    if (found) {
      setDraft({ ...found, steeps: [...found.steeps] });
    }
    setDraftAudio({ ...audioConfig });
    setDraftTheme(theme);
    committedThemeRef.current = theme;
    setNameError('');
    setSavedNotice('');
  }, [isOpen, activeTeaId, teas, audioConfig, theme]);

  // Close on Escape and lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onPreviewTheme(committedThemeRef.current);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, onPreviewTheme]);

  if (!isOpen) return null;

  const isCreatingOnTeaTab = activeTab === 'teas' && isCreating;

  const handleCloseDiscardPreview = () => {
    onPreviewTheme(committedThemeRef.current);
    onClose();
  };

  const handleSelectSidebarTea = (tea: TeaProfile) => {
    setIsCreating(false);
    setSelectedTeaId(tea.id);
    setDraft({ ...tea, steeps: [...tea.steeps] });
    setNameError('');
    setSavedNotice('');
  };

  const handleStartCreateNew = () => {
    setIsCreating(true);
    setDraft(makeDraftNewTea());
    setNameError('');
    setSavedNotice('');
  };

  const handleUpdateSteepSec = (index: number, raw: number) => {
    const clamped = clampSeconds(raw);
    setDraft((prev) => {
      const nextSteeps = [...prev.steeps];
      nextSteeps[index] = clamped;
      return { ...prev, steeps: nextSteeps };
    });
    setSavedNotice('');
  };

  const handleAddNextSteep = () => {
    if (draft.steeps.length >= MAX_STEEP_COUNT) return;
    const nextIdx = draft.steeps.length;
    const recommendedSec = getRecommendedNextSteepSeconds(draft, nextIdx);
    setDraft((prev) => ({
      ...prev,
      steeps: [...prev.steeps, recommendedSec],
    }));
    setSavedNotice('');
  };

  const handleRemoveSteep = (index: number) => {
    if (draft.isBuiltIn && index < 5) return;
    if (draft.steeps.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      steeps: prev.steeps.filter((_, i) => i !== index),
    }));
    setSavedNotice('');
  };

  const handleResetBuiltIn = () => {
    if (!draft.isBuiltIn) return;
    const original = BUILT_IN_TEAS.find((t) => t.id === draft.id);
    if (!original) return;
    const restored: TeaProfile = {
      ...original,
      steeps: [...original.steeps],
      recommendedExtended: original.recommendedExtended
        ? [...original.recommendedExtended]
        : undefined,
    };
    setDraft(restored);
    onResetBuiltInTea(draft.id);
    setSavedNotice('已還原內建五泡預設秒數');
  };

  const handleAddNewTeaToList = () => {
    const trimmedName = draft.name.trim();
    if (!trimmedName) {
      setNameError('請輸入茶種名稱');
      return;
    }

    const cleanTea: TeaProfile = {
      ...draft,
      name: trimmedName.slice(0, 20),
      temp: draft.temp.trim(),
      ratio: draft.ratio.trim(),
      note: draft.note.trim(),
      steeps: draft.steeps.map(clampSeconds),
    };

    onCreateTea(cleanTea);
    setIsCreating(false);
    setSelectedTeaId(cleanTea.id);
    setDraft(cleanTea);
    setNameError('');
    setSavedNotice(`已新增「${cleanTea.name}」，可按住左側茶種上下拖拉調整順序`);
  };

  const handleDeleteCurrentCustom = () => {
    if (draft.isBuiltIn || isCreating) return;
    const remaining = teas.filter((t) => t.id !== draft.id);
    onDeleteTea(draft.id);
    const nextTea = remaining[0];
    if (nextTea) {
      setSelectedTeaId(nextTea.id);
      setDraft({ ...nextTea, steeps: [...nextTea.steeps] });
    }
    setSavedNotice('已刪除自訂茶種');
  };

  const handleSelectThemeDraft = (nextTheme: AppTheme) => {
    setDraftTheme(nextTheme);
    onPreviewTheme(nextTheme);
    setSavedNotice('');
  };

  const handleAudioVoiceChange = (nextVoice: GuoyueVoice) => {
    setDraftAudio((prev) => ({ ...prev, voice: nextVoice }));
    setSavedNotice('');
    if (!draftAudio.muted) {
      playGuoyueMelody(nextVoice, draftAudio.volume);
    }
  };

  const handleAudioVolumeChange = (nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setDraftAudio((prev) => ({
      ...prev,
      volume: clamped,
      muted: clamped === 0,
    }));
    setSavedNotice('');
  };

  const handleTestDraftSound = () => {
    const vol = draftAudio.muted ? 0.7 : Math.max(0.2, draftAudio.volume);
    if (draftAudio.muted) {
      setDraftAudio((prev) => ({ ...prev, muted: false, volume: vol }));
    }
    playGuoyueMelody(draftAudio.voice, vol);
  };

  const persistCurrentTabSettings = (selectTeaOnReturn: boolean): boolean => {
    // Always persist audio and theme drafts when saving/confirming
    onSaveAudio(draftAudio);
    onSaveTheme(draftTheme);
    committedThemeRef.current = draftTheme;

    if (!isCreating) {
      const trimmedName = draft.name.trim();
      if (!trimmedName) {
        if (activeTab === 'teas') {
          setNameError('請輸入茶種名稱');
          return false;
        }
      } else {
        const cleanTea: TeaProfile = {
          ...draft,
          name: trimmedName.slice(0, 20),
          temp: draft.temp.trim(),
          ratio: draft.ratio.trim(),
          note: draft.note.trim(),
          steeps: draft.steeps.map(clampSeconds),
        };
        onSaveTea(cleanTea, selectTeaOnReturn);
        setDraft(cleanTea);
      }
    }
    return true;
  };

  const handleSaveStay = () => {
    if (isCreatingOnTeaTab) {
      handleAddNewTeaToList();
      return;
    }

    const ok = persistCurrentTabSettings(false);
    if (!ok) return;
    setNameError('');
    if (activeTab === 'audio') {
      setSavedNotice('已儲存國樂提示音設定');
    } else if (activeTab === 'theme') {
      setSavedNotice(`已儲存外觀設定（${draftTheme === 'dark' ? '深色模式' : '淺色護眼模式'}）`);
    } else {
      setSavedNotice(`已儲存「${draft.name.trim()}」設定`);
    }
  };

  const handleCancelAction = () => {
    if (isCreatingOnTeaTab) {
      const prevTea =
        teas.find((t) => t.id === selectedTeaId) ??
        teas.find((t) => t.id === activeTeaId) ??
        teas[0];
      setIsCreating(false);
      if (prevTea) {
        setSelectedTeaId(prevTea.id);
        setDraft({ ...prevTea, steeps: [...prevTea.steeps] });
      }
      setNameError('');
      setSavedNotice('');
      return;
    }
    handleCloseDiscardPreview();
  };

  const handleConfirmAndReturn = () => {
    if (isCreatingOnTeaTab) return;
    const ok = persistCurrentTabSettings(activeTab === 'teas');
    if (!ok) return;
    onClose();
  };

  const nextSteepIndex = draft.steeps.length;
  const canAddMore = nextSteepIndex < MAX_STEEP_COUNT;
  const nextRecommendedSeconds = getRecommendedNextSteepSeconds(draft, nextSteepIndex);

  const originalBuiltIn = draft.isBuiltIn
    ? BUILT_IN_TEAS.find((t) => t.id === draft.id)
    : undefined;
  const isBuiltInModified =
    Boolean(originalBuiltIn) &&
    (originalBuiltIn!.steeps.length !== draft.steeps.length ||
      originalBuiltIn!.steeps.some((sec, i) => sec !== draft.steeps[i]));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseDiscardPreview();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl shadow-black/45 transition-colors duration-200">
        {/* Modal Header + 3 Settings Page Tabs */}
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-5 pt-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 id="settings-modal-title" className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                系統設定
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                管理茶種秒數與順序、國樂提示音及護眼深淺外觀
              </p>
            </div>

            <button
              type="button"
              onClick={handleCloseDiscardPreview}
              aria-label="關閉設定視窗"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-body)] transition-colors hover:bg-[var(--bg-elevated-hover)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* 3-Page Settings Navigation Tabs */}
          <div role="tablist" aria-label="設定分類" className="mt-3 flex items-center gap-6 overflow-x-auto">
            {(
              [
                { id: 'teas', label: '茶種與秒數', icon: SlidersHorizontal },
                { id: 'audio', label: '國樂提示音', icon: Music },
                { id: 'theme', label: '頁面外觀', icon: Palette },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveTab(id);
                    setSavedNotice('');
                  }}
                  className={`relative inline-flex items-center gap-2 py-3 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:text-[var(--accent-text)] cursor-pointer ${
                    active
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-body)]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--accent)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: 茶種與秒數管理 */}
        {activeTab === 'teas' && (
          <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
            {/* Left Directory with press-and-hold vertical drag reordering */}
            <aside className="border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-4 max-h-56 overflow-y-auto md:max-h-none md:w-64 md:shrink-0 md:border-b-0 md:border-r">
              <button
                type="button"
                onClick={handleStartCreateNew}
                className={`inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
                  isCreating
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'border border-[var(--border-accent)] bg-[var(--bg-active-soft)] text-[var(--text-primary)] hover:bg-[var(--bg-active-strong)]'
                }`}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>新增自訂茶種</span>
              </button>

              <div className="mt-4 flex items-center justify-between px-1.5 text-xs text-[var(--text-muted)]">
                <span className="font-medium">全部茶種（{teas.length}）</span>
                <span>按住上下排序</span>
              </div>

              <Reorder.Group
                axis="y"
                values={teas}
                onReorder={onReorderTeas}
                className="mt-2 space-y-1"
              >
                {teas.map((tea) => (
                  <DraggableTeaItem
                    key={tea.id}
                    tea={tea}
                    isSelected={!isCreating && selectedTeaId === tea.id}
                    onSelect={() => handleSelectSidebarTea(tea)}
                  />
                ))}
              </Reorder.Group>
            </aside>

            {/* Right Editor Pane */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {draft.isBuiltIn ? (
                <div className="border-b border-[var(--border-subtle)] pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-[var(--text-primary)]">{draft.name}</h3>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        內建茶種 · {draft.temp} · 茶水比 {draft.ratio} · {draft.note}
                      </p>
                    </div>

                    {isBuiltInModified && (
                      <button
                        type="button"
                        onClick={handleResetBuiltIn}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-body)] whitespace-nowrap shrink-0 transition-colors hover:bg-[var(--bg-elevated-hover)] cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>還原五泡預設</span>
                      </button>
                    )}
                  </div>

                  {draft.extendedGuidance && (
                    <div className="mt-3.5 flex items-start gap-2 rounded-xl border border-[var(--border-accent)] bg-[var(--bg-guidance)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-body)]">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>{draft.extendedGuidance}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3.5 border-b border-[var(--border-subtle)] pb-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {isCreating ? '建立自訂茶種' : '編輯自訂茶種'}
                    </h3>
                    {!isCreating && (
                      <button
                        type="button"
                        onClick={handleDeleteCurrentCustom}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--danger-text)] hover:bg-[var(--bg-hover-subtle)] whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>刪除此茶種</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-6">
                      <label
                        htmlFor="custom-tea-name"
                        className="block text-xs font-medium text-[var(--text-secondary)]"
                      >
                        茶種名稱（必填）
                      </label>
                      <input
                        id="custom-tea-name"
                        type="text"
                        maxLength={20}
                        value={draft.name}
                        onChange={(e) => {
                          setDraft((prev) => ({ ...prev, name: e.target.value }));
                          if (nameError) setNameError('');
                          setSavedNotice('');
                        }}
                        placeholder="例如：日月潭紅玉、白毫銀針、熟普洱"
                        className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                      />
                      {nameError && (
                        <p className="mt-1 text-xs text-[var(--danger-text)]">{nameError}</p>
                      )}
                    </div>

                    <div className="sm:col-span-3">
                      <label
                        htmlFor="custom-tea-temp"
                        className="block text-xs font-medium text-[var(--text-secondary)]"
                      >
                        建議水溫
                      </label>
                      <input
                        id="custom-tea-temp"
                        type="text"
                        maxLength={10}
                        value={draft.temp}
                        onChange={(e) => {
                          setDraft((prev) => ({ ...prev, temp: e.target.value }));
                          setSavedNotice('');
                        }}
                        placeholder="95°C"
                        className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label
                        htmlFor="custom-tea-ratio"
                        className="block text-xs font-medium text-[var(--text-secondary)]"
                      >
                        茶水比
                      </label>
                      <input
                        id="custom-tea-ratio"
                        type="text"
                        maxLength={12}
                        value={draft.ratio}
                        onChange={(e) => {
                          setDraft((prev) => ({ ...prev, ratio: e.target.value }));
                          setSavedNotice('');
                        }}
                        placeholder="1 : 18"
                        className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="custom-tea-note"
                      className="block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      沖泡備註（選填）
                    </label>
                    <input
                      id="custom-tea-note"
                      type="text"
                      maxLength={80}
                      value={draft.note}
                      onChange={(e) => {
                        setDraft((prev) => ({ ...prev, note: e.target.value }));
                        setSavedNotice('');
                      }}
                      placeholder="例如：第一泡溫潤舒展，第六泡起拉長秒數維持甜韻"
                      className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Steep Durations List inside Modal */}
              <div className="mt-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                    各泡秒數設定（共 {draft.steeps.length} 泡）
                  </h4>
                  <span className="text-xs text-[var(--text-muted)] tabular-nums">
                    支援 {MIN_STEEP_SECONDS} – {MAX_STEEP_SECONDS} 秒 · 最多 {MAX_STEEP_COUNT} 泡
                  </span>
                </div>

                <div className="mt-3 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                  {draft.steeps.map((seconds, idx) => {
                    const isExtended = idx >= 5;
                    const canDeleteThisRow = draft.isBuiltIn ? idx >= 5 : draft.steeps.length > 1;
                    const sysRec =
                      draft.isBuiltIn && draft.recommendedExtended && idx >= 5
                        ? draft.recommendedExtended[idx - 5]
                        : undefined;

                    return (
                      <div
                        key={`modal-steep-${idx}`}
                        className="flex flex-col gap-2.5 py-3 sm:flex-row sm:items-center sm:gap-3"
                      >
                        <div className="flex items-center justify-between sm:w-[132px] sm:flex-col sm:items-start shrink-0">
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {getSteepLabel(idx)}
                          </span>
                          <span className="text-xs text-[var(--text-muted)] tabular-nums">
                            {isExtended && sysRec !== undefined
                              ? `系統建議 ${sysRec} 秒`
                              : formatSecondsReadable(seconds)}
                          </span>
                        </div>

                        <div className="flex flex-1 items-center">
                          <input
                            type="range"
                            min={MIN_STEEP_SECONDS}
                            max={MAX_STEEP_SECONDS}
                            step={5}
                            value={seconds}
                            aria-label={`${getSteepLabel(idx)}秒數滑桿`}
                            onChange={(e) => handleUpdateSteepSec(idx, Number(e.target.value))}
                            className="tea-slider w-full cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center justify-end gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label={`${getSteepLabel(idx)}減少 1 秒`}
                            onClick={() => handleUpdateSteepSec(idx, seconds - 1)}
                            className="inline-flex h-10 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-body)] transition-colors hover:bg-[var(--bg-elevated-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>

                          <div className="relative flex items-center">
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={3}
                              value={seconds}
                              aria-label={`${getSteepLabel(idx)}秒數輸入`}
                              onChange={(e) => {
                                const digits = e.target.value.replace(/\D/g, '');
                                const parsed = digits === '' ? 0 : parseInt(digits, 10);
                                handleUpdateSteepSec(idx, parsed);
                              }}
                              className="h-10 w-[68px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-2 pr-6 text-right font-mono text-sm font-medium tabular-nums text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                            />
                            <span className="pointer-events-none absolute right-2 text-xs text-[var(--text-muted)]">
                              秒
                            </span>
                          </div>

                          <button
                            type="button"
                            aria-label={`${getSteepLabel(idx)}增加 1 秒`}
                            onClick={() => handleUpdateSteepSec(idx, seconds + 1)}
                            className="inline-flex h-10 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-body)] transition-colors hover:bg-[var(--bg-elevated-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            disabled={!canDeleteThisRow}
                            aria-label={`移除${getSteepLabel(idx)}`}
                            title={
                              canDeleteThisRow
                                ? `移除${getSteepLabel(idx)}`
                                : draft.isBuiltIn
                                  ? '內建前五泡不可移除'
                                  : '至少需保留一泡'
                            }
                            onClick={() => handleRemoveSteep(idx)}
                            className="inline-flex h-10 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover-subtle)] hover:text-[var(--danger-text)] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Add 6th+ steep button */}
                <div className="mt-4">
                  <button
                    type="button"
                    disabled={!canAddMore}
                    onClick={handleAddNextSteep}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-accent)] bg-[var(--bg-active-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-active-strong)] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
                  >
                    <Plus className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                    <span>
                      {canAddMore
                        ? draft.isBuiltIn && nextSteepIndex >= 5
                          ? `新增${getSteepLabel(nextSteepIndex)}（帶入系統建議 ${nextRecommendedSeconds} 秒）`
                          : `新增${getSteepLabel(nextSteepIndex)}（預設 ${nextRecommendedSeconds} 秒）`
                        : `已達上限（最多 ${MAX_STEEP_COUNT} 泡）`}
                    </span>
                  </button>
                </div>

                {/* Dedicated Add Tea action bar while creating */}
                {isCreating && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-accent)] bg-[var(--bg-guidance)] px-4 py-3">
                    <span className="text-xs text-[var(--text-body)]">
                      新增後會留在管理頁面，方便直接在左側拖拉調整茶種順序
                    </span>
                    <button
                      type="button"
                      onClick={handleAddNewTeaToList}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] whitespace-nowrap shrink-0 transition-colors hover:bg-[var(--accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>新增此茶種</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 國樂提示音設定 */}
        {activeTab === 'audio' && (
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-7">
            <div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">選擇出湯提示音色</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                純瀏覽器即時合成五聲音階國樂旋律，離線亦可清晰提示出湯時機
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {GUOYUE_OPTIONS.map((option) => {
                  const selected = draftAudio.voice === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleAudioVoiceChange(option.id)}
                      className={`flex flex-col items-start justify-between rounded-xl border p-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
                        selected
                          ? 'border-[var(--border-accent)] bg-[var(--bg-active-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-sidebar)] hover:bg-[var(--bg-hover-subtle)]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {option.label}
                        </span>
                        {selected && (
                          <Check className="h-4 w-4 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                        )}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {option.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-[var(--text-primary)]">音量與靜音控制</h4>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    調整提示音量大小或切換靜音模式
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                  {draftAudio.muted ? '靜音' : `${Math.round(draftAudio.volume * 100)}%`}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setDraftAudio((prev) => ({ ...prev, muted: !prev.muted }));
                    setSavedNotice('');
                  }}
                  aria-label={draftAudio.muted ? '取消靜音' : '靜音'}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] whitespace-nowrap transition-colors hover:bg-[var(--bg-elevated-hover)] cursor-pointer"
                >
                  {draftAudio.muted ? (
                    <VolumeX className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                  )}
                  <span>{draftAudio.muted ? '已靜音' : '已開啟聲音'}</span>
                </button>

                <div className="flex flex-1 min-w-[160px] items-center">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={draftAudio.muted ? 0 : Math.round(draftAudio.volume * 100)}
                    aria-label="提示音量"
                    onChange={(e) => handleAudioVolumeChange(Number(e.target.value) / 100)}
                    className="tea-slider w-full cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleTestDraftSound}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-accent)] bg-[var(--bg-active-soft)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors hover:bg-[var(--bg-active-strong)] cursor-pointer"
                >
                  <Music className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                  <span>試聽提示音</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: 頁面外觀選擇（深色 / 護眼柔和淺色） */}
        {activeTab === 'theme' && (
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
            <div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">選擇頁面風格</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                點選即可即時預覽；淺色模式特別採用低反光霧嵐青灰色調，避免純白刺眼，適合長時間品茗閱讀
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Dark Mode Option */}
              <button
                type="button"
                onClick={() => handleSelectThemeDraft('dark')}
                className={`flex flex-col rounded-2xl border p-5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
                  draftTheme === 'dark'
                    ? 'border-[var(--border-accent)] bg-[var(--bg-active-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-sidebar)] hover:bg-[var(--bg-hover-subtle)]'
                }`}
              >
                {/* Mini Visual Preview of Dark Theme */}
                <div className="w-full rounded-xl border border-white/10 bg-[#111513] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#F2F5F3]">茶韻計時</span>
                    <span className="h-2.5 w-10 rounded-full bg-[#4D9A72]" />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <div className="rounded-lg bg-[#171D1A] p-3 border border-white/10">
                      <div className="mx-auto h-10 w-10 rounded-full border-2 border-[#4D9A72] bg-[#1F3A2C]" />
                      <div className="mt-2 text-center font-mono text-xs font-semibold text-[#F2F5F3]">
                        00:50
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#171D1A] p-3 border border-white/10 space-y-1.5">
                      <div className="h-2 w-14 rounded bg-[#F2F5F3]/80" />
                      <div className="h-2 w-10 rounded bg-[#97A89E]/50" />
                      <div className="h-2 w-12 rounded bg-[#4D9A72]/60" />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex w-full items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                    <Moon className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                    <span>深色模式 · 墨韻青瓷</span>
                  </div>
                  {draftTheme === 'dark' && (
                    <Check className="h-4 w-4 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  深墨綠石底色搭配翡翠茶綠光暈，沉靜專注，適合傍晚與室內暖光環境。
                </p>
              </button>

              {/* Soft Eye-Friendly Light Mode Option (Zero pure white!) */}
              <button
                type="button"
                onClick={() => handleSelectThemeDraft('light')}
                className={`flex flex-col rounded-2xl border p-5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
                  draftTheme === 'light'
                    ? 'border-[var(--border-accent)] bg-[var(--bg-active-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-sidebar)] hover:bg-[var(--bg-hover-subtle)]'
                }`}
              >
                {/* Mini Visual Preview of Eye-Friendly Celadon Light Theme */}
                <div className="w-full rounded-xl border border-[#19241E]/15 bg-[#D5DDD6] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#19241E]">茶韻計時</span>
                    <span className="h-2.5 w-10 rounded-full bg-[#2E7A54]" />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <div className="rounded-lg bg-[#DFE6E0] p-3 border border-[#19241E]/12">
                      <div className="mx-auto h-10 w-10 rounded-full border-2 border-[#2E7A54] bg-[#C5D5CA]" />
                      <div className="mt-2 text-center font-mono text-xs font-semibold text-[#19241E]">
                        00:50
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#DFE6E0] p-3 border border-[#19241E]/12 space-y-1.5">
                      <div className="h-2 w-14 rounded bg-[#19241E]/75" />
                      <div className="h-2 w-10 rounded bg-[#43554B]/50" />
                      <div className="h-2 w-12 rounded bg-[#2E7A54]/65" />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex w-full items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                    <Sun className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                    <span>淺色模式 · 霧嵐青灰</span>
                  </div>
                  {draftTheme === 'light' && (
                    <Check className="h-4 w-4 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  溫潤青灰宣紙色系，完全屏除刺眼純白反光，白天自然光下依然柔和護眼。
                </p>
              </button>
            </div>
          </div>
        )}

        {/* Unified Modal Footer across ALL 3 tabs: 取消 / 儲存 / 確認 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2 text-xs text-[var(--accent-text)] min-h-[20px]">
            {savedNotice && (
              <>
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{savedNotice}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCancelAction}
              className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-transparent px-4 py-2 text-xs font-medium text-[var(--text-secondary)] whitespace-nowrap transition-colors hover:bg-[var(--bg-hover-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              取消
            </button>

            <button
              type="button"
              onClick={handleSaveStay}
              className="min-h-[44px] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors hover:bg-[var(--bg-elevated-hover)] cursor-pointer"
            >
              儲存
            </button>

            <button
              type="button"
              disabled={isCreatingOnTeaTab}
              onClick={handleConfirmAndReturn}
              title={isCreatingOnTeaTab ? '請先點擊新增或儲存茶種，或按取消返回瀏覽' : undefined}
              className={`min-h-[44px] rounded-xl px-5 py-2 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                isCreatingOnTeaTab
                  ? 'bg-[var(--disabled-bg)] text-[var(--disabled-text)] border border-[var(--border-subtle)] cursor-not-allowed'
                  : 'bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer'
              }`}
            >
              確認
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
