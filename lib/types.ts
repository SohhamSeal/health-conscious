export interface Exercise {
  id: string
  name: string
  reps: string
  repsNum: number
  isTime: boolean
  muscles: string
  muscleGroup: 'chest' | 'shoulders' | 'back' | 'core' | 'legs' | 'full' | 'arms'
  tags: { t: string; c: string }[]
  cues: string[]
  voiceCues: string[]
  ytVideoId: string
  ytStartSec: number
  anatomyView: 'front' | 'back'
  // Per-exercise straight-sets count. Falls back to Session.rounds for legacy CSVs
  // that pre-date the column.
  sets: number
  // True for exercises that are part of the daily compulsory routine (e.g. posture).
  // The CSV stores these once with Day='compulsory'; the parser fans them out into
  // every day's morning session at parse time.
  compulsory: boolean
}

export interface Session {
  label: string
  duration: number
  rounds: number
  exercises: Exercise[]
}

export interface DaySchedule {
  name: string
  focus: string
  morning: Session
  evening: Session
}

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export interface WeightEntry {
  date: string
  weight: number
}

export interface UserProfile {
  name: string
  height: string
  heightMeters: number
  startWeight: number
  goalWeight: { min: number; max: number }
}

export interface FitnessData {
  weights: WeightEntry[]
  water: Record<string, number>
  workoutLog: Record<string, boolean>
  notes: Record<string, string>
}
