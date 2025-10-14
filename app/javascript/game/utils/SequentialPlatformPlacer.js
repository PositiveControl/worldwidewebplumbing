/**
 * SequentialPlatformPlacer
 *
 * Alternative platform placement algorithm that creates sequential chains.
 * Each platform is placed relative to the PREVIOUS platform, creating
 * a path that spreads horizontally across the scene.
 *
 * Algorithm:
 * 1. First platform: Random X (within bounds), Y within jump range of ground
 * 2. Each subsequent platform: Relative to previous platform
 *    - 50% left, 50% right (horizontal spread)
 *    - Distance favors max jump range (80-95px)
 *    - 70% chance higher, 30% chance same level/lower
 *    - Must have unobstructed path from previous
 *
 * This creates horizontal progression instead of random branching.
 */

export class SequentialPlatformPlacer {
  constructor(scene, rng, config = {}) {
    this.scene = scene
    this.rng = rng

    this.config = {
      width: config.width || 800,
      height: config.height || 600,
      groundY: config.groundY || 550,
      jumpReach: config.jumpReach || 100,
      maxVerticalJump: config.maxVerticalJump || 100, // Max vertical jump height
      minJumpDist: config.minJumpDist || 80, // Favor longer jumps
      maxJumpDist: config.maxJumpDist || 95,
      horizontalRightBias: config.horizontalRightBias || 0.9, // 90% chance to go right
      firstPlatformMaxX: config.firstPlatformMaxX || 0.25, // First platform in left 25% of screen
      verticalUpProbability: config.verticalUpProbability || 0.7, // 70% chance go up
      verticalUpRange: config.verticalUpRange || [20, 60], // How much higher
      verticalSameRange: config.verticalSameRange || [-10, 10], // Same level variation
      minPlatformSpacing: config.minPlatformSpacing || 40,
      playerHeight: config.playerHeight || 40,
      playerSpawnX: config.playerSpawnX || 100,
      debugMode: config.debugMode || false,
      // Bounds and margins
      edgeMargin: config.edgeMargin || 50, // Margin from screen edges
      topMargin: config.topMargin || 100, // Minimum Y from top
      groundMargin: config.groundMargin || 30, // Minimum gap above ground
      minJumpHeight: config.minJumpHeight || 40, // Minimum jump height from ground
      platformHeight: config.platformHeight || 20 // Platform height
    }

    this.platforms = []
    this.ground = null
  }

  /**
   * Initialize with ground surface
   */
  initialize(ground) {
    this.ground = ground
    this.platforms = []

    if (this.config.debugMode) {
      console.log('🎯 SequentialPlatformPlacer: Initialized')
    }
  }

  /**
   * Generate platforms sequentially
   * @param {number} count - Number of platforms to generate
   * @returns {Array} Generated platforms
   */
  generatePlatforms(count) {
    if (!this.ground) {
      console.error('❌ Ground not initialized')
      return []
    }

    console.log(`🎯 Sequential placement: Generating ${count} platforms`)

    for (let i = 0; i < count; i++) {
      const platform = i === 0
        ? this.#generateFirstPlatform(i)
        : this.#generateNextPlatform(i)

      if (platform) {
        this.platforms.push(platform)
        console.log(`  ✓ Platform ${i}: (${platform.x.toFixed(0)}, ${platform.y.toFixed(0)})`)
      } else {
        console.warn(`  ⚠️ Could not generate platform ${i}`)

        // CRITICAL: If first platform fails, stop generation
        if (i === 0) {
          console.error('❌ First platform generation failed! Stopping sequential generation.')
          console.error('   Check: ground position, bounds, jump reach')
          break
        }
      }
    }

    console.log(`✓ Generated ${this.platforms.length}/${count} platforms (sequential)`)

    if (this.platforms.length === 0) {
      console.error('❌ No platforms were generated!')
      console.error('   Ground:', this.ground)
      console.error('   Config:', this.config)
    }

    return this.platforms
  }

  /**
   * Generate first platform relative to ground
   * @private
   */
  #generateFirstPlatform(index) {
    const maxAttempts = 50
    const platformLength = this.rng.nextInt(5, 12)
    const platformWidth = platformLength * 10
    const platformHeight = this.config.platformHeight

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      // First platform should be accessible from player spawn (left side)
      // Use configured max X position (default: left 25% of screen)
      const x = this.rng.nextFloat(this.config.playerSpawnX + 50, this.config.width * this.config.firstPlatformMaxX)

