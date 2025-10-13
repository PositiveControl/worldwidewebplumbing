/**
 * PlatformGenerator
 *
 * Generates platforms using seeded random number generation with
 * overlap detection and reachability constraints.
 *
 * Responsibilities:
 * - Generate variable-sized platforms (5-11 characters)
 * - Ensure all platforms are within jump reach
 * - Prevent platform overlaps and clustering
 * - Return platform sprites and position data
 */

export class PlatformGenerator {
  constructor(scene, rng, config = {}) {
    this.scene = scene
    this.rng = rng

    // Configuration with defaults
    this.config = {
      width: config.width || this.scene.cameras.main.width,
      height: config.height || this.scene.cameras.main.height,
      groundY: config.groundY || (this.scene.cameras.main.height - 50),
      minPlatformCount: config.minPlatformCount || 2,
      maxPlatformCount: config.maxPlatformCount || 8,
      minPlatformLength: config.minPlatformLength || 5,
      maxPlatformLength: config.maxPlatformLength || 12,
      playerJumpHeight: config.playerJumpHeight || 100,
      minHorizontalSpacing: config.minHorizontalSpacing || 60,
      minVerticalSpacing: config.minVerticalSpacing || 40,
      maxAttempts: config.maxAttempts || 10,
      platformColor: config.platformColor || "#888888",
      platformChar: config.platformChar || "═"
    }
  }

  /**
   * Generate all platforms
   * @param {Object} templateConfig - Optional template-based config from backend
   * @returns {Object} { platformGroup, positions }
   */
  generate(templateConfig = null) {
    // Use template config if provided, otherwise use random generation
    let platformCount

    if (templateConfig && templateConfig.count) {
      platformCount = templateConfig.count

      // Update config with template values if provided
      if (templateConfig.gap_min) {
        this.config.minHorizontalSpacing = templateConfig.gap_min
      }
      if (templateConfig.gap_max) {
        // Adjust spacing based on gap_max
        this.config.maxPlatformCount = platformCount
        this.config.minPlatformCount = platformCount
      }

      console.log(`🎯 Using template: ${platformCount} platforms, gaps ${templateConfig.gap_min}-${templateConfig.gap_max}`)
    } else {
      platformCount = this.rng.nextInt(
        this.config.minPlatformCount,
        this.config.maxPlatformCount
      )
    }

    const spacing = (this.config.width - 200) / (platformCount + 1)
    const positions = []
    const platformGroup = this.scene.physics.add.staticGroup()

    // Calculate reachability constraints
    const constraints = this.#calculateConstraints()

    for (let i = 0; i < platformCount; i++) {
      const platformData = this.#generatePlatform(i, spacing, positions, constraints, templateConfig)

      if (platformData) {
        const sprite = this.#createPlatformSprite(platformData)
        platformGroup.add(sprite)
        positions.push({
          x: platformData.x,
          y: platformData.y,
          width: platformData.width
        })
      }
    }

    console.log(`✓ Created ${platformCount} platforms (all within jump reach)`)

    return {
      platformGroup,
      positions
    }
  }

  /**
   * Calculate Y-axis constraints for reachability
   * @private
   */
  #calculateConstraints() {
    const maxJumpReach = this.config.groundY - this.config.playerJumpHeight
    // Platform must be AT or BELOW max jump reach to be reachable
    // groundY=550, jumpHeight=100, so maxJumpReach=450
    // Platforms at y=450 or higher (lower on screen) are reachable
    const minPlatformY = maxJumpReach // y=450 (exactly at jump reach)
    const maxPlatformY = this.config.groundY - 30 // y=520 (above ground)

    return {
      minPlatformY,
      maxPlatformY,
      maxJumpReach
    }
  }

  /**
   * Generate a single platform with position validation
   * @private
   */
  #generatePlatform(index, spacing, existingPositions, constraints, templateConfig = null) {
    const platformLength = this.rng.nextInt(
      this.config.minPlatformLength,
      this.config.maxPlatformLength
    )
    const platformWidth = platformLength * 10 // ~10 units per character

    // Adjust spacing if template specifies gap range
    const gapVariance = templateConfig?.gap_max ?
      this.rng.nextFloat(0, templateConfig.gap_max - templateConfig.gap_min) : 0

    let x, y
    let attempts = 0
    let validPosition = false

    // Try to find a valid position
    while (!validPosition && attempts < this.config.maxAttempts) {
      const baseX = 100 + spacing * (index + 1) + (gapVariance || 0)
      x = baseX + this.rng.nextFloat(-20, 20)
      y = constraints.minPlatformY +
          this.rng.nextFloat(0, constraints.maxPlatformY - constraints.minPlatformY)

      validPosition = this.#isValidPosition(x, y, platformWidth, existingPositions)
      attempts++
    }

    // If we couldn't find a valid position after max attempts, use last generated
    return {
      x,
      y,
      length: platformLength,
      width: platformWidth,
      art: this.config.platformChar.repeat(platformLength)
    }
  }

  /**
   * Check if position is valid (no overlaps)
   * @private
   */
  #isValidPosition(x, y, width, existingPositions) {
    const platformHeight = 20 // Standard platform height

    for (const existing of existingPositions) {
      // Bounding box overlap detection (matches validator logic)
      const xOverlap = Math.abs(x - existing.x) < (width / 2 + existing.width / 2)
      const yOverlap = Math.abs(y - existing.y) < (platformHeight + platformHeight)

      if (xOverlap && yOverlap) {
        return false // Platforms overlap
      }

      // Spacing check (prevent clustering)
      const xDist = Math.abs(x - existing.x)
      const yDist = Math.abs(y - existing.y)

      if (xDist < this.config.minHorizontalSpacing &&
          yDist < this.config.minVerticalSpacing) {
        return false
      }
    }

    return true
  }

  /**
   * Create Phaser sprite for platform
   * @private
   */
  #createPlatformSprite(platformData) {
    return this.scene.add.text(platformData.x, platformData.y, platformData.art, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: this.config.platformColor
    })
  }

  /**
   * Get configuration (useful for debugging)
   */
  getConfig() {
    return { ...this.config }
  }
}
