'use client'

import { useEffect } from 'react'
import { Navigation } from '@/components/navigation'
import { StatCard } from '@/components/dashboard/stat-card'
import { WeightChart } from '@/components/dashboard/weight-chart'
import { WeeklyCheckin } from '@/components/dashboard/weekly-checkin'
import { NotesPanel } from '@/components/dashboard/notes-panel'
import { StreakDisplay } from '@/components/dashboard/streak-display'
import { WaterTracker } from '@/components/dashboard/water-tracker'
import { BodyMetrics } from '@/components/dashboard/body-metrics'
import { RegimeManager } from '@/components/dashboard/regime-manager'
import { useFitnessStore } from '@/lib/fitness-store'
import { userProfile, formatDate, getGreeting } from '@/lib/fitness-data'
import { Flame, Trophy, Scale, Droplets, Dumbbell } from 'lucide-react'

export default function DashboardPage() {
  const { getLatestWeight, getBestStreak, getWeeklyWorkouts, getWaterToday, hydrate, loaded } = useFitnessStore()
  
  useEffect(() => { hydrate() }, [hydrate])
  
  const latestWeight = getLatestWeight()
  const bestStreak = getBestStreak()
  const weeklyWorkouts = getWeeklyWorkouts()
  const waterToday = getWaterToday()
  const fatToLose = Math.max(0, latestWeight - userProfile.goalWeight.min).toFixed(1)
  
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
        <div className="max-w-7xl mx-auto">
          <header className="mb-8">
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-foreground mb-2">
              {getGreeting()}, {userProfile.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="font-mono">{formatDate(new Date())}</span>
              <span className="text-border">|</span>
              <span>Current: <span className="text-foreground font-medium">{latestWeight} kg</span></span>
              <span className="text-border">|</span>
              <span>Goal: <span className="text-foreground font-medium">{userProfile.goalWeight.min}-{userProfile.goalWeight.max} kg</span></span>
            </div>
          </header>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              title="Best Streak"
              value={`${bestStreak} days`}
              subtitle="Personal record"
              icon={Trophy}
              iconColor="text-streak"
            />
            <StatCard
              title="Fat to Lose"
              value={`${fatToLose} kg`}
              subtitle="to hit 80kg goal"
              icon={Scale}
              iconColor="text-warning"
            />
            <StatCard
              title="Water Today"
              value={`${waterToday} / 14`}
              subtitle="glasses (250ml each)"
              icon={Droplets}
              iconColor="text-water"
            />
            <StatCard
              title="This Week"
              value={`${weeklyWorkouts} / 5`}
              subtitle="Mon-Fri sessions"
              icon={Dumbbell}
              iconColor="text-primary"
            />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <WeightChart />
              <WeeklyCheckin />
              <NotesPanel />
              <RegimeManager />
            </div>
            
            <div className="space-y-6">
              <StreakDisplay />
              <WaterTracker />
              <BodyMetrics />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
