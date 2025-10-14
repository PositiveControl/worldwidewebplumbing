/**
 * Platform Generation Configuration
 *
 * Central configuration for platform generation algorithms.
 * Change PLACEMENT_ALGORITHM to switch between generation strategies.
 */

import { DebugConfig } from 'game/config/debug_config'

export const PlatformConfig = {
  /**
   * Placement Algorithm Selection
   *
   * Options:
   * - 'sequential': Sequential placement (each platform relative to previous)
   *                 Creates horizontal progression across scene
   * - 'connectivity': Connectivity-based (random branching from any reachable surface)
   *                   Creates more organic, exploratory layouts
   *
   * To switch algorithms, change this value and refresh the game.
   */
  PLACEMENT_ALGORITHM: 'sequential', // 'sequential' | 'connectivity'

  /**
   * Common configuration used by both algorithms
   */
  common: {
    jumpReach: 210,           // Maximum jump distance with momentum (diagonal)
    maxVerticalJump: 100,     // Maximum vertical jump height (straight up)
    minPlatformSpacing: 95,   // Minimum spacing between platforms
    playerHeight: 40,         // Player height for clearance checks
    get debugMode() {         // Controlled by central debug config
      return DebugConfig.platforms
    }
  },

  /**
   * Sequential-specific configuration
   */
  sequential: {
    minJumpDist: 150,             // Longer jumps with forward momentum (150-200px)
    maxJumpDist: 200,
    horizontalRightBias: 0.9,     // 90% chance to go right (positive direction)
    firstPlatformMaxX: 0.25,      // First platform spawns in left 25% of screen
    verticalUpProbability: 0.7,   // 70% chance to go up
    verticalUpRange: [20, 60],    // How much higher
    verticalSameRange: [-10, 10]  // Same level variation
  },

  /**
   * Connectivity-specific configuration
   */
  connectivity: {
    horizontalBias: 0.85,         // 85% horizontal placement
    verticalClimbChance: 0.15,    // 15% vertical climb
    minYGap: 60                   // Minimum vertical gap between platforms
  }
}

/**
 * Get active algorithm name
 */
export const getActiveAlgorithm = () => {
  return PlatformConfig.PLACEMENT_ALGORITHM
}

/**
 * Check if sequential algorithm is active
 */
export const isSequentialActive = () => {
  return PlatformConfig.PLACEMENT_ALGORITHM === 'sequential'
}

/**
 * Check if connectivity algorithm is active
 */
export const isConnectivityActive = () => {
  return PlatformConfig.PLACEMENT_ALGORITHM === 'connectivity'
}
