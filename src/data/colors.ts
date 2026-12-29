export type Rgb = [red: number, green: number, blue: number];

/** Gotowe kolory do szybkiego wyboru. */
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

export function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function rgbToHex(rgb: Rgb): string {
  return `#${rgb.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

/** Kontrast koloru z bielą według WCAG, od 1 do 21. */
export function contrastWithWhite(hex: string): number {
  const [red, green, blue] = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 1.05 / (0.2126 * red + 0.7152 * green + 0.0722 * blue + 0.05);
}

/** Biały tekst, a na jasnych kolorach czarny. Kontrast zawsze wynosi co najmniej 4,5:1. */
export function textColorOn(hex: string): string {
  return contrastWithWhite(hex) >= 4.5 ? '#ffffff' : '#000000';
}
