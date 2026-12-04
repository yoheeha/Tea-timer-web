import { useEffect, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  RotateCcw,
  Check,
  Sparkles,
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

interface TeaManagerModalProps {
  isOpen: boolean;
  initialMode: 'edit-current' | 'create-new';
  teas: TeaProfile[];
  activeTeaId: string;
  onClose: () => void;
  onSaveTea: (tea: TeaProfile, selectAfterSave?: boolean) => void;
  onCreateTea: (tea: TeaProfile) => void;
  onDeleteTea: (teaId: string) => void;
  onResetBuiltInTea: (teaId: string) => void;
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

export function TeaManagerModal({
  isOpen,
  initialMode,
  teas,
  activeTeaId,
  onClose,
  onSaveTea,
  onCreateTea,
  onDeleteTea,
  onResetBuiltInTea,
}: TeaManagerModalProps) {
  const [isCreating, setIsCreating] = useState(initialMode === 'create-new');
  const [selectedTeaId, setSelectedTeaId] = useState<string>(activeTeaId);
  const [draft, setDraft] = useState<TeaProfile>(() => {
    if (initialMode === 'create-new') return makeDraftNewTea();
    const found = teas.find((t) => t.id === activeTeaId) ?? teas[0];
    return { ...found, steeps: [...found.steeps] };
  });
  const [nameError, setNameError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  // Re-initialize draft when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setNameError('');
    setSavedNotice('');
    if (initialMode === 'create-new') {
      setIsCreating(true);
      setDraft(makeDraftNewTea());
    } else {
      setIsCreating(false);
      setSelectedTeaId(activeTeaId);
      const found = teas.find((t) => t.id === activeTeaId) ?? teas[0];
      if (found) {
        setDraft({ ...found, steeps: [...found.steeps] });
      }
    }
  }, [isOpen, initialMode, activeTeaId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Close on Escape and lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const builtInTeas = teas.filter((t) => t.isBuiltIn);
  const customTeas = teas.filter((t) => !t.isBuiltIn);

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
    // Built-in teas preserve steeps 1-5; custom teas preserve at least 1 steep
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

  const handleSubmitSave = (applyAndClose: boolean) => {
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

    if (isCreating) {
      onCreateTea(cleanTea);
      setIsCreating(false);
      setSelectedTeaId(cleanTea.id);
      setDraft(cleanTea);
      setSavedNotice('已新增自訂茶種並套用');
      if (applyAndClose) onClose();
    } else {
      onSaveTea(cleanTea, applyAndClose);
      setSavedNotice('已儲存變更');
      if (applyAndClose) onClose();
    }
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tea-manager-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#171D1A] shadow-2xl shadow-black/60">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4 sm:px-6">
          <div>
            <h2 id="tea-manager-title" className="text-base sm:text-lg font-semibold text-[#F2F5F3]">
              茶種與各泡秒數管理
            </h2>
            <p className="mt-0.5 text-xs text-[#8E9F95]">
              新增自訂茶種、編輯秒數，或替內建茶種擴充第六泡以後的系統建議秒數
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#1E2622] text-[#B7C6BD] transition-colors hover:bg-[#27332C] hover:text-[#F2F5F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body: 2-pane responsive layout */}
        <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
          {/* Left Directory */}
          <aside className="border-b border-white/[0.08] bg-[#131816] p-4 md:w-64 md:shrink-0 md:border-b-0 md:border-r md:overflow-y-auto">
            <button
              type="button"
              onClick={handleStartCreateNew}
              className={`inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer ${
                isCreating
                  ? 'bg-[#4D9A72] text-[#0B130F]'
                  : 'border border-[#4D9A72]/45 bg-[#1D2D25] text-[#D9EFE2] hover:bg-[#253A30]'
              }`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>新增自訂茶種</span>
            </button>

            {/* Built-in teas list */}
            <div className="mt-5">
              <div className="px-2 text-xs font-medium text-[#7C8E83]">內建茶種</div>
              <div className="mt-2 flex gap-1.5 overflow-x-auto md:flex-col md:overflow-visible">
                {builtInTeas.map((tea) => {
                  const active = !isCreating && selectedTeaId === tea.id;
                  return (
                    <button
                      key={tea.id}
                      type="button"
                      onClick={() => handleSelectSidebarTea(tea)}
                      className={`flex min-h-[42px] shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer ${
                        active
                          ? 'bg-[#4D9A72]/20 text-[#F2F5F3] border border-[#4D9A72]/45'
                          : 'border border-transparent text-[#B9C8BF] hover:bg-white/[0.04] hover:text-[#F2F5F3]'
                      }`}
                    >
                      <span className="font-medium truncate">{tea.name}</span>
                      <span className="text-xs font-mono tabular-nums text-[#84978C] shrink-0">
                        {tea.steeps.length} 泡
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom teas list */}
            <div className="mt-5">
              <div className="px-2 text-xs font-medium text-[#7C8E83]">
                自訂茶種（{customTeas.length}）
              </div>
              {customTeas.length === 0 ? (
                <p className="mt-2 px-2 text-xs text-[#6E8075]">
                  尚未建立自訂茶種，可點擊上方按鈕新增。
                </p>
              ) : (
                <div className="mt-2 flex gap-1.5 overflow-x-auto md:flex-col md:overflow-visible">
                  {customTeas.map((tea) => {
                    const active = !isCreating && selectedTeaId === tea.id;
                    return (
                      <button
                        key={tea.id}
                        type="button"
                        onClick={() => handleSelectSidebarTea(tea)}
                        className={`flex min-h-[42px] shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer ${
                          active
                            ? 'bg-[#4D9A72]/20 text-[#F2F5F3] border border-[#4D9A72]/45'
                            : 'border border-transparent text-[#B9C8BF] hover:bg-white/[0.04] hover:text-[#F2F5F3]'
                        }`}
                      >
                        <span className="font-medium truncate">{tea.name}</span>
                        <span className="text-xs font-mono tabular-nums text-[#84978C] shrink-0">
                          {tea.steeps.length} 泡
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>

          {/* Right Editor Pane */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6">
            {/* Tea Metadata Fields */}
            {draft.isBuiltIn ? (
              <div className="border-b border-white/[0.08] pb-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-[#F2F5F3]">{draft.name}</h3>
                    <p className="mt-1 text-xs text-[#92A399]">
                      內建茶種 · {draft.temp} · 茶水比 {draft.ratio} · {draft.note}
                    </p>
                  </div>

                  {isBuiltInModified && (
                    <button
                      type="button"
                      onClick={handleResetBuiltIn}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#1E2622] px-3 py-1.5 text-xs font-medium text-[#C8D8CE] whitespace-nowrap shrink-0 transition-colors hover:bg-[#27332C] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>還原五泡預設</span>
                    </button>
                  )}
                </div>

                {draft.extendedGuidance && (
                  <div className="mt-3.5 flex items-start gap-2 rounded-xl border border-[#4D9A72]/25 bg-[#1B2721] px-3.5 py-2.5 text-xs leading-relaxed text-[#C5DDD0]">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7BCAA0]" aria-hidden="true" />
                    <span>{draft.extendedGuidance}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3.5 border-b border-white/[0.08] pb-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-[#F2F5F3]">
                    {isCreating ? '建立自訂茶種' : '編輯自訂茶種'}
                  </h3>
                  {!isCreating && (
                    <button
                      type="button"
                      onClick={handleDeleteCurrentCustom}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#E5938A] hover:bg-white/[0.05] whitespace-nowrap cursor-pointer"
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
                      className="block text-xs font-medium text-[#A4B5AB]"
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
                      className="mt-1.5 h-11 w-full rounded-xl border border-white/[0.12] bg-[#111513] px-3.5 text-sm text-[#F2F5F3] placeholder:text-[#6B7D72] focus:border-[#4D9A72] focus:outline-none"
                    />
                    {nameError && (
                      <p className="mt-1 text-xs text-[#E5938A]">{nameError}</p>
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="custom-tea-temp"
                      className="block text-xs font-medium text-[#A4B5AB]"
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
                      className="mt-1.5 h-11 w-full rounded-xl border border-white/[0.12] bg-[#111513] px-3 text-sm text-[#F2F5F3] placeholder:text-[#6B7D72] focus:border-[#4D9A72] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="custom-tea-ratio"
                      className="block text-xs font-medium text-[#A4B5AB]"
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
                      className="mt-1.5 h-11 w-full rounded-xl border border-white/[0.12] bg-[#111513] px-3 text-sm text-[#F2F5F3] placeholder:text-[#6B7D72] focus:border-[#4D9A72] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="custom-tea-note"
                    className="block text-xs font-medium text-[#A4B5AB]"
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
                    className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.12] bg-[#111513] px-3.5 text-sm text-[#F2F5F3] placeholder:text-[#6B7D72] focus:border-[#4D9A72] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Steep Durations List inside Modal */}
            <div className="mt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-sm font-semibold text-[#F2F5F3]">
                  各泡秒數設定（共 {draft.steeps.length} 泡）
                </h4>
                <span className="text-xs text-[#899B91] tabular-nums">
                  支援 {MIN_STEEP_SECONDS} – {MAX_STEEP_SECONDS} 秒 · 最多 {MAX_STEEP_COUNT} 泡
                </span>
              </div>

              <div className="mt-3 divide-y divide-white/[0.08] border-t border-b border-white/[0.08]">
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
                        <span className="text-sm font-semibold text-[#F2F5F3]">
                          {getSteepLabel(idx)}
                        </span>
                        <span className="text-xs text-[#7E9085] tabular-nums">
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
                          aria-label={`${getSteepLabel(idx)}減少 5 秒`}
                          onClick={() => handleUpdateSteepSec(idx, seconds - 5)}
                          className="inline-flex h-10 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1E2622] text-[#B9C8BF] transition-colors hover:bg-[#27332D] hover:text-[#F2F5F3] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        <div className="relative flex items-center">
                          <input
                            type="number"
                            min={MIN_STEEP_SECONDS}
                            max={MAX_STEEP_SECONDS}
                            value={seconds}
                            aria-label={`${getSteepLabel(idx)}秒數輸入`}
                            onChange={(e) => {
                              const parsed = parseInt(e.target.value, 10);
                              handleUpdateSteepSec(idx, Number.isNaN(parsed) ? 0 : parsed);
                            }}
                            className="h-10 w-[68px] rounded-lg border border-white/[0.1] bg-[#111513] px-2 pr-6 text-right font-mono text-sm font-medium tabular-nums text-[#F2F5F3] focus:border-[#4D9A72] focus:outline-none"
                          />
                          <span className="pointer-events-none absolute right-2 text-xs text-[#7E9085]">
                            秒
                          </span>
                        </div>

                        <button
                          type="button"
                          aria-label={`${getSteepLabel(idx)}增加 5 秒`}
                          onClick={() => handleUpdateSteepSec(idx, seconds + 5)}
                          className="inline-flex h-10 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1E2622] text-[#B9C8BF] transition-colors hover:bg-[#27332D] hover:text-[#F2F5F3] cursor-pointer"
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
                          className="inline-flex h-10 w-9 items-center justify-center rounded-lg text-[#7D8F84] transition-colors hover:bg-white/[0.06] hover:text-[#E5938A] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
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
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#4D9A72]/45 bg-[#1B2721]/60 px-4 py-2.5 text-xs font-semibold text-[#D4ECDF] transition-colors hover:bg-[#22342B] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer"
                >
                  <Plus className="h-4 w-4 text-[#7BCAA0]" aria-hidden="true" />
                  <span>
                    {canAddMore
                      ? draft.isBuiltIn && nextSteepIndex >= 5
                        ? `新增${getSteepLabel(nextSteepIndex)}（帶入系統建議 ${nextRecommendedSeconds} 秒）`
                        : `新增${getSteepLabel(nextSteepIndex)}（預設 ${nextRecommendedSeconds} 秒）`
                      : `已達上限（最多 ${MAX_STEEP_COUNT} 泡）`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#131816] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2 text-xs text-[#7BCAA0] min-h-[20px]">
            {savedNotice && (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{savedNotice}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-white/[0.1] bg-transparent px-4 py-2 text-xs font-medium text-[#A4B5AB] whitespace-nowrap transition-colors hover:bg-white/[0.05] hover:text-[#F2F5F3] cursor-pointer"
            >
              取消
            </button>

            {!isCreating && (
              <button
                type="button"
                onClick={() => handleSubmitSave(false)}
                className="min-h-[44px] rounded-xl border border-white/[0.12] bg-[#1E2622] px-4 py-2 text-xs font-semibold text-[#E4EBE7] whitespace-nowrap transition-colors hover:bg-[#28342E] cursor-pointer"
              >
                儲存設定
              </button>
            )}

            <button
              type="button"
              onClick={() => handleSubmitSave(true)}
              className="min-h-[44px] rounded-xl bg-[#4D9A72] px-5 py-2 text-xs font-semibold text-[#0B130F] whitespace-nowrap transition-colors hover:bg-[#5CAE83] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9A72] cursor-pointer"
            >
              {isCreating ? '建立並開始使用' : '儲存並套用計時'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
