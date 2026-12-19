import { createTheme } from "@mui/material/styles";

const sharedTypography = {
  fontFamily: [
    "Inter",
    "-apple-system",
    "BlinkMacSystemFont",
    '"Segoe UI"',
    "Roboto",
    "sans-serif",
  ].join(","),
  h1: {
    fontFamily: "Manrope, Inter, sans-serif",
    fontWeight: 800,
    letterSpacing: "-0.045em",
    lineHeight: 1.05,
  },
  h2: {
    fontFamily: "Manrope, Inter, sans-serif",
    fontWeight: 800,
    letterSpacing: "-0.04em",
    lineHeight: 1.08,
  },
  h3: {
    fontFamily: "Manrope, Inter, sans-serif",
    fontWeight: 750,
    letterSpacing: "-0.035em",
    lineHeight: 1.12,
  },
  h4: {
    fontFamily: "Manrope, Inter, sans-serif",
    fontWeight: 750,
    letterSpacing: "-0.03em",
    lineHeight: 1.18,
  },
  h5: {
    fontFamily: "Manrope, Inter, sans-serif",
    fontWeight: 700,
    letterSpacing: "-0.025em",
  },
  h6: {
    fontFamily: "Manrope, Inter, sans-serif",
    fontWeight: 700,
    letterSpacing: "-0.02em",
  },
  subtitle1: {
    fontWeight: 600,
    letterSpacing: "-0.01em",
  },
  subtitle2: {
    fontWeight: 600,
    letterSpacing: "-0.005em",
  },
  body1: {
    lineHeight: 1.65,
  },
  body2: {
    lineHeight: 1.6,
  },
  button: {
    fontFamily: "Manrope, Inter, sans-serif",
    textTransform: "none",
    fontWeight: 700,
    letterSpacing: "-0.01em",
  },
  overline: {
    fontFamily: "Manrope, Inter, sans-serif",
    fontWeight: 700,
    letterSpacing: "0.14em",
    lineHeight: 1.6,
  },
  caption: {
    letterSpacing: "0.005em",
  },
};

const lightColors = {
  primary: {
    main: "#0F766E",
    dark: "#115E59",
    light: "#14B8A6",
  },
  secondary: {
    main: "#B98A5E",
    dark: "#96683F",
    light: "#F4EAE0",
  },
  background: {
    default: "#F3F6F5",
    paper: "#FFFFFF",
    alt: "#F8FAF9",
  },
  text: {
    primary: "#0E1F1C",
    secondary: "#5A6B66",
  },
  divider: "#E3E9E7",
  accent: {
    urgent: "#B42318",
    info: "#0369A1",
    success: "#15803D",
    warning: "#B45309",
  },
};

const darkColors = {
  primary: {
    main: "#2DD4BF",
    dark: "#14B8A6",
    light: "#5EEAD4",
  },
  secondary: {
    main: "#D7A87D",
    dark: "#B98A5E",
    light: "#2B2018",
  },
  background: {
    default: "#070C0B",
    paper: "#0E1715",
    alt: "#111C1A",
  },
  text: {
    primary: "#E9F1EF",
    secondary: "#9CB0AA",
  },
  divider: "#1E2C29",
  accent: {
    urgent: "#F97066",
    info: "#7DD3FC",
    success: "#4ADE80",
    warning: "#FBBF24",
  },
};

