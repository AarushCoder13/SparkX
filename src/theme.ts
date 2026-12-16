/**
 * Single source of truth for the NEXUS palette and shared layout values.
 * These colours come from the locked reference design and must not be
 * replaced or extended with a new palette.
 */
export const COLORS = {
  blue: "#78A8D6",
  darkBlue: "#174D78",
  lightBlue: "#D7E9EF",
  selectedBlue: "#C4E0F8",
  teal: "#96D1D0",
  darkTeal: "#7EADAE",
  green: "#9ED8C3",
  paleGreen: "#C9E9E4",
  yellow: "#FAEDB9",
  white: "#FFFFFF",
  black: "#111111",

  // Accents already present in the reference implementation.
  action: "#20666D",
  footerBlue: "#679CE1",
  orange: "#F6C078",
  riskGreen: "#39F500",
  riskYellow: "#F5ED30",
  riskRed: "#CE0000",
  letterBubble: "#91C3C2",
  answerText: "#326C70",
  muted: "#777777",
  feedback: "#245E65",
  error: "#8A2B1D",
} as const;

export const LAYOUT = {
  /** Keeps the mobile composition readable on large web screens. */
  maxContentWidth: 620,
} as const;
