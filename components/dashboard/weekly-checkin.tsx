'use client'

import { useFitnessStore } from '@/lib/fitness-store'
import { getCurrentDayKey, type DayKey } from '@/lib/fitness-data'
import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

const days: { key: DayKey; label: string; short: string }[] = [
  { key: 'mon', label: 'Monday', short: 'M' },
  { key: 'tue', label: 'Tuesday', short: 'T' },
  { key: 'wed', label: 'Wednesday', short: 'W' },
  { key: 'thu', label: 'Thursday', short: 'T' },
  { key: 'fri', label: 'Friday', short: 'F' },
  { key: 'sat', label: 'Saturday', short: 'S' },
  { key: 'sun', label: 'Sunday', short: 'S' }
]

function getWeekDates() {
  const today = new Date()
  const dayOfWeek = today.getDay()
  const monday = new Date(today)
  monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))
  
  return days.map((day, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)
    return {
      ...day,
      date: date.toISOString().split('T')[0],
      dateObj: date
    }
  })
}

export function WeeklyCheckin() {
  const { workoutLog } = useFitnessStore()
  const currentDayKey = getCurrentDayKey()
  const weekDates = getWeekDates()
  const today = new Date().toISOString().split('T')[0]
  
  return (
    <div className="bg-card rounded-xl border border-border p-4 md:p-6">
      <h3 className="font-semibold text-foreground mb-4">This Week&apos;s Workouts</h3>
      
      <div className="grid grid-cols-7 gap-2">
        {weekDates.map(({ key, short, date }) => {
          const isCompleted = workoutLog[date]
          const isToday = date === today
          
          return (
            <div
              key={key}
              className={cn(
                'aspect-square rounded-lg flex flex-col items-center justify-center gap-1 transition-all',
                isCompleted 
                  ? 'bg-primary/20 border border-primary/50' 
                  : isToday
                    ? 'bg-accent/20 border border-accent/50'
                    : 'bg-muted/50 border border-border'
              )}
            >
              <span className={cn(
                'text-xs font-mono',
                isCompleted ? 'text-primary' : isToday ? 'text-accent' : 'text-muted-foreground'
              )}>
                {short}
              </span>
              {isCompleted ? (
                <Check className="size-4 text-primary" />
              ) : (
                <div className={cn(
                  'size-4 rounded-full border',
                  isToday ? 'border-accent' : 'border-muted-foreground/50'
                )} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
