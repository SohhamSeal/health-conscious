import { NextResponse } from 'next/server'
import { readDB, writeDB } from '@/lib/db'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  const { date } = await params
  const db = readDB()
  return NextResponse.json({ content: (db.notes || {})[date] || '' })
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  const { date } = await params
  const { content } = await request.json()
  const db = readDB()
  if (!db.notes) db.notes = {}
  db.notes[date] = content || ''
  writeDB(db)
  return NextResponse.json({ ok: true })
}
