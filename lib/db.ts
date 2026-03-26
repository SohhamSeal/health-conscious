import fs from 'fs'
import path from 'path'

const DB_PATH = path.join(process.cwd(), 'fitness-data.json')

interface DB {
  weights: { date: string; weight: number }[]
  water: Record<string, number>
  workoutLog: Record<string, boolean>
  notes: Record<string, string>
}

const DEFAULT_DB: DB = { weights: [], water: {}, workoutLog: {}, notes: {} }

export function readDB(): DB {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
      // Handle legacy format where weights used {d, w} instead of {date, weight}
      if (raw.weights && raw.weights.length > 0 && raw.weights[0].d) {
        raw.weights = raw.weights.map((w: { d: string; w: number }) => ({
          date: w.d,
          weight: w.w
        }))
      }
      return { ...DEFAULT_DB, ...raw }
    }
  } catch { /* corrupted file, reset */ }
  return { ...DEFAULT_DB }
}

export function writeDB(data: DB): void {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8')
}
