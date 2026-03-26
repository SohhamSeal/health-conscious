'use client'

import { useFitnessStore } from '@/lib/fitness-store'
import { Flame } from 'lucide-react'

export function StreakDisplay() {
  const { getStreak, workoutLog } = useFitnessStore()
  const streak = getStreak()

  const todayStr = new Date().toISOString().split('T')[0]
  const loggedToday = !!workoutLog[todayStr]

  return (
    <div className="bg-card rounded-xl border border-border p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-streak/10 via-transparent to-transparent" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Flame className="size-8 text-streak animate-pulse" />
        </div>
        
        <div className="font-display text-6xl md:text-7xl text-foreground mb-2">
          {streak}
        </div>
        
        <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
          CURRENT STREAK
        </div>
        
        {streak > 0 && !loggedToday && (
          <div className="mt-3 text-xs text-muted-foreground">
            Log today to keep it going!
          </div>
        )}
        
        {streak >= 5 && (
          <div className="mt-2 text-sm text-streak font-medium">
            {streak >= 30 ? 'Legendary! Keep pushing!' : 
             streak >= 14 ? 'On fire! Two weeks strong!' :
             streak >= 7 ? 'One week streak! Amazing!' :
             'Keep it going!'}
          </div>
        )}
      </div>
    </div>
  )
}
