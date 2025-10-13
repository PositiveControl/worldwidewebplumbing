import { CombatEntityHelper } from "game/utils/CombatEntityHelper"

/**
 * BossManager
 *
 * Manages boss enemy spawning, combat, and mechanics
 *
 * Responsibilities:
 * - Spawn boss after all regular enemies defeated
 * - Handle boss health and damage
 * - Implement boss phases (speed/behavior changes at health thresholds)
 * - Boss death triggers level completion
 * - Visual feedback (health bar, phase transitions)
 */

export class BossManager {
  constructor(scene, ground, platforms, soundManager, playerController) {
    this.scene = scene
    this.ground = ground
    this.platforms = platforms
    this.soundManager = soundManager
    this.playerController = playerController

    this.bossSprite = null
    this.bossConfig = null
    this.isActive = false
    this.currentPhase = 0

    // Health bar UI
    this.healthBarBg = null
    this.healthBarFg = null
    this.healthBarBorder = null
    this.bossNameText = null

    // Debug mode
    this.debugMode = false // Set to true to enable debug visuals and logging
    this.debugGraphics = null

    // Callbacks
    this.onBossDefeatedCallback = null

    console.log("👹 BossManager: Initialized")
  }

  /**
   * Spawn boss at configured location
   * @param {Object} bossConfig - Boss configuration from level template
   */
  spawnBoss(bossConfig) {
    if (!bossConfig || !bossConfig.enabled) {
      console.log("⚠️ BossManager: No boss configured for this level")
      return
    }

    this.bossConfig = bossConfig
    console.log(`👹 Spawning boss: ${bossConfig.name}`)

    const spawnX = bossConfig.spawn?.x || 600
    const spawnY = bossConfig.spawn?.y || 200

    // Get first frame for initial display
    const firstFrame = bossConfig.art?.frames?.[0] || "BOSS"

    // Create boss sprite
    this.bossSprite = this.scene.add.text(spawnX, spawnY, firstFrame, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: bossConfig.art?.color || "#FF0000",
      fontStyle: "bold"
    }).setOrigin(0.5)

    // Enable physics
    this.scene.physics.add.existing(this.bossSprite)
    this.bossSprite.body.setAllowGravity(true)
    this.bossSprite.body.setCollideWorldBounds(true)

    // Set depth for rendering
    this.bossSprite.setDepth(10)

    // Debug logging and visuals (only if debugMode is enabled)
    if (this.debugMode) {
      console.log(`📏 Boss text dimensions: width=${this.bossSprite.width}, height=${this.bossSprite.height}`)
      console.log(`📏 Boss position: x=${this.bossSprite.x}, y=${this.bossSprite.y}`)
      console.log(`📏 Boss body: x=${this.bossSprite.body.x}, y=${this.bossSprite.body.y}`)
      console.log(`📏 Boss body size: ${this.bossSprite.body.width}x${this.bossSprite.body.height}`)
      console.log(`📏 Boss body enabled: ${this.bossSprite.body.enable}`)

      // Add debug graphics to visualize physics body
      this.debugGraphics = this.scene.add.graphics()
      this.debugGraphics.lineStyle(2, 0xFF0000, 1)
      this.debugGraphics.strokeRect(
        this.bossSprite.body.x,
        this.bossSprite.body.y,
        this.bossSprite.body.width,
        this.bossSprite.body.height
      )
      this.debugGraphics.setDepth(100)
    }

    // Store boss data
    this.bossSprite.setData('type', bossConfig.type)
    this.bossSprite.setData('name', bossConfig.name)
    this.bossSprite.setData('maxHealth', bossConfig.stats?.health || 10)
    this.bossSprite.setData('health', bossConfig.stats?.health || 10)
    this.bossSprite.setData('damage', bossConfig.stats?.damage || 2)
    this.bossSprite.setData('baseSpeed', bossConfig.stats?.speed || 30)
    this.bossSprite.setData('currentSpeed', bossConfig.stats?.speed || 30)
    this.bossSprite.setData('weakness', bossConfig.combat?.weakness || [])
    this.bossSprite.setData('isBoss', true)

