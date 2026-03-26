import { DaySchedule, DayKey, Exercise, UserProfile, FitnessData, WeightEntry } from './types'

export type { DayKey } from './types'

// User Profile (hardcoded)
export const userProfile: UserProfile = {
  name: 'SOHHAM',
  height: "5'9\"",
  heightMeters: 1.753,
  startWeight: 88,
  goalWeight: { min: 80, max: 82 }
}

// Sample exercises data
const createExercise = (
  id: string,
  name: string,
  reps: string,
  repsNum: number,
  isTime: boolean,
  muscles: string,
  muscleGroup: Exercise['muscleGroup'],
  tags: { t: string; c: string }[],
  cues: string[],
  ytVideoId: string,
  anatomyView: Exercise['anatomyView'] = 'front'
): Exercise => ({
  id,
  name,
  reps,
  repsNum,
  isTime,
  muscles,
  muscleGroup,
  tags,
  cues,
  voiceCues: cues.slice(0, 4),
  ytVideoId,
  ytStartSec: 0,
  anatomyView,
  sets: 3,
  compulsory: false,
})

// Monday - Push (Chest & Shoulders)
const mondayMorningExercises: Exercise[] = [
  createExercise('mon-1', 'WIDE PUSH-UPS', '15 reps', 15, false, 'Chest · Outer Shoulders', 'chest',
    [{ t: 'Chest', c: 'bg-chart-1' }, { t: 'Shoulders', c: 'bg-chart-2' }],
    ['Place hands wider than shoulder-width', 'Keep core tight throughout', 'Lower chest to ground', 'Push through palms', 'Breathe out on push', 'Maintain straight back'],
    'EpjXqZAEqaM'),
  createExercise('mon-2', 'DIAMOND PUSH-UPS', '12 reps', 12, false, 'Triceps · Inner Chest', 'chest',
    [{ t: 'Triceps', c: 'bg-chart-3' }, { t: 'Chest', c: 'bg-chart-1' }],
    ['Form diamond with index fingers and thumbs', 'Keep elbows close to body', 'Lower chest to hands', 'Engage triceps on push', 'Keep hips level', 'Control the descent'],
    'J0DnG1_S92I'),
  createExercise('mon-3', 'PIKE PUSH-UPS', '10 reps', 10, false, 'Shoulders · Upper Chest', 'shoulders',
    [{ t: 'Shoulders', c: 'bg-chart-2' }, { t: 'Upper Chest', c: 'bg-chart-1' }],
    ['Start in downward dog position', 'Bend elbows to lower head', 'Keep hips high', 'Push through shoulders', 'Look at your feet', 'Control each rep'],
    'sposDXWrGiE'),
  createExercise('mon-4', 'INCLINE PUSH-UPS', '15 reps', 15, false, 'Lower Chest · Front Delts', 'chest',
    [{ t: 'Lower Chest', c: 'bg-chart-1' }, { t: 'Delts', c: 'bg-chart-2' }],
    ['Hands on elevated surface', 'Body in straight line', 'Lower chest to surface', 'Full range of motion', 'Squeeze at top', 'Keep core engaged'],
    'cfns5VDVVvk'),
  createExercise('mon-5', 'SHOULDER TAPS', '20 taps', 20, false, 'Core · Shoulders', 'shoulders',
    [{ t: 'Core', c: 'bg-chart-4' }, { t: 'Shoulders', c: 'bg-chart-2' }],
    ['Start in plank position', 'Tap opposite shoulder', 'Minimize hip rotation', 'Keep core tight', 'Alternate sides', 'Control movement'],
    'wcEZuJZSIho')
]

