/**
 * PlayerController
 *
 * Manages player creation, animation, health, and state.
 *
 * Responsibilities:
 * - Create and configure player sprite
 * - Handle player animation states (idle, walk, jump)
 * - Manage player health and invulnerability
 * - Handle player death and respawn
 * - Apply movement and physics
 */

export class PlayerController {
  constructor(scene, soundManager, config = {}) {
    this.scene = scene
    this.soundManager = soundManager

    // Configuration with defaults
    this.config = {
      startX: config.startX || 100,
      startY: config.startY || (this.scene.cameras.main.height - 150),
      maxHealth: config.maxHealth || 3,
      speed: config.speed || 200,
      jumpPower: config.jumpPower || -400,
      invulnerabilityDuration: config.invulnerabilityDuration || 2000,
      color: config.color || "#00FF00",
      onDeath: config.onDeath || null // Callback for death
    }

    // State
    this.sprite = null
    this.health = this.config.maxHealth
    this.isInvulnerable = false
    this.isAlive = true
    this.facingDirection = 1 // 1 = right, -1 = left (last direction pressed)

    // Animation frames
    this.frames = {
      idle: " _O_ \n /|\\ \n / \\ ",
      walk1: " _O_ \n /|\\ \n /> \\ ",
      walk2: " _O_ \n /|\\ \n / \\ ",
      walk3: " _O_ \n /|\\ \n / <\\",
      jump: "  O  \n /|\\ \n / \\ ",
      death: "  x  \n /|\\ \n / \\ "
    }

    // Animation state
    this.animState = 'idle'
    this.walkFrameIndex = 0
    this.walkFrameTimer = 0
  }

  /**
   * Create player sprite
   * @param {number} x - Spawn X position (optional, uses config default)
   * @param {number} y - Spawn Y position (optional, uses config default)
   */
  create(x = this.config.startX, y = this.config.startY) {
    console.log("👤 PlayerController: Creating player")

    this.sprite = this.scene.add.text(x, y, this.frames.idle, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: this.config.color
    })

    // Enable physics
    this.scene.physics.add.existing(this.sprite)
    this.sprite.body.setCollideWorldBounds(true)

    // Tighter hitbox - only the visible character area
    this.sprite.body.setSize(30, 45)
    this.sprite.body.setOffset(5, 5) // Center the hitbox on the character

    // Reset state
    this.health = this.config.maxHealth
    this.isInvulnerable = false
    this.isAlive = true
    this.facingDirection = 1 // Start facing right
    this.animState = 'idle'
    this.walkFrameIndex = 0
    this.walkFrameTimer = 0

