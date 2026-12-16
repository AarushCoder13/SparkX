export const COLORS = {
  background: '#9B2626',
  surface: '#5E1E1E',
  textPrimary: '#FFFFFF',
  textSecondary: '#FACC15',
  textMuted: '#FDE68A',

  // Header & Navigation
  headerBlue: '#5C1C1C',
  headerTitle: '#FACC15',
  navTrack: '#421010',
  navActivePill: '#FACC15',
  navText: '#FFFFFF',
  navActiveText: '#1A0A0A',

  // Check Screen
  inputBorder: '#7D2929',
  primaryTealButton: '#5C1C1C',
  primaryTealButtonPressed: '#451212',
  tooltipPeach: '#FACC15',
  meterStops: ['#3AF500', '#BBF016', '#F6DF28', '#EB7A22', '#C90D0D'] as const,
  meterArrow: '#FACC15',

  // Rewrite Screen
  rewriteContainer: '#7D2222',
  rewriteCard: '#5C1C1C',
  rewriteCardBorder: '#7D2929',

  // Support Screen
  robotBlue: '#FACC15',
  speechBorder: '#7D2929',
  speechShadow: '#421010',
  breathingPill: '#5C1C1C',
  trustedPill: '#5C1C1C',
  supportYellowCard: '#5C1C1C',

  // Learn Screen
  learnOuterCard: '#7D2222',
  learnInnerCard: '#5C1C1C',
  learnOptionOuter: '#421010',
  learnOptionInner: '#5C1C1C',
  learnCorrect: '#16A34A',
  learnCorrectBg: '#14532D',
  learnWrong: '#DC2626',
  learnWrongBg: '#7F1D1D',

  // Footer & Status
  footerBlue: '#5C1C1C',
  footerText: '#FACC15',
  offlineBg: '#FEF3C7',
  offlineText: '#92400E',
  errorBg: '#450A0A',
  errorText: '#FCA5A5',
  safeGreen: '#4ADE80',
  cautionAmber: '#FACC15',
  highRiskRed: '#F87171',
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
