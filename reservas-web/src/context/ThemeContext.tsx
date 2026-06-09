import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

export interface ThemeColors {
  bg: string;
  bgCard: string;
  bgInput: string;
  sidebarBg: string;
  border: string;
  borderHover: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
}

const dark: ThemeColors = {
  bg: "#09090b",
  bgCard: "rgba(23, 23, 23, 0.6)",
  bgInput: "#111111",
  sidebarBg: "#111111",
  border: "rgba(255, 255, 255, 0.08)",
  borderHover: "rgba(255, 255, 255, 0.12)",
  text: "#ffffff",
  textSecondary: "#e4e4e7",
  textMuted: "#a1a1aa",
  textInverse: "#09090b",
};

const light: ThemeColors = {
  bg: "#f5f5f5",
  bgCard: "rgba(255, 255, 255, 0.7)",
  bgInput: "rgba(255, 255, 255, 0.85)",
  sidebarBg: "rgba(255, 255, 255, 0.6)",
  border: "rgba(0, 0, 0, 0.08)",
  borderHover: "rgba(0, 0, 0, 0.15)",
  text: "#18181b",
  textSecondary: "#3f3f46",
  textMuted: "#71717a",
  textInverse: "#ffffff",
};

interface ThemeContextType {
  theme: "dark" | "light";
  toggle: () => void;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("theme");
    return saved === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggle = useCallback(() => setTheme(t => t === "dark" ? "light" : "dark"), []);

  const colors = theme === "dark" ? dark : light;

  return (
    <ThemeContext.Provider value={{ theme, toggle, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