const getTheme = (mode) => {
  const colors = mode === "dark" ? darkColors : lightColors;
  const isDark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: colors.primary.main,
        dark: colors.primary.dark,
        light: colors.primary.light,
        contrastText: isDark ? "#04211D" : "#FFFFFF",
      },
      secondary: {
        main: colors.secondary.main,
        dark: colors.secondary.dark,
        light: colors.secondary.light,
        contrastText: isDark ? "#24170D" : "#FFFFFF",
      },
      background: {
        default: colors.background.default,
        paper: colors.background.paper,
      },
      text: {
        primary: colors.text.primary,
        secondary: colors.text.secondary,
      },
      divider: colors.divider,
      error: {
        main: colors.accent.urgent,
      },
      warning: {
        main: colors.accent.warning,
      },
      info: {
        main: colors.accent.info,
      },
      success: {
        main: colors.accent.success,
      },
    },
    typography: sharedTypography,
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundImage: isDark
              ? "radial-gradient(1200px 600px at 82% -10%, rgba(45, 212, 191, 0.08), transparent 60%)"
              : "radial-gradient(1200px 620px at 82% -12%, rgba(15, 118, 110, 0.08), transparent 62%)",
            backgroundAttachment: "fixed",
          },
          "*": {
            scrollbarWidth: "thin",
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            boxShadow: "none",
            borderBottom: `1px solid ${colors.divider}`,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 18,
            border: `1px solid ${colors.divider}`,
            boxShadow: isDark
              ? "0 16px 40px -28px rgba(0, 0, 0, 0.9)"
              : "0 18px 40px -32px rgba(14, 31, 28, 0.35)",
            backgroundImage: isDark
              ? "linear-gradient(180deg, rgba(255,255,255,0.025) 0%, rgba(255,255,255,0) 100%)"
              : "linear-gradient(180deg, #FFFFFF 0%, #FCFDFD 100%)",
            transition: "border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease",
            "&:hover": {
              borderColor: isDark ? "rgba(45, 212, 191, 0.28)" : "rgba(15, 118, 110, 0.22)",
              boxShadow: isDark
                ? "0 22px 48px -30px rgba(0, 0, 0, 1)"
                : "0 22px 48px -32px rgba(14, 31, 28, 0.45)",
            },
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: 10,
            padding: "9px 18px",
            minHeight: 40,
            boxShadow: "none",
            transition:
              "background-color 160ms ease, border-color 160ms ease, color 160ms ease, transform 160ms ease",
          },
          contained: {
            backgroundColor: colors.primary.main,
            color: isDark ? "#04211D" : "#FFFFFF",
            "&:hover": {
              backgroundColor: isDark ? colors.primary.light : colors.primary.dark,
              boxShadow: "none",
            },
          },
          outlined: {
            borderColor: colors.divider,
            color: colors.text.primary,
            "&:hover": {
              borderColor: colors.primary.main,
              backgroundColor: isDark ? "rgba(45, 212, 191, 0.08)" : "rgba(15, 118, 110, 0.06)",
            },
          },
          text: {
            "&:hover": {
              backgroundColor: isDark ? "rgba(45, 212, 191, 0.08)" : "rgba(15, 118, 110, 0.06)",
            },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            transition: "background-color 160ms ease, color 160ms ease",
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.9rem",
            minHeight: 44,
            borderRadius: 8,
            marginRight: 4,
            color: colors.text.secondary,
            transition: "color 160ms ease, background-color 160ms ease",
            "&.Mui-selected": {
              color: colors.primary.main,
              backgroundColor: isDark ? "rgba(45, 212, 191, 0.1)" : "rgba(15, 118, 110, 0.07)",
              fontWeight: 700,
            },
            "&:hover": {
              color: colors.primary.main,
              backgroundColor: isDark ? "rgba(45, 212, 191, 0.06)" : "rgba(15, 118, 110, 0.045)",
            },
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: {
            backgroundColor: colors.primary.main,
            height: 2,
            borderRadius: 2,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontWeight: 600,
            letterSpacing: "-0.005em",
          },
          sizeSmall: {
            height: 24,
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            "& .MuiOutlinedInput-root": {
              borderRadius: 10,
              backgroundColor: isDark ? "rgba(255,255,255,0.015)" : "rgba(255,255,255,0.7)",
              transition: "background-color 160ms ease",
              "&:hover fieldset": {
                borderColor: colors.primary.main,
              },
              "&.Mui-focused fieldset": {
                borderColor: colors.primary.main,
                borderWidth: 1.5,
              },
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 20,
            border: `1px solid ${colors.divider}`,
            boxShadow: isDark
              ? "0 40px 100px -30px rgba(0, 0, 0, 0.9)"
              : "0 40px 100px -40px rgba(14, 31, 28, 0.55)",
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 14,
            border: `1px solid ${colors.divider}`,
            boxShadow: isDark
              ? "0 24px 60px -24px rgba(0, 0, 0, 0.9)"
              : "0 24px 60px -32px rgba(14, 31, 28, 0.4)",
            marginTop: 8,
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            marginLeft: 6,
            marginRight: 6,
            paddingTop: 8,
            paddingBottom: 8,
            "&:hover": {
              backgroundColor: isDark ? "rgba(45, 212, 191, 0.08)" : "rgba(15, 118, 110, 0.06)",
            },
          },
        },
      },
      MuiAccordion: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            border: `1px solid ${colors.divider}`,
            boxShadow: "none",
            backgroundImage: "none",
            "&:before": {
              display: "none",
            },
            "&.Mui-expanded": {
              margin: 0,
            },
          },
        },
      },
      MuiAccordionSummary: {
        styleOverrides: {
          root: {
            minHeight: 52,
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            height: 6,
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: isDark ? "#E9F1EF" : "#0E1F1C",
            color: isDark ? "#0E1F1C" : "#FFFFFF",
            borderRadius: 8,
            fontSize: "0.75rem",
            fontWeight: 600,
            padding: "7px 10px",
          },
          arrow: {
            color: isDark ? "#E9F1EF" : "#0E1F1C",
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
        },
      },
      MuiSnackbarContent: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
        },
      },
    },
  });
};

// Default theme (light mode)
export const theme = getTheme("light");
export { getTheme };
