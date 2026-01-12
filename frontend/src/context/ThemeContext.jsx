
import React, { createContext, useEffect, useMemo, useState } from "react";
import { LS_KEYS } from "../utils/constants";
import { applyTheme, getLS, setLS } from "../utils/helpers";

export const ThemeContext = createContext(null);

// All theme variables with proper naming
const DEFAULT_THEME = {
  // === Background Colors ===
  "Background Dark": "#0a0a0f",
  "Background Darker": "#050508",
  "Background Purple": "#1a0a25",
  "Background Card": "#120c1c",

  // === Accent Colors ===
  "Accent Red": "#dc2743",
  "Accent Pink": "#c234a5",
  "Accent Purple": "#9b59b6",
  "Accent Cyan": "#00d9ff",
  "Accent Gold": "#ffd700",

  // === Text Colors ===
  "Text Primary": "#ffffff",
  "Text Secondary": "#e8e0ed",
  "Text Muted": "#9a8fa6",
  "Text Dim": "#6b5f78",

  // === Border Colors ===
  "Border Soft": "#292133",
  "Border Glow": "#dc2743",

  // === Gradient Colors ===
  "Gradient Start": "#dc2743",
  "Gradient Middle": "#c234a5",
  "Gradient End": "#9b59b6",

  // === Title Colors ===
  "Title THE": "#ff4d6d",
  "Title COMPUTING": "#c77dff",
  "Title SOCIETY": "#00d9ff",

  // === Special Colors ===
  "Sidebar Active": "#dc2743",
  "Button Primary Start": "#dc2743",
  "Button Primary End": "#c234a5",
  "Card Glow": "#c234a5",

  // === Glass Effect ===
  "Glass Background": "#140c1e",
  "Glass Border": "#ffffff19",
};

// Map friendly names to CSS variable names
const THEME_VAR_MAP = {
  "Background Dark": "--bg-dark",
  "Background Darker": "--bg-darker",
  "Background Purple": "--bg-purple",
  "Background Card": "--card-bg",
  "Accent Red": "--accent-red",
  "Accent Pink": "--accent-pink",
  "Accent Purple": "--accent-purple",
  "Accent Cyan": "--accent-cyan",
  "Accent Gold": "--accent-gold",
  "Text Primary": "--text-main",
  "Text Secondary": "--text-secondary",
  "Text Muted": "--text-muted",
  "Text Dim": "--text-dim",
  "Border Soft": "--border-soft",
  "Border Glow": "--border-glow",
  "Gradient Start": "--grad-a",
  "Gradient Middle": "--grad-b",
  "Gradient End": "--grad-c",
  "Title THE": "--title-the",
  "Title COMPUTING": "--title-computing",
  "Title SOCIETY": "--title-society",
  "Sidebar Active": "--sidebar-active",
  "Button Primary Start": "--btn-start",
  "Button Primary End": "--btn-end",
  "Card Glow": "--card-glow",
  "Glass Background": "--glass-bg-color",
  "Glass Border": "--glass-border-color",
};

// Convert friendly names to CSS vars and apply
function applyFriendlyTheme(theme) {
  const cssVars = {};
  Object.entries(theme).forEach(([friendlyName, value]) => {
    const cssVar = THEME_VAR_MAP[friendlyName];
    if (cssVar) {
      cssVars[cssVar] = value;
    }
  });
  applyTheme(cssVars);
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(DEFAULT_THEME);

  useEffect(() => {
    const saved = getLS(LS_KEYS.THEME, null);
    const t = saved || DEFAULT_THEME;
    setTheme(t);
    applyFriendlyTheme(t);
  }, []);

  const value = useMemo(() => ({
    theme,
    setTheme: (t) => {
      setTheme(t);
      setLS(LS_KEYS.THEME, t);
      applyFriendlyTheme(t);
    },
    reset: () => {
      setTheme(DEFAULT_THEME);
      setLS(LS_KEYS.THEME, DEFAULT_THEME);
      applyFriendlyTheme(DEFAULT_THEME);
    },
  }), [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
