// Generates recomp-week1.csv from the structured Recomp Program data (sourced from
// sohham_workout_program.html). Run with: node scripts/generate-recomp-csv.mjs
// Output: recomp-week1.csv at repo root.
//
// Notes:
// - The 5-exercise daily posture routine is emitted ONCE at the top with
//   Day='compulsory'. The CSV parser fans it out into every day's morning session
//   automatically — single source of truth.
// - Mon-Fri get day-specific main rows. Sat/Sun get NO rows (the parser gives
//   them just the compulsory routine via fan-out).
// - Per-exercise `sets` lives in the 27th CSV column.
// - Videos not yet sent are marked `TBD` (workout-player shows a placeholder card).

import { writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT_PATH = resolve(__dirname, '..', 'recomp-week1.csv')

const HEADERS = [
  'Day', 'Session', 'SessionLabel', 'Duration', 'Rounds',
  'Name', 'Reps', 'RepsNum', 'IsTime', 'Muscles', 'MuscleGroup',
  'Tag1', 'Tag2', 'Tag3',
  'Cue1', 'Cue2', 'Cue3', 'Cue4', 'Cue5', 'Cue6',
  'Voice1', 'Voice2', 'Voice3', 'Voice4',
  'YouTubeVideoId', 'YouTubeStartSec',
  'Sets',
]

// Daily posture routine — same on EVERY day (training and rest).
// Tag colors: tag-g=green, tag-b=blue, tag-y=yellow, tag-r=red.
const POSTURE_ROUTINE = [
  {
    name: 'GLUTE BRIDGE',
    reps: '15 reps · 2s hold',
    repsNum: 15, isTime: false, sets: 3,
    muscles: 'Glutes · Lower Back', muscleGroup: 'legs',
    tags: ['Glutes:tag-g', 'Posture:tag-y', '15 reps:tag-b'],
    cues: [
      'Lie on back, knees bent, feet flat hip-width',
      'Drive hips up by squeezing glutes',
      'Squeeze HARD at the top — 2 second hold',
      'Hips, knees, shoulders form a straight line',
      'Lower with control',
      'Core engaged throughout',
    ],
    yt: 'WtilA9IJX1c', start: 14,
  },
  {
    name: 'DEAD BUG',
    reps: '8 slow reps',
    repsNum: 8, isTime: false, sets: 3,
    muscles: 'Deep Core · Stability', muscleGroup: 'core',
    tags: ['Deep Core:tag-g', 'Posture:tag-y', '8 reps:tag-b'],
    cues: [
      'Lie on back, arms straight up, knees bent 90°',
      'Lower opposite arm and leg slowly — 3 seconds out',
      'Lower back PRESSED into floor — never arches',
      'Return with control — 3 seconds back',
      'Slow is the point — no rushing',
      'Alternate sides each rep',
    ],
    yt: 'g_BYB0R-4Ws', start: 3,
  },
  {
    name: '90-90 HIP FLEXOR STRETCH',
    reps: '60s each side',
    repsNum: 120, isTime: true, sets: 1,
    muscles: 'Hip Flexors · Glutes', muscleGroup: 'legs',
    tags: ['Stretch:tag-b', 'Mobility:tag-y', '60s/side:tag-b'],
    cues: [
      'Front leg 90° at hip and knee',
      'Back leg 90° at hip and knee',
      'Sit tall — chest lifted',
      'Tilt pelvis under to feel front-hip stretch',
      '60 seconds each side',
      'Breathe deeply throughout',
    ],
    yt: 'P4GfbdNvOT8', start: 23,
  },
  {
    name: 'WALL ANGEL',
    reps: '10 slow reps',
    repsNum: 10, isTime: false, sets: 2,
    muscles: 'Upper Back · Shoulders', muscleGroup: 'back',
    tags: ['Upper Back:tag-g', 'Posture:tag-y', '10 reps:tag-b'],
    cues: [
      'Back flat against wall — heels, butt, head touching',
      'Arms in goal-post position against wall',
      'Slide arms up and down maintaining contact',
      'Elbows stay on wall throughout',
      'Slow and controlled — 10 reps',
      'If wrists leave wall, reduce range',
    ],
    yt: 'cvx06snMQ3A', start: 0,
  },
  {
    name: 'CHEST DOORFRAME STRETCH',
    reps: '30s hold',
    repsNum: 30, isTime: true, sets: 1,
    muscles: 'Chest · Front Shoulders', muscleGroup: 'chest',
    tags: ['Stretch:tag-b', 'Mobility:tag-y', '30s:tag-b'],
    cues: [
      'Stand in doorway, forearm on doorframe at 90°',
      'Step through to feel chest stretch',
      'Hold 30 seconds — switch sides',
      'Feel pec stretch, not shoulder pain',
      'Breathe deeply',
      'Both sides',
    ],
    yt: 'B9uY01NoqBg', start: 0,
  },
]

// Main workouts per training day — exercises layered AFTER the posture routine.
const DAYS = {
  mon: {
    sessionLabel: 'Morning · Back + Biceps',
    duration: 45,
    main: [
      {
        name: 'SUPERMAN HOLD',
        reps: '12 reps · 3s hold', repsNum: 12, isTime: false, sets: 3,
        muscles: 'Lower Back · Erectors', muscleGroup: 'back',
        tags: ['Lower Back:tag-g', '12 reps:tag-b'],
        cues: [
          'Lie face down — arms extended overhead',
          'Lift arms, chest, and legs OFF the mat',
          'Hold 3 seconds at the top',
          'Squeeze glutes and lower back',
          'Lower with control',
          'Repeat for 12 reps',
        ],
        yt: 'J9zXkxUAfUA', start: 0,
      },
      {
        name: 'PRONE Y-T-W',
        reps: '10 each shape', repsNum: 30, isTime: false, sets: 3,
        muscles: 'Postural Back · Shoulders', muscleGroup: 'back',
        tags: ['Upper Back:tag-g', 'Posture:tag-y', '10 each:tag-b'],
        cues: [
          'Lie face down — arms forming Y position',
          '10 reps in Y, then T (arms wide), then W (elbows bent)',
          'Lift arms off floor in each position',
          'Squeeze upper back hard each rep',
          'Slow and controlled',
          '30 reps total — 10 per shape',
        ],
        yt: 'QdGTI4Lshg4', start: 3,
      },
      {
        name: 'REVERSE SNOW ANGEL',
        reps: '15 reps', repsNum: 15, isTime: false, sets: 3,
        muscles: 'Upper Back · Rear Delts', muscleGroup: 'back',
        tags: ['Mid Back:tag-g', 'Upper Back:tag-g', '15 reps:tag-b'],
        cues: [
          'Lie face down, arms at sides palms down',
          'Lift arms slightly off floor — keep them up',
          'Sweep arms overhead like making a snow angel',
          'Squeeze upper back as arms return to sides',
          'Keep head down — neutral neck',
          'Slow and controlled',
        ],
        yt: '0qLP2RNKX4A', start: 9,
      },
      {
        name: 'DOORFRAME / TABLE ROW',
        reps: '12 reps', repsNum: 12, isTime: false, sets: 4,
        muscles: 'Mid Back · Lats', muscleGroup: 'back',
        tags: ['Mid Back:tag-g', 'Lats:tag-g', '12 reps:tag-b'],
        cues: [
          'Lie under sturdy table — grip the edge',
          'Body straight from head to heels',
          'Pull chest up to the table edge',
          'Squeeze shoulder blades together',
          'Lower with control — 3 seconds',
          'No table? Use doorframe — same motion',
        ],
        yt: 'FVxT8QuAU-0', start: 0,
      },
      {
        name: 'BAND/TOWEL PULL-APART',
        reps: '20 reps', repsNum: 20, isTime: false, sets: 3,
        muscles: 'Upper Back · Rear Delts', muscleGroup: 'back',
        tags: ['Rear Delt:tag-b', 'Upper Back:tag-g', '20 reps:tag-b'],
        cues: [
          'Hold towel/band taut at chest height',
          'Arms straight — slight bend at elbow only',
          'Pull apart until arms are wide',
          'Squeeze rear delts and shoulder blades',
          'Slow return — fight the band',
          '20 controlled reps',
        ],
        yt: 'bYsgk9SrJ48', start: 17,
      },
      {
        name: 'CHIN-UP (OR NEGATIVE)',
        reps: 'Max reps', repsNum: 8, isTime: false, sets: 3,
        muscles: 'Biceps · Back', muscleGroup: 'back',
        tags: ['Biceps:tag-g', 'Back:tag-g', 'Max:tag-r'],
        cues: [
          'Underhand grip — palms toward you',
          'If no full chin-up: jump to top position',
          'Lower slowly — 5 seconds down (negative)',
          'Squeeze biceps and back at top',
          'Max reps with good form',
          'Stop when form breaks',
        ],
        yt: 'otG1M7Xl64I', start: 0,
      },
      {
        name: 'TOWEL BICEP CURL',
        reps: '15 reps', repsNum: 15, isTime: false, sets: 3,
        muscles: 'Biceps · Forearms', muscleGroup: 'arms',
        tags: ['Biceps:tag-g', 'Forearms:tag-b', '15 reps:tag-b'],
        cues: [
          'Step on center of towel with both feet',
          'Hold ends in each hand',
          'Curl handles up — same as dumbbell curl',
          'Squeeze biceps hard at top',
          'Slow lowering — 3 seconds',
          'Elbows pinned to sides',
        ],
        yt: 'kx_CogPXDJ0', start: 14,
      },
    ],
  },
  tue: {
    sessionLabel: 'Morning · Glutes + Hamstrings',
    duration: 45,
    main: [
      {
        name: 'GLUTE BRIDGE',
        reps: '20 reps', repsNum: 20, isTime: false, sets: 4,
        muscles: 'Glutes · Hamstrings', muscleGroup: 'legs',
        tags: ['Glutes:tag-g', 'Hamstrings:tag-g', '20 reps:tag-b'],
        cues: [
          'Lie on back, knees bent feet hip-width',
          'Drive hips up — squeeze glutes hard',
          '2-second hold at the top',
          'Most important exercise for you',
          'Lower with control',
          'Core engaged throughout',
        ],
        yt: 'WtilA9IJX1c', start: 14,
      },
      {
        name: 'SINGLE-LEG GLUTE BRIDGE',
        reps: '12 each side', repsNum: 24, isTime: false, sets: 3,
        muscles: 'Glutes · Stability', muscleGroup: 'legs',
        tags: ['Glutes:tag-g', 'Single-Leg:tag-r', '12/side:tag-b'],
        cues: [
          'Glute bridge but one leg extended straight',
          'Drive hips up using grounded leg',
          '2-second hold at top',
          'Builds glute imbalance correction',
          'Lower with control',
          '12 per side',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'HIP THRUST (FLOOR)',
        reps: '15 reps', repsNum: 15, isTime: false, sets: 4,
        muscles: 'Glutes · Lower Back', muscleGroup: 'legs',
        tags: ['Glutes:tag-g', 'Hip Thrust:tag-y', '15 reps:tag-b'],
        cues: [
          'Upper back on sofa edge — feet flat on floor',
          'Same as glute bridge but greater range',
          'Drive hips up — torso parallel to floor at top',
          'Squeeze glutes hard',
          '2-second hold at top',
          'Lower with control',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'BODYWEIGHT ROMANIAN DEADLIFT',
        reps: '12 reps', repsNum: 12, isTime: false, sets: 4,
        muscles: 'Hamstrings · Glutes', muscleGroup: 'legs',
        tags: ['Hamstrings:tag-g', 'Glutes:tag-g', '12 reps:tag-b'],
        cues: [
          'Stand tall, slight knee bend',
          'Hinge at hips — push butt back',
          'Feel stretch in hamstrings',
          'Back stays flat throughout',
          'Drive hips forward to stand',
          'Squeeze glutes at top',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'SINGLE-LEG RDL',
        reps: '10 each side', repsNum: 20, isTime: false, sets: 3,
        muscles: 'Hamstrings · Balance', muscleGroup: 'legs',
        tags: ['Hamstrings:tag-g', 'Balance:tag-y', '10/side:tag-b'],
        cues: [
          'Balance on one leg',
          'Hinge at hip — back leg lifts behind',
          'Reach hands toward ground',
          'Slow and controlled',
          'Return to standing with glute squeeze',
          '10 per side',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'DONKEY KICK',
        reps: '15 each side', repsNum: 30, isTime: false, sets: 3,
        muscles: 'Glutes · Lower Back', muscleGroup: 'legs',
        tags: ['Glutes:tag-g', 'Lower Back:tag-g', '15/side:tag-b'],
        cues: [
          'On all fours — wrists under shoulders',
          'Knee bent 90° — kick foot up to ceiling',
          'Squeeze glute HARD at the top',
          'Hips stay level — no rotation',
          'Lower with control',
          '15 per side',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'FIRE HYDRANT',
        reps: '15 each side', repsNum: 30, isTime: false, sets: 3,
        muscles: 'Glutes Medius · Hips', muscleGroup: 'legs',
        tags: ['Glute Medius:tag-g', 'Hips:tag-b', '15/side:tag-b'],
        cues: [
          'On all fours — knee bent 90°',
          'Lift leg out to the side',
          'Targets glute medius (side glutes)',
          'Hips stay square — minimize rotation',
          'Slow and controlled',
          '15 per side',
        ],
        yt: 'TBD', start: 0,
      },
    ],
  },
  wed: {
    sessionLabel: 'Morning · Chest + Triceps + Shoulders',
    duration: 45,
    main: [
      {
        name: 'STANDARD PUSH-UP',
        reps: 'Max-2 reps', repsNum: 12, isTime: false, sets: 4,
        muscles: 'Chest · Triceps', muscleGroup: 'chest',
        tags: ['Chest:tag-g', 'Triceps:tag-g', 'Max-2:tag-r'],
        cues: [
          'Hands shoulder-width apart',
          'Body straight from head to heels',
          'Lower chest to floor — full range',
          'Elbows at 45° — not flared out',
          'Push up explosively',
          'Stop 2 reps before failure',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'WIDE PUSH-UP',
        reps: '12 reps', repsNum: 12, isTime: false, sets: 3,
        muscles: 'Chest · Outer Shoulders', muscleGroup: 'chest',
        tags: ['Chest:tag-g', 'Shoulders:tag-b', '12 reps:tag-b'],
        cues: [
          'Hands wider than shoulder-width',
          'More chest activation than standard',
          'Lower chest to floor',
          'Push up with control',
          'Core stays tight',
          '12 controlled reps',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'DECLINE PUSH-UP',
        reps: '10 reps', repsNum: 10, isTime: false, sets: 3,
        muscles: 'Upper Chest · Front Delts', muscleGroup: 'chest',
        tags: ['Upper Chest:tag-g', 'Front Delt:tag-b', '10 reps:tag-b'],
        cues: [
          'Feet elevated on chair',
          'Hands shoulder-width on floor',
          'Hits upper chest and front shoulders',
          'Lower chest toward floor',
          'Push up with full extension',
          '10 controlled reps',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'DIAMOND PUSH-UP',
        reps: '8-10 reps', repsNum: 9, isTime: false, sets: 3,
        muscles: 'Triceps · Inner Chest', muscleGroup: 'chest',
        tags: ['Triceps:tag-g', 'Inner Chest:tag-g', '8-10:tag-b'],
        cues: [
          'Hands together — thumbs and index touching',
          'Form a diamond shape',
          'Elbows tucked close to body',
          'Lower chest toward diamond',
          'Push up — squeeze triceps',
          '8-10 reps with good form',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'PIKE PUSH-UP',
        reps: '10 reps', repsNum: 10, isTime: false, sets: 3,
        muscles: 'Shoulders · Triceps', muscleGroup: 'shoulders',
        tags: ['Shoulders:tag-b', 'Triceps:tag-g', '10 reps:tag-b'],
        cues: [
          'Start in downward-dog — hips high',
          'Lower head between hands',
          'Hips stay HIGH throughout',
          'Push back up — straighten arms',
          'Right shoulder: be careful with range',
          '10 controlled reps',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'TRICEP DIP (CHAIR)',
        reps: '12 reps', repsNum: 12, isTime: false, sets: 3,
        muscles: 'Triceps · Chest', muscleGroup: 'arms',
        tags: ['Triceps:tag-g', 'Chair:tag-y', '12 reps:tag-b'],
        cues: [
          'Hands on chair edge behind you',
          'Legs extended out in front',
          'Lower body — elbows bend back',
          'Press up to start',
          'Keep elbows tracking back, not flaring',
          '12 controlled reps',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'SHOULDER TAP PLANK',
        reps: '20 taps', repsNum: 20, isTime: false, sets: 3,
        muscles: 'Core · Shoulders', muscleGroup: 'core',
        tags: ['Core:tag-g', 'Shoulders:tag-b', '20 taps:tag-b'],
        cues: [
          'High plank position',
          'Tap right shoulder with left hand',
          'Then tap left shoulder with right hand',
          'Minimize hip rotation',
          'Core stays tight',
          '20 taps total — 10 per side',
        ],
        yt: 'TBD', start: 0,
      },
    ],
  },
  thu: {
    sessionLabel: 'Morning · Quads + Core',
    duration: 45,
    main: [
      {
        name: 'BODYWEIGHT SQUAT',
        reps: '20 reps', repsNum: 20, isTime: false, sets: 4,
        muscles: 'Quads · Glutes', muscleGroup: 'legs',
        tags: ['Quads:tag-g', 'Glutes:tag-g', '20 reps:tag-b'],
        cues: [
          'Feet shoulder-width apart',
          'Sit back like into a chair',
          'Knees track over toes',
          'Go deep — thighs below parallel',
          'Drive through heels to stand',
          'Squeeze glutes at top',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'BULGARIAN SPLIT SQUAT',
        reps: '10 each side', repsNum: 20, isTime: false, sets: 4,
        muscles: 'Quads · Glutes', muscleGroup: 'legs',
        tags: ['Quads:tag-g', 'Glutes:tag-g', '10/side:tag-r'],
        cues: [
          'Rear foot elevated on chair',
          'Front foot far enough to bend at 90°',
          'Lower until back knee nearly touches floor',
          'Drive up through front heel',
          'Hardest exercise in the program',
          '10 per side — go slow',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'SUMO SQUAT',
        reps: '15 reps', repsNum: 15, isTime: false, sets: 3,
        muscles: 'Inner Thighs · Glutes', muscleGroup: 'legs',
        tags: ['Inner Thigh:tag-g', 'Glutes:tag-g', '15 reps:tag-b'],
        cues: [
          'Wide stance — feet much wider than shoulders',
          'Toes pointed out at 45°',
          'Sit straight down — chest tall',
          'Push knees out as you squat',
          'Squeeze glutes to stand',
          '15 controlled reps',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'PLANK',
        reps: '45 seconds', repsNum: 45, isTime: true, sets: 3,
        muscles: 'Core · Full Body', muscleGroup: 'core',
        tags: ['Core:tag-g', '45 sec:tag-b'],
        cues: [
          'Forearms on floor — body straight',
          'No hip sagging — no hip piking',
          'Squeeze abs and glutes',
          'Breathe steadily',
          '45 second hold',
          'Quality over duration',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'DEAD BUG',
        reps: '8 each side slow', repsNum: 16, isTime: false, sets: 3,
        muscles: 'Deep Core · Lower Abs', muscleGroup: 'core',
        tags: ['Deep Core:tag-g', 'Lower Abs:tag-g', '8/side:tag-b'],
        cues: [
          'Lie on back — arms up legs at 90°',
          'Lower opposite arm and leg — slow',
          'Lower back FLAT on floor',
          'Quality over quantity',
          '8 perfect dead bugs > 20 sloppy ones',
          'Return with control',
        ],
        yt: 'g_BYB0R-4Ws', start: 3,
      },
      {
        name: 'HOLLOW BODY HOLD',
        reps: '25 seconds', repsNum: 25, isTime: true, sets: 3,
        muscles: 'Core · Tension', muscleGroup: 'core',
        tags: ['Core:tag-g', 'Isometric:tag-r', '25 sec:tag-b'],
        cues: [
          'Lie on back',
          'Arms overhead, legs raised',
          'Lower back PRESSED to floor',
          'Hold banana shape',
          'Breathe steadily',
          '25 second hold',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'BICYCLE CRUNCH',
        reps: '12 each side', repsNum: 24, isTime: false, sets: 3,
        muscles: 'Obliques · Abs', muscleGroup: 'core',
        tags: ['Obliques:tag-g', 'Abs:tag-g', '12/side:tag-b'],
        cues: [
          'Hands behind head — don\'t pull neck',
          'Right elbow to left knee — extend right leg',
          'Switch sides — slow rotation',
          'Lower back pressed into floor',
          'Exhale on each twist',
          '12 per side controlled',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'SINGLE-LEG CALF RAISE',
        reps: '20 each side', repsNum: 40, isTime: false, sets: 3,
        muscles: 'Calves', muscleGroup: 'legs',
        tags: ['Calves:tag-g', '20/side:tag-b'],
        cues: [
          'Stand on one leg — stair edge or floor',
          'Rise onto ball of foot',
          'Squeeze calf at top',
          'Lower below parallel (if on stair)',
          'You already have good calves — maintain',
          '20 per side',
        ],
        yt: 'TBD', start: 0,
      },
    ],
  },
  fri: {
    sessionLabel: 'Morning · Full Posterior + Core Finisher',
    duration: 45,
    main: [
      {
        name: 'HIP HINGE (BW DEADLIFT)',
        reps: '12 reps', repsNum: 12, isTime: false, sets: 4,
        muscles: 'Posterior Chain · Hamstrings', muscleGroup: 'back',
        tags: ['Posterior Chain:tag-g', 'Hamstrings:tag-g', '12 reps:tag-b'],
        cues: [
          'Stand on towel ends — grip handles',
          'Hinge at hips — push butt back',
          'Pull up with posterior chain',
          'Back stays flat throughout',
          'Drive hips forward to stand',
          'Squeeze glutes at top',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'GOOD MORNING',
        reps: '12 reps', repsNum: 12, isTime: false, sets: 3,
        muscles: 'Lower Back · Hamstrings', muscleGroup: 'back',
        tags: ['Lower Back:tag-g', 'Hamstrings:tag-g', '12 reps:tag-b'],
        cues: [
          'Hands behind head',
          'Hinge forward at hips',
          'Back stays flat — like a tabletop',
          'Feel stretch in hamstrings',
          'Drive hips forward to stand',
          'Squeeze glutes at top',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'GLUTE BRIDGE (WEIGHTED)',
        reps: '15 reps', repsNum: 15, isTime: false, sets: 4,
        muscles: 'Glutes · Hamstrings', muscleGroup: 'legs',
        tags: ['Glutes:tag-g', 'Backpack:tag-y', '15 reps:tag-b'],
        cues: [
          'Glute bridge with backpack of books on hips',
          'Start light — 2-3kg of books',
          'Same form as regular bridge',
          'Squeeze glutes hard at top',
          '2-second hold',
          'Progressive overload tool',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'TABLE ROW',
        reps: '12 reps', repsNum: 12, isTime: false, sets: 3,
        muscles: 'Mid Back · Lats', muscleGroup: 'back',
        tags: ['Mid Back:tag-g', 'Lats:tag-g', '12 reps:tag-b'],
        cues: [
          'Same as Monday — fatigue these muscles again',
          'Lie under sturdy table',
          'Pull chest up to table edge',
          'Squeeze shoulder blades',
          'Lower with control',
          'End-of-week back work',
        ],
        yt: 'FVxT8QuAU-0', start: 0,
      },
      {
        name: 'WOODCHOP',
        reps: '12 each side', repsNum: 24, isTime: false, sets: 3,
        muscles: 'Obliques · Core', muscleGroup: 'core',
        tags: ['Obliques:tag-g', 'Rotation:tag-y', '12/side:tag-b'],
        cues: [
          'Towel held in both hands or no equipment',
          'Rotate torso — pull arms diagonally up across body',
          'Like chopping a tree',
          'Pivot back foot — rotate from core',
          'Control the return',
          '12 per side',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'MOUNTAIN CLIMBER',
        reps: '30 seconds', repsNum: 30, isTime: true, sets: 3,
        muscles: 'Core · Cardio', muscleGroup: 'core',
        tags: ['Cardio:tag-r', 'Core:tag-g', '30 sec:tag-b'],
        cues: [
          'High plank position',
          'Drive knees to chest alternately',
          'Quick pace — keep hips low',
          'Core stays tight throughout',
          'Breathe rhythmically',
          '30 second burst',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'BURPEE (MODIFIED)',
        reps: '8 reps', repsNum: 8, isTime: false, sets: 3,
        muscles: 'Full Body · Cardio', muscleGroup: 'full',
        tags: ['Full Body:tag-g', 'Cardio:tag-r', '8 reps:tag-b'],
        cues: [
          'Stand → bend → place hands on floor',
          'STEP back to plank (no jump if knees ache)',
          'Push-up optional',
          'Step feet forward → stand up',
          'No jump version is fine',
          '8 reps controlled',
        ],
        yt: 'TBD', start: 0,
      },
      {
        name: 'SUPERMAN HOLD-RELEASE',
        reps: '10 reps', repsNum: 10, isTime: false, sets: 3,
        muscles: 'Lower Back · Glutes', muscleGroup: 'back',
        tags: ['Lower Back:tag-g', 'Finisher:tag-r', '10 reps:tag-b'],
        cues: [
          'Lie face down arms overhead',
          'Lift everything up — 3 second hold',
          'Lower COMPLETELY between reps',
          'End the week strong on this',
          '10 reps with full holds',
          'Posterior chain finisher',
        ],
        yt: 'TBD', start: 0,
      },
    ],
  },
}

// --- CSV serialization ---

function csvEscape(value) {
  const s = String(value ?? '')
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

function buildRow({
  day, sessionLabel, duration, rounds, isFirstRow, ex,
}) {
  const tags = [ex.tags?.[0] || '', ex.tags?.[1] || '', ex.tags?.[2] || '']
  const cues = [
    ex.cues?.[0] || '', ex.cues?.[1] || '', ex.cues?.[2] || '',
    ex.cues?.[3] || '', ex.cues?.[4] || '', ex.cues?.[5] || '',
  ]
  // Voice cues: pick first 4 cues. Match the existing default-regime.csv style.
  const voices = [
    ex.cues?.[0] || '', ex.cues?.[1] || '', ex.cues?.[2] || '', ex.cues?.[3] || '',
  ]
  const fields = [
    day,
    'morning',
    isFirstRow ? sessionLabel : '',
    isFirstRow ? String(duration) : '',
    isFirstRow ? String(rounds) : '',
    ex.name,
    ex.reps,
    String(ex.repsNum),
    String(ex.isTime),
    ex.muscles,
    ex.muscleGroup,
    ...tags,
    ...cues,
    ...voices,
    ex.yt || 'TBD',
    ex.start ? String(ex.start) : '0',
    String(ex.sets),
  ]
  return fields.map(csvEscape).join(',')
}

function generate() {
  const rows = [HEADERS.join(',')]

  // 1. Compulsory section ONCE at top with Day='compulsory'. The CSV parser
  //    fans these out into every day's morning session at parse time.
  POSTURE_ROUTINE.forEach((ex, idx) => {
    rows.push(buildRow({
      day: 'compulsory',
      sessionLabel: 'Daily Posture Routine',
      duration: 10,
      rounds: 1,
      isFirstRow: idx === 0,
      ex,
    }))
  })

  // 2. Training days: ONLY day-specific main exercises. The compulsory routine
  //    is added by the parser, not duplicated here.
  for (const [day, info] of Object.entries(DAYS)) {
    info.main.forEach((ex, idx) => {
      rows.push(buildRow({
        day,
        sessionLabel: info.sessionLabel,
        duration: info.duration,
        // Rounds=1 because sets are now per-exercise. Player iterates ex.sets.
        rounds: 1,
        isFirstRow: idx === 0,
        ex,
      }))
    })
  }

  // 3. Sat/Sun: NO rows emitted. The parser merges the compulsory routine into
  //    every day's morning, so rest days end up with the posture routine only.

  return rows.join('\n') + '\n'
}

const csv = generate()
writeFileSync(OUT_PATH, csv, 'utf-8')
console.log(`Wrote ${OUT_PATH}`)
console.log(`Total rows: ${csv.split('\n').length - 2} (excluding header + trailing newline)`)
