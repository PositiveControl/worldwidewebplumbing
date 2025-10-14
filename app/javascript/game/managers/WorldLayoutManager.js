/**
 * WorldLayoutManager (v4.0 - Multi-Algorithm)
 *
 * Manages game world generation with pluggable placement algorithms.
 * Supports both connectivity-based and sequential placement strategies.
 *
 * Algorithm Selection:
 * - Configured via game/config/platform_config.js
 * - Sequential: Each platform relative to previous (horizontal progression)
 * - Connectivity: Random branching from any reachable surface (exploration)
 *
 * Responsibilities:
 * - Platform generation (delegated to PlatformPlacementService)
 * - Path validation (PathfinderValidator)
 * - Entity placement on reachable surfaces
 * - Space reservation system
 * - Debug visualization
 */

import { PathfinderValidator } from "game/utils/PathfinderValidator"
import { PlatformPlacementService } from "game/services/PlatformPlacementService"

export class WorldLayoutManager {
  constructor(scene, rng, config = {}) {
    this.scene = scene
    this.rng = rng

    // Configuration
    this.config = {
      width: config.width || this.scene.cameras.main.width,
      height: config.height || this.scene.cameras.main.height,
      groundY: config.groundY || (this.scene.cameras.main.height - 50),
      jumpReach: config.jumpReach || 100, // 100px radius
      minPlatformSpacing: config.minPlatformSpacing || 40,
      enemyClearance: config.enemyClearance || 120, // Vertical clearance above enemies
      debugMode: config.debugMode || false
    }

    // State
    this.reachableSurfaces = [] // List of surfaces player can reach
    this.platforms = []
    this.reservedSpaces = []

    // Pathfinder validator
    this.validator = new PathfinderValidator({
      jumpReach: this.config.jumpReach,
      jumpHeight: this.config.jumpReach, // Same as reach for simplicity
      jumpDistance: this.config.jumpReach,
      debugMode: this.config.debugMode
    })

    // Platform placement service (handles algorithm selection)
    this.placementService = new PlatformPlacementService(this.scene, this.rng, {
      width: this.config.width,
      height: this.config.height,
      groundY: this.config.groundY,
      jumpReach: this.config.jumpReach,
      minPlatformSpacing: this.config.minPlatformSpacing,
      debugMode: this.config.debugMode
    })
  }

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  /**
   * Initialize with ground as first reachable surface
   */
  initialize() {
    // Ground is always reachable
    this.reachableSurfaces.push({
      type: 'ground',
      x: this.config.width / 2,
      y: this.config.groundY,
      width: this.config.width,
      left: 0,
      right: this.config.width,
      top: this.config.groundY - 5,
      bottom: this.config.groundY + 5
    })

    if (this.config.debugMode) {
      console.log('🌍 WorldLayoutManager: Initialized with ground as reachable surface')
    }
  }

  // ============================================================================
  // PLATFORM GENERATION
  // ============================================================================

  /**
   * Generate platforms using configured algorithm
   * @param {number} platformCount - Number of platforms to generate
   * @returns {Array} Generated platforms
   */
  generatePlatforms(platformCount) {
    console.log(`🏗️ WorldLayoutManager: Generating ${platformCount} platforms`)

    // Ground surface definition
    const groundSurface = {
      x: this.config.width / 2,
      y: this.config.groundY,
      width: this.config.width,
      left: 0,
      right: this.config.width,
      top: this.config.groundY - 5,
      bottom: this.config.groundY + 5
    }

    // Delegate to placement service
    this.platforms = this.placementService.generatePlatforms(
      platformCount,
      groundSurface,
      (count) => this.#generateConnectivity(count)
    )

    // Add all platforms to reachable surfaces
    this.platforms.forEach(platform => {
      this.#addReachableSurface(platform)
    })

    console.log(`✓ Generated ${this.platforms.length}/${platformCount} platforms`)

    // Validate layout with pathfinder
    this.validateWithPathfinder()

    return this.platforms
  }

  /**
   * Generate platforms using connectivity algorithm (fallback)
   * @private
   */
  #generateConnectivity(platformCount) {
    const platforms = []

