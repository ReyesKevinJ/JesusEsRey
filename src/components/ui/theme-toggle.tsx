"use client";

import { useTheme } from "@/components/theme-provider";

const options = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Oscuro" },
  { value: "system", label: "Sistema" },
] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <label className="inline-flex items-center gap-2 text-sm text-muted">
      <span className="sr-only">Tema de color</span>
      <select
        aria-label="Tema de color"
        className="rounded-md border border-border bg-surface px-2 py-1.5 text-foreground"
        value={theme}
        onChange={(e) => setTheme(e.target.value as "light" | "dark" | "system")}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
