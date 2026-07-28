import { useEffect, useState } from "react"
import { ThemeProviderContext, type Theme } from "@/hooks/use-theme"
import { applyAccentColor } from "@/lib/utils"
import { usePreferenceStore } from "@/stores/preference.store"
import { shallow } from "zustand/shallow"

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "vite-ui-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem(storageKey) as Theme) || defaultTheme
  )
  const { accentColor, customAccentColor } = usePreferenceStore(
    (state) => ({
      accentColor: state.accentColor,
      customAccentColor: state.customAccentColor,
    }),
    shallow
  )
  const updatePreferences = usePreferenceStore(
    (state) => state.updatePreferences,
    shallow
  )

  useEffect(() => {
    const root = window.document.documentElement

    root.classList.remove("light", "dark")

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light"

      root.classList.add(systemTheme)
      return
    }

    root.classList.add(theme)
  }, [theme])

  useEffect(() => {
    const current = usePreferenceStore.getState().theme
    if (current !== theme) updatePreferences({ theme })
  }, [theme, updatePreferences])

  useEffect(() => {
    applyAccentColor(accentColor, customAccentColor)
  }, [accentColor, customAccentColor])

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem(storageKey, theme)
      setTheme(theme)
    },
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

