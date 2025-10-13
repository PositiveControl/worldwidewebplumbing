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
  // Must be sorted by minScore descending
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
