import { NextResponse } from 'next/server'
import { readDB, writeDB } from '@/lib/db'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  const { date } = await params
  const { completed } = await request.json()
  const db = readDB()
  if (!db.workoutLog) db.workoutLog = {}
  db.workoutLog[date] = !!completed
  writeDB(db)
  return NextResponse.json({ ok: true })
}
