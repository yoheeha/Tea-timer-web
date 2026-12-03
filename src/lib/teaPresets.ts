export interface TeaPreset {
  id: string;
  name: string;
  temp: string;
  ratio: string;
  note: string;
  steeps: [number, number, number, number, number];
}

export const MIN_STEEP_SECONDS = 0;
export const MAX_STEEP_SECONDS = 150;

export const STEEP_LABELS = [
  '第一泡',
  '第二泡',
  '第三泡',
  '第四泡',
  '第五泡',
] as const;

export const STEEP_SUBTITLES = [
  '溫潤醒茶 · 初綻清香',
  '茶韻初開 · 滋味飽滿',
  '醇厚回甘 · 黃金茶湯',
  '甘甜延展 · 層次分明',
  '尾韻悠長 · 餘香繞舌',
] as const;

export const TEA_PRESETS: TeaPreset[] = [
  {
    id: 'high-mountain-oolong',
    name: '高山烏龍',
    temp: '95°C',
    ratio: '1 : 18',
    note: '花果清香顯著，首泡舒展球狀茶葉，二泡略減後逐泡遞增。',
    steeps: [50, 40, 50, 65, 85],
  },
  {
    id: 'dongding-oolong',
    name: '凍頂烏龍',
    temp: '95°C',
    ratio: '1 : 16',
    note: '中火焙韻溫潤，喉韻甘醇，適合節奏平穩的五泡遞進。',
    steeps: [45, 35, 45, 60, 80],
  },
  {
    id: 'oriental-beauty',
    name: '東方美人',
    temp: '85°C',
    ratio: '1 : 20',
    note: '水溫宜略降以保熟果蜜香，避免高溫久悶導致苦澀。',
    steeps: [60, 45, 55, 70, 90],
  },
  {
    id: 'tieguanyin',
    name: '鐵觀音',
    temp: '98°C',
    ratio: '1 : 15',
    note: '沸水高沖激發蘭花觀音韻，前兩泡出湯明快。',
    steeps: [40, 35, 45, 60, 75],
  },
  {
    id: 'raw-puerh',
    name: '生普洱',
    temp: '98°C',
    ratio: '1 : 15',
    note: '茶質濃厚浸出快，前幾泡宜快進快出，後段逐漸拉長。',
    steeps: [15, 20, 30, 45, 60],
  },
];

export function formatSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
