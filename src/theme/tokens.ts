export const COLORS = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  textPrimary: '#111827',
  textSecondary: '#185966',
  textMuted: '#475569',

  // Header & Navigation
  headerBlue: '#78A4D6',
  headerTitle: '#18426D',
  navTrack: '#DCECF2',
  navActivePill: '#C2DCFE',
  navText: '#144D59',
  navActiveText: '#0E343D',

  // Check Screen
  inputBorder: '#1E1E1E',
  primaryTealButton: '#185A67',
  primaryTealButtonPressed: '#124650',
  tooltipPeach: '#F6BD78',
  meterStops: ['#3AF500', '#BBF016', '#F6DF28', '#EB7A22', '#C90D0D'] as const,
  meterArrow: '#4A4A4A',

  // Rewrite Screen
  rewriteContainer: '#98D4D6',
  rewriteCard: '#A7DFBF',
  rewriteCardBorder: '#8BC9A7',

  // Support Screen
  robotBlue: '#1B5698',
  speechBorder: '#222222',
  speechShadow: '#C2C7CE',
  breathingPill: '#96D3D5',
  trustedPill: '#A3DABF',
  supportYellowCard: '#F7EAB8',

  // Learn Screen
  learnOuterCard: '#CBE6E7',
  learnInnerCard: '#7CA7AB',
  learnOptionOuter: '#7CA7AB',
  learnOptionInner: '#C5E3E4',
  learnCorrect: '#2E8B57',
  learnCorrectBg: '#D4F5E2',
  learnWrong: '#C93B3B',
  learnWrongBg: '#FDE2E2',

  // Footer & Status
  footerBlue: '#6E9FE2',
  footerText: '#FFFFFF',
  offlineBg: '#FEF3C7',
  offlineText: '#92400E',
  errorBg: '#FEE2E2',
  errorText: '#991B1B',
  safeGreen: '#15803D',
  cautionAmber: '#B45309',
  highRiskRed: '#B91C1C',
} as const;

export const RADII = {
  headerBottom: 28,
  navPill: 999,
  cardLarge: 28,
  cardMedium: 20,
  cardSmall: 14,
  buttonPill: 999,
} as const;

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
} as const;
