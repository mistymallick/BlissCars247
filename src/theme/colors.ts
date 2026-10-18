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

  // Status tones: dark ink for text and fills, a light step of the same hue
  // for pill backgrounds and meter tracks.
  successInk: '#1D7A35',
  successSoft: '#E6F4EA',
  warningInk: '#8A5300',
  warning: '#D98A00',
  warningSoft: '#FFF3DC',
  errorInk: '#B4232F',
  errorSoft: '#FCE9EB',
  secondarySoft: '#E7ECF5',
  // Secondary text on a secondary (navy) background.
  onSecondaryMuted: '#C9D3E6',
  // Dims the screen behind a bottom sheet.
  backdrop: 'rgba(0, 0, 0, 0.35)',
} as const;

export type ColorName = keyof typeof colors;
