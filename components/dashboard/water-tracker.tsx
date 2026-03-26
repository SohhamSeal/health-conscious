'use client'

import { useFitnessStore } from '@/lib/fitness-store'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { RotateCcw, Droplets } from 'lucide-react'

const MAX_GLASSES = 14

export function WaterTracker() {
  const { incrementWater, resetWater, getWaterToday } = useFitnessStore()
  const today = new Date().toISOString().split('T')[0]
  const waterCount = getWaterToday()
  
  const handleCupClick = (index: number) => {
    if (index >= waterCount) {
      incrementWater(today)
    }
  }
  
  const handleReset = () => {
    resetWater(today)
  }
  
  return (
    <div className="bg-card rounded-xl border border-border p-4 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Droplets className="size-5 text-water" />
          <h3 className="font-semibold text-foreground">Water Intake</h3>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={handleReset} title="Reset water count">
          <RotateCcw className="size-4" />
        </Button>
      </div>
      
      <div className="text-center mb-4">
        <span className="font-display text-3xl text-foreground">{waterCount}</span>
        <span className="text-muted-foreground mx-1">/</span>
        <span className="font-display text-3xl text-muted-foreground">{MAX_GLASSES}</span>
        <p className="text-xs text-muted-foreground mt-1">glasses (250ml each)</p>
      </div>
      
      {/* Water cups grid */}
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: MAX_GLASSES }).map((_, index) => {
          const isFilled = index < waterCount
          
          return (
            <button
              key={index}
              onClick={() => handleCupClick(index)}
              className={cn(
                'aspect-square rounded-lg flex items-center justify-center transition-all hover:scale-105 active:scale-95',
                isFilled 
                  ? 'bg-water/20 border border-water/50' 
                  : 'bg-muted/30 border border-border hover:border-water/30'
              )}
              title={isFilled ? `Glass ${index + 1} filled` : `Tap to fill glass ${index + 1}`}
            >
              <svg
                viewBox="0 0 24 24"
                className={cn(
                  'size-5 transition-colors',
                  isFilled ? 'text-water' : 'text-muted-foreground/50'
                )}
                fill={isFilled ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M7 4h10l-1 16H8L7 4z" />
                {isFilled && (
                  <path d="M8 10h8l-.5 8H8.5L8 10z" fill="currentColor" opacity="0.5" />
                )}
              </svg>
            </button>
          )
        })}
      </div>
      
      <p className="text-xs text-center text-muted-foreground mt-4">
        Tap cups to fill - {waterCount < MAX_GLASSES ? `${MAX_GLASSES - waterCount} more to go!` : 'Goal reached!'}
      </p>
    </div>
  )
}
