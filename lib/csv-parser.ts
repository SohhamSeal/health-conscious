import { Exercise, DaySchedule, DayKey, Session } from './types'

const VALID_DAYS: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

const VALID_MUSCLE_GROUPS: Exercise['muscleGroup'][] = [
  'chest', 'shoulders', 'back', 'core', 'legs', 'full', 'arms',
]

const TAG_COLOR_MAP: Record<string, string> = {
  'tag-g': 'bg-chart-1',
  'tag-b': 'bg-chart-3',
  'tag-y': 'bg-chart-4',
  'tag-r': 'bg-chart-5',
}

const REVERSE_TAG_COLOR_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(TAG_COLOR_MAP).map(([k, v]) => [v, k])
)

const CSV_HEADERS = [
  'Day', 'Session', 'SessionLabel', 'Duration', 'Rounds',
  'Name', 'Reps', 'RepsNum', 'IsTime', 'Muscles', 'MuscleGroup',
  'Tag1', 'Tag2', 'Tag3',
  'Cue1', 'Cue2', 'Cue3', 'Cue4', 'Cue5', 'Cue6',
  'Voice1', 'Voice2', 'Voice3', 'Voice4',
  'YouTubeVideoId', 'YouTubeStartSec',
  'Sets',
]

// --- CSV text parsing (handles quoted fields with commas) ---

function parseCSVRow(line: string): string[] {
  const fields: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        current += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      fields.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  fields.push(current)
  return fields
}

function parseCSVText(text: string): string[][] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
  return lines.map(parseCSVRow)
}

// --- Tag parsing ---

function parseTag(raw: string): { t: string; c: string } | null {
  if (!raw || !raw.trim()) return null
  const lastColon = raw.lastIndexOf(':')
  if (lastColon <= 0) return { t: raw.trim(), c: 'bg-chart-1' }
  const label = raw.slice(0, lastColon).trim()
  const colorKey = raw.slice(lastColon + 1).trim()
  const mapped = TAG_COLOR_MAP[colorKey] ?? colorKey
  return { t: label, c: mapped }
}

function tagToCSV(tag: { t: string; c: string }): string {
  const colorKey = REVERSE_TAG_COLOR_MAP[tag.c] ?? tag.c
  return `${tag.t}:${colorKey}`
}

// --- Row → Exercise ---

function rowToExercise(
  fields: string[],
  idPrefix: string,
  index: number,
  isCompulsory: boolean,
): Exercise {
  const tags: Exercise['tags'] = []
  for (const raw of [fields[11], fields[12], fields[13]]) {
    const t = parseTag(raw)
    if (t) tags.push(t)
  }

  const cues: string[] = []
  for (let i = 14; i <= 19; i++) {
    if (fields[i]?.trim()) cues.push(fields[i].trim())
  }

  const voiceCues: string[] = []
  for (let i = 20; i <= 23; i++) {
    if (fields[i]?.trim()) voiceCues.push(fields[i].trim())
  }

  const muscleGroup = (fields[10]?.trim().toLowerCase() || 'core') as Exercise['muscleGroup']
  const validGroup = VALID_MUSCLE_GROUPS.includes(muscleGroup) ? muscleGroup : 'core'

  // Sets column was added later. Fall back to 3 (typical default) when missing
  // OR when the cell is non-numeric, so legacy CSVs without this column still parse.
  const setsRaw = fields[26]?.trim()
  const setsParsed = setsRaw ? parseInt(setsRaw, 10) : NaN
  const sets = Number.isFinite(setsParsed) && setsParsed > 0 ? setsParsed : 3

  return {
    id: `${idPrefix}-${index}`,
    name: fields[5]?.trim() || 'UNNAMED',
    reps: fields[6]?.trim() || '10 reps',
    repsNum: parseInt(fields[7], 10) || 10,
    isTime: fields[8]?.trim().toLowerCase() === 'true',
    muscles: fields[9]?.trim() || '',
    muscleGroup: validGroup,
    tags,
    cues,
    voiceCues: voiceCues.length > 0 ? voiceCues : cues.slice(0, 4),
    ytVideoId: fields[24]?.trim() || '',
    ytStartSec: parseInt(fields[25], 10) || 0,
    anatomyView: validGroup === 'back' ? 'back' : 'front',
    sets,
    compulsory: isCompulsory,
  }
}

// --- CSV text → DaySchedule map ---

