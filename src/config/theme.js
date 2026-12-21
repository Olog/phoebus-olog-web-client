import { createTheme } from "@mui/material";

export let theme = createTheme({});

// Compose ESS Colors
theme = createTheme(theme, {
  palette: {
    ologCyan: theme.palette.augmentColor({
      color: {
        main: "#0099dc"
      },
      name: "ologCyan"
    }),
    ologBlack: theme.palette.augmentColor({
      color: {
        main: "#000000"
      },
      name: "ologBlack"
    }),
    ologWhite: theme.palette.augmentColor({
      color: {
        main: "#ffffff"
      },
      name: "ologWhite"
    }),
    ologPurple: theme.palette.augmentColor({
      color: {
        main: "#821482"
      },
      name: "ologPurple"
    }),
    ologOrange: theme.palette.augmentColor({
      color: {
        main: "#ff7d00"
      },
      name: "ologOrange"
    }),
    ologForest: theme.palette.augmentColor({
      color: {
        main: "#006646"
      },
      name: "ologForest"
    }),
    ologGrass: theme.palette.augmentColor({
      color: {
        main: "#99be00"
      },
      name: "ologGrass"
    }),
    ologNavy: theme.palette.augmentColor({
      color: {
        main: "#003366"
      },
      name: "ologNavy"
    }),
    neutral: {
      divider: "#E2E8EE",
      border: "#dedede",
      surface: "#f2f5f7",
      badge: "#dfdfdf",
      mutedText: "#5F6368",
      selected: "#0099dc24"
    },
    entryPill: {
      logbook: { fill: "#F3E8F7", text: "#6A1B8A", border: "#C9A0DC" },
      tag: { fill: "#FDEFE0", text: "#8A4208", border: "#E9AE78" },
      type: { fill: "#ECEEF0", text: "#2B333B", border: "#B4BCC4" }
    }
  }
});

// // Compose remaining overrides
theme = createTheme(theme, {
  palette: {
    primary: theme.palette.augmentColor({
      color: {
        main: theme.palette.ologCyan.main
      },
      name: "primary"
    }),
    secondary: theme.palette.augmentColor({
      color: {
        main: theme.palette.grey[700]
      },
      name: "secondary"
    }),
    status: {
      ok: theme.palette.success.main,
      progress: theme.palette.warning.light,
      fail: theme.palette.error.main
    }
  },
  components: {
    MuiLink: {
      styleOverrides: {
        root: {
          textDecoration: "none",
          ":hover": {
            textDecoration: "underline"
          }
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontSize: "0.8rem"
        }
      }
    }
  }
});