const mondayEveningExercises: Exercise[] = [
  createExercise('mon-e1', 'DECLINE PUSH-UPS', '12 reps', 12, false, 'Upper Chest · Shoulders', 'chest',
    [{ t: 'Chest', c: 'bg-chart-1' }, { t: 'Shoulders', c: 'bg-chart-2' }],
    ['Feet elevated on surface', 'Hands shoulder-width apart', 'Lower chest to floor', 'Push explosively', 'Keep core tight', 'Full range of motion'],
    'SKPab2YC8BE'),
  createExercise('mon-e2', 'ARCHER PUSH-UPS', '8 reps per side', 16, false, 'Chest · Triceps', 'chest',
    [{ t: 'Chest', c: 'bg-chart-1' }, { t: 'Triceps', c: 'bg-chart-3' }],
    ['Wide hand placement', 'Shift weight to one arm', 'Other arm stays straight', 'Lower towards working arm', 'Push back up', 'Alternate sides'],
    'K5tcQEuYl4o'),
  createExercise('mon-e3', 'WALL PUSH-UPS HOLD', '30 sec', 30, true, 'Chest · Shoulders', 'chest',
    [{ t: 'Isometric', c: 'bg-chart-5' }, { t: 'Chest', c: 'bg-chart-1' }],
    ['Lean against wall at angle', 'Hold at bottom of push-up', 'Keep elbows at 90 degrees', 'Squeeze chest muscles', 'Breathe steadily', 'Maintain tension'],
    'a6YHbXD2XlU'),
  createExercise('mon-e4', 'PLANK UP-DOWNS', '10 reps', 10, false, 'Core · Shoulders · Triceps', 'shoulders',
    [{ t: 'Core', c: 'bg-chart-4' }, { t: 'Arms', c: 'bg-chart-3' }],
    ['Start in forearm plank', 'Push up to high plank', 'One arm at a time', 'Lower back down', 'Minimize hip movement', 'Alternate leading arm'],
    'L4oFJRDAU4Q')
]

// Tuesday - Pull (Back & Biceps)
const tuesdayMorningExercises: Exercise[] = [
  createExercise('tue-1', 'SUPERMAN HOLDS', '30 sec', 30, true, 'Lower Back · Glutes', 'back',
    [{ t: 'Back', c: 'bg-chart-1' }, { t: 'Core', c: 'bg-chart-4' }],
    ['Lie face down', 'Lift arms and legs off ground', 'Squeeze back muscles', 'Hold position steady', 'Breathe normally', 'Keep neck neutral'],
    'J9zXkXkXk9s', 'back'),
  createExercise('tue-2', 'REVERSE SNOW ANGELS', '12 reps', 12, false, 'Upper Back · Rear Delts', 'back',
    [{ t: 'Upper Back', c: 'bg-chart-1' }, { t: 'Shoulders', c: 'bg-chart-2' }],
    ['Lie face down arms at sides', 'Lift arms off ground', 'Sweep to overhead position', 'Return to start', 'Keep arms straight', 'Squeeze shoulder blades'],
    'EyKE3c2A_E8', 'back'),
  createExercise('tue-3', 'PRONE Y-RAISES', '15 reps', 15, false, 'Upper Back · Traps', 'back',
    [{ t: 'Traps', c: 'bg-chart-3' }, { t: 'Back', c: 'bg-chart-1' }],
    ['Lie face down', 'Arms form Y shape', 'Lift arms toward ceiling', 'Squeeze upper back', 'Control the descent', 'Keep thumbs up'],
    'YOBAhVpYaWs', 'back'),
  createExercise('tue-4', 'TOWEL ROWS', '12 reps', 12, false, 'Lats · Biceps', 'back',
    [{ t: 'Lats', c: 'bg-chart-1' }, { t: 'Biceps', c: 'bg-chart-2' }],
    ['Loop towel around sturdy object', 'Lean back holding towel', 'Pull chest to hands', 'Squeeze shoulder blades', 'Control the negative', 'Keep core tight'],
    'rloXYB8M3vU', 'back'),
  createExercise('tue-5', 'DOORFRAME ROWS', '10 reps', 10, false, 'Back · Biceps', 'back',
    [{ t: 'Back', c: 'bg-chart-1' }, { t: 'Arms', c: 'bg-chart-3' }],
    ['Hold doorframe edges', 'Lean back with straight arms', 'Pull chest to frame', 'Keep body straight', 'Squeeze at top', 'Slow and controlled'],
    'UZnLDhLYGk4', 'back')
]

