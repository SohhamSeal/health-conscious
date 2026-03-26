import { NextResponse } from 'next/server'
import { readDB, writeDB } from '@/lib/db'

export async function GET() {
  const db = readDB()
  const sorted = (db.weights || []).sort((a, b) => a.date.localeCompare(b.date))
  return NextResponse.json(sorted)
}

export async function POST(request: Request) {
  const { date, weight } = await request.json()
  if (!date || typeof weight !== 'number') {
    return NextResponse.json({ error: 'date and weight required' }, { status: 400 })
  }
  const db = readDB()
  db.weights = (db.weights || []).filter(e => e.date !== date)
  db.weights.push({ date, weight })
  db.weights.sort((a, b) => a.date.localeCompare(b.date))
  if (db.weights.length > 90) db.weights = db.weights.slice(-90)
  writeDB(db)
  return NextResponse.json({ ok: true })
}

export async function DELETE(request: Request) {
  const { date } = await request.json()
  const db = readDB()
  db.weights = (db.weights || []).filter(e => e.date !== date)
  writeDB(db)
  return NextResponse.json({ ok: true })
}
