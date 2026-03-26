'use client'

import { useState, useCallback } from 'react'
import { useFitnessStore } from '@/lib/fitness-store'
import { userProfile } from '@/lib/fitness-data'
import { fireConfetti } from '@/lib/confetti'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Area, ComposedChart,
} from 'recharts'
import { Plus } from 'lucide-react'

const WATER_DOT_R = 2.8
const WATER_DOT_SPACING = 7

interface DotProps {
  cx?: number
  cy?: number
  payload?: { waterCount?: number }
}

function WeightDotWithWater({ cx, cy, payload }: DotProps) {
  if (cx == null || cy == null) return null
  const count = payload?.waterCount || 0
  const startY = cy - ((count - 1) / 2) * WATER_DOT_SPACING

  return (
    <g>
      {count > 0 && Array.from({ length: count }).map((_, i) => (
        <circle
          key={i}
          cx={cx}
          cy={startY + i * WATER_DOT_SPACING}
          r={WATER_DOT_R}
          fill="var(--color-water)"
          fillOpacity={0.25}
          stroke="var(--color-water)"
          strokeWidth={0.8}
          strokeOpacity={0.6}
        />
      ))}
      <circle cx={cx} cy={cy} r={3.5} fill="#39FF14" />
    </g>
  )
}

interface TooltipPayloadItem {
  value: number
  payload: { waterCount?: number; rawDate?: string; note?: string }
}

interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipPayloadItem[]
  label?: string
  expandedDate?: string | null
}

function CustomTooltip({ active, payload, label, expandedDate }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  const weight = payload[0]?.value
  const { waterCount = 0, rawDate, note } = payload[0]?.payload || {}
  const isExpanded = expandedDate === rawDate

  return (
    <div style={{
      backgroundColor: 'var(--color-popover)',
      border: '1px solid var(--color-border)',
      borderRadius: '8px',
      padding: '8px 12px',
      fontSize: '12px',
      maxWidth: isExpanded ? 260 : undefined,
    }}>
      <div style={{ color: 'var(--color-muted-foreground)', marginBottom: 4 }}>{label}</div>
      <div style={{ color: 'var(--color-foreground)' }}>{weight} kg</div>
      {waterCount > 0 && (
        <div style={{ color: 'var(--color-water)', marginTop: 2 }}>
          {waterCount} glass{waterCount !== 1 ? 'es' : ''} of water
        </div>
      )}
      {note && !isExpanded && (
        <div style={{ color: 'var(--color-muted-foreground)', marginTop: 4, fontSize: 10, opacity: 0.7 }}>
          click dot to see note
        </div>
      )}
      {note && isExpanded && (
        <div style={{
          color: 'var(--color-foreground)',
          marginTop: 6,
          paddingTop: 6,
          borderTop: '1px solid var(--color-border)',
          whiteSpace: 'pre-wrap',
          lineHeight: 1.4,
        }}>
          {note}
        </div>
      )}
    </div>
  )
}

export function WeightChart() {
  const { weights, water, notes, addWeight, getLatestWeight } = useFitnessStore()
  const [newWeight, setNewWeight] = useState('')
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0])
  const [expandedDate, setExpandedDate] = useState<string | null>(null)

  const latestWeight = getLatestWeight()
  const goalWeight = userProfile.goalWeight.min
  const startWeight = userProfile.startWeight
  const progressPercent = Math.min(100, Math.max(0, ((startWeight - latestWeight) / (startWeight - goalWeight)) * 100))

  const chartData = weights.slice(-30).map(w => ({
    date: new Date(w.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    rawDate: w.date,
    weight: w.weight,
    waterCount: water[w.date] || 0,
    note: notes[w.date] || '',
    goal: goalWeight,
  }))

  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.95
    utterance.pitch = 1.1
    window.speechSynthesis.speak(utterance)
  }, [])

  const handleLogWeight = () => {
    if (!newWeight || isNaN(parseFloat(newWeight))) return

    const w = parseFloat(newWeight)
    addWeight({ date: newDate, weight: w })
    setNewWeight('')

    const { min: goalMin, max: goalMax } = userProfile.goalWeight

    if (w <= goalMin) {
      fireConfetti()
      speak(`Incredible! ${w} kilograms — you've gone beyond your goal! Absolute legend!`)
    } else if (w <= goalMax) {
      fireConfetti()
      speak(`Congratulations! ${w} kilograms — you've reached your goal! Time to celebrate!`)
    } else if (w <= goalMax + 3) {
      speak(`Hey, just a little more! ${w} kilograms — we are so close, keep pushing!`)
    } else {
      speak(`Keep going, no worries! ${w} kilograms logged. We'll get there, one step at a time!`)
    }
  }

  return (
    <div className="bg-card rounded-xl border border-border p-4 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Weight History</h3>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-water opacity-60" />
            <span className="text-[10px] font-mono text-muted-foreground">WATER</span>
          </div>
          <span className="text-xs font-mono text-muted-foreground">Last 30 entries</span>
        </div>
      </div>

      <div className="h-72 md:h-96 mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
            onClick={(data) => {
              const raw = data?.activePayload?.[0]?.payload?.rawDate
              if (raw) setExpandedDate(prev => prev === raw ? null : raw)
            }}
          >
            <defs>
              <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#39FF14" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#39FF14" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              dataKey="date"
              tick={{ fill: 'var(--color-muted-foreground)', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              padding={{ left: 35, right: 35 }}
            />
            <YAxis
              domain={[(min: number) => Math.min(min - 2, goalWeight - 2), (max: number) => max + 2]}
              tick={{ fill: 'var(--color-muted-foreground)', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip expandedDate={expandedDate} />} />
            <ReferenceLine
              y={goalWeight}
              stroke="var(--color-success)"
              strokeDasharray="5 5"
              label={{ value: 'Goal', position: 'right', fill: 'var(--color-success)', fontSize: 10 }}
            />
            <Area
              type="monotone"
              dataKey="weight"
              stroke="transparent"
              fill="url(#weightGradient)"
            />
            <Line
              type="monotone"
              dataKey="weight"
              stroke="#39FF14"
              strokeWidth={2}
              dot={<WeightDotWithWater />}
              activeDot={{ r: 5, fill: '#39FF14', cursor: 'pointer' }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          type="number"
          step="0.1"
          placeholder="Today's weight (kg)"
          value={newWeight}
          onChange={(e) => setNewWeight(e.target.value)}
          className="flex-1 bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <input
          type="date"
          value={newDate}
          onChange={(e) => setNewDate(e.target.value)}
          className="bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <Button onClick={handleLogWeight} size="sm" className="gap-2">
          <Plus className="size-4" />
          LOG
        </Button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-muted-foreground">PROGRESS TO GOAL</span>
          <span className="text-primary">{Math.round(progressPercent)}%</span>
        </div>
        <Progress value={progressPercent} className="h-2" />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{startWeight} kg</span>
          <span>{goalWeight} kg</span>
        </div>
      </div>
    </div>
  )
}