    for (let i = 0; i < platformCount; i++) {
      const platform = this.#generateConnectedPlatform(i)
      if (platform) {
        platforms.push(platform)
      } else {
        console.warn(`⚠️ Could not generate platform ${i + 1} (no valid position)`)
      }
    }

    return platforms
  }

  /**
   * Generate a single platform connected to existing reachable surfaces
   * @private
   */
  #generateConnectedPlatform(index) {
    const maxAttempts = 100 // Increased attempts for better coverage
    const platformLength = this.rng.nextInt(5, 12)
    const platformWidth = platformLength * 10
    const platformHeight = 20

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      // Strategy: Create horizontal stepping stones across the screen
      // Prefer placing platforms at new X positions rather than stacking vertically

      // Pick a random reachable surface to jump from
      const fromSurface = this.rng.choice(this.reachableSurfaces)

      // Determine source position
      let sourceX = fromSurface.x
      let sourceY = fromSurface.y

      // If jumping from ground, pick random X position along ground width
      if (fromSurface.type === 'ground') {
        sourceX = this.rng.nextFloat(100, this.config.width - 100)
      }

      // PLACEMENT STRATEGY: Strongly favor horizontal spread
      // 85% horizontal (left or right at same height or slight variation)
      // 15% vertical (upward climb)
      const placementType = this.rng.next()
      let x, y

      if (placementType < 0.85) {
        // HORIZONTAL STEPPING STONE: Place to the left or right
        const direction = this.rng.next() < 0.5 ? -1 : 1
        const horizontalDist = this.rng.nextFloat(60, 95) // Good jumping distance

        // Keep Y relatively close (same level or slight variation)
        // This creates horizontal "layers" rather than vertical stacks
        const verticalVariation = this.rng.nextFloat(-30, 30)

        x = sourceX + (direction * horizontalDist)
        y = sourceY + verticalVariation

        // Avoid Y-coordinate overlap with existing platforms
        // If another platform is at similar Y, shift up or down
        const yOverlap = this.#getYOverlap(y, platformHeight)
        if (yOverlap) {
          // Shift to avoid overlap
          const shiftDirection = this.rng.next() < 0.5 ? -1 : 1
          y += shiftDirection * 70 // Shift 70px up or down to create new layer
        }
      } else {
        // VERTICAL CLIMB: Place upward
        const horizontalDist = this.rng.nextFloat(-40, 40)
        const verticalDist = this.rng.nextFloat(50, 90)

        x = sourceX + horizontalDist
        y = sourceY - verticalDist // Upward
      }

      // Ensure within bounds
      if (x < 50 || x > this.config.width - 50) continue
      if (y < 100 || y > this.config.groundY - 30) continue

      // Check for overlaps with existing platforms (spatial overlap)
      if (this.#overlapsExistingPlatform(x, y, platformWidth, platformHeight)) {
        continue
      }

      // Check if path is obstructed
      if (this.#isPathObstructed(fromSurface, { x, y })) {
        continue
      }

      // Build candidate platform
      const platform = {
        id: index,
        type: 'platform',
        x,
        y,
        width: platformWidth,
        height: platformHeight,
        length: platformLength,
        art: "═".repeat(platformLength),
        left: x - platformWidth / 2,
        right: x + platformWidth / 2,
        top: y - platformHeight / 2,
        bottom: y + platformHeight / 2,
        reachableFrom: fromSurface
      }

      // Check if any existing platform is too close above the source surface
      if (this.#hasInsufficientClearance(fromSurface, platform)) {
        if (this.config.debugMode) {
          console.log(`  ✗ Platform ${index} rejected: insufficient vertical clearance`)
        }
        continue
      }

      // Use validator to check basic jump feasibility
      if (!this.validator.canJumpBetween(fromSurface, platform)) {
        if (this.config.debugMode) {
          console.log(`  ✗ Platform ${index} rejected: not within jump reach`)
        }
        continue
      }

      if (this.config.debugMode) {
        console.log(`  ✓ Platform ${index}: (${x.toFixed(0)}, ${y.toFixed(0)}) from ${fromSurface.type}`)
      }

      return platform
    }

    return null // Could not find valid position
  }

  /**
   * Check if Y coordinate overlaps with existing platforms
   * @private
   */
  #getYOverlap(y, height) {
    const minYGap = 60 // Minimum vertical gap between platform layers

    for (const platform of this.platforms) {
      const yDiff = Math.abs(y - platform.y)
      if (yDiff < minYGap) {
        return true // Too close vertically
      }
    }

    return false
  }

  /**
   * Check if there's insufficient vertical clearance above source surface
   * (existing platforms too close above would prevent jumping)
   * @private
   */
  #hasInsufficientClearance(fromSurface, candidatePlatform) {
    const playerHeight = 40
    const minClearance = playerHeight + 20 // Player height + jump buffer

    // Calculate player's head position when standing on source
    const fromTop = fromSurface.top || (fromSurface.y - 10)
    const playerHeadY = fromTop - playerHeight

    // Check all existing platforms
    for (const existingPlatform of this.platforms) {
      const platformBottom = existingPlatform.bottom

      // Is this existing platform above the player's head?
      if (platformBottom < playerHeadY) continue // Too high, not relevant

      // Is this existing platform below the jump reach?
      if (platformBottom > fromTop + minClearance) continue // Too low, not relevant

      // Platform is in the clearance zone - check if it blocks
      // Check horizontal overlap with source
      const horizontalOverlap =
        existingPlatform.left < fromSurface.right &&
        existingPlatform.right > fromSurface.left

      if (horizontalOverlap) {
        const clearance = platformBottom - playerHeadY
        if (clearance < minClearance) {
          return true // Insufficient clearance!
        }
      }
    }

    return false // Clearance is sufficient
  }

  /**
   * Check if platform overlaps with existing platforms
   * @private
   */
  #overlapsExistingPlatform(x, y, width, height) {
    const testPlatform = {
      left: x - width / 2,
      right: x + width / 2,
      top: y - height / 2,
      bottom: y + height / 2
    }

    for (const platform of this.platforms) {
      const horizontalOverlap = testPlatform.right > platform.left && testPlatform.left < platform.right
      const verticalOverlap = testPlatform.bottom > platform.top && testPlatform.top < platform.bottom

      if (horizontalOverlap && verticalOverlap) {
        return true
      }

      // Also check minimum spacing
      const centerDist = Math.hypot(x - platform.x, y - platform.y)
      if (centerDist < this.config.minPlatformSpacing) {
        return true
      }
    }

    return false
  }

  /**
   * Check if jump path is obstructed by other platforms
   * @private
   */
  #isPathObstructed(from, to) {
    // Simple line-of-sight check
    // Check if any platform intersects the jump arc

    const steps = 10
    for (let i = 1; i < steps; i++) {
      const t = i / steps
      const x = from.x + (to.x - from.x) * t
      const y = from.y + (to.y - from.y) * t - (Math.sin(t * Math.PI) * 20) // Parabolic arc

      // Check if this point intersects any platform
      for (const platform of this.platforms) {
        if (x > platform.left && x < platform.right &&
            y > platform.top && y < platform.bottom) {
          return true // Path blocked
        }
      }
    }

    return false
  }

  /**
   * Add platform as a reachable surface
   * @private
   */
  #addReachableSurface(platform) {
    this.reachableSurfaces.push({
      type: 'platform',
      id: platform.id,
      x: platform.x,
      y: platform.y,
      width: platform.width,
      left: platform.left,
      right: platform.right,
      top: platform.top,
      bottom: platform.bottom,
      platform: platform
    })
  }

  // ============================================================================
  // COLLECTIBLE PLACEMENT
  // ============================================================================

  /**
   * Get safe position for collectible (ON platforms, prefer higher ones)
   * @returns {Object} { x, y, surface } or null
   */
  getCollectiblePosition() {
    // Get all platform surfaces (not ground)
    const platformSurfaces = this.reachableSurfaces.filter(s => s.type === 'platform')

    if (platformSurfaces.length === 0) {
      // No platforms - place on ground
      const x = this.rng.nextFloat(100, this.config.width - 100)
      const y = this.config.groundY - 40 // Slightly above ground

      if (this.#isPositionAvailable(x, y, 30, 30)) {
        return { x, y, surface: 'ground' }
      }
      return null
    }

    // Sort platforms by height (higher = lower y value = prefer)
    const sortedByHeight = [...platformSurfaces].sort((a, b) => a.y - b.y)

    // Prefer higher platforms (70% chance for top half)
    const preferredPlatforms = this.rng.next() < 0.7
      ? sortedByHeight.slice(0, Math.ceil(sortedByHeight.length / 2))
      : sortedByHeight

    // Try to place on a platform
    const shuffled = this.rng.shuffle(preferredPlatforms)

    for (const surface of shuffled) {
      // Place ON the platform (at platform.y, slightly above)
      const platform = surface.platform
      const x = platform.x + this.rng.nextFloat(-platform.width / 3, platform.width / 3)
      const y = platform.y - 25 // On top of platform

      if (this.#isPositionAvailable(x, y, 30, 30)) {
        return { x, y, surface: 'platform' }
      }
    }

    return null
  }

  /**
   * Check if position is available (no overlaps)
   * @private
   */
  #isPositionAvailable(x, y, width, height) {
    const test = {
      left: x - width / 2,
      right: x + width / 2,
      top: y - height / 2,
      bottom: y + height / 2
    }

    for (const reserved of this.reservedSpaces) {
      const horizontalOverlap = test.right > reserved.left && test.left < reserved.right
      const verticalOverlap = test.bottom > reserved.top && test.top < reserved.bottom

      if (horizontalOverlap && verticalOverlap) {
        return false
      }
    }

    return true
  }

  // ============================================================================
  // ENEMY PLACEMENT
  // ============================================================================

  /**
   * Get safe position for enemy (on any surface with clearance)
   * @returns {Object} { x, y, surface } or null
   */
  getEnemyPosition() {
    const shuffled = this.rng.shuffle([...this.reachableSurfaces])

    for (const surface of shuffled) {
      // Try to place enemy on this surface
      const maxTries = 10

      for (let i = 0; i < maxTries; i++) {
        let x, y

        if (surface.type === 'ground') {
          // Place on ground
          x = this.rng.nextFloat(100, this.config.width - 100)
          y = this.config.groundY - 80
        } else {
          // Place on platform
          const platform = surface.platform
          x = platform.x + this.rng.nextFloat(-platform.width / 3, platform.width / 3)
          y = platform.y - 50 // On top of platform
        }

        // Check if position is available
        if (!this.#isPositionAvailable(x, y, 40, 60)) {
          continue
        }

        // Check vertical clearance (no platforms directly above)
        if (this.#hasClearanceAbove(x, y, this.config.enemyClearance)) {
          return { x, y, surface: surface.type }
        }
      }
    }

    return null
  }

  /**
   * Check if there's clearance above position
   * @private
   */
  #hasClearanceAbove(x, y, clearance) {
    for (const platform of this.platforms) {
      // Check if platform is above this position
      if (platform.y < y &&
          x > platform.left && x < platform.right &&
          (y - platform.bottom) < clearance) {
        return false // Not enough clearance
      }
    }
    return true
  }

  // ============================================================================
  // SPACE RESERVATION
  // ============================================================================

  /**
   * Reserve space to prevent overlaps
   * @param {number} x - Center X
   * @param {number} y - Center Y
   * @param {number} width - Width
   * @param {number} height - Height
   * @param {string} type - Type of entity
   * @param {Object} metadata - Additional data
   */
  reserveSpace(x, y, width, height, type, metadata = {}) {
    const space = {
      x,
      y,
      width,
      height,
      type,
      left: x - width / 2,
      right: x + width / 2,
      top: y - height / 2,
      bottom: y + height / 2,
      metadata
    }

    this.reservedSpaces.push(space)

    if (this.config.debugMode) {
      console.log(`🔒 Reserved ${type} space at (${x.toFixed(0)}, ${y.toFixed(0)})`)
    }

    return space
  }

  // ============================================================================
  // VALIDATION
  // ============================================================================

  /**
   * Validate layout using pathfinder
   * @private
   */
  validateWithPathfinder() {
    // Initialize validator with ground and platforms
    const groundSurface = {
      x: this.config.width / 2,
      y: this.config.groundY,
      width: this.config.width,
      left: 0,
      right: this.config.width,
      top: this.config.groundY - 5,
      bottom: this.config.groundY + 5
    }

    this.validator.initialize(groundSurface, this.platforms)

    // Run validation
    const validation = this.validator.validateLayout()

    if (this.config.debugMode || !validation.valid) {
      console.log('🔍 Pathfinder Validation:')
      console.log(`  Total platforms: ${validation.report.totalPlatforms}`)
      console.log(`  Reachable: ${validation.report.reachableCount}`)
      console.log(`  Unreachable: ${validation.report.unreachableCount}`)

      if (!validation.valid) {
        console.warn('⚠️ LAYOUT HAS UNREACHABLE PLATFORMS')
        validation.unreachablePlatforms.forEach(p => {
          const nearest = validation.report.unreachablePlatforms.find(u => u.id === p.id)?.nearestReachable
          if (nearest) {
            console.warn(`  - ${p.id} at (${p.x.toFixed(0)}, ${p.y.toFixed(0)})`)
            console.warn(`    Nearest reachable: ${nearest.id} at distance ${nearest.distance.toFixed(1)}px`)
          }
        })
      }
    }

    return validation
  }

  /**
   * Validate the layout (legacy method - now uses pathfinder)
   * @returns {Object} { valid, issues }
   */
  validate() {
    const validation = this.validateWithPathfinder()

    const issues = []

    if (!validation.valid) {
      validation.unreachablePlatforms.forEach(p => {
        issues.push(`Platform ${p.id} is unreachable`)
      })
    }

    // Check for overlapping platforms
    for (let i = 0; i < this.platforms.length; i++) {
      for (let j = i + 1; j < this.platforms.length; j++) {
        const p1 = this.platforms[i]
        const p2 = this.platforms[j]

        const horizontalOverlap = p2.right > p1.left && p2.left < p1.right
        const verticalOverlap = p2.bottom > p1.top && p2.top < p1.bottom

        if (horizontalOverlap && verticalOverlap) {
          issues.push(`Platform ${i} and ${j} overlap`)
        }
      }
    }

    const valid = issues.length === 0

    if (this.config.debugMode) {
      console.log(`🔍 Legacy Validation: ${valid ? '✅ VALID' : '❌ INVALID'}`)
      if (!valid) {
        issues.forEach(issue => console.log(`  ⚠️ ${issue}`))
      }
    }

    return { valid, issues }
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  /**
   * Get all platforms
   */
  getPlatforms() {
    return [...this.platforms]
  }

  /**
   * Get all reachable surfaces
   */
  getReachableSurfaces() {
    return [...this.reachableSurfaces]
  }

  /**
   * Get configuration
   */
  getConfig() {
    return { ...this.config }
  }

  /**
   * Get generation report
   */
  getReport() {
    const validation = this.validate()
    const pathfinderValidation = this.validateWithPathfinder()

    return {
      platforms: this.platforms.length,
      reachableSurfaces: this.reachableSurfaces.length,
      reservedSpaces: this.reservedSpaces.length,
      spacesByType: {
        platform: this.reservedSpaces.filter(s => s.type === 'platform').length,
        enemy: this.reservedSpaces.filter(s => s.type === 'enemy').length,
        collectible: this.reservedSpaces.filter(s => s.type === 'collectible').length
      },
      validation: validation,
      pathfinderValidation: {
        valid: pathfinderValidation.valid,
        reachableCount: pathfinderValidation.report.reachableCount,
        unreachableCount: pathfinderValidation.report.unreachableCount,
        unreachablePlatforms: pathfinderValidation.report.unreachablePlatforms
      }
    }
  }

  /**
   * Get pathfinder validator instance
   */
  getValidator() {
    return this.validator
  }

  /**
   * Draw debug overlay
   */
  drawDebugOverlay() {
    if (!this.config.debugMode) return

    const graphics = this.scene.add.graphics()

    // Get pathfinder validation
    const validation = this.validateWithPathfinder()

    // Draw ground
    const groundSurface = this.reachableSurfaces.find(s => s.type === 'ground')
    if (groundSurface) {
      graphics.lineStyle(2, 0x00ff00, 0.8)
      graphics.strokeRect(groundSurface.left, groundSurface.top, groundSurface.right - groundSurface.left, groundSurface.bottom - groundSurface.top)

      // Draw jump reach circle from ground
      graphics.lineStyle(1, 0x00ff00, 0.2)
      graphics.strokeCircle(groundSurface.x, groundSurface.y, this.config.jumpReach)
    }

    // Draw reachable platforms (green)
    validation.reachablePlatforms.forEach(platform => {
      graphics.lineStyle(3, 0x00ff00, 0.8)
      graphics.strokeRect(platform.left, platform.top, platform.right - platform.left, platform.bottom - platform.top)

      // Draw jump reach circle
      graphics.lineStyle(1, 0x00ff00, 0.2)
      graphics.strokeCircle(platform.x, platform.y, this.config.jumpReach)

      // Label
      const label = this.scene.add.text(platform.x, platform.top - 15, `✓ ${platform.id}`, {
        fontFamily: "Courier New, monospace",
        fontSize: "10px",
        color: "#00FF00"
      }).setOrigin(0.5).setDepth(1000)
    })

    // Draw unreachable platforms (red)
    validation.unreachablePlatforms.forEach(platform => {
      graphics.lineStyle(3, 0xff0000, 0.8)
      graphics.strokeRect(platform.left, platform.top, platform.right - platform.left, platform.bottom - platform.top)

      // Draw X
      graphics.lineStyle(2, 0xff0000, 0.8)
      graphics.beginPath()
      graphics.moveTo(platform.left, platform.top)
      graphics.lineTo(platform.right, platform.bottom)
      graphics.moveTo(platform.right, platform.top)
      graphics.lineTo(platform.left, platform.bottom)
      graphics.strokePath()

      // Label
      const label = this.scene.add.text(platform.x, platform.top - 15, `✗ ${platform.id}`, {
        fontFamily: "Courier New, monospace",
        fontSize: "10px",
        color: "#FF0000"
      }).setOrigin(0.5).setDepth(1000)
    })

    // Draw reserved spaces (with transparency)
    this.reservedSpaces.forEach(space => {
      let color
      switch (space.type) {
        case 'platform': color = 0x0066ff; break
        case 'enemy': color = 0xff00ff; break
        case 'collectible': color = 0xffff00; break
        default: color = 0xffffff
      }

      graphics.lineStyle(1, color, 0.4)
      graphics.fillStyle(color, 0.1)
      graphics.fillRect(space.left, space.top, space.right - space.left, space.bottom - space.top)
      graphics.strokeRect(space.left, space.top, space.right - space.left, space.bottom - space.top)
    })

    graphics.setDepth(999)

    // Add legend
    const legendX = 10
    const legendY = 60
    this.scene.add.text(legendX, legendY, 'DEBUG OVERLAY:', {
      fontFamily: "Courier New, monospace",
      fontSize: "12px",
      color: "#FFFFFF",
      backgroundColor: "#000000"
    }).setDepth(1001)

    this.scene.add.text(legendX, legendY + 20, `✓ Reachable (${validation.reachablePlatforms.length})`, {
      fontFamily: "Courier New, monospace",
      fontSize: "10px",
      color: "#00FF00",
      backgroundColor: "#000000"
    }).setDepth(1001)

    this.scene.add.text(legendX, legendY + 35, `✗ Unreachable (${validation.unreachablePlatforms.length})`, {
      fontFamily: "Courier New, monospace",
      fontSize: "10px",
      color: "#FF0000",
      backgroundColor: "#000000"
    }).setDepth(1001)
  }
}