const tuesdayEveningExercises: Exercise[] = [
  createExercise('tue-e1', 'PRONE SWIMMERS', '20 reps', 20, false, 'Full Back · Core', 'back',
    [{ t: 'Back', c: 'bg-chart-1' }, { t: 'Core', c: 'bg-chart-4' }],
    ['Lie face down', 'Alternate arm and leg lifts', 'Swimming motion', 'Keep core engaged', 'Smooth rhythm', 'Breathe steadily'],
    'w4NNi73omok', 'back'),
  createExercise('tue-e2', 'BIRD DOGS', '12 reps per side', 24, false, 'Core · Lower Back', 'back',
    [{ t: 'Core', c: 'bg-chart-4' }, { t: 'Back', c: 'bg-chart-1' }],
    ['Start on hands and knees', 'Extend opposite arm and leg', 'Keep back flat', 'Hold briefly at top', 'Return with control', 'Alternate sides'],
    'wiFNA3sqjCA', 'back'),
  createExercise('tue-e3', 'ISOMETRIC TOWEL CURLS', '30 sec', 30, true, 'Biceps', 'arms',
    [{ t: 'Biceps', c: 'bg-chart-2' }, { t: 'Isometric', c: 'bg-chart-5' }],
    ['Step on towel center', 'Hold ends at thigh level', 'Curl and hold midway', 'Create maximum tension', 'Breathe steadily', 'Keep elbows locked'],
    'B0-OXmMxaWY')
]

// Wednesday - Legs
const wednesdayMorningExercises: Exercise[] = [
  createExercise('wed-1', 'BODYWEIGHT SQUATS', '20 reps', 20, false, 'Quads · Glutes', 'legs',
    [{ t: 'Quads', c: 'bg-chart-1' }, { t: 'Glutes', c: 'bg-chart-2' }],
    ['Feet shoulder-width apart', 'Sit back like sitting in chair', 'Knees track over toes', 'Depth below parallel', 'Drive through heels', 'Keep chest up'],
    'aclHkVaku9U'),
  createExercise('wed-2', 'LUNGES', '12 reps per leg', 24, false, 'Quads · Glutes · Hamstrings', 'legs',
    [{ t: 'Legs', c: 'bg-chart-1' }, { t: 'Glutes', c: 'bg-chart-2' }],
    ['Step forward into lunge', 'Both knees at 90 degrees', 'Keep front knee over ankle', 'Push back to start', 'Keep torso upright', 'Alternate legs'],
    'QOVaHwm-Q6U'),
  createExercise('wed-3', 'GLUTE BRIDGES', '15 reps', 15, false, 'Glutes · Hamstrings', 'legs',
    [{ t: 'Glutes', c: 'bg-chart-2' }, { t: 'Hamstrings', c: 'bg-chart-3' }],
    ['Lie on back knees bent', 'Drive hips to ceiling', 'Squeeze glutes at top', 'Hold for a second', 'Lower with control', 'Keep core engaged'],
    '8bbE64NuDTU'),
  createExercise('wed-4', 'CALF RAISES', '20 reps', 20, false, 'Calves', 'legs',
    [{ t: 'Calves', c: 'bg-chart-4' }],
    ['Stand on edge of step', 'Rise onto balls of feet', 'Full range of motion', 'Squeeze at top', 'Lower below parallel', 'Control the movement'],
    'gwLzBJYoWlI'),
  createExercise('wed-5', 'WALL SIT', '45 sec', 45, true, 'Quads · Core', 'legs',
    [{ t: 'Quads', c: 'bg-chart-1' }, { t: 'Isometric', c: 'bg-chart-5' }],
    ['Back flat against wall', 'Thighs parallel to ground', 'Knees at 90 degrees', 'Hold position', 'Breathe steadily', 'Push through heels'],
    'y-wV4Venusw')
]

