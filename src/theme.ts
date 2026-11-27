// Dark gym-floor theme — same palette as Ahmed's FYT web spaces.
export const COLORS = {
  bg: '#101214',
  surface: '#1c1f22',
  surface2: '#26292d',
  border: '#33373c',
  text: '#f4f4f0',
  dim: '#9a9d97',
  accent: '#c6f135',
  accentInk: '#141a05',
  accentSoft: '#343c25',
  good: '#4cc07a',
  white: '#ffffff',
} as const;

export type FontSet = {
  /** Barlow Condensed bold — big uppercase headings. */
  display: string | undefined;
  displaySemi: string | undefined;
  /** Barlow — body text. */
  body: string | undefined;
  bodySemi: string | undefined;
  bodyBold: string | undefined;
};

export const SYSTEM_FONTS: FontSet = {
  display: undefined,
  displaySemi: undefined,
  body: undefined,
  bodySemi: undefined,
  bodyBold: undefined,
};

export const BARLOW_FONTS: FontSet = {
  display: 'BarlowCondensed_700Bold',
  displaySemi: 'BarlowCondensed_600SemiBold',
  body: 'Barlow_400Regular',
  bodySemi: 'Barlow_500Medium',
  bodyBold: 'Barlow_700Bold',
};
