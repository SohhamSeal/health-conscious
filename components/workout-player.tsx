'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { type DayKey } from '@/lib/fitness-data'
import { useFitnessStore } from '@/lib/fitness-store'
import { AnatomySVG } from './anatomy-svg'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { 
  X, Play, Pause, SkipForward, SkipBack, Volume2, VolumeX,
  CheckCircle, Clock, Dumbbell, Music, FastForward
} from 'lucide-react'

type Phase = 'get-ready' | 'exercise' | 'rest'
type SessionType = 'morning' | 'evening'

interface WorkoutPlayerProps {
  dayKey: DayKey
  session: SessionType
  onClose: () => void
}

const GET_READY_TIME = 5
const SET_REST_TIME = 20
const EXERCISE_REST_TIME = 30
const DEFAULT_EXERCISE_TIME = 40
const BGM_TRACKS = ['/audio/track1.mp3', '/audio/track2.mp3']

export function WorkoutPlayer({ dayKey, session, onClose }: WorkoutPlayerProps) {
  const { regime } = useFitnessStore()
  const schedule = regime[dayKey]
  const currentSession = schedule[session]
  const exercises = currentSession.exercises

  const { logWorkout } = useFitnessStore()

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0)
  const [currentSet, setCurrentSet] = useState(1)
  const [phase, setPhase] = useState<Phase>('get-ready')
  const [timeRemaining, setTimeRemaining] = useState(GET_READY_TIME)
  const [isPaused, setIsPaused] = useState(true)
  const [isMuted, setIsMuted] = useState(false)
  const [isBgmOn, setIsBgmOn] = useState(true)
  const [isComplete, setIsComplete] = useState(false)
  const [workoutStartTime] = useState(Date.now())
  const [speakingCue, setSpeakingCue] = useState<number | null>(null)
  const [speechUnlocked, setSpeechUnlocked] = useState(false)

  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const bgmRef = useRef<HTMLAudioElement | null>(null)
  const bgmTrackRef = useRef(0)
  const voicesRef = useRef<SpeechSynthesisVoice[]>([])

  const currentExercise = exercises[currentExerciseIndex]
  // Resolve sets per exercise. Falls back to legacy session-level `rounds` if the
  // exercise doesn't carry its own count (backwards compat with old CSVs).
  const exerciseSets = currentExercise?.sets || currentSession.rounds || 3
  // Last set of the last exercise — moving past this completes the workout.
  const isFinalSet = currentSet >= exerciseSets
  const isLastExercise = currentExerciseIndex === exercises.length - 1

  const getPhaseTime = useCallback((phaseType: Phase): number => {
    switch (phaseType) {
      case 'get-ready':
        return GET_READY_TIME
      case 'exercise':
        return currentExercise?.isTime ? currentExercise.repsNum : DEFAULT_EXERCISE_TIME
      case 'rest':
        // Longer rest when transitioning to the next exercise; shorter between sets
        // of the same exercise.
        return isFinalSet ? EXERCISE_REST_TIME : SET_REST_TIME
      default:
        return 0
    }
  }, [currentExercise, isFinalSet])

  // Preload voices on mount
  useEffect(() => {
    const synth = window.speechSynthesis
    if (!synth) return
    const loadVoices = () => { voicesRef.current = synth.getVoices() }
    loadVoices()
    synth.addEventListener('voiceschanged', loadVoices)
    return () => synth.removeEventListener('voiceschanged', loadVoices)
  }, [])

  // Chrome pauses long-running speech after ~15s without user interaction.
  // Periodically resume to keep it alive.
  useEffect(() => {
    if (isPaused || isComplete) return
    const keepAlive = setInterval(() => {
      const synth = window.speechSynthesis
      if (synth?.speaking) {
        synth.pause()
        synth.resume()
      }
    }, 10000)
    return () => clearInterval(keepAlive)
  }, [isPaused, isComplete])

  const getBestVoice = useCallback((): SpeechSynthesisVoice | null => {
    const voices = voicesRef.current
    if (!voices.length) return null
    const prefs = ['Google US English', 'Google UK English', 'Samantha', 'Karen', 'Daniel', 'Moira', 'Tessa']
    for (const name of prefs) {
      const match = voices.find(v => v.name.includes(name))
      if (match) return match
    }
    return voices.find(v => v.lang.startsWith('en') && !v.localService) 
      || voices.find(v => v.lang.startsWith('en')) 
      || null
  }, [])

  const speak = useCallback((text: string) => {
    if (isMuted || typeof window === 'undefined') return
    const synth = window.speechSynthesis
    if (!synth) return

    // Cancel any queued/ongoing speech to prevent doubling
    if (synth.speaking || synth.pending) synth.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.95
    utterance.pitch = 1.05
    utterance.volume = 1
    const voice = getBestVoice()
    if (voice) utterance.voice = voice

    // Chrome needs a microtask gap after cancel() before speaking
    requestAnimationFrame(() => {
      synth.speak(utterance)
    })
  }, [isMuted, getBestVoice])

  // BGM setup
  useEffect(() => {
    const audio = new Audio(BGM_TRACKS[0])
    audio.loop = false
    audio.volume = 0.3
    audio.onended = () => {
      bgmTrackRef.current = (bgmTrackRef.current + 1) % BGM_TRACKS.length
      audio.src = BGM_TRACKS[bgmTrackRef.current]
      audio.play().catch(() => {})
    }
    bgmRef.current = audio

    return () => {
      audio.pause()
      audio.src = ''
    }
  }, [])

  useEffect(() => {
    const audio = bgmRef.current
    if (!audio) return
    if (isPaused || !isBgmOn) {
      audio.pause()
    } else {
      audio.play().catch(() => {})
    }
  }, [isPaused, isBgmOn])

  const handlePlayPause = () => {
    const willPlay = isPaused

    if (willPlay && !speechUnlocked) {
      const synth = window.speechSynthesis
      if (synth) {
        synth.cancel()
        const warm = new SpeechSynthesisUtterance('Let\'s go!')
        warm.rate = 0.95
        warm.pitch = 1.05
        warm.volume = 1
        const voice = getBestVoice()
        if (voice) warm.voice = voice
        synth.speak(warm)
      }
      setSpeechUnlocked(true)
    }

    setIsPaused(!isPaused)
  }
  
  const nextPhase = useCallback(() => {
    if (phase === 'get-ready') {
      setPhase('exercise')
      setTimeRemaining(getPhaseTime('exercise'))
      speak(`Start! ${currentExercise?.name}`)
    } else if (phase === 'exercise') {
      // End of session: last set of the last exercise.
      if (isLastExercise && isFinalSet) {
        setIsComplete(true)
        if (bgmRef.current) bgmRef.current.pause()
        speak('Workout complete! Great job!')
        return
      }

      setPhase('rest')
      setTimeRemaining(getPhaseTime('rest'))

      if (isFinalSet) {
        speak(`Done with ${currentExercise?.name}. Rest. Next up: ${exercises[currentExerciseIndex + 1]?.name}`)
      } else {
        speak(`Set ${currentSet} done. Rest. Next set coming.`)
      }
    } else if (phase === 'rest') {
      // After rest: either start next set of same exercise, or move to next exercise.
      if (isFinalSet) {
        setCurrentExerciseIndex(prev => prev + 1)
        setCurrentSet(1)
        speak('Get ready!')
      } else {
        setCurrentSet(prev => prev + 1)
        speak(`Set ${currentSet + 1}. Get ready!`)
      }

      setPhase('get-ready')
      setTimeRemaining(GET_READY_TIME)
    }
  }, [phase, currentExercise, currentExerciseIndex, currentSet, exercises, isLastExercise, isFinalSet, getPhaseTime, speak])
  
  useEffect(() => {
    if (isPaused || isComplete) return
    
    timerRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          nextPhase()
          return 0
        }
        
        if (prev <= 4 && prev > 1 && !isMuted) {
          speak(String(prev - 1))
        }
        
        return prev - 1
      })
    }, 1000)
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isPaused, isComplete, nextPhase, isMuted, speak])
  
  useEffect(() => {
    if (phase !== 'exercise' || isPaused || !currentExercise?.voiceCues.length) return
    
    const totalTime = getPhaseTime('exercise')
    const interval = totalTime / (currentExercise.voiceCues.length + 1)
    const cueIndex = Math.floor((totalTime - timeRemaining) / interval)
    
    if (cueIndex < currentExercise.voiceCues.length && cueIndex !== speakingCue) {
      setSpeakingCue(cueIndex)
      speak(currentExercise.voiceCues[cueIndex])
    }
  }, [timeRemaining, phase, isPaused, currentExercise, getPhaseTime, speakingCue, speak])
  
  const handleSkip = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    setSpeakingCue(null)
    nextPhase()
  }
  
  const handlePrev = () => {
    setSpeakingCue(null)
    // Step back one set; if we're already on set 1, drop back to last set of previous exercise.
    if (currentSet > 1) {
      setCurrentSet(prev => prev - 1)
      setPhase('get-ready')
      setTimeRemaining(GET_READY_TIME)
    } else if (currentExerciseIndex > 0) {
      const prevIdx = currentExerciseIndex - 1
      const prevSets = exercises[prevIdx]?.sets || currentSession.rounds || 3
      setCurrentExerciseIndex(prevIdx)
      setCurrentSet(prevSets)
      setPhase('get-ready')
      setTimeRemaining(GET_READY_TIME)
    }
  }

  // Index of the first non-compulsory exercise. -1 means this session is warm-up only
  // (e.g. Sat/Sun) and the skip button should not appear.
  const firstMainIdx = exercises.findIndex((e) => !e.compulsory)
  const isOnCompulsory = !!currentExercise?.compulsory
  const canSkipWarmup = isOnCompulsory && firstMainIdx >= 0

  const handleSkipWarmup = () => {
    if (!canSkipWarmup) return
    if (timerRef.current) clearInterval(timerRef.current)
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    setSpeakingCue(null)
    setCurrentExerciseIndex(firstMainIdx)
    setCurrentSet(1)
    setPhase('get-ready')
    setTimeRemaining(GET_READY_TIME)
    speak('Skipping warm-up. Get ready for the main session.')
  }

  const handleClose = () => {
    if (bgmRef.current) bgmRef.current.pause()
    if (window.speechSynthesis) window.speechSynthesis.cancel()
    onClose()
  }
  
  const handleLogWorkout = () => {
    const today = new Date().toISOString().split('T')[0]
    logWorkout(today)
    handleClose()
  }
  
  // Total sets across the whole session (sum of each exercise's set count).
  const totalSets = exercises.reduce(
    (acc, ex) => acc + (ex.sets || currentSession.rounds || 3),
    0
  )
  // Sets completed so far: every set fully done in earlier exercises, plus the
  // sets done within the current exercise.
  const completedSets =
    exercises.slice(0, currentExerciseIndex).reduce(
      (acc, ex) => acc + (ex.sets || currentSession.rounds || 3),
      0
    ) + (currentSet - 1)
  const progressPercent = totalSets > 0 ? (completedSets / totalSets) * 100 : 0
  
  const maxTime = getPhaseTime(phase)
  const ringProgress = ((maxTime - timeRemaining) / maxTime) * 100
  const circumference = 2 * Math.PI * 90
  const strokeDashoffset = circumference - (ringProgress / 100) * circumference
  
  const phaseColors = {
    'get-ready': 'text-get-ready',
    'exercise': 'text-exercise',
    'rest': 'text-rest'
  }
  
  const phaseLabels = {
    'get-ready': 'GET READY',
    'exercise': 'EXERCISE',
    'rest': 'REST'
  }
  
  if (isComplete) {
    const workoutDuration = Math.round((Date.now() - workoutStartTime) / 60000)
    
    return (
      <div className="fixed inset-0 z-50 bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="font-display text-7xl md:text-8xl text-primary mb-4">DONE!</div>
          <p className="text-xl text-foreground mb-8">
            {session.toUpperCase()} SESSION COMPLETE
          </p>
          
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-card rounded-xl border border-border p-4">
              <Clock className="size-6 text-primary mx-auto mb-2" />
              <div className="font-display text-2xl">{workoutDuration}</div>
              <div className="text-xs text-muted-foreground">MINUTES</div>
            </div>
            <div className="bg-card rounded-xl border border-border p-4">
              <Dumbbell className="size-6 text-accent mx-auto mb-2" />
              <div className="font-display text-2xl">{exercises.length}</div>
              <div className="text-xs text-muted-foreground">EXERCISES</div>
            </div>
            <div className="bg-card rounded-xl border border-border p-4">
              <CheckCircle className="size-6 text-success mx-auto mb-2" />
              <div className="font-display text-2xl">{totalSets}</div>
              <div className="text-xs text-muted-foreground">SETS</div>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground mb-6">
            {session === 'morning' ? 'Evening session available later!' : 'Great work today!'}
          </p>
          
          <div className="flex flex-col gap-3">
            <Button size="lg" onClick={handleLogWorkout} className="w-full">
              LOG THIS WORKOUT
            </Button>
            <Button variant="outline" size="lg" onClick={handleClose} className="w-full">
              BACK TO PLAN
            </Button>
          </div>
        </div>
      </div>
    )
  }
  
  const highlightedMuscles = currentExercise?.muscles.split(' · ').map(m => m.toLowerCase()) || []
  
  return (
    <div className="fixed inset-0 z-50 bg-background overflow-auto">
      {/* Top Bar */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b border-border z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl text-foreground">WORKOUT PLAYER</h1>
            <p className="text-xs text-muted-foreground font-mono">
              Exercise {currentExerciseIndex + 1} of {exercises.length} · Set {currentSet} of {exerciseSets}
              {isOnCompulsory && (
                <span className="ml-2 px-1.5 py-0.5 rounded bg-warning/20 text-warning text-[10px] font-bold tracking-wider">
                  WARM-UP
                </span>
              )}
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            {Array.from({ length: exerciseSets }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  'size-3 rounded-full transition-colors',
                  i + 1 < currentSet ? 'bg-primary' :
                  i + 1 === currentSet ? 'bg-primary/50 ring-2 ring-primary' :
                  'bg-muted'
                )}
              />
            ))}
          </div>
          
          <Button variant="ghost" size="icon" onClick={handleClose}>
            <X className="size-5" />
          </Button>
        </div>
        
        <div className="h-1 bg-muted">
          <div 
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Video & Timer */}
        <div className="space-y-6">
          {/* YouTube Video — show TBD card instead of broken iframe when video isn't set yet */}
          <div className="aspect-video bg-card rounded-xl overflow-hidden border border-border">
            {!currentExercise?.ytVideoId || currentExercise.ytVideoId === 'TBD' ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 gap-2">
                <div className="font-display text-3xl text-muted-foreground">VIDEO TBD</div>
                <p className="text-sm text-muted-foreground max-w-xs">
                  No demo video set for this exercise yet. Form cues are listed on the right.
                </p>
              </div>
            ) : (
              <iframe
                src={`https://www.youtube.com/embed/${currentExercise.ytVideoId}?start=${currentExercise.ytStartSec || 0}&autoplay=${isPaused ? 0 : 1}&mute=1`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
          </div>
          
          {/* Phase Badge */}
          <div className="text-center">
            <span className={cn(
              'inline-block px-4 py-1.5 rounded-full text-sm font-mono font-bold uppercase',
              phase === 'get-ready' && 'bg-get-ready/20 text-get-ready',
              phase === 'exercise' && 'bg-exercise/20 text-exercise',
              phase === 'rest' && 'bg-rest/20 text-rest'
            )}>
              {phaseLabels[phase]}
            </span>
          </div>
          
          {/* Exercise Name & Reps */}
          <div className="text-center">
            <h2 className="font-display text-3xl md:text-4xl text-foreground mb-2">
              {phase === 'rest'
                ? (isFinalSet
                    ? (currentExerciseIndex < exercises.length - 1
                        ? `UP NEXT: ${exercises[currentExerciseIndex + 1]?.name}`
                        : 'FINAL STRETCH!')
                    : `${currentExercise?.name} · SET ${currentSet + 1} INCOMING`)
                : currentExercise?.name
              }
            </h2>
            {phase === 'exercise' && (
              <p className="text-xl text-primary font-mono">
                {currentExercise?.reps}
                <span className="text-muted-foreground"> · Set {currentSet}/{exerciseSets}</span>
              </p>
            )}
          </div>
          
          {/* Circular Timer */}
          <div className="flex justify-center">
            <div className="relative size-52">
              <svg className="size-full -rotate-90">
                <circle
                  cx="104"
                  cy="104"
                  r="90"
                  fill="none"
                  stroke="var(--color-muted)"
                  strokeWidth="8"
                />
                <circle
                  cx="104"
                  cy="104"
                  r="90"
                  fill="none"
                  stroke={
                    timeRemaining <= 3 ? 'var(--color-danger)' :
                    timeRemaining <= 5 ? 'var(--color-warning)' :
                    phase === 'get-ready' ? 'var(--color-get-ready)' :
                    phase === 'exercise' ? 'var(--color-exercise)' :
                    'var(--color-rest)'
                  }
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-1000 linear"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className={cn(
                  'font-display text-6xl',
                  timeRemaining <= 3 ? 'text-danger' :
                  timeRemaining <= 5 ? 'text-warning' :
                  phaseColors[phase]
                )}>
                  {timeRemaining}
                </span>
              </div>
            </div>
          </div>
          
          {/* Controls */}
          <div className="flex items-center justify-center gap-4">
            <Button variant="outline" size="icon" onClick={handlePrev}>
              <SkipBack className="size-5" />
            </Button>
            <Button 
              size="lg" 
              className="size-14 rounded-full"
              onClick={handlePlayPause}
            >
              {isPaused ? <Play className="size-6" /> : <Pause className="size-6" />}
            </Button>
            <Button variant="outline" size="icon" onClick={handleSkip}>
              <SkipForward className="size-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsMuted(!isMuted)}
              title={isMuted ? 'Unmute voice cues' : 'Mute voice cues'}
            >
              {isMuted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsBgmOn(!isBgmOn)}
              title={isBgmOn ? 'Turn off music' : 'Turn on music'}
              className={cn(!isBgmOn && 'opacity-40')}
            >
              <Music className="size-5" />
            </Button>
          </div>

          {/* Jump past the daily posture routine straight to the main session */}
          {canSkipWarmup && (
            <div className="flex justify-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSkipWarmup}
                className="text-warning hover:bg-warning/10 hover:text-warning border border-warning/30"
              >
                <FastForward className="size-4 mr-1.5" />
                SKIP WARM-UP
              </Button>
            </div>
          )}
        </div>
        
        {/* Right: Info Panel */}
        <div className="space-y-6">
          {/* Muscle Focus */}
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">
              MUSCLE FOCUS
            </h3>
            <div className="flex items-center gap-6">
              <div className="w-24 h-36">
                <AnatomySVG 
                  view={currentExercise?.anatomyView || 'front'} 
                  highlightedMuscles={highlightedMuscles}
                />
              </div>
              <p className="text-lg text-primary font-medium">{currentExercise?.muscles}</p>
            </div>
          </div>
          
          {/* Coaching Cues */}
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">
              COACHING CUES
            </h3>
            <ul className="space-y-3">
              {currentExercise?.cues.map((cue, i) => (
                <li 
                  key={i} 
                  className={cn(
                    'flex items-start gap-2 text-sm transition-colors',
                    speakingCue === i && phase === 'exercise'
                      ? 'text-primary font-medium'
                      : 'text-foreground'
                  )}
                >
                  <span className="text-primary mt-0.5">•</span>
                  <span>{cue}</span>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Exercise Queue */}
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">
              UP NEXT
            </h3>
            <div className="space-y-2 max-h-48 overflow-auto">
              {exercises.map((ex, i) => (
                <div
                  key={ex.id}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors border-l-2',
                    i < currentExerciseIndex && 'opacity-50',
                    i === currentExerciseIndex && (ex.compulsory
                      ? 'bg-warning/10 border-l-warning'
                      : 'bg-primary/10 border-l-primary'),
                    i !== currentExerciseIndex && (ex.compulsory
                      ? 'bg-warning/5 border-l-warning/50'
                      : 'bg-muted/30 border-l-transparent')
                  )}
                >
                  <div className={cn(
                    'size-6 rounded-full flex items-center justify-center text-xs font-mono',
                    i < currentExerciseIndex && (ex.compulsory
                      ? 'bg-warning text-background'
                      : 'bg-primary text-primary-foreground'),
                    i === currentExerciseIndex && (ex.compulsory
                      ? 'bg-warning/20 text-warning'
                      : 'bg-primary/20 text-primary'),
                    i > currentExerciseIndex && 'bg-muted text-muted-foreground'
                  )}>
                    {i < currentExerciseIndex ? <CheckCircle className="size-4" /> : i + 1}
                  </div>
                  <span className={cn(
                    'text-sm truncate flex-1',
                    i === currentExerciseIndex ? 'text-foreground font-medium' : 'text-muted-foreground'
                  )}>
                    {ex.name}
                  </span>
                  {ex.compulsory && (
                    <span className="text-[9px] font-bold tracking-wider px-1 py-0.5 rounded bg-warning/15 text-warning border border-warning/30 shrink-0">
                      DAILY
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
