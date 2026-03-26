# Sohham's Fitness OS — Complete Functional Specification

Use this document to create a mockup. Every element, interaction, and data point is listed. Design it however you want — once you hand back a mockup/reference, I'll implement it pixel-perfectly.

---

## PAGES OVERVIEW

The app has **3 types of views**:

1. **Dashboard** — Home page, stats overview, tracking
2. **Day Pages** (Mon–Sun) — Exercise list for that day
3. **Workout Player** — Full-screen workout timer (overlay)

Plus two overlays:
- **Done Overlay** — Post-workout summary
- **Workout Regime Manager** — CSV import/export (currently inside dashboard)

---

## 1. NAVIGATION BAR (fixed top, always visible)

| Element | Content | Behavior |
|---------|---------|----------|
| Logo | "FITNESS OS" | Text, left-aligned |
| Tab: Dashboard | "Dashboard" | Navigates to dashboard |
| Tabs: MON–SUN | "MON" "TUE" ... "SUN" | Navigates to that day's page |
| Active indicator | Highlight on current tab | Visual only |
| Today marker | Special highlight on today's day tab | Auto-applied based on current day |

---

## 2. DASHBOARD PAGE

The dashboard is the landing page. It needs to display all of the following data:

### 2A. Header / Greeting

| Data | Source | Example |
|------|--------|---------|
| Time-based greeting | Auto from clock | "GOOD MORNING" / "GOOD AFTERNOON" / "GOOD EVENING" |
| User name | Hardcoded | "SOHHAM" |
| Current date | Auto | "WEDNESDAY, 26 MARCH 2026" |
| Current weight | Latest from weight log | "86.5 kg" |
| Goal weight | Hardcoded | "80–82 kg" |

### 2B. Stats Row (4 stat cards)

| Card | Value | Subtext | Data Source |
|------|-------|---------|-------------|
| Current Streak | "5 days" | "Keep it going!" | Computed from workout log (consecutive days) |
| Fat to Lose | "6.5 kg" | "to hit 80kg goal" | Latest weight minus 80 |
| Water Today | "7 / 14" | "glasses (250ml each)" | Today's water count from server |
| Workouts This Week | "3 / 5" | "Mon–Fri sessions" | Count of logged days this week |

### 2C. Weight History Panel

| Element | Details |
|---------|---------|
| Line chart (canvas) | X-axis: dates, Y-axis: weight in kg |
| Data points | Dots on the line, last 90 entries max |
| Goal line | Horizontal dashed line at 80 kg |
| Fill area | Semi-transparent fill under the line |
| Weight input | Number field, placeholder "Today's weight (kg)" |
| Date input | Date picker, defaults to today |
| LOG button | Saves weight to server, re-renders chart |
| Progress bar | "PROGRESS TO GOAL" — percentage from start weight (88) to goal (80) |

### 2D. This Week's Workouts (7-day grid)

| Element | Details |
|---------|---------|
| 7 cells (Mon–Sun) | Each shows day abbreviation (M, T, W, ...) |
| Completed state | Day is marked with checkmark if workout was logged |
| Today highlight | Today's cell has distinct visual treatment |
| Click behavior | None (display only) |

### 2E. Notes Panel

| Element | Details |
|---------|---------|
| Textarea | 3 rows, placeholder "How are you feeling today? Any soreness? Energy levels?" |
| SAVE NOTE button | Persists note to server for today's date |
| Auto-load | If a note exists for today, it pre-fills on dashboard load |

### 2F. Workout Regime Panel

| Element | Details |
|---------|---------|
| Regime info text | "Active regime: 59 exercises across 6 days" (computed) |
| EXPORT CSV button | Downloads current exercise regime as CSV file |
| IMPORT CSV button | File picker for uploading a new regime CSV |
| Help text | "Export your current regime as CSV, edit in Google Sheets, and re-import to change exercises." |

### 2G. Workout Streak Display

| Element | Details |
|---------|---------|
| Big number | Current streak count (e.g., "12") |
| Label | "CONSECUTIVE DAYS" |
| Visual emphasis | This should feel like a hero/achievement element |

### 2H. Water Intake Tracker

| Element | Details |
|---------|---------|
| 14 cups | Visual cups that fill up when tapped |
| Label | "7 / 14 glasses — tap to fill" (updates dynamically) |
| Click behavior | Each cup click increments the water count by 1, saves to server |
| RESET button | Resets today's water count to 0 |

### 2I. Body Metrics Panel

