import { NextResponse } from 'next/server'
import { readDB, writeDB } from '@/lib/db'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  const { date } = await params
  const db = readDB()
  return NextResponse.json({ count: (db.water || {})[date] || 0 })
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  const { date } = await params
  const { count } = await request.json()
  const db = readDB()
  if (!db.water) db.water = {}
  db.water[date] = count
  writeDB(db)
  return NextResponse.json({ ok: true })
}