const wednesdayEveningExercises: Exercise[] = [
  createExercise('wed-e1', 'JUMP SQUATS', '12 reps', 12, false, 'Quads · Glutes · Cardio', 'legs',
    [{ t: 'Explosive', c: 'bg-chart-5' }, { t: 'Legs', c: 'bg-chart-1' }],
    ['Start in squat position', 'Explode upward', 'Land softly', 'Immediately drop into squat', 'Use arm momentum', 'Keep core tight'],
    'A-cFYGvaXc0'),
  createExercise('wed-e2', 'SINGLE LEG DEADLIFTS', '10 reps per leg', 20, false, 'Hamstrings · Glutes · Balance', 'legs',
    [{ t: 'Hamstrings', c: 'bg-chart-3' }, { t: 'Balance', c: 'bg-chart-4' }],
    ['Stand on one leg', 'Hinge at hips', 'Back leg extends behind', 'Touch floor if possible', 'Keep back straight', 'Return with control'],
    'PjY0qnkKKQQ'),
  createExercise('wed-e3', 'SUMO SQUATS', '15 reps', 15, false, 'Inner Thighs · Glutes', 'legs',
    [{ t: 'Adductors', c: 'bg-chart-2' }, { t: 'Glutes', c: 'bg-chart-1' }],
    ['Wide stance toes out', 'Sink hips down', 'Knees track over toes', 'Keep chest up', 'Squeeze inner thighs', 'Full depth'],
    'z0aOzQk8A5k'),
  createExercise('wed-e4', 'REVERSE LUNGES', '12 reps per leg', 24, false, 'Glutes · Quads', 'legs',
    [{ t: 'Legs', c: 'bg-chart-1' }, { t: 'Glutes', c: 'bg-chart-2' }],
    ['Step backward into lunge', 'Lower back knee to floor', 'Keep front knee stable', 'Push through front heel', 'Return to standing', 'Alternate legs'],
    'xrPteyQLGAo')
]

// Thursday - Core
const thursdayMorningExercises: Exercise[] = [
  createExercise('thu-1', 'PLANK', '45 sec', 45, true, 'Core · Full Body', 'core',
    [{ t: 'Core', c: 'bg-chart-4' }, { t: 'Full Body', c: 'bg-chart-1' }],
    ['Forearms and toes on ground', 'Body in straight line', 'Engage core tight', 'Dont let hips sag', 'Keep neck neutral', 'Breathe steadily'],
    'ASdvN_XEl_c'),
  createExercise('thu-2', 'BICYCLE CRUNCHES', '20 reps', 20, false, 'Obliques · Abs', 'core',
    [{ t: 'Obliques', c: 'bg-chart-2' }, { t: 'Abs', c: 'bg-chart-4' }],
    ['Hands behind head', 'Bring elbow to opposite knee', 'Extend other leg', 'Rotate through core', 'Keep lower back down', 'Controlled pace'],
    '9FGilxCbdz8'),
  createExercise('thu-3', 'DEAD BUGS', '12 reps per side', 24, false, 'Deep Core · Stability', 'core',
    [{ t: 'Core', c: 'bg-chart-4' }, { t: 'Stability', c: 'bg-chart-3' }],
    ['Lie on back arms up', 'Legs at 90 degrees', 'Extend opposite arm and leg', 'Keep lower back pressed down', 'Return with control', 'Alternate sides'],
    'I5xbsA71v1A'),
  createExercise('thu-4', 'MOUNTAIN CLIMBERS', '30 sec', 30, true, 'Core · Cardio', 'core',
    [{ t: 'Cardio', c: 'bg-chart-5' }, { t: 'Core', c: 'bg-chart-4' }],
    ['Start in push-up position', 'Drive knees to chest', 'Alternate rapidly', 'Keep hips low', 'Core stays tight', 'Breathe rhythmically'],
    'nmwgirgXLYM'),
  createExercise('thu-5', 'LEG RAISES', '12 reps', 12, false, 'Lower Abs', 'core',
    [{ t: 'Lower Abs', c: 'bg-chart-4' }],
    ['Lie flat on back', 'Hands under glutes', 'Raise legs to 90 degrees', 'Lower with control', 'Dont arch back', 'Keep legs straight'],
    'JB2oyawG9KI')
]

