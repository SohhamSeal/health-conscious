'use client'

import { create } from 'zustand'
import { WeightEntry, DaySchedule, DayKey } from './types'
import { calculateStreak, calculateBestStreak, getWeeklyWorkouts, workoutSchedule } from './fitness-data'

interface FitnessStore {
  weights: WeightEntry[]
  water: Record<string, number>
  workoutLog: Record<string, boolean>
  notes: Record<string, string>
  regime: Record<DayKey, DaySchedule>
  loaded: boolean

  hydrate: () => Promise<void>
  addWeight: (entry: WeightEntry) => void
  setWater: (date: string, count: number) => void
  incrementWater: (date: string) => void
  resetWater: (date: string) => void
  logWorkout: (date: string) => void
  setNote: (date: string, note: string) => void
  setRegime: (regime: Record<DayKey, DaySchedule>) => void
  importRegimeCSV: (csvText: string) => Promise<void>

  getLatestWeight: () => number
  getStreak: () => number
  getBestStreak: () => number
  getWeeklyWorkouts: () => number
  getWaterToday: () => number
}

export const useFitnessStore = create<FitnessStore>()((set, get) => ({
  weights: [],
  water: {},
  workoutLog: {},
  notes: {},
  regime: workoutSchedule,
  loaded: false,

  hydrate: async () => {
    if (get().loaded) return
    try {
      const [weightsRes, workoutLogRes, notesRes, waterRes, regimeRes] = await Promise.all([
        fetch('/api/weights'),
        fetch('/api/workout-log'),
        fetch('/api/notes'),
        fetch('/api/water'),
        fetch('/api/regime'),
      ])
      const weights: WeightEntry[] = await weightsRes.json()
      const workoutLog: Record<string, boolean> = await workoutLogRes.json()
      const notes: Record<string, string> = await notesRes.json()
      const water: Record<string, number> = await waterRes.json()

      const updates: Partial<FitnessStore> = {
        weights,
        workoutLog,
        notes,
        water,
        loaded: true,
      }

      if (regimeRes.ok) {
        updates.regime = await regimeRes.json()
      }

      set(updates)
    } catch (err) {
      console.error('Failed to hydrate store:', err)
      set({ loaded: true })
    }
  },

  addWeight: (entry) => {
    set((state) => ({
      weights: [...state.weights.filter((w) => w.date !== entry.date), entry].sort(
        (a, b) => a.date.localeCompare(b.date)
      ),
    }))
    fetch('/api/weights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    })
  },

  setWater: (date, count) => {
    set((state) => ({ water: { ...state.water, [date]: count } }))
    fetch(`/api/water/${date}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count }),
    })
  },

  incrementWater: (date) => {
    const newCount = (get().water[date] || 0) + 1
    set((state) => ({ water: { ...state.water, [date]: newCount } }))
    fetch(`/api/water/${date}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count: newCount }),
    })
  },

  resetWater: (date) => {
    set((state) => ({ water: { ...state.water, [date]: 0 } }))
    fetch(`/api/water/${date}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count: 0 }),
    })
  },

  logWorkout: (date) => {
    set((state) => ({ workoutLog: { ...state.workoutLog, [date]: true } }))
    fetch(`/api/workout-log/${date}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: true }),
    })
  },

  setNote: (date, note) => {
    set((state) => ({ notes: { ...state.notes, [date]: note } }))
    fetch(`/api/notes/${date}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: note }),
    })
  },

  getLatestWeight: () => {
    const weights = get().weights
    return weights.length > 0 ? weights[weights.length - 1].weight : 88
  },

  getStreak: () => calculateStreak(get().workoutLog),

  getBestStreak: () => calculateBestStreak(get().workoutLog),

  getWeeklyWorkouts: () => getWeeklyWorkouts(get().workoutLog),

  setRegime: (regime) => {
    set({ regime })
  },

  importRegimeCSV: async (csvText: string) => {
    const res = await fetch('/api/regime', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: csvText,
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || 'Import failed')
    }
    const regime = await res.json()
    set({ regime })
  },

  getWaterToday: () => {
    const today = new Date().toISOString().split('T')[0]
    return get().water[today] || 0
  },
}))
