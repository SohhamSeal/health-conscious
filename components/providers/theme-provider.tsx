'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

type Theme = 'morning' | 'evening'

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
  isEvening: boolean
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('morning')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Auto-detect time-based theme
    const hour = new Date().getHours()
    const isEvening = hour >= 17 // 5 PM
    setTheme(isEvening ? 'evening' : 'morning')

    // Update every minute
    const interval = setInterval(() => {
      const currentHour = new Date().getHours()
      const currentIsEvening = currentHour >= 17
      setTheme(currentIsEvening ? 'evening' : 'morning')
    }, 60000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (mounted) {
      document.documentElement.classList.remove('theme-morning', 'theme-evening')
      document.documentElement.classList.add(`theme-${theme}`)
    }
  }, [theme, mounted])

  if (!mounted) {
    return null
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isEvening: theme === 'evening' }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