const thursdayEveningExercises: Exercise[] = [
  createExercise('thu-e1', 'SIDE PLANK', '30 sec per side', 60, true, 'Obliques · Core', 'core',
    [{ t: 'Obliques', c: 'bg-chart-2' }, { t: 'Core', c: 'bg-chart-4' }],
    ['Stack feet and elbow', 'Lift hips off ground', 'Body in straight line', 'Hold position', 'Switch sides', 'Keep core engaged'],
    'K2VljzCC16g'),
  createExercise('thu-e2', 'RUSSIAN TWISTS', '20 reps', 20, false, 'Obliques · Core', 'core',
    [{ t: 'Obliques', c: 'bg-chart-2' }, { t: 'Rotation', c: 'bg-chart-3' }],
    ['Sit with knees bent', 'Lean back slightly', 'Rotate side to side', 'Touch floor each side', 'Keep feet elevated', 'Control the twist'],
    'wkD8rjkodUI'),
  createExercise('thu-e3', 'FLUTTER KICKS', '30 sec', 30, true, 'Lower Abs · Hip Flexors', 'core',
    [{ t: 'Abs', c: 'bg-chart-4' }, { t: 'Hip Flexors', c: 'bg-chart-1' }],
    ['Lie flat on back', 'Hands under glutes', 'Lift legs slightly', 'Alternate small kicks', 'Keep lower back down', 'Continuous movement'],
    'ANVdMDaYRts'),
  createExercise('thu-e4', 'HOLLOW BODY HOLD', '30 sec', 30, true, 'Core · Full Tension', 'core',
    [{ t: 'Core', c: 'bg-chart-4' }, { t: 'Isometric', c: 'bg-chart-5' }],
    ['Lie on back', 'Arms overhead legs extended', 'Lift shoulders and legs', 'Lower back pressed down', 'Hold banana shape', 'Breathe steadily'],
    '44ScXWFaVBs')
]

// Friday - Full Body / HIIT
const fridayMorningExercises: Exercise[] = [
  createExercise('fri-1', 'BURPEES', '10 reps', 10, false, 'Full Body · Cardio', 'full',
    [{ t: 'Full Body', c: 'bg-chart-1' }, { t: 'Cardio', c: 'bg-chart-5' }],
    ['Start standing', 'Drop to push-up', 'Perform push-up', 'Jump feet to hands', 'Explode upward', 'Repeat immediately'],
    'dZgVxmf6jkA'),
  createExercise('fri-2', 'HIGH KNEES', '30 sec', 30, true, 'Cardio · Core', 'full',
    [{ t: 'Cardio', c: 'bg-chart-5' }, { t: 'Core', c: 'bg-chart-4' }],
    ['Run in place', 'Drive knees high', 'Pump arms', 'Stay on balls of feet', 'Keep pace fast', 'Engage core'],
    'ZZZoCNMU48U'),
  createExercise('fri-3', 'SQUAT THRUSTS', '12 reps', 12, false, 'Full Body · Explosive', 'full',
    [{ t: 'Full Body', c: 'bg-chart-1' }, { t: 'Explosive', c: 'bg-chart-5' }],
    ['Start standing', 'Drop to squat hands down', 'Jump feet back to plank', 'Jump feet forward', 'Stand up', 'No push-up needed'],
    'U4s4mEQ5VqU'),
  createExercise('fri-4', 'JUMPING JACKS', '30 sec', 30, true, 'Cardio · Full Body', 'full',
    [{ t: 'Cardio', c: 'bg-chart-5' }, { t: 'Full Body', c: 'bg-chart-1' }],
    ['Start feet together', 'Jump feet out arms up', 'Jump back to start', 'Keep rhythm steady', 'Stay light on feet', 'Full arm extension'],
    'c4DAnQ6DtF8'),
  createExercise('fri-5', 'PLANK JACKS', '15 reps', 15, false, 'Core · Cardio', 'core',
    [{ t: 'Core', c: 'bg-chart-4' }, { t: 'Cardio', c: 'bg-chart-5' }],
    ['Start in plank position', 'Jump feet wide', 'Jump feet together', 'Keep hips stable', 'Core stays tight', 'Controlled pace'],
    'O4nvANST8C0')
]