export function parseRegimeCSV(csvText: string): Record<DayKey, DaySchedule> {
  const rows = parseCSVText(csvText)
  if (rows.length < 2) throw new Error('CSV must have a header row and at least one data row')

  const dataRows = rows.slice(1)

  const defaultSchedule = (): DaySchedule => ({
    name: '',
    focus: '',
    morning: { label: '', duration: 0, rounds: 0, exercises: [] },
    evening: { label: '', duration: 0, rounds: 0, exercises: [] },
  })

  const schedule: Record<DayKey, DaySchedule> = {
    mon: defaultSchedule(),
    tue: defaultSchedule(),
    wed: defaultSchedule(),
    thu: defaultSchedule(),
    fri: defaultSchedule(),
    sat: defaultSchedule(),
    sun: defaultSchedule(),
  }

  const dayNames: Record<DayKey, string> = {
    mon: 'MONDAY', tue: 'TUESDAY', wed: 'WEDNESDAY',
    thu: 'THURSDAY', fri: 'FRIDAY', sat: 'SATURDAY', sun: 'SUNDAY',
  }

  for (const dayKey of VALID_DAYS) {
    schedule[dayKey].name = dayNames[dayKey]
  }

  const exerciseCounters: Record<string, number> = {}

  // Compulsory pool: rows where Day='compulsory'. These get fanned out into every
  // day's morning session at the end. Stored as templates with `compulsory: true`
  // and re-IDed per day during fan-out so React keys stay unique.
  const compulsoryTemplates: Exercise[] = []
  const compulsoryMeta = { label: '', duration: 0, rounds: 0 }
  let compulsoryCounter = 0

  for (const fields of dataRows) {
    const dayRaw = fields[0]?.trim().toLowerCase()

    // Compulsory section: collect into pool, capture session metadata once.
    if (dayRaw === 'compulsory') {
      compulsoryCounter += 1
      if (!compulsoryMeta.label && fields[2]?.trim()) {
        compulsoryMeta.label = fields[2].trim()
      }
      if (!compulsoryMeta.duration && fields[3]?.trim()) {
        compulsoryMeta.duration = parseInt(fields[3], 10) || 0
      }
      if (!compulsoryMeta.rounds && fields[4]?.trim()) {
        compulsoryMeta.rounds = parseInt(fields[4], 10) || 1
      }
      compulsoryTemplates.push(
        rowToExercise(fields, 'compulsory-c', compulsoryCounter, true)
      )
      continue
    }

    const dayKey = dayRaw as DayKey
    if (!VALID_DAYS.includes(dayKey)) continue

    const sessionRaw = fields[1]?.trim().toLowerCase()
    const sessionKey: 'morning' | 'evening' =
      sessionRaw === 'evening' ? 'evening' : 'morning'

    const counterKey = `${dayKey}-${sessionKey}`
    exerciseCounters[counterKey] = (exerciseCounters[counterKey] || 0) + 1
    const idx = exerciseCounters[counterKey]

    const sessionObj: Session = schedule[dayKey][sessionKey]
    if (!sessionObj.label && fields[2]?.trim()) {
      sessionObj.label = fields[2].trim()
    }
    if (!sessionObj.duration && fields[3]?.trim()) {
      sessionObj.duration = parseInt(fields[3], 10) || 0
    }
    if (!sessionObj.rounds && fields[4]?.trim()) {
      sessionObj.rounds = parseInt(fields[4], 10) || 3
    }

    const exercise = rowToExercise(
      fields,
      `${dayKey}-${sessionKey[0]}`,
      idx,
      false,
    )
    sessionObj.exercises.push(exercise)
  }

  // Fan out the compulsory pool: prepend a clone (with day-unique ID) to every
  // day's morning session. Days with no day-specific morning rows (Sat/Sun) inherit
  // the compulsory pool's session metadata so the day page still has a label.
  for (const dayKey of VALID_DAYS) {
    const morning = schedule[dayKey].morning
    const dayCompulsory = compulsoryTemplates.map((ex, i) => ({
      ...ex,
      id: `${dayKey}-c-${i + 1}`,
    }))
    morning.exercises = [...dayCompulsory, ...morning.exercises]
    if (!morning.label && compulsoryMeta.label) morning.label = compulsoryMeta.label
    if (!morning.duration && compulsoryMeta.duration) morning.duration = compulsoryMeta.duration
    if (!morning.rounds && compulsoryMeta.rounds) morning.rounds = compulsoryMeta.rounds
  }

  for (const dayKey of VALID_DAYS) {
    const s = schedule[dayKey]
    const focusParts: string[] = []
    if (s.morning.label) focusParts.push(s.morning.label.replace(/^Morning\s*·?\s*/i, ''))
    if (!s.morning.label && s.evening.label) focusParts.push(s.evening.label.replace(/^Evening\s*·?\s*/i, ''))
    s.focus = focusParts[0] || (s.morning.exercises.length === 0 && s.evening.exercises.length === 0 ? 'REST DAY' : '')

    if (!s.morning.label && s.morning.exercises.length === 0) s.morning.label = 'Rest Day'
    if (!s.evening.label && s.evening.exercises.length === 0) s.evening.label = 'Rest Day'
  }

  return schedule
}

