'use client'

import { useFitnessStore } from '@/lib/fitness-store'
import { userProfile, calculateBMI } from '@/lib/fitness-data'
import { Progress } from '@/components/ui/progress'
import { User, Target, Scale, Ruler } from 'lucide-react'

export function BodyMetrics() {
  const { getLatestWeight } = useFitnessStore()
  const latestWeight = getLatestWeight()
  const bmi = calculateBMI(latestWeight, userProfile.heightMeters)
  const fatToLose = Math.max(0, latestWeight - userProfile.goalWeight.min)
  const progressPercent = Math.min(100, Math.max(0, 
    ((userProfile.startWeight - latestWeight) / (userProfile.startWeight - userProfile.goalWeight.min)) * 100
  ))
  
  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-warning' }
    if (bmi < 25) return { label: 'Normal', color: 'text-success' }
    if (bmi < 30) return { label: 'Overweight', color: 'text-warning' }
    return { label: 'Obese', color: 'text-danger' }
  }
  
  const bmiCategory = getBMICategory(bmi)
  
  return (
    <div className="bg-card rounded-xl border border-border p-4 md:p-6">
      <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
        <User className="size-5 text-primary" />
        Body Metrics
      </h3>
      
      {/* BMI Display */}
      <div className="bg-muted/50 rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono text-muted-foreground uppercase">Current BMI</span>
          <span className={`text-xs font-medium ${bmiCategory.color}`}>{bmiCategory.label}</span>
        </div>
        <div className="font-display text-4xl text-foreground">{bmi}</div>
      </div>
      
      {/* Progress to Goal */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs font-mono mb-2">
          <span className="text-muted-foreground">PROGRESS TO GOAL</span>
          <span className="text-primary">{fatToLose.toFixed(1)} kg to go</span>
        </div>
        <Progress value={progressPercent} className="h-2" />
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-muted/30 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Ruler className="size-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Height</span>
          </div>
          <span className="font-mono text-sm text-foreground">{userProfile.height}</span>
        </div>
        
        <div className="bg-muted/30 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Scale className="size-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Start</span>
          </div>
          <span className="font-mono text-sm text-foreground">{userProfile.startWeight} kg</span>
        </div>
        
        <div className="bg-muted/30 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Target className="size-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Goal</span>
          </div>
          <span className="font-mono text-sm text-foreground">{userProfile.goalWeight.min}-{userProfile.goalWeight.max} kg</span>
        </div>
        
        <div className="bg-muted/30 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-muted-foreground">Est. Time</span>
          </div>
          <span className="font-mono text-sm text-foreground">10-14 weeks</span>
        </div>
      </div>
    </div>
  )
}
