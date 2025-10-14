/**
 * PlatformPlacementService
 *
 * Service that encapsulates platform placement algorithm selection and execution.
 * Delegates to the appropriate placer based on configuration.
 *
 * Benefits:
 * - Single responsibility: algorithm selection
 * - Easy to add new algorithms
 * - WorldLayoutManager doesn't need to know about specific placers
 */

import { SequentialPlatformPlacer } from "game/utils/SequentialPlatformPlacer"
import { PlatformConfig, getActiveAlgorithm, isSequentialActive, isConnectivityActive } from "game/config/platform_config"

export class PlatformPlacementService {
  constructor(scene, rng, config = {}) {
    this.scene = scene
    this.rng = rng
    this.config = config

    // Initialize both placers
    this.placers = {
      sequential: new SequentialPlatformPlacer(scene, rng, {
        width: config.width,
        height: config.height,
        groundY: config.groundY,
        jumpReach: PlatformConfig.common.jumpReach,
        maxVerticalJump: PlatformConfig.common.maxVerticalJump,
        minJumpDist: PlatformConfig.sequential.minJumpDist,
        maxJumpDist: PlatformConfig.sequential.maxJumpDist,
        horizontalRightBias: PlatformConfig.sequential.horizontalRightBias,
        firstPlatformMaxX: PlatformConfig.sequential.firstPlatformMaxX,
        verticalUpProbability: PlatformConfig.sequential.verticalUpProbability,
        verticalUpRange: PlatformConfig.sequential.verticalUpRange,
        verticalSameRange: PlatformConfig.sequential.verticalSameRange,
        minPlatformSpacing: PlatformConfig.common.minPlatformSpacing,
        playerHeight: PlatformConfig.common.playerHeight,
        playerSpawnX: 100, // Player spawns on left side
        debugMode: PlatformConfig.common.debugMode
      }),
      connectivity: null // Will use WorldLayoutManager's internal method
    }

    console.log(`🎯 PlatformPlacementService: Active algorithm = ${getActiveAlgorithm().toUpperCase()}`)
  }

  /**
   * Generate platforms using the configured algorithm
   * @param {number} count - Number of platforms to generate
   * @param {Object} ground - Ground surface definition
   * @param {Function} connectivityGenerator - Fallback generator for connectivity algorithm
   * @returns {Array} Generated platforms
   */
  generatePlatforms(count, ground, connectivityGenerator = null) {
    const algorithm = getActiveAlgorithm()
    console.log(`🎯 PlatformPlacementService: Generating ${count} platforms using ${algorithm}`)
    console.log(`   Ground:`, ground)

    let platforms = []

    switch (algorithm) {
      case 'sequential':
        platforms = this.#generateSequential(count, ground)
        break

      case 'connectivity':
        if (!connectivityGenerator) {
          throw new Error('Connectivity generator function is required for connectivity algorithm')
        }
        platforms = connectivityGenerator(count)
        break

      default:
        console.warn(`⚠️ Unknown algorithm: ${algorithm}, falling back to connectivity`)
        platforms = connectivityGenerator ? connectivityGenerator(count) : []
    }

    console.log(`🎯 PlatformPlacementService: Generated ${platforms.length} platforms`)
    return platforms
  }

  /**
   * Generate using sequential algorithm
   * @private
   */
  #generateSequential(count, ground) {
    const placer = this.placers.sequential

    // Initialize with ground
    placer.initialize(ground)

    // Generate platforms
    const platforms = placer.generatePlatforms(count)

    return platforms
  }

  /**
   * Get the active placer instance (for debugging)
   */
  getActivePlacer() {
    const algorithm = getActiveAlgorithm()
    return this.placers[algorithm]
  }

  /**
   * Get available algorithms
   */
  getAvailableAlgorithms() {
    return Object.keys(this.placers)
  }
}