    // Animation data
    this.bossSprite.setData('frames', bossConfig.art?.frames || [firstFrame])
    this.bossSprite.setData('animSpeed', bossConfig.art?.animation_speed || 1000)
    this.bossSprite.setData('currentFrameIndex', 0)
    this.bossSprite.setData('lastFrameTime', 0)

    // Setup collisions
    this.scene.physics.add.collider(this.bossSprite, this.ground)
    this.scene.physics.add.collider(this.bossSprite, this.platforms)

    // Create boss health bar
    this.#createBossHealthBar()

    // Note: Player collision setup moved to LevelScene for consistency with enemies
    // (setupPlayerCollision will be called from LevelScene with proper callback)

    this.isActive = true
    this.currentPhase = 0

    console.log(`✓ Boss spawned: ${bossConfig.name} (${bossConfig.stats?.health} HP)`)

    // Show boss intro message
    this.#showBossIntro()
  }

  /**
   * Create boss health bar at top of screen
   * @private
   */
  #createBossHealthBar() {
    const width = this.scene.cameras.main.width
    const barWidth = 400
    const barHeight = 20
    const x = (width - barWidth) / 2
    const y = 80  // Moved down from 30 to 80

    // Boss name
    this.bossNameText = this.scene.add.text(width / 2, 60, this.bossConfig.name, {  // Moved down from 10 to 60
      fontFamily: "Courier New, monospace",
      fontSize: "14px",
      color: "#FF0000",
      fontStyle: "bold"
    }).setOrigin(0.5).setDepth(95)

    // Health bar background
    this.healthBarBg = this.scene.add.rectangle(x, y, barWidth, barHeight, 0x330000)
      .setOrigin(0)
      .setDepth(95)

    // Health bar foreground
    this.healthBarFg = this.scene.add.rectangle(x, y, barWidth, barHeight, 0xFF0000)
      .setOrigin(0)
      .setDepth(96)

    // Health bar border
    this.healthBarBorder = this.scene.add.rectangle(x, y, barWidth, barHeight)
      .setOrigin(0)
      .setStrokeStyle(2, 0xFF0000)
      .setDepth(97)
  }

  /**
   * Update boss health bar
   * @private
   */
  #updateBossHealthBar() {
    if (!this.healthBarFg || !this.bossSprite) return

    const health = this.bossSprite.getData('health')
    const maxHealth = this.bossSprite.getData('maxHealth')
    const healthPercent = Math.max(0, health / maxHealth)

    this.healthBarFg.setScale(healthPercent, 1)

    // Change color based on health
    if (healthPercent > 0.6) {
      this.healthBarFg.setFillStyle(0xFF0000) // Red
    } else if (healthPercent > 0.3) {
      this.healthBarFg.setFillStyle(0xFF6600) // Orange
    } else {
      this.healthBarFg.setFillStyle(0xFFAA00) // Yellow
    }
  }

  /**
   * Show boss intro message
   * @private
   */
  #showBossIntro() {
    const width = this.scene.cameras.main.width
    const height = this.scene.cameras.main.height

    const introText = this.scene.add.text(
      width / 2,
      height / 2,
      `⚠️ BOSS BATTLE ⚠️\n\n${this.bossConfig.name}`,
      {
        fontFamily: "Courier New, monospace",
        fontSize: "24px",
        color: "#FF0000",
        fontStyle: "bold",
        align: "center"
      }
    ).setOrigin(0.5).setDepth(200)

    this.scene.tweens.add({
      targets: introText,
      alpha: 0,
      duration: 2000,
      delay: 1000,
      ease: 'Power2',
      onComplete: () => introText.destroy()
    })
  }

  /**
   * Setup collision with player
   * @param {Function} onDamageCallback - Callback when boss damages player
   */
  setupPlayerCollision(onDamageCallback) {
    if (!this.bossSprite || !this.playerController) return

    const player = this.playerController.getSprite()
    if (!player) return

    CombatEntityHelper.setupPlayerCollision(
      this.scene,
      this.bossSprite,
      player,
      () => {
        // Only damage player if boss is still active (not dead)
        if (this.isActive && !this.playerController.getIsInvulnerable() && onDamageCallback) {
          console.log(`💢 Boss hit player!`)
          onDamageCallback()
        }
      }
    )

    console.log("✓ Boss-player collision enabled")
  }

  /**
   * Apply damage to boss
   * @param {string} skillName - Skill used
   * @returns {number} - Damage dealt
   */
  takeDamage(skillName) {
    if (!this.bossSprite || !this.isActive) return 0

    const health = this.bossSprite.getData('health')
    if (health <= 0) return 0

    // Calculate damage using shared helper
    const damageResult = CombatEntityHelper.calculateDamage(skillName, this.bossSprite)

    console.log(`💥 Boss hit with ${skillName}: ${damageResult.damage} damage (critical: ${damageResult.isCritical}, immune: ${damageResult.isImmune})`)

    // Apply damage using shared helper
    const { newHealth, wasDeath } = CombatEntityHelper.applyDamage(this.bossSprite, damageResult)

    // Update health bar
    this.#updateBossHealthBar()

    // Show damage number using shared helper
    CombatEntityHelper.showDamageNumber(this.scene, this.bossSprite, damageResult)

    // Check for phase transition
    this.#checkPhaseTransition()

    // Check for death
    if (wasDeath) {
      this.#handleBossDeath()
    }

    return damageResult.damage
  }


  /**
   * Check if boss should transition to next phase
   * @private
   */
  #checkPhaseTransition() {
    if (!this.bossConfig.phases || this.bossConfig.phases.length === 0) return

    const health = this.bossSprite.getData('health')
    const maxHealth = this.bossSprite.getData('maxHealth')
    const healthPercent = (health / maxHealth) * 100

    // Check if we should enter next phase
    const nextPhase = this.bossConfig.phases[this.currentPhase]
    if (nextPhase && healthPercent <= nextPhase.health_threshold) {
      this.#enterPhase(nextPhase)
      this.currentPhase++
    }
  }

  /**
   * Enter a new boss phase
   * @param {Object} phaseConfig - Phase configuration
   * @private
   */
  #enterPhase(phaseConfig) {
    console.log(`🔥 Boss entering new phase: ${phaseConfig.message}`)

    // Show phase transition message
    if (phaseConfig.message) {
      const width = this.scene.cameras.main.width
      const height = this.scene.cameras.main.height

      const phaseText = this.scene.add.text(
        width / 2,
        height / 2 - 100,
        phaseConfig.message,
        {
          fontFamily: "Courier New, monospace",
          fontSize: "20px",
          color: "#FF6600",
          fontStyle: "bold"
        }
      ).setOrigin(0.5).setDepth(200)

      this.scene.tweens.add({
        targets: phaseText,
        alpha: 0,
        duration: 1500,
        delay: 1000,
        ease: 'Power2',
        onComplete: () => phaseText.destroy()
      })
    }

    // Apply phase modifiers
    if (phaseConfig.speed_multiplier) {
      const baseSpeed = this.bossSprite.getData('baseSpeed')
      const newSpeed = baseSpeed * phaseConfig.speed_multiplier
      this.bossSprite.setData('currentSpeed', newSpeed)
      console.log(`⚡ Boss speed increased to ${newSpeed}`)
    }
  }

  /**
   * Handle boss death
   * @private
   */
  #handleBossDeath() {
    console.log(`💀 Boss defeated: ${this.bossConfig.name}`)

    this.isActive = false

    // Death animation
    this.scene.tweens.add({
      targets: this.bossSprite,
      alpha: 0,
      scale: 2,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => {
        if (this.bossSprite) {
          this.bossSprite.destroy()
          this.bossSprite = null
        }
      }
    })

    // Fade out and destroy health bar
    const healthBarElements = [this.healthBarBg, this.healthBarFg, this.healthBarBorder, this.bossNameText].filter(el => el)

    if (healthBarElements.length > 0) {
      this.scene.tweens.add({
        targets: healthBarElements,
        alpha: 0,
        duration: 1000,
        ease: 'Power2',
        onComplete: () => {
          // Destroy health bar elements
          if (this.healthBarBg) {
            this.healthBarBg.destroy()
            this.healthBarBg = null
          }
          if (this.healthBarFg) {
            this.healthBarFg.destroy()
            this.healthBarFg = null
          }
          if (this.healthBarBorder) {
            this.healthBarBorder.destroy()
            this.healthBarBorder = null
          }
          if (this.bossNameText) {
            this.bossNameText.destroy()
            this.bossNameText = null
          }
          console.log("✓ Boss health bar destroyed")
        }
      })
    }

    // Trigger callback
    if (this.onBossDefeatedCallback) {
      this.scene.time.delayedCall(1500, () => {
        this.onBossDefeatedCallback()
      })
    }
  }

  /**
   * Update boss (movement and animation)
   * @param {number} delta - Time delta
   */
  update(delta) {
    if (!this.isActive || !this.bossSprite || !this.bossSprite.body) return

    // Simple patrol behavior
    const player = this.playerController?.getSprite()
    if (player && player.body) {
      const dx = player.x - this.bossSprite.x
      const speed = this.bossSprite.getData('currentSpeed')

      // Move toward player
      if (Math.abs(dx) > 50) {
        if (dx > 0) {
          this.bossSprite.body.setVelocityX(speed)
        } else {
          this.bossSprite.body.setVelocityX(-speed)
        }
      } else {
        this.bossSprite.body.setVelocityX(0)
      }
    }

    // Update debug graphics to follow boss body (only if debugMode is enabled)
    if (this.debugMode && this.debugGraphics && this.bossSprite.body) {
      this.debugGraphics.clear()
      this.debugGraphics.lineStyle(2, 0xFF0000, 1)
      this.debugGraphics.strokeRect(
        this.bossSprite.body.x,
        this.bossSprite.body.y,
        this.bossSprite.body.width,
        this.bossSprite.body.height
      )
    }

    // Animate boss
    this.#updateAnimation(delta)
  }

  /**
   * Update boss animation
   * @param {number} delta - Time delta
   * @private
   */
  #updateAnimation(delta) {
    const frames = this.bossSprite.getData('frames')
    if (!frames || frames.length <= 1) return

    const animSpeed = this.bossSprite.getData('animSpeed')
    const lastFrameTime = this.bossSprite.getData('lastFrameTime')
    const currentTime = this.scene.time.now

    if (currentTime - lastFrameTime >= animSpeed) {
      const currentIndex = this.bossSprite.getData('currentFrameIndex')
      const nextIndex = (currentIndex + 1) % frames.length

      this.bossSprite.setText(frames[nextIndex])
      this.bossSprite.setData('currentFrameIndex', nextIndex)
      this.bossSprite.setData('lastFrameTime', currentTime)
    }
  }

  /**
   * Register callback for when boss is defeated
   * @param {Function} callback - Callback function
   */
  onBossDefeated(callback) {
    this.onBossDefeatedCallback = callback
  }

  /**
   * Check if boss is active
   * @returns {boolean}
   */
  getIsActive() {
    return this.isActive
  }

  /**
   * Get boss sprite (for collision detection)
   * @returns {Object|null}
   */
  getBossSprite() {
    return this.bossSprite
  }

  /**
   * Cleanup
   */
  destroy() {
    if (this.bossSprite) this.bossSprite.destroy()
    if (this.healthBarBg) this.healthBarBg.destroy()
    if (this.healthBarFg) this.healthBarFg.destroy()
    if (this.healthBarBorder) this.healthBarBorder.destroy()
    if (this.bossNameText) this.bossNameText.destroy()
    if (this.debugGraphics) this.debugGraphics.destroy()

    this.bossSprite = null
    this.healthBarBg = null
    this.healthBarFg = null
    this.healthBarBorder = null
    this.bossNameText = null
    this.debugGraphics = null
    this.isActive = false

    console.log("🧹 BossManager: Cleaned up")
  }
}
