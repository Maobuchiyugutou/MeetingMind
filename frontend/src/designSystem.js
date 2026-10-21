/**
 * Design System Constants
 * Centralized design tokens for consistent UI across the application.
 */

export const DESIGN_TOKENS = {
  spacing: {
    xs: 0.5,
    sm: 1,
    md: 1.5,
    lg: 2,
    xl: 3,
    xxl: 4,
  },

  borderRadius: {
    sm: 10,
    md: 16,
    lg: 20,
    xl: 28,
  },

  shadows: {
    sm: '0 8px 24px -22px rgba(14, 31, 28, 0.45)',
    md: '0 18px 40px -32px rgba(14, 31, 28, 0.42)',
    lg: '0 24px 60px -38px rgba(14, 31, 28, 0.5)',
    xl: '0 32px 80px -42px rgba(14, 31, 28, 0.58)',
  },

  shadowsDark: {
    sm: '0 8px 24px -22px rgba(0, 0, 0, 0.9)',
    md: '0 18px 40px -32px rgba(0, 0, 0, 0.95)',
    lg: '0 24px 60px -38px rgba(0, 0, 0, 1)',
    xl: '0 32px 80px -42px rgba(0, 0, 0, 1)',
  },

  transitions: {
    fast: '0.16s ease',
    normal: '0.22s ease',
    slow: '0.32s cubic-bezier(0.4, 0, 0.2, 1)',
  },
};

/**
 * Get standardized card background based on theme mode
 */
export const getCardBackground = (mode) => {
  return mode === 'dark'
    ? 'linear-gradient(180deg, #111C1A 0%, #0E1715 100%)'
    : 'linear-gradient(180deg, #FFFFFF 0%, #FCFDFD 100%)';
};

/**
 * Get highlight card background (for emphasized cards)
 */
export const getHighlightCardBackground = (mode) => {
  return mode === 'dark'
    ? 'linear-gradient(135deg, #0E2A26 0%, #0E1715 100%)'
    : 'linear-gradient(135deg, #F0FDFA 0%, #FFFFFF 100%)';
};

/**
 * Get risk/warning card background
 */
export const getRiskCardBackground = (mode) => {
  return mode === 'dark'
    ? 'linear-gradient(135deg, #2A1B0F 0%, #0E1715 100%)'
    : 'linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%)';
};

/**
 * Standard card styles
 */
export const getCardStyles = (mode, variant = 'default') => {
  const backgrounds = {
    default: getCardBackground(mode),
    highlight: getHighlightCardBackground(mode),
    risk: getRiskCardBackground(mode),
  };

  return {
    background: backgrounds[variant] || backgrounds.default,
    borderRadius: DESIGN_TOKENS.borderRadius.md,
    border: mode === 'dark' ? '1px solid #1E2C29' : '1px solid #E3E9E7',
    boxShadow: mode === 'dark'
      ? DESIGN_TOKENS.shadowsDark.md
      : DESIGN_TOKENS.shadows.md,
    transition: DESIGN_TOKENS.transitions.slow,
    '&:hover': {
      borderColor: mode === 'dark' ? 'rgba(45, 212, 191, 0.28)' : 'rgba(15, 118, 110, 0.22)',
      boxShadow: mode === 'dark'
        ? DESIGN_TOKENS.shadowsDark.lg
        : DESIGN_TOKENS.shadows.lg,
    },
  };
};

/**
 * Standard button spacing
 */
export const BUTTON_SPACING = {
  padding: '9px 18px',
  gap: 1,
};

/**
 * Standard typography variants
 */
export const TYPOGRAPHY = {
  h4: { fontWeight: 750, letterSpacing: '-0.03em' },
  h5: { fontWeight: 700, letterSpacing: '-0.025em' },
  h6: { fontWeight: 700, letterSpacing: '-0.02em' },
  subtitle1: { fontWeight: 600 },
  subtitle2: { fontWeight: 600 },
  body1: { fontWeight: 400 },
  body2: { fontWeight: 400 },
  button: { fontWeight: 700, textTransform: 'none' },
};
