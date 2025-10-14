/**
 * PlatformPlacerFactory (Alternative Approach)
 *
 * Factory that creates the appropriate placer instance based on configuration.
 * Returns a placer with a standardized interface.
 *
 * Benefits:
 * - Simpler than service pattern
 * - Each placer is self-contained
 * - Easy to test individual placers
 * - Follows Open/Closed Principle
 *
 * Usage:
 *   const placer = PlatformPlacerFactory.createPlacer(scene, rng, config)
 *   const platforms = placer.generatePlatforms(count)
 */

import { SequentialPlatformPlacer } from "game/utils/SequentialPlatformPlacer"
import { ConnectivityPlacer } from "game/placers/ConnectivityPlacer"
import { PlatformConfig, getActiveAlgorithm } from "game/config/platform_config"

export class PlatformPlacerFactory {
  /**
   * Create placer instance based on configuration
   * @param {Object} scene - Phaser scene
   * @param {SeededRandom} rng - Random number generator
   * @param {Object} config - Placer configuration
   * @returns {Object} Placer instance with generatePlatforms() method
   */
  static createPlacer(scene, rng, config = {}) {
    const algorithm = getActiveAlgorithm()

    console.log(`🏭 PlatformPlacerFactory: Creating ${algorithm} placer`)

    switch (algorithm) {
      case 'sequential':
        return new SequentialPlatformPlacer(scene, rng, {
          width: config.width,
          height: config.height,
          groundY: config.groundY,
          jumpReach: config.jumpReach || 100,
          minJumpDist: PlatformConfig.sequential.minJumpDist,
          maxJumpDist: PlatformConfig.sequential.maxJumpDist,
          verticalUpProbability: PlatformConfig.sequential.verticalUpProbability,
          verticalUpRange: PlatformConfig.sequential.verticalUpRange,
          verticalSameRange: PlatformConfig.sequential.verticalSameRange,
          minPlatformSpacing: config.minPlatformSpacing || 40,
          playerHeight: 40,
          debugMode: config.debugMode || false
        })

      case 'connectivity':
        return new ConnectivityPlacer(scene, rng, {
          width: config.width,
          height: config.height,
          groundY: config.groundY,
          jumpReach: config.jumpReach || 100,
          horizontalBias: PlatformConfig.connectivity.horizontalBias,
          verticalClimbChance: PlatformConfig.connectivity.verticalClimbChance,
          minYGap: PlatformConfig.connectivity.minYGap,
          minPlatformSpacing: config.minPlatformSpacing || 40,
          playerHeight: 40,
          debugMode: config.debugMode || false
        })

      default:
        throw new Error(`Unknown placement algorithm: ${algorithm}`)
    }
  }

  /**
   * Get list of available algorithms
   */
  static getAvailableAlgorithms() {
    return ['sequential', 'connectivity']
  }
}
