'use client'

import { useState } from 'react'
import { Exercise } from '@/lib/types'
import { AnatomySVG } from './anatomy-svg'
import { cn } from '@/lib/utils'
import { ChevronDown, ExternalLink, Clock, RotateCcw } from 'lucide-react'

interface ExerciseCardProps {
  exercise: Exercise
  index: number
}

export function ExerciseCard({ exercise, index }: ExerciseCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  
  const highlightedMuscles = exercise.muscles.split(' · ').map(m => m.toLowerCase())
  const isCompulsory = exercise.compulsory

  return (
    <div 
      className={cn(
        'rounded-xl border overflow-hidden transition-all',
        isCompulsory
          ? 'bg-warning/5 border-warning/30'
          : 'bg-card border-border',
        isExpanded && (isCompulsory ? 'ring-1 ring-warning/50' : 'ring-1 ring-primary/50')
      )}
    >
      {/* Collapsed Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          'w-full p-4 flex items-center gap-4 text-left transition-colors',
          isCompulsory ? 'hover:bg-warning/10' : 'hover:bg-muted/30'
        )}
      >
        {/* Number */}
        <div
          className={cn(
            'size-10 rounded-lg flex items-center justify-center shrink-0',
            isCompulsory ? 'bg-warning/20' : 'bg-primary/20'
          )}
        >
          <span
            className={cn(
              'font-display text-xl',
              isCompulsory ? 'text-warning' : 'text-primary'
            )}
          >
            {index + 1}
          </span>
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-foreground truncate">{exercise.name}</h3>
            {isCompulsory && (
              <span className="text-[10px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-warning/20 text-warning border border-warning/40">
                DAILY
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            {exercise.tags.map((tag, i) => (
              <span 
                key={i}
                className={cn(
                  'text-xs px-2 py-0.5 rounded-full font-medium',
                  tag.c
                )}
                style={{
                  backgroundColor: `color-mix(in oklch, var(${tag.c.replace('bg-', '--color-')}) 20%, transparent)`,
                  color: `var(${tag.c.replace('bg-', '--color-')})`
                }}
              >
                {tag.t}
              </span>
            ))}
            <span className="text-xs text-muted-foreground font-mono">
              {exercise.reps}
            </span>
          </div>
        </div>
        
        {/* Reps/Time indicator */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 text-muted-foreground">
            {exercise.isTime ? (
              <Clock className="size-4" />
            ) : (
              <RotateCcw className="size-4" />
            )}
            <span className="font-mono text-sm font-medium text-foreground">
              {exercise.isTime ? `${exercise.repsNum}s` : exercise.repsNum}
            </span>
          </div>
          <ChevronDown 
            className={cn(
              'size-5 text-muted-foreground transition-transform',
              isExpanded && 'rotate-180'
            )}
          />
        </div>
      </button>
      
      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-border p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Anatomy */}
            <div className="flex flex-col items-center">
              <div className="w-32 h-48 mb-3">
                <AnatomySVG 
                  view={exercise.anatomyView} 
                  highlightedMuscles={highlightedMuscles}
                />
              </div>
              <p className="text-sm text-center text-primary font-medium">{exercise.muscles}</p>
            </div>
            
            {/* Right: Coaching Cues */}
            <div>
              <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">
                COACHING CUES
              </h4>
              <ul className="space-y-2">
                {exercise.cues.map((cue, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                    <span className="text-primary mt-1">•</span>
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
              
              {/* YouTube Link — hidden for placeholder/missing videos */}
              {exercise.ytVideoId && exercise.ytVideoId !== 'TBD' && (
                <a
                  href={`https://www.youtube.com/watch?v=${exercise.ytVideoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-4 text-sm text-primary hover:underline"
                >
                  <ExternalLink className="size-4" />
                  Watch on YouTube
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
