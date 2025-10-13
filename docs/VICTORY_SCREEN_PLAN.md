# Victory Screen and Level Progression - Implementation Plan

## Overview
Enhance the victory screen with better stats, grading system, and smooth animations for a more satisfying level completion experience.

## Current State
- Basic victory screen with:
  - "LEVEL COMPLETE!" message
  - Simple collectibles count
  - Next level button
  - Spacebar support

## Goals
1. **Enhanced Victory Screen**
   - Animated entrance with fade-in effects
   - Grade calculation based on performance
   - Detailed stats (time, deaths, collectibles)
   - Better visual hierarchy and polish

2. **Grading System**
   - Calculate grade (S, A+, A, B+, B, C+, C, D, F) based on:
     - Collectible completion rate (30 points)
     - Deaths penalty (5 points each, max -40)
     - Time bonus/penalty (par time: 2 minutes, max -20)
   - Color-coded grades
   - Base score: 100
   - **All values configurable for game balance**

3. **Level Progression**
   - Smooth transitions between levels
   - Persist stats across levels
   - Track session totals

## Configuration Requirements

### Scoring Configuration File

Create `/app/javascript/game/config/scoring_config.js`:

```javascript
/**
 * Scoring Configuration
 *
 * All values for grade calculation and thresholds.
 * Modify these values to balance difficulty and scoring.
 */

export const ScoringConfig = {
  // Base score
  baseScore: 100,

  // Penalty weights
  penalties: {
    collectibles: {
      maxPenalty: 30,      // Max points lost for missing collectibles
      weight: 30           // Weight per missing collectible percentage
    },
    deaths: {
      perDeath: 5,         // Points lost per death
      maxPenalty: 40       // Cap on death penalties
    },
    time: {
      parTimeSeconds: 120, // Expected completion time (2 minutes)
      perMinuteOverPar: 5, // Points lost per minute over par
      maxPenalty: 20       // Cap on time penalties
    }
  },

  // Grade thresholds (score ranges)
  thresholds: [
    { letter: 'S',  minScore: 95, color: '#FFD700' }, // Gold
    { letter: 'A+', minScore: 90, color: '#00FF00' }, // Bright green
    { letter: 'A',  minScore: 85, color: '#00FF00' }, // Bright green
    { letter: 'B+', minScore: 80, color: '#7FFF00' }, // Lime
    { letter: 'B',  minScore: 75, color: '#FFFF00' }, // Yellow
    { letter: 'C+', minScore: 70, color: '#FFA500' }, // Orange
    { letter: 'C',  minScore: 65, color: '#FFA500' }, // Orange
    { letter: 'D',  minScore: 60, color: '#FF6347' }, // Tomato
    { letter: 'F',  minScore: 0,  color: '#FF0000' }  // Red
  ]
}
```

**Rationale:**
- Centralized configuration makes game balance tweaking easy
- Can adjust difficulty without touching UI code
- Easy to A/B test different scoring schemes
- Clear documentation of what each value means

## Implementation Details

### Victory Screen Components

#### Layout
```
┌─────────────────────────────────────┐
│                                     │
│         ★ VICTORY! ★                │ <- Gold, bold, animated
│                                     │
│         Level Title                 │ <- Gray, subtle
│                                     │
│         Grade: S                    │ <- Large, color-coded
│                                     │
│         ⏱️  Time: 1:23              │
│         💀 Deaths: 2                │ <- Stats panel
│         📦 Items: 15/15             │
│                                     │
│      ▶ CONTINUE [SPACE]             │ <- Pulsing button
│                                     │
└─────────────────────────────────────┘
```

#### Color Scheme
- Background overlay: rgba(0, 0, 0, 0.85)
- Victory banner: #FFD700 (gold)
- Level title: #AAAAAA (gray)
- Grade colors: **Defined in ScoringConfig.thresholds**
- Stats text: #FFFFFF (white)
- Continue button: #00FF00 (green), hover: #FFFF00 (yellow)

### Animation Sequence
1. **Background** (0ms): Fade in overlay (300ms)
2. **Banner** (0ms): Scale + bounce in from above (400ms)
3. **Title** (200ms): Fade in (300ms)
4. **Grade** (400ms): Scale + bounce in (400ms)
5. **Stats** (600ms): Fade in (300ms)
6. **Button** (800ms): Fade in (300ms)
7. **Button pulse** (1200ms): Continuous alpha pulse

### Grading Formula

```javascript
import { ScoringConfig } from 'game/config/scoring_config'

score = ScoringConfig.baseScore

// Collectibles penalty
collectionRate = collected / total
missedPercentage = 1 - collectionRate
score -= missedPercentage * ScoringConfig.penalties.collectibles.weight

// Deaths penalty (capped)
deathPenalty = deaths * ScoringConfig.penalties.deaths.perDeath
score -= Math.min(deathPenalty, ScoringConfig.penalties.deaths.maxPenalty)

// Time penalty (capped)
parTime = ScoringConfig.penalties.time.parTimeSeconds
if (timeSeconds > parTime) {
  overtimeMinutes = (timeSeconds - parTime) / 60
  timePenalty = overtimeMinutes * ScoringConfig.penalties.time.perMinuteOverPar
  score -= Math.min(timePenalty, ScoringConfig.penalties.time.maxPenalty)
}

score = Math.max(0, Math.round(score))

// Find grade from thresholds
grade = ScoringConfig.thresholds.find(g => score >= g.minScore)
return { letter: grade.letter, color: grade.color, score }
```

