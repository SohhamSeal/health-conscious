'use client'

import { useState, useEffect, use } from 'react'
import { Navigation } from '@/components/navigation'
import { ExerciseCard } from '@/components/exercise-card'
import { WorkoutPlayer } from '@/components/workout-player'
import { type DayKey } from '@/lib/fitness-data'
import { useFitnessStore } from '@/lib/fitness-store'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Play, Sun, Moon, Clock, RotateCcw, Dumbbell, Target } from 'lucide-react'
import { notFound } from 'next/navigation'

type SessionType = 'morning' | 'evening'

interface DayPageProps {
  params: Promise<{ day: string }>
}

export default function DayPage({ params }: DayPageProps) {
  const { day } = use(params)
  const [session, setSession] = useState<SessionType>('morning')
  const [isPlayerOpen, setIsPlayerOpen] = useState(false)
  const { hydrate, regime, loaded } = useFitnessStore()
  
  useEffect(() => { hydrate() }, [hydrate])
  
  const validDays: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
  if (!validDays.includes(day as DayKey)) {
    notFound()
  }
  
  const dayKey = day as DayKey
  const schedule = regime[dayKey]
  const currentSession = schedule[session]
  // Split into the compulsory warm-up pool and the day-specific main exercises.
  // Compulsory is currently morning-only by parser convention, but filter both ways
  // so a user-authored CSV that placed compulsory rows elsewhere still renders right.
  const compulsoryExs = currentSession.exercises.filter((e) => e.compulsory)
  const mainExs = currentSession.exercises.filter((e) => !e.compulsory)
  // The day as a whole is a rest day only when BOTH sessions are empty.
  // Per-session emptiness is tracked separately so the toggle stays visible
  // and users can switch back when they hit an empty session.
  const dayIsRest =
    schedule.morning.exercises.length === 0 &&
    schedule.evening.exercises.length === 0
  const sessionIsEmpty = currentSession.exercises.length === 0
  const otherSession: SessionType = session === 'morning' ? 'evening' : 'morning'
  const otherSessionHasContent = schedule[otherSession].exercises.length > 0
  
  if (!loaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="font-display text-2xl text-muted-foreground animate-pulse">LOADING...</div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="pt-20 md:pt-24 pb-8 px-4">
        <div className="max-w-4xl mx-auto">
          <header className="mb-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
              <div>
                <h1 className="font-display text-5xl md:text-6xl lg:text-7xl text-foreground">
                  {schedule.name}
                </h1>
                <p className="text-lg text-primary font-medium mt-1">
                  {schedule.focus}
                </p>
              </div>
              
              {!dayIsRest && (
                <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
                  <button
                    onClick={() => setSession('morning')}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all',
                      session === 'morning'
                        ? 'bg-background text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <Sun className="size-4" />
                    MORNING
                  </button>
                  <button
                    onClick={() => setSession('evening')}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all',
                      session === 'evening'
                        ? 'bg-background text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <Moon className="size-4" />
                    EVENING
                  </button>
                </div>
              )}
            </div>

          {!dayIsRest && !sessionIsEmpty && (
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{currentSession.label}</span>
            </div>
          )}
        </header>

        {!dayIsRest && !sessionIsEmpty && mainExs.length > 0 && (
          <div className="flex flex-wrap gap-3 mb-8">
            <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border">
              <Clock className="size-4 text-primary" />
              <span className="text-sm font-medium">{currentSession.duration} min</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border">
              <RotateCcw className="size-4 text-accent" />
              <span className="text-sm font-medium">{currentSession.rounds} rounds</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border">
              <Dumbbell className="size-4 text-warning" />
              <span className="text-sm font-medium">{mainExs.length} exercises</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border">
              <Target className="size-4 text-danger" />
              <span className="text-sm font-medium">
                {[...new Set(mainExs.map(e => e.muscleGroup))].join(' · ')}
              </span>
            </div>
          </div>
        )}

        {dayIsRest ? (
          <div className="bg-card rounded-xl border border-border p-8 md:p-12 text-center">
            <div className="font-display text-6xl mb-4">REST</div>
            <p className="text-muted-foreground text-lg mb-6">
              Take a break today. Recovery is just as important as training.
            </p>
            <p className="text-sm text-muted-foreground">
              Focus on sleep, nutrition, and light stretching if needed.
            </p>
          </div>
        ) : sessionIsEmpty ? (
          <div className="bg-card rounded-xl border border-border p-8 md:p-12 text-center">
            <div className="font-display text-5xl mb-3 text-muted-foreground">
              NO {session.toUpperCase()} SESSION
            </div>
            <p className="text-muted-foreground text-base mb-6">
              Nothing scheduled for the {session} on this day.
            </p>
            {otherSessionHasContent && (
              <Button
                variant="outline"
                onClick={() => setSession(otherSession)}
                className="gap-2"
              >
                {otherSession === 'morning' ? <Sun className="size-4" /> : <Moon className="size-4" />}
                Switch to {otherSession}
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-10">
            {compulsoryExs.length > 0 && (
              <section>
                <div className="flex items-end justify-between mb-4 pb-3 border-b-2 border-warning/40">
                  <div>
                    <h2 className="font-display text-2xl md:text-3xl text-foreground tracking-tight">
                      DAILY POSTURE ROUTINE
                    </h2>
                    <p className="text-sm text-warning font-medium mt-1">
                      Mandatory · Every session · ~10 min · {compulsoryExs.length} exercises
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-warning/15 text-warning border border-warning/30 tracking-wide">
                    WARM-UP
                  </span>
                </div>
                <div className="space-y-4">
                  {compulsoryExs.map((exercise, index) => (
                    <ExerciseCard
                      key={exercise.id}
                      exercise={exercise}
                      index={index}
                    />
                  ))}
                </div>
              </section>
            )}

            {mainExs.length > 0 && (
              <section>
                <div className="flex items-end justify-between mb-4 pb-3 border-b-2 border-primary/40">
                  <div>
                    <h2 className="font-display text-2xl md:text-3xl text-foreground tracking-tight">
                      MAIN SESSION
                    </h2>
                    <p className="text-sm text-primary font-medium mt-1">
                      {schedule.focus} · {currentSession.duration} min · {mainExs.length} exercises
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-primary/15 text-primary border border-primary/30 tracking-wide">
                    MAIN
                  </span>
                </div>
                <div className="space-y-4">
                  {mainExs.map((exercise, index) => (
                    <ExerciseCard
                      key={exercise.id}
                      exercise={exercise}
                      index={compulsoryExs.length + index}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

          {!dayIsRest && !sessionIsEmpty && (
            <div className="fixed bottom-6 right-6 z-40">
              <Button
                size="lg"
                className="gap-2 shadow-lg shadow-primary/25"
                onClick={() => setIsPlayerOpen(true)}
              >
                <Play className="size-5" />
                START WORKOUT
              </Button>
            </div>
          )}
        </div>
      </main>
      
      {isPlayerOpen && (
        <WorkoutPlayer
          dayKey={dayKey}
          session={session}
          onClose={() => setIsPlayerOpen(false)}
        />
      )}
    </div>
  )
}