    console.log(`✓ Player created at x=${x}, y=${y}`)
  }

  /**
   * Setup collisions with world objects
   * @param {Phaser.GameObjects.GameObject} ground - Ground object
   * @param {Phaser.GameObjects.Group} platforms - Platforms group
   */
  setupCollisions(ground, platforms) {
    this.scene.physics.add.collider(this.sprite, ground)
    this.scene.physics.add.collider(this.sprite, platforms)
  }

  /**
   * Handle player movement based on input
   * @param {Object} input - { left, right, jump }
   */
  handleMovement(input) {
    if (!this.sprite || !this.sprite.body || !this.isAlive) return false

    let isMoving = false

    // Horizontal movement
    if (input.left) {
      this.sprite.body.setVelocityX(-this.config.speed)
      this.facingDirection = -1 // Facing left
      isMoving = true
    } else if (input.right) {
      this.sprite.body.setVelocityX(this.config.speed)
      this.facingDirection = 1 // Facing right
      isMoving = true
    } else {
      this.sprite.body.setVelocityX(0)
    }

    // Jump
    if (input.jump && this.sprite.body.touching.down) {
      this.sprite.body.setVelocityY(this.config.jumpPower)
      this.soundManager.playJump()
    }

    return isMoving
  }

  /**
   * Update player animation
   * @param {boolean} isMoving - Is player moving horizontally?
   * @param {number} delta - Time delta
   */
  updateAnimation(isMoving, delta) {
    if (!this.sprite || !this.sprite.body || !this.isAlive) return

    let newFrame = this.frames.idle

    // Check if jumping (not on ground)
    if (!this.sprite.body.touching.down) {
      newFrame = this.frames.jump
      this.animState = 'jump'
    }
    // Check if walking
    else if (isMoving) {
      // Cycle through walk frames
      this.walkFrameTimer += delta

      if (this.walkFrameTimer >= 150) { // Change frame every 150ms
        this.walkFrameTimer = 0
        this.walkFrameIndex = (this.walkFrameIndex + 1) % 3
      }

      // Select walk frame
      if (this.walkFrameIndex === 0) {
        newFrame = this.frames.walk1
      } else if (this.walkFrameIndex === 1) {
        newFrame = this.frames.walk2
      } else {
        newFrame = this.frames.walk3
      }

      this.animState = 'walk'
    }
    // Idle
    else {
      newFrame = this.frames.idle
      this.animState = 'idle'
      this.walkFrameIndex = 0
      this.walkFrameTimer = 0
    }

    // Update player sprite if frame changed
    if (this.sprite.text !== newFrame) {
      this.sprite.setText(newFrame)
    }
  }

  /**
   * Apply damage to player
   * @returns {boolean} - Returns true if player is still alive
   */
  takeDamage() {
    if (this.isInvulnerable || !this.isAlive) return true

    this.health--
    console.log(`💔 Player took damage! Health: ${this.health}/${this.config.maxHealth}`)

    // Start invulnerability frames with flicker
    this.isInvulnerable = true
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0.3,
      duration: 100,
      yoyo: true,
      repeat: 9,
      onComplete: () => {
        this.isInvulnerable = false
        this.sprite.setAlpha(1)
      }
    })

    // Check for death
    if (this.health <= 0) {
      this.die()
      return false
    }

    return true
  }

  /**
   * Handle player death
   */
  die() {
    if (!this.isAlive) return

    console.log("💀 Player died!")
    this.isAlive = false

    // Stop all active tweens on player sprite (e.g., damage flicker)
    this.scene.tweens.killTweensOf(this.sprite)
    this.sprite.setAlpha(1)

    // Play death sound
    this.soundManager.playDeath()

    // Set death animation
    this.sprite.setText(this.frames.death)
    this.sprite.setColor("#FF0000")

    // Increment level death counter
    if (this.scene.levelDeaths !== undefined) {
      this.scene.levelDeaths++
    }

    // Track death analytics
    this.#trackDeath()

    // Trigger death callback (show continue modal)
    if (this.config.onDeath) {
      this.config.onDeath()
    }
  }

  /**
   * Respawn player at start position
   * Called when player accepts continue
   */
  respawn() {
    console.log("♻️ Player respawning...")

    // Reset health and state
    this.health = this.config.maxHealth
    this.isAlive = true
    this.isInvulnerable = false
    this.facingDirection = 1 // Reset to facing right

    // Reset position and appearance
    this.sprite.setPosition(this.config.startX, this.config.startY)
    this.sprite.setText(this.frames.idle)
    this.sprite.setColor(this.config.color)
    this.sprite.body.setVelocity(0, 0)

    console.log("✓ Player respawned")
  }

  /**
   * Stop all player movement (for level complete, etc.)
   */
  stopMovement() {
    if (this.sprite && this.sprite.body) {
      this.sprite.body.setVelocity(0, 0)
    }
  }

  /**
   * Get player health
   */
  getHealth() {
    return this.health
  }

  /**
   * Get max health
   */
  getMaxHealth() {
    return this.config.maxHealth
  }

  /**
   * Get player sprite (for collision detection, etc.)
   */
  getSprite() {
    return this.sprite
  }

  /**
   * Check if player is invulnerable
   */
  getIsInvulnerable() {
    return this.isInvulnerable
  }

  /**
   * Check if player is alive
   */
  getIsAlive() {
    return this.isAlive
  }

  /**
   * Get player facing direction
   * @returns {number} - 1 for right, -1 for left
   */
  getFacingDirection() {
    return this.facingDirection
  }

  // ============================================================================
  // PRIVATE METHODS
  // ============================================================================

  /**
   * Track player death in analytics
   * @private
   */
  #trackDeath() {
    const analyticsManager = this.scene.registry.get('analyticsManager')
    if (analyticsManager && analyticsManager.isReady()) {
      analyticsManager.trackEvent('player_death', this.scene.levelId, {
        health: this.health,
        position_x: Math.floor(this.sprite.x),
        position_y: Math.floor(this.sprite.y),
        deaths_this_level: this.scene.levelDeaths || 1
      })
    }
  }
}
