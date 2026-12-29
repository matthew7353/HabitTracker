import type { TaskInput } from './store';

/** Kolory kart: biały tekst ma na każdym z nich kontrast co najmniej 4,5:1. */
export const taskColors = [
  { value: '#6d4de0', name: 'fioletowy' },
  { value: '#2563eb', name: 'niebieski' },
  { value: '#0f766e', name: 'morski' },
  { value: '#15803d', name: 'zielony' },
  { value: '#a16207', name: 'żółty' },
  { value: '#c2410c', name: 'pomarańczowy' },
  { value: '#b91c1c', name: 'czerwony' },
  { value: '#be185d', name: 'różowy' },
] as const;

export const sampleTasks: TaskInput[] = [
  { icon: '🛏️', name: 'Pościelić łóżko', points: 1, dailyLimit: 1, color: '#6d4de0' },
  { icon: '🪥', name: 'Umyć zęby', points: 1, dailyLimit: 2, color: '#0f766e' },
  { icon: '💧', name: 'Wypić 2 l wody', points: 1, dailyLimit: 1, color: '#2563eb' },
  { icon: '🚶', name: 'Spacer', points: 2, dailyLimit: 2, color: '#15803d' },
  { icon: '📖', name: 'Czytanie 20 min', points: 2, dailyLimit: 3, color: '#a16207' },
  { icon: '🧹', name: 'Sprzątanie 15 min', points: 3, dailyLimit: 2, color: '#be185d' },
  { icon: '🏋️', name: 'Trening', points: 6, dailyLimit: 1, color: '#c2410c' },
];