      // Y within VERTICAL jump range of ground (straight up from ground)
      const jumpHeight = this.rng.nextFloat(this.config.minJumpHeight, this.config.maxVerticalJump)
      const y = this.config.groundY - jumpHeight

      if (this.config.debugMode && attempt < 3) {
        console.log(`    Attempt ${attempt}: x=${x.toFixed(0)}, y=${y.toFixed(0)}, jumpHeight=${jumpHeight.toFixed(0)}`)
      }

      // Build platform
      const platform = this.#buildPlatform(index, x, y, platformWidth, platformHeight, platformLength)

      // Validate position and path from player spawn
      if (!this.#isValidPosition(platform, this.ground)) {
        if (this.config.debugMode && attempt < 3) {
          console.log(`    Rejected by validation`)
        }
        continue
      }

      // Check if path from player spawn to platform is clear
      const playerSpawnPoint = { x: this.config.playerSpawnX, y: this.config.groundY }
      if (!this.#isPathClear(playerSpawnPoint, platform)) {
        if (this.config.debugMode && attempt < 3) {
          console.log(`    Rejected: path from spawn blocked`)
        }
        continue
      }

      return platform
    }

    if (this.config.debugMode) {
      console.log(`    ❌ All ${maxAttempts} attempts failed for first platform`)
    }

    return null
  }

  /**
   * Generate next platform relative to previous
   * @private
   */
  #generateNextPlatform(index) {
    const maxAttempts = 100
    const platformLength = this.rng.nextInt(5, 12)
    const platformWidth = platformLength * 10
    const platformHeight = this.config.platformHeight

    const prevPlatform = this.platforms[this.platforms.length - 1]

    // Safety check: ensure previous platform exists
    if (!prevPlatform) {
      console.error(`❌ Cannot generate platform ${index}: No previous platform found!`)
      console.error(`   Platforms array length: ${this.platforms.length}`)
      return null
    }

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      // HORIZONTAL: Use configured right bias (default 90% right, 10% left)
      const direction = this.rng.next() < this.config.horizontalRightBias ? 1 : -1
      const horizontalDist = this.rng.nextFloat(this.config.minJumpDist, this.config.maxJumpDist)
      const x = prevPlatform.x + (direction * horizontalDist)

      // VERTICAL: 70% up, 30% same/down
      let y
      if (this.rng.next() < this.config.verticalUpProbability) {
        // Go upward
        const upDist = this.rng.nextFloat(...this.config.verticalUpRange)
        y = prevPlatform.y - upDist
      } else {
        // Stay at same level or slight variation
        const variation = this.rng.nextFloat(...this.config.verticalSameRange)
        y = prevPlatform.y + variation
      }

      // Ensure within bounds
      if (x < this.config.edgeMargin || x > this.config.width - this.config.edgeMargin) continue
      if (y < this.config.topMargin || y > this.config.groundY - this.config.groundMargin) continue

      // Build platform
      const platform = this.#buildPlatform(index, x, y, platformWidth, platformHeight, platformLength)

      // Validate position
      if (!this.#isValidPosition(platform, prevPlatform)) {
        continue
      }

      // Check if path from previous platform is clear
      if (!this.#isPathClear(prevPlatform, platform)) {
        continue
      }

      return platform
    }

    return null
  }

  /**
   * Build platform object
   * @private
   */
  #buildPlatform(id, x, y, width, height, length) {
    return {
      id,
      type: 'platform',
      x,
      y,
      width,
      height,
      length,
      art: "═".repeat(length),
      left: x - width / 2,
      right: x + width / 2,
      top: y - height / 2,
      bottom: y + height / 2
    }
  }

  /**
   * Validate platform position
   * @private
   */
  #isValidPosition(platform, sourceSurface) {
    // Safety check: ensure source surface exists
    if (!sourceSurface || !sourceSurface.x || !sourceSurface.y) {
      console.error('❌ Invalid source surface:', sourceSurface)
      return false
    }

    // Check 1: Within jump reach of source
    const distance = Math.hypot(platform.x - sourceSurface.x, platform.y - sourceSurface.y)
    if (distance > this.config.jumpReach) {
      if (this.config.debugMode) {
        console.log(`    ✗ Too far from source: ${distance.toFixed(1)}px > ${this.config.jumpReach}px`)
      }
      return false
    }

    // Check 2: No overlap with existing platforms
    for (const existing of this.platforms) {
      if (this.#overlaps(platform, existing)) {
        if (this.config.debugMode) {
          console.log(`    ✗ Overlaps platform ${existing.id}`)
        }
        return false
      }

      // Check minimum spacing
      const centerDist = Math.hypot(platform.x - existing.x, platform.y - existing.y)
      if (centerDist < this.config.minPlatformSpacing) {
        if (this.config.debugMode) {
          console.log(`    ✗ Too close to platform ${existing.id}: ${centerDist.toFixed(1)}px < ${this.config.minPlatformSpacing}px`)
        }
        return false
      }
    }

    // Check 3: No vertical overlap with most recent platform of same parity
    // This prevents jump obstruction: if platform 0 and 2 vertically overlap,
    // jumping from 0 to 1 will be blocked by 2
    if (platform.id >= 2) {
      const prevSameParity = this.platforms[platform.id - 2]
      if (prevSameParity && this.#verticallyOverlaps(platform, prevSameParity)) {
        if (this.config.debugMode) {
          console.log(`    ✗ Vertically overlaps platform ${prevSameParity.id} (same parity obstruction)`)
        }
        return false
      }
    }

    // Check 4: Sufficient vertical clearance from source
    if (!this.#hasClearance(sourceSurface, platform)) {
      if (this.config.debugMode) {
        console.log(`    ✗ Insufficient clearance from source`)
      }
      return false
    }

    return true
  }

  /**
   * Check if two platforms overlap
   * @private
   */
  #overlaps(p1, p2) {
    const horizontalOverlap = p1.right > p2.left && p1.left < p2.right
    const verticalOverlap = p1.bottom > p2.top && p1.top < p2.bottom
    return horizontalOverlap && verticalOverlap
  }

  /**
   * Check if two platforms overlap vertically (Y ranges intersect)
   * Used to prevent same-parity platforms from blocking jumps
   * @private
   */
  #verticallyOverlaps(p1, p2) {
    return p1.bottom > p2.top && p1.top < p2.bottom
  }

  /**
   * Check vertical clearance
   * This checks if the player can physically fit through the space when jumping.
   * Only relevant when jumping upward and there's something blocking above.
   * @private
   */
  #hasClearance(from, to) {
    // For jumping upward to a platform above
    if (to.y >= from.y) {
      // Jumping downward or same level - no clearance issues
      return true
    }

    // Jumping upward - check if player can fit under the target platform
    // This is only a problem if the target platform is very close above source
    const verticalGap = from.y - to.y
    const minVerticalGap = this.config.playerHeight // Minimum space needed for jump arc

    if (verticalGap < minVerticalGap) {
      // Platforms too close vertically
      if (this.config.debugMode) {
        console.log(`    ✗ Vertical gap too small: ${verticalGap.toFixed(1)}px < ${minVerticalGap}px`)
      }
      return false
    }

    return true
  }

  /**
   * Check if jump path is clear (no platforms blocking)
   * @private
   */
  #isPathClear(from, to) {
    // Sample points along a parabolic jump arc
    const steps = 10
    const arcHeight = this.config.playerHeight / 2 // Jump arc reaches half player height above trajectory

    for (let i = 1; i < steps; i++) {
      const t = i / steps
      const x = from.x + (to.x - from.x) * t
      const y = from.y + (to.y - from.y) * t - (Math.sin(t * Math.PI) * arcHeight) // Parabolic arc

      // Check if this point intersects any existing platform
      for (const platform of this.platforms) {
        if (x > platform.left && x < platform.right &&
            y > platform.top && y < platform.bottom) {
          // Path blocked by this platform
          if (this.config.debugMode) {
            console.log(`    ✗ Path blocked by platform ${platform.id} at (${x.toFixed(0)}, ${y.toFixed(0)})`)
          }
          return false
        }
      }
    }

    return true // Path is clear
  }

  /**
   * Get all platforms
   */
  getPlatforms() {
    return [...this.platforms]
  }

  /**
   * Get configuration
   */
  getConfig() {
    return { ...this.config }
  }
}
