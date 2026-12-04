export interface TeaProfile {
  id: string;
  name: string;
  isBuiltIn: boolean;
  temp: string;
  ratio: string;
  note: string;
  steeps: number[];
  /** System-researched recommended steeping seconds for steeps 6, 7, 8, 9, 10 */
  recommendedExtended?: number[];
  extendedGuidance?: string;
}

export const MIN_STEEP_SECONDS = 0;
export const MAX_STEEP_SECONDS = 300;
export const MAX_STEEP_COUNT = 12;

const CHINESE_NUMERALS = [
  '一',
  '二',
  '三',
  '四',
  '五',
  '六',
  '七',
  '八',
  '九',
  '十',
  '十一',
  '十二',
];

export const STEEP_SUBTITLES = [
  '溫潤醒茶 · 初綻清香',
  '茶韻初開 · 滋味飽滿',
  '醇厚回甘 · 黃金茶湯',
  '甘甜延展 · 層次分明',
  '尾韻悠長 · 餘香繞舌',
  '中後段續航 · 拉長悶泡',
  '茶韻沉穩 · 甘甜尾水',
  '沸水催香 · 柔順回甘',
  '深層釋放 · 餘韻綿長',
  '十泡尾水 · 溫潤收尾',
] as const;

export function getSteepLabel(index: number): string {
  if (index >= 0 && index < CHINESE_NUMERALS.length) {
    return `第${CHINESE_NUMERALS[index]}泡`;
  }
  return `第 ${index + 1} 泡`;
}

export function getSteepSubtitle(index: number): string {
  return STEEP_SUBTITLES[index] ?? '細品尾水 · 餘韻悠長';
}

export function clampSeconds(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(MIN_STEEP_SECONDS, Math.min(MAX_STEEP_SECONDS, Math.round(value)));
}

export const BUILT_IN_TEAS: TeaProfile[] = [
  {
    id: 'high-mountain-oolong',
    name: '高山烏龍',
    isBuiltIn: true,
    temp: '95°C',
    ratio: '1 : 18',
    note: '花果清香顯著，首泡舒展球狀茶葉，二泡略減後逐泡遞增。',
    steeps: [50, 40, 50, 65, 85],
    recommendedExtended: [105, 135, 180, 225, 300],
    extendedGuidance:
      '系統建議：高山烏龍第六泡起花香轉清甜，宜維持沸水並逐泡拉長（第 6–10 泡建議 105 / 135 / 180 / 225 / 300 秒）。',
  },
  {
    id: 'dongding-oolong',
    name: '凍頂烏龍',
    isBuiltIn: true,
    temp: '95°C',
    ratio: '1 : 16',
    note: '中火焙韻溫潤，喉韻甘醇，適合節奏平穩的遞進沖泡。',
    steeps: [45, 35, 45, 60, 80],
    recommendedExtended: [100, 130, 180, 220, 270],
    extendedGuidance:
      '系統建議：凍頂烏龍焙火耐泡，第六泡起甘醇底韻漸顯（第 6–10 泡建議 100 / 130 / 180 / 220 / 270 秒）。',
  },
  {
    id: 'oriental-beauty',
    name: '東方美人',
    isBuiltIn: true,
    temp: '85°C',
    ratio: '1 : 20',
    note: '水溫宜略降以保熟果蜜香，避免高溫久悶導致苦澀。',
    steeps: [60, 45, 55, 70, 90],
    recommendedExtended: [110, 135, 165, 200, 240],
    extendedGuidance:
      '系統建議：東方美人葉質細嫩，第六泡起蜜香轉柔甜，可略提水溫並平穩遞增（第 6–10 泡建議 110 / 135 / 165 / 200 / 240 秒）。',
  },
  {
    id: 'tieguanyin',
    name: '鐵觀音',
    isBuiltIn: true,
    temp: '98°C',
    ratio: '1 : 15',
    note: '沸水高沖激發蘭花觀音韻，前兩泡出湯明快。',
    steeps: [40, 35, 45, 60, 75],
    recommendedExtended: [90, 120, 160, 210, 260],
    extendedGuidance:
      '系統建議：鐵觀音重焙耐泡，第六泡後音韻與水甜感愈發扎實（第 6–10 泡建議 90 / 120 / 160 / 210 / 260 秒）。',
  },
  {
    id: 'raw-puerh',
    name: '生普洱',
    isBuiltIn: true,
    temp: '98°C',
    ratio: '1 : 15',
    note: '茶質濃厚浸出快，前幾泡宜快進快出，後段逐漸拉長。',
    steeps: [15, 20, 30, 45, 60],
    recommendedExtended: [75, 100, 130, 165, 210],
    extendedGuidance:
      '系統建議：生普洱續航力極佳，第六泡起苦澀退去、回甘生津明顯（第 6–10 泡建議 75 / 100 / 130 / 165 / 210 秒）。',
  },
];

export function cloneBuiltInTeas(): TeaProfile[] {
  return BUILT_IN_TEAS.map((tea) => ({
    ...tea,
    steeps: [...tea.steeps],
    recommendedExtended: tea.recommendedExtended ? [...tea.recommendedExtended] : undefined,
  }));
}

export function getRecommendedNextSteepSeconds(tea: TeaProfile, nextIndex: number): number {
  if (tea.isBuiltIn && tea.recommendedExtended && nextIndex >= 5) {
    const extIdx = nextIndex - 5;
    if (extIdx < tea.recommendedExtended.length) {
      return tea.recommendedExtended[extIdx];
    }
    const last = tea.steeps[tea.steeps.length - 1] ?? 180;
    return clampSeconds(last + 30);
  }

  const last = tea.steeps[tea.steeps.length - 1] ?? 45;
  return clampSeconds(last + 15);
}

export function formatSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatSecondsReadable(totalSeconds: number): string {
  const clamped = Math.max(0, Math.round(totalSeconds));
  if (clamped < 60) return `${clamped} 秒`;
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return secs === 0 ? `${mins} 分` : `${mins} 分 ${secs} 秒`;
}