const fridayEveningExercises: Exercise[] = [
  createExercise('fri-e1', 'SKATERS', '20 reps', 20, false, 'Legs · Cardio · Balance', 'legs',
    [{ t: 'Legs', c: 'bg-chart-1' }, { t: 'Cardio', c: 'bg-chart-5' }],
    ['Jump laterally side to side', 'Land on one foot', 'Other leg sweeps behind', 'Use arms for balance', 'Soft landings', 'Stay low'],
    'NNuNl_qSLMY'),
  createExercise('fri-e2', 'TUCK JUMPS', '10 reps', 10, false, 'Explosive · Legs', 'legs',
    [{ t: 'Explosive', c: 'bg-chart-5' }, { t: 'Legs', c: 'bg-chart-1' }],
    ['Start in quarter squat', 'Explode upward', 'Bring knees to chest', 'Land softly', 'Reset and repeat', 'Maximum height'],
    'JlI_zwBJgX0'),
  createExercise('fri-e3', 'PUSH-UP TO PLANK', '10 reps', 10, false, 'Upper Body · Core', 'chest',
    [{ t: 'Chest', c: 'bg-chart-1' }, { t: 'Core', c: 'bg-chart-4' }],
    ['Start in push-up position', 'Perform push-up', 'Move to forearm plank', 'Push back to high plank', 'One rep complete', 'Maintain form'],
    'xLIg8Z0QnbA'),
  createExercise('fri-e4', 'STAR JUMPS', '12 reps', 12, false, 'Full Body · Explosive', 'full',
    [{ t: 'Full Body', c: 'bg-chart-1' }, { t: 'Cardio', c: 'bg-chart-5' }],
    ['Start in squat position', 'Explode into jump', 'Spread arms and legs wide', 'Form X shape in air', 'Land softly in squat', 'Immediate next rep'],
    '9JVi4WGCWBU')
]

// Saturday - Active Recovery
const saturdayMorningExercises: Exercise[] = [
  createExercise('sat-1', 'CAT-COW STRETCHES', '10 reps', 10, false, 'Spine · Core', 'back',
    [{ t: 'Mobility', c: 'bg-chart-3' }, { t: 'Back', c: 'bg-chart-1' }],
    ['Start on hands and knees', 'Arch back look up (cow)', 'Round back look down (cat)', 'Flow between positions', 'Breathe with movement', 'Gentle stretch'],
    'kqnua4rHVVA', 'back'),
  createExercise('sat-2', 'CHILDS POSE', '45 sec', 45, true, 'Back · Hips · Relaxation', 'back',
    [{ t: 'Stretch', c: 'bg-chart-3' }, { t: 'Recovery', c: 'bg-chart-2' }],
    ['Kneel on floor', 'Sit back on heels', 'Extend arms forward', 'Forehead to floor', 'Breathe deeply', 'Relax completely'],
    'vbq0kLUctcA', 'back'),
  createExercise('sat-3', 'STANDING QUAD STRETCH', '30 sec per leg', 60, true, 'Quads · Balance', 'legs',
    [{ t: 'Stretch', c: 'bg-chart-3' }, { t: 'Legs', c: 'bg-chart-1' }],
    ['Stand on one leg', 'Pull foot to glute', 'Keep knees together', 'Push hips forward', 'Hold for stretch', 'Switch sides'],
    'mHF-s3UBEaE'),
  createExercise('sat-4', 'SEATED FORWARD FOLD', '45 sec', 45, true, 'Hamstrings · Lower Back', 'legs',
    [{ t: 'Stretch', c: 'bg-chart-3' }, { t: 'Flexibility', c: 'bg-chart-4' }],
    ['Sit with legs extended', 'Hinge at hips', 'Reach for toes', 'Keep back straight', 'Breathe into stretch', 'Relax and hold'],
    'g_tea8ZNk5A')
]

