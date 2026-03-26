import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { parseRegimeCSV } from '@/lib/csv-parser'

const CSV_PATH = path.join(process.cwd(), 'default-regime.csv')

export async function GET() {
  try {
    if (!fs.existsSync(CSV_PATH)) {
      return NextResponse.json({ error: 'No regime CSV found' }, { status: 404 })
    }
    const csvText = fs.readFileSync(CSV_PATH, 'utf-8')
    const schedule = parseRegimeCSV(csvText)
    return NextResponse.json(schedule)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to parse regime CSV'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const csvText = await request.text()
    if (!csvText.trim()) {
      return NextResponse.json({ error: 'Empty CSV' }, { status: 400 })
    }

    const schedule = parseRegimeCSV(csvText)

    fs.writeFileSync(CSV_PATH, csvText, 'utf-8')

    return NextResponse.json(schedule)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to import regime'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