// --- DaySchedule map → CSV text ---

function csvEscape(value: string): string {
  const s = String(value ?? '')
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

// Default metadata used when emitting the compulsory section. Round-tripped CSVs
// will use these unless the parser captured custom values (which are not retained
// across export today — keeping the regime shape backward compatible).
const COMPULSORY_DEFAULT_LABEL = 'Daily Posture Routine'
const COMPULSORY_DEFAULT_DURATION = 10
const COMPULSORY_DEFAULT_ROUNDS = 1

function buildExerciseRow(
  day: string,
  sessionKey: 'morning' | 'evening',
  sessionLabel: string,
  duration: number,
  rounds: number,
  ex: Exercise,
): string {
  const tags = [ex.tags[0], ex.tags[1], ex.tags[2]]
  const cues = [
    ex.cues[0], ex.cues[1], ex.cues[2],
    ex.cues[3], ex.cues[4], ex.cues[5],
  ]
  const voices = [
    ex.voiceCues[0], ex.voiceCues[1],
    ex.voiceCues[2], ex.voiceCues[3],
  ]
  const fields = [
    day,
    sessionKey,
    sessionLabel,
    duration ? String(duration) : '',
    rounds ? String(rounds) : '',
    ex.name,
    ex.reps,
    String(ex.repsNum),
    String(ex.isTime),
    ex.muscles,
    ex.muscleGroup,
    tags[0] ? tagToCSV(tags[0]) : '',
    tags[1] ? tagToCSV(tags[1]) : '',
    tags[2] ? tagToCSV(tags[2]) : '',
    cues[0] || '', cues[1] || '', cues[2] || '',
    cues[3] || '', cues[4] || '', cues[5] || '',
    voices[0] || '', voices[1] || '', voices[2] || '', voices[3] || '',
    ex.ytVideoId,
    String(ex.ytStartSec || ''),
    String(ex.sets || 3),
  ]
  return fields.map(csvEscape).join(',')
}

export function regimeToCSV(schedule: Record<DayKey, DaySchedule>): string {
  const rows: string[] = [CSV_HEADERS.join(',')]

  // 1. Detect the compulsory pool. Compulsory exercises are fanned out into every
  //    day's morning by the parser, so any day's morning will give us the canonical
  //    list. Mon is always present and conventionally has compulsory at the top.
  const monMorning = schedule.mon?.morning?.exercises ?? []
  const compulsoryExs = monMorning.filter((ex) => ex.compulsory)

  // 2. Emit the compulsory section ONCE at the top with Day='compulsory'. Session
  //    metadata only on the first row, matching the existing per-session convention.
  compulsoryExs.forEach((ex, i) => {
    rows.push(
      buildExerciseRow(
        'compulsory',
        'morning',
        i === 0 ? COMPULSORY_DEFAULT_LABEL : '',
        i === 0 ? COMPULSORY_DEFAULT_DURATION : 0,
        i === 0 ? COMPULSORY_DEFAULT_ROUNDS : 0,
        ex,
      ),
    )
  })

  // 3. Emit per-day rows, skipping compulsory exercises (already emitted above).
  for (const dayKey of VALID_DAYS) {
    const day = schedule[dayKey]
    const writeSession = (sessionKey: 'morning' | 'evening') => {
      const session = day[sessionKey]
      const dayOnly = session.exercises.filter((ex) => !ex.compulsory)
      dayOnly.forEach((ex, i) => {
        rows.push(
          buildExerciseRow(
            dayKey,
            sessionKey,
            i === 0 ? session.label : '',
            i === 0 ? session.duration : 0,
            i === 0 ? session.rounds : 0,
            ex,
          ),
        )
      })
    }
    writeSession('morning')
    writeSession('evening')
  }

  return rows.join('\n')
}