const saturdayEveningExercises: Exercise[] = [
  createExercise('sat-e1', 'PIGEON POSE', '45 sec per side', 90, true, 'Hips · Glutes', 'legs',
    [{ t: 'Hip Opener', c: 'bg-chart-2' }, { t: 'Stretch', c: 'bg-chart-3' }],
    ['Start in plank', 'Bring knee to wrist', 'Extend back leg', 'Lower hips to floor', 'Hold and breathe', 'Switch sides'],
    'SqEuDjBLfMQ'),
  createExercise('sat-e2', 'SUPINE TWIST', '30 sec per side', 60, true, 'Spine · Core', 'core',
    [{ t: 'Twist', c: 'bg-chart-4' }, { t: 'Stretch', c: 'bg-chart-3' }],
    ['Lie on back', 'Bring knees to chest', 'Drop knees to one side', 'Look opposite direction', 'Keep shoulders down', 'Switch sides'],
    'zj4rNwiKlqE'),
  createExercise('sat-e3', 'LYING HAMSTRING STRETCH', '30 sec per leg', 60, true, 'Hamstrings', 'legs',
    [{ t: 'Stretch', c: 'bg-chart-3' }, { t: 'Hamstrings', c: 'bg-chart-1' }],
    ['Lie on back', 'Raise one leg', 'Hold behind thigh or calf', 'Keep leg straight', 'Pull gently', 'Switch legs'],
    'XxJ8KY0MMQM')
]

// Sunday - Rest
const sundayMorningExercises: Exercise[] = []
const sundayEveningExercises: Exercise[] = []

// Workout Schedule
export const workoutSchedule: Record<DayKey, DaySchedule> = {
  mon: {
    name: 'MONDAY',
    focus: 'PUSH — CHEST & SHOULDERS',
    morning: {
      label: 'Morning · Push Day',
      duration: 15,
      rounds: 3,
      exercises: mondayMorningExercises
    },
    evening: {
      label: 'Evening · Push Advanced',
      duration: 12,
      rounds: 3,
      exercises: mondayEveningExercises
    }
  },
  tue: {
    name: 'TUESDAY',
    focus: 'PULL — BACK & BICEPS',
    morning: {
      label: 'Morning · Pull Day',
      duration: 15,
      rounds: 3,
      exercises: tuesdayMorningExercises
    },
    evening: {
      label: 'Evening · Pull Endurance',
      duration: 10,
      rounds: 3,
      exercises: tuesdayEveningExercises
    }
  },
  wed: {
    name: 'WEDNESDAY',
    focus: 'LEGS — LOWER BODY',
    morning: {
      label: 'Morning · Leg Day',
      duration: 18,
      rounds: 3,
      exercises: wednesdayMorningExercises
    },
    evening: {
      label: 'Evening · Leg Power',
      duration: 15,
      rounds: 3,
      exercises: wednesdayEveningExercises
    }
  },
  thu: {
    name: 'THURSDAY',
    focus: 'CORE — ABS & STABILITY',
    morning: {
      label: 'Morning · Core Strength',
      duration: 15,
      rounds: 3,
      exercises: thursdayMorningExercises
    },
    evening: {
      label: 'Evening · Core Endurance',
      duration: 12,
      rounds: 3,
      exercises: thursdayEveningExercises
    }
  },
  fri: {
    name: 'FRIDAY',
    focus: 'HIIT — FULL BODY',
    morning: {
      label: 'Morning · HIIT Circuit',
      duration: 20,
      rounds: 3,
      exercises: fridayMorningExercises
    },
    evening: {
      label: 'Evening · Explosive Training',
      duration: 15,
      rounds: 3,
      exercises: fridayEveningExercises
    }
  },
  sat: {
    name: 'SATURDAY',
    focus: 'ACTIVE RECOVERY',
    morning: {
      label: 'Morning · Mobility Flow',
      duration: 12,
      rounds: 2,
      exercises: saturdayMorningExercises
    },
    evening: {
      label: 'Evening · Deep Stretch',
      duration: 10,
      rounds: 2,
      exercises: saturdayEveningExercises
    }
  },
  sun: {
    name: 'SUNDAY',
    focus: 'REST DAY',
    morning: {
      label: 'Rest Day',
      duration: 0,
      rounds: 0,
      exercises: sundayMorningExercises
    },
    evening: {
      label: 'Rest Day',
      duration: 0,
      rounds: 0,
      exercises: sundayEveningExercises
    }
  }
}

