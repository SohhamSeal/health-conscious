'use client'

import { cn } from '@/lib/utils'

interface AnatomySVGProps {
  view: 'front' | 'back'
  highlightedMuscles: string[]
  className?: string
}

const muscleGroups = {
  front: {
    chest: 'M60 55 Q75 50 90 55 L88 75 Q75 80 62 75 Z',
    shoulders: 'M45 50 Q55 45 60 55 L55 65 Q50 60 45 60 Z M90 55 Q95 45 105 50 L105 60 Q100 60 95 65 Z',
    abs: 'M62 80 Q75 78 88 80 L86 120 Q75 125 64 120 Z',
    quads: 'M55 130 Q60 125 68 130 L66 180 Q58 185 52 180 Z M82 130 Q90 125 95 130 L98 180 Q92 185 84 180 Z',
    arms: 'M40 60 Q45 55 48 62 L45 90 Q40 92 38 88 Z M102 62 Q105 55 110 60 L112 88 Q110 92 105 90 Z',
    core: 'M58 82 Q75 78 92 82 L90 118 Q75 122 60 118 Z'
  },
  back: {
    back: 'M58 55 Q75 50 92 55 L90 100 Q75 105 60 100 Z',
    lats: 'M50 65 Q58 60 60 75 L58 95 Q52 90 48 85 Z M90 75 Q92 60 100 65 L102 85 Q98 90 92 95 Z',
    glutes: 'M55 105 Q75 100 95 105 L92 130 Q75 135 58 130 Z',
    hamstrings: 'M55 135 Q62 130 68 135 L66 180 Q58 185 52 180 Z M82 135 Q88 130 95 135 L98 180 Q92 185 84 180 Z',
    traps: 'M60 45 Q75 40 90 45 L88 55 Q75 58 62 55 Z',
    shoulders: 'M42 48 Q52 42 58 50 L54 60 Q48 58 42 55 Z M92 50 Q98 42 108 48 L108 55 Q102 58 96 60 Z'
  }
}

const getMuscleColor = (muscle: string, highlighted: string[]) => {
  const isHighlighted = highlighted.some(h => 
    muscle.toLowerCase().includes(h.toLowerCase()) ||
    h.toLowerCase().includes(muscle.toLowerCase())
  )
  return isHighlighted ? 'fill-danger' : 'fill-muted/50'
}

export function AnatomySVG({ view, highlightedMuscles, className }: AnatomySVGProps) {
  const muscles = muscleGroups[view]
  
  return (
    <svg
      viewBox="0 0 150 220"
      className={cn('w-full h-full', className)}
    >
      {/* Body outline */}
      <ellipse cx="75" cy="25" rx="20" ry="22" className="fill-muted/30 stroke-border" strokeWidth="1" />
      
      {/* Neck */}
      <rect x="68" y="42" width="14" height="10" className="fill-muted/30" />
      
      {/* Torso */}
      <path 
        d="M45 52 Q50 48 60 50 Q75 48 90 50 Q100 48 105 52 L108 95 Q105 130 95 135 L55 135 Q45 130 42 95 Z"
        className="fill-muted/30 stroke-border"
        strokeWidth="1"
      />
      
      {/* Legs */}
      <path 
        d="M55 135 Q48 140 45 180 Q44 200 50 215 L70 215 L68 180 Q66 140 68 135 Z"
        className="fill-muted/30 stroke-border"
        strokeWidth="1"
      />
      <path 
        d="M82 135 Q84 140 82 180 L80 215 L100 215 Q106 200 105 180 Q102 140 95 135 Z"
        className="fill-muted/30 stroke-border"
        strokeWidth="1"
      />
      
      {/* Arms */}
      <path 
        d="M42 52 Q35 55 32 70 Q28 90 30 105 L42 105 Q45 90 46 75 Q47 60 45 52 Z"
        className="fill-muted/30 stroke-border"
        strokeWidth="1"
      />
      <path 
        d="M108 52 Q115 55 118 70 Q122 90 120 105 L108 105 Q105 90 104 75 Q103 60 105 52 Z"
        className="fill-muted/30 stroke-border"
        strokeWidth="1"
      />
      
      {/* Highlighted muscle groups */}
      {Object.entries(muscles).map(([muscle, path]) => (
        <path
          key={muscle}
          d={path}
          className={cn(
            'transition-colors duration-300',
            getMuscleColor(muscle, highlightedMuscles)
          )}
          opacity={getMuscleColor(muscle, highlightedMuscles) === 'fill-danger' ? 0.8 : 0.3}
        />
      ))}
    </svg>
  )
}