#### Default Grade Thresholds
- S: 95-100 (Gold)
- A+: 90-94 (Bright Green)
- A: 85-89 (Bright Green)
- B+: 80-84 (Lime)
- B: 75-79 (Yellow)
- C+: 70-74 (Orange)
- C: 65-69 (Orange)
- D: 60-64 (Tomato)
- F: 0-59 (Red)

### Stats Tracking

#### Per-Level Stats
- `levelStartTime`: Timestamp when level starts
- `levelDeaths`: Deaths counter for current level
- `collectedCount`: Collectibles found this level
- `totalCount`: Total collectibles available

#### Session Stats
- `sessionTotalCollectibles`: Running total across all levels
- `collectedItemTypes`: Array of all unique items collected
- `gameStartTime`: Timestamp when game session started

### Level Progression Flow

```
1. Player defeats boss/completes level
2. LevelFlowManager.handleExitDoor() called
3. Track analytics (level_completed event)
4. UIManager.showLevelComplete() displays victory screen
5. Player clicks "Continue" or presses SPACE
6. LevelFlowManager.loadNextLevel() called
7. Update session totals
8. Save game progress (currentLevel, seed, stats)
9. Check if next level exists
   - If yes: Restart scene with next level ID and new seed
   - If no: Show game complete screen
```

## Files to Create/Modify

### 1. **NEW:** `/app/javascript/game/config/scoring_config.js`
**Purpose:** Centralized scoring configuration
**Contents:**
- `ScoringConfig` object with all scoring values
- Grade thresholds and colors
- Penalty weights and caps
- Par time settings

### 2. `/app/javascript/game/ui/UIManager.js`
**Changes:**
- Import `ScoringConfig`
- Enhance `showLevelComplete()` method
  - Add grade calculation helper `#calculateGrade()` using config
  - Add animation sequence
  - Improve layout and styling
  - Add time and death stats
  - Better button styling

### 3. `/config/importmap.rb`
**Changes:**
- Add pin for `game/config/scoring_config`

### 4. `/app/javascript/game/managers/LevelFlowManager.js`
**No changes needed** - Already handles:
- Exit door spawning
- Level completion tracking
- Analytics
- Next level loading
- Session totals

### 5. `/app/javascript/game/scenes/LevelScene.js`
**No changes needed** - Already tracks:
- `levelStartTime`
- `levelDeaths`
- Level data

## Testing Plan

1. **Grade Calculation**
   - Perfect run (S grade): 15/15 items, 0 deaths, fast time
   - Good run (A grade): 15/15 items, 1-2 deaths
   - Average run (B/C grade): Some items, some deaths
   - Poor run (D/F grade): Few items, many deaths

2. **Configuration Testing**
   - Modify `ScoringConfig.penalties.deaths.perDeath` from 5 to 10
   - Verify grade changes appropriately
   - Modify par time and verify time penalties
   - Adjust thresholds and verify correct grade letters

3. **Animation Sequence**
   - Verify smooth entrance
   - Check animation timing
   - Test button hover/click states

4. **Level Progression**
   - Complete Level 1 → Level 2 transition
   - Complete Level 3 → Game complete screen
   - Verify stats persistence

5. **Edge Cases**
   - 0 collectibles in level
   - Very fast completion (<30 seconds)
   - Very slow completion (>5 minutes)
   - 10+ deaths

## Game Balance Considerations

With configurable values, we can easily adjust:

1. **Make game easier:**
   - Reduce death penalty (`perDeath: 5 → 3`)
   - Increase par time (`parTimeSeconds: 120 → 180`)
   - Lower grade thresholds (`A: 85 → 80`)

2. **Make game harder:**
   - Increase death penalty (`perDeath: 5 → 8`)
   - Decrease par time (`parTimeSeconds: 120 → 90`)
   - Raise grade thresholds (`A: 85 → 90`)

3. **Emphasize different skills:**
   - Collectibles focus: Increase `collectibles.maxPenalty`
   - Speed focus: Increase `time.perMinuteOverPar`
   - Survival focus: Increase `deaths.perDeath`

## Implementation Steps

1. **Create configuration file** (`scoring_config.js`)
2. **Add importmap pin** for new config file
3. **Add `#calculateGrade()` helper** to UIManager (uses config)
4. **Replace `showLevelComplete()`** with enhanced version
5. **Test grade calculations** with various scenarios
6. **Test configuration changes** (modify values, verify results)
7. **Test animation timing** and visual polish
8. **Test full level progression** flow
9. **Commit changes**

## Future Enhancements (Not in Scope)

- Per-skill usage breakdown
- Fastest enemy defeat
- Accuracy percentage
- Leaderboard integration
- Replay system
- Achievement unlocks
- Sound effects for grade reveal
- Particle effects
- Difficulty settings that adjust config values
