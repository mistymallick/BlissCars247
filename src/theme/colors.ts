// Brand palette from https://www.blisscars247.com (theme stylesheet variables).
export const colors = {
  primary: '#B4292C',
  secondary: '#0A2D6F',
  text: '#2D2D2D',
  textMuted: '#74787C',
  background: '#FFFFFF',
  surface: '#F7F7F7',
  border: '#F2F2F2',
  borderStrong: '#E7E7E7',
  success: '#28A745',
  error: '#DC3545',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export type ColorName = keyof typeof colors;
