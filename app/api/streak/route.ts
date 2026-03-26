import { NextResponse } from 'next/server'
import { readDB } from '@/lib/db'

export async function GET() {
  const db = readDB()
  const log = db.workoutLog || {}
  let streak = 0
  const d = new Date()
  while (true) {
    const ds = d.toISOString().split('T')[0]
    if (log[ds]) {
      streak++
      d.setDate(d.getDate() - 1)
    } else {
      break
    }
  }
  return NextResponse.json({ streak })
}