| Data | Value | Source |
|------|-------|--------|
| BMI (current) | "27.4" | Computed from latest weight and height (5'9" = 1.753m) |
| Progress to goal | Progress bar showing kg remaining | Latest weight minus 80 |
| Height | "5'9"" | Hardcoded |
| Start weight | "88 kg" | Hardcoded |
| Goal weight | "80–82 kg" | Hardcoded |
| Est. time | "10–14 weeks" | Hardcoded |

### Dashboard Layout (Current)

Currently a **2-column grid**:
- **Left column**: Weight Chart → Weekly Checkin → Notes → Regime Manager
- **Right column**: Streak → Water → Body Metrics

On mobile: collapses to single column.

---

## 3. DAY PAGES (Mon–Sun)

Each day page shows that day's workout plan with a morning/evening toggle.

### 3A. Day Hero Section

| Element | Details |
|---------|---------|
| Day name | "MONDAY" |
| Focus area | "PUSH — CHEST & SHOULDERS" |
| Session label | "Morning · Push Day" |
| Duration | "15 min" |
| Rounds | "3 rounds" |
| Session toggle | Two buttons: "☀️ MORNING" / "🌙 EVENING" — switches between AM/PM workout |

### 3B. Workout Overview Pills

A row of summary badges:
- ⏱ Duration (e.g., "15 min")
- 🔁 Rounds (e.g., "3 rounds")
- 💪 Exercise count (e.g., "5 exercises")
- 🎯 Muscle groups targeted (e.g., "chest · shoulders")

### 3C. Exercise Cards (list of 4–6 per session)

Each exercise is a collapsible card:

**Collapsed state shows:**
| Element | Example |
|---------|---------|
| Number | "1" |
| Exercise name | "WIDE PUSH-UPS" |
| Tags | "Chest" "Shoulders" "15 reps" (colored badges) |
| Muscles | "Chest · Outer Shoulders" |
| Reps/time | "15 REPS" or "30 SEC" |

**Expanded state (on click) adds:**
| Element | Details |
|---------|---------|
| Anatomical SVG | Front or back body view with targeted muscles highlighted in red |
| Muscle label | "Chest · Outer Shoulders" |
| 6 coaching cues | Bullet list of form tips |
| YouTube link | Opens YouTube search for that exercise |

### 3D. Start Workout Button

- Fixed position bottom-right
- "▶ START WORKOUT"
- Launches the workout player overlay for current day + session

---

## 4. WORKOUT PLAYER (full-screen overlay)

This is the active workout experience. Covers the entire screen.

### 4A. Top Bar

| Element | Details |
|---------|---------|
| Title | "WORKOUT PLAYER" |
| Progress text | "Exercise 2 of 5 · Round 1 of 3" |
| Round dots | Visual dots showing round progress (done/current/upcoming) |
| EXIT button | Closes the player, returns to day page |

### 4B. Player Left (main area)

| Element | Details |
|---------|---------|
| YouTube video | Embedded video for current exercise, auto-plays |
| Phase badge | "EXERCISE" (green) / "REST" (yellow) / "GET READY" (blue) |
| Exercise name | "DIAMOND PUSH-UPS" |
| Rep target | "15 REPS" |
| Circular timer | SVG ring that depletes over time, shows seconds remaining |
| Timer states | Normal (green) → Warning at ≤5s (gold) → Danger at ≤3s (red) |
| Controls | SKIP ⏭ / PAUSE ⏸ / PREV ⏮ / MUSIC 🔊 |
| Coach note | Small text hint at bottom |

### 4C. Player Right (info panel)

| Element | Details |
|---------|---------|
| Muscle focus | Anatomical SVG showing targeted muscles |
| Muscle label | "Chest · Outer Shoulders" |
| Coaching cues | 6 bullet points with form tips |
| Speaking indicator | Current voice cue highlighted |
| YouTube fallback link | "Open on YouTube" link |
| Exercise queue | "UP NEXT" — list of remaining exercises with done/current states |

### 4D. Workout Flow

The workout runs automatically through this sequence per exercise:
1. **GET READY** phase (5 seconds) — countdown before exercise
2. **WORK** phase — exercise timer (reps have 40s, timed exercises use their duration)
3. **REST** phase (20 seconds between exercises, 30 seconds between rounds)

Then loops through all exercises × all rounds.

### 4E. Audio

| Feature | Details |
|---------|---------|
| Voice cues | Browser speech synthesis reads coaching cues during exercises |
| Background music | Loops one of 2 MP3 tracks through entire workout |
| Music toggle | Mute/unmute button |
| Voice during rest | Announces next exercise name |

---

## 5. DONE OVERLAY

Shown when all rounds of all exercises are completed.

| Element | Details |
|---------|---------|
| Big text | "DONE! 💪" |
| Session label | "MORNING SESSION COMPLETE" |
| Stats: Minutes | Total workout time |
| Stats: Exercises | Number of exercises done |
| Stats: Rounds | Number of rounds completed |
| Next hint | "Evening session available" or time suggestion |
| BACK TO PLAN button | Returns to day page |
| LOG THIS WORKOUT button | Marks today as completed in workout log, updates streak |

---

## 6. THEME SYSTEM

| Time | Theme Applied |
|------|---------------|
| Before 5 PM | "Morning" theme (currently neon-dark, but you'll redesign this) |
| After 5 PM | "Evening" theme (deep ocean dark) |
| Day page | Follows morning/evening session toggle |
| Workout player | Inherits current theme |

---

## 7. DATA MODEL

### 7A. User Profile (hardcoded)
```
Name: SOHHAM
Height: 5'9" (1.753m)
Start weight: 88 kg
Goal weight: 80–82 kg
```

### 7B. Server-Persisted Data
```
weights[]       → { date: "2026-03-26", weight: 86.5 }
water{}         → { "2026-03-26": 7 }
workoutLog{}    → { "2026-03-26": true }
notes{}         → { "2026-03-26": "Feeling good, no soreness" }
regime (JSON)   → Custom exercise regime if imported
```

### 7C. Exercise Data (per exercise)
```
name            → "WIDE PUSH-UPS"
reps            → "15 reps" (display string)
repsNum         → 15 (numeric)
isTime          → false (true = countdown seconds, false = rep count)
muscles         → "Chest · Outer Shoulders" (display string)
muscleGroup     → "chest" (one of: chest, shoulders, back, core, legs, full)
tags[]          → [{t:"Chest", c:"tag-g"}, {t:"Shoulders", c:"tag-b"}]
cues[]          → 6 coaching text strings
voiceCues[]     → 4 voice synthesis strings
ytVideoId       → "EpjXqZAEqaM" (YouTube video ID)
ytStartSec      → 0 (start timestamp in seconds)
```

### 7D. Workout Schedule Structure
```
7 days (mon–sun)
  Each day has:
    - name: "MONDAY"
    - focus: "PUSH — CHEST & SHOULDERS"
    - morning session:
        - label: "Morning · Push Day"
        - duration: 15 (minutes)
        - rounds: 3
        - exercises: [4-6 exercises]
    - evening session:
        - same structure
```

---

## 8. FONTS IN USE

| Font | Usage |
|------|-------|
| Bebas Neue | Large numbers, headings, greeting, timer |
| JetBrains Mono | Labels, metadata, monospace data |
| Poppins | Body text, panel titles, general UI |

---

## 9. INTERACTIVE BEHAVIORS

| Interaction | What happens |
|-------------|--------------|
| Tap water cup | Increments water count, fills cup visually, saves to server |
| Click exercise card | Toggles expanded view (shows cues + anatomy) |
| LOG weight | Adds weight entry, re-renders chart |
| SAVE NOTE | Saves textarea content for today |
| START WORKOUT | Opens full-screen workout player |
| PAUSE/RESUME | Pauses timer + voice + video |
| SKIP/PREV | Jumps to next/previous exercise |
| EXPORT CSV | Downloads regime as CSV file |
| IMPORT CSV | Uploads and replaces active regime |
| Session toggle (☀️/🌙) | Switches between morning/evening workout on day page |

---

## 10. RESPONSIVE BREAKPOINTS

| Width | Layout Change |
|-------|---------------|
| > 900px | 2-column dashboard grid, 2-column workout player |
| ≤ 900px | Single column dashboard, player right panel hidden |

---

## DESIGN NOTES FOR MOCKUP

You have full creative freedom on:
- Card shapes, sizes, rounded corners, shadows
- Layout (grid vs bento vs stacked vs sidebar)
- Color palette and gradients
- Typography sizing and hierarchy
- Animation and micro-interactions
- Icon style (emoji vs SVG vs icon font)
- Whether panels are bordered, floating, glass, solid, etc.
- Background treatment (solid, gradient, mesh, pattern, image)
- Navigation style (top bar, sidebar, bottom bar, tabs)

The only constraint: all the data points and interactions listed above must be present.