// Helper to get current day key
export function getCurrentDayKey(): DayKey {
  const days: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
  return days[new Date().getDay()]
}

// Helper to format date
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).toUpperCase()
}

// Helper to get greeting
export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'GOOD MORNING'
  if (hour < 17) return 'GOOD AFTERNOON'
  return 'GOOD EVENING'
}

// Calculate BMI
export function calculateBMI(weight: number, heightMeters: number): number {
  return Math.round((weight / (heightMeters * heightMeters)) * 10) / 10
}

// Initial sample data
export const initialFitnessData: FitnessData = {
  weights: [
    { date: '2026-01-01', weight: 88 },
    { date: '2026-01-15', weight: 87.5 },
    { date: '2026-02-01', weight: 87.2 },
    { date: '2026-02-15', weight: 87 },
    { date: '2026-03-01', weight: 86.8 },
    { date: '2026-03-15', weight: 86.5 },
    { date: '2026-03-26', weight: 86.5 }
  ],
  water: {
    '2026-03-26': 7
  },
  workoutLog: {
    '2026-03-21': true,
    '2026-03-22': true,
    '2026-03-23': true,
    '2026-03-24': true,
    '2026-03-25': true
  },
  notes: {}
}

// Calculate current streak from workout log.
// If today hasn't been logged yet, count from yesterday so the streak
// doesn't drop to 0 before the user has had a chance to work out.
export function calculateStreak(workoutLog: Record<string, boolean>): number {
  const today = new Date()
  let streak = 0
  let currentDate = new Date(today)

  const todayStr = currentDate.toISOString().split('T')[0]
  if (!workoutLog[todayStr]) {
    currentDate.setDate(currentDate.getDate() - 1)
  }

  while (true) {
    const dateStr = currentDate.toISOString().split('T')[0]
    if (workoutLog[dateStr]) {
      streak++
      currentDate.setDate(currentDate.getDate() - 1)
    } else {
      break
    }
  }

  return streak
}

// Calculate the longest consecutive streak ever recorded.
export function calculateBestStreak(workoutLog: Record<string, boolean>): number {
  const dates = Object.keys(workoutLog)
    .filter(d => workoutLog[d])
    .sort()
  if (dates.length === 0) return 0

  let best = 1
  let run = 1

  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1])
    const curr = new Date(dates[i])
    const diffMs = curr.getTime() - prev.getTime()
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))

    if (diffDays === 1) {
      run++
      if (run > best) best = run
    } else {
      run = 1
    }
  }

  return best
}

// Get workouts completed this week (Mon-Fri)
export function getWeeklyWorkouts(workoutLog: Record<string, boolean>): number {
  const today = new Date()
  const dayOfWeek = today.getDay()
  const monday = new Date(today)
  monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))
  
  let count = 0
  for (let i = 0; i < 5; i++) {
    const date = new Date(monday)
    date.setDate(monday.getDate() + i)
    const dateStr = date.toISOString().split('T')[0]
    if (workoutLog[dateStr]) count++
  }
  
  return count
}
