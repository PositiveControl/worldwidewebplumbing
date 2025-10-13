/**
 * CombatManager
 *
 * Manages skill-based combat system with boomerang projectiles.
 *
 * Responsibilities:
 * - Handle quick-cast input (0-9 keys)
 * - Spawn and manage projectiles
 * - Implement boomerang behavior (outward → return)
 * - Collision detection with enemies
 * - Calculate damage based on weaknesses/resistances
 * - Visual and audio feedback
 *
 * Projectile Behavior:
 * - Travels outward to max range (~150px base)
 * - Returns to player (boomerang mechanic)
 * - Can hit enemies on both outward AND return trip
 * - Destroyed when reaching player
 */

import * as Phaser from "phaser"

export class CombatManager {
  constructor(scene, player, skillInventoryManager, soundManager, enemyManager = null, playerController = null) {
    this.scene = scene
    this.player = player
    this.skillInventoryManager = skillInventoryManager
    this.soundManager = soundManager
    this.enemyManager = enemyManager
    this.playerController = playerController

    // Projectile configuration
    this.config = {
      baseRange: 150,        // ~3 character widths
      speed: 300,            // Pixels per second
      returnSpeed: 400,      // Faster return for better feel
      baseDamage: 1,
      projectileSize: 20
    }

    // Projectile tracking
    this.projectilesGroup = null
    this.activeProjectiles = []

    // Debug mode
    this.debugMode = false // Set to true to enable debug visuals and logging
    this.debugGraphics = null

    // Input keys (0-9 keyboard and numpad)
    this.numberKeys = {}
    this.numpadKeys = {}

    console.log("⚔️ CombatManager: Initialized")
  }

  /**
   * Set reference to EnemyManager (called after enemies are created)
   * @param {Object} enemyManager - EnemyManager instance
   */
  setEnemyManager(enemyManager) {
    this.enemyManager = enemyManager
    console.log("✓ EnemyManager reference set in CombatManager")
  }

  /**
   * Setup combat system
   */
  setup() {
    console.log("⚔️ CombatManager: Setting up combat system")

    // Create projectiles physics group with proper defaults
    this.projectilesGroup = this.scene.physics.add.group({
      allowGravity: false,
      immovable: false,
      velocityX: 0,
      velocityY: 0
    })

    console.log("✓ Projectiles physics group created")

    // Create debug graphics for visualizing projectile bodies (only if debugMode is enabled)
    if (this.debugMode) {
      this.debugGraphics = this.scene.add.graphics()
      this.debugGraphics.setDepth(101)
    }

    // Setup number keys for quick-cast (0-9)
    this.setupQuickCastKeys()

    console.log("✓ Combat system ready")
  }

  /**
   * Setup quick-cast keyboard controls (0-9 and numpad)
   * @private
   */
  setupQuickCastKeys() {
    // Map number keys - Phaser uses ZERO, ONE, TWO, etc.
    const keyNames = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE']
    const numpadNames = ['NUMPAD_ZERO', 'NUMPAD_ONE', 'NUMPAD_TWO', 'NUMPAD_THREE', 'NUMPAD_FOUR',
                         'NUMPAD_FIVE', 'NUMPAD_SIX', 'NUMPAD_SEVEN', 'NUMPAD_EIGHT', 'NUMPAD_NINE']

    // Store both keyboard and numpad keys
    this.numberKeys = {}
    this.numpadKeys = {}

    for (let i = 0; i <= 9; i++) {
      const keyCode = Phaser.Input.Keyboard.KeyCodes[keyNames[i]]
      const numpadCode = Phaser.Input.Keyboard.KeyCodes[numpadNames[i]]

      this.numberKeys[i] = this.scene.input.keyboard.addKey(keyCode, false)
      this.numpadKeys[i] = this.scene.input.keyboard.addKey(numpadCode, false)
    }

    console.log("⌨️ Quick-cast keys 0-9 (keyboard + numpad) registered")
  }

  /**
   * Update combat system (called every frame)
   * @param {number} delta - Time since last frame
   */
  update(delta) {
    // Check for quick-cast input (0-9)
    this.checkQuickCastInput()

    // Update all active projectiles
    if (this.activeProjectiles.length > 0) {
      this.updateProjectiles(delta)
    }

    // Draw debug visuals for all projectile bodies (only if debugMode is enabled)
    if (this.debugMode && this.debugGraphics) {
      this.debugGraphics.clear()
      this.debugGraphics.lineStyle(2, 0x00FF00, 1)

      this.activeProjectiles.forEach(projectile => {
        if (projectile && projectile.body) {
          this.debugGraphics.strokeRect(
            projectile.body.x,
            projectile.body.y,
            projectile.body.width,
            projectile.body.height
          )
        }
      })
    }
  }

  /**
   * Check for quick-cast key presses (keyboard and numpad)
   * @private
   */
  checkQuickCastInput() {
    if (!this.player || !this.player.body) return

    // Check each number key (keyboard and numpad)
    for (let key = 0; key <= 9; key++) {
      if (Phaser.Input.Keyboard.JustDown(this.numberKeys[key]) ||
          Phaser.Input.Keyboard.JustDown(this.numpadKeys[key])) {
        this.handleQuickCast(key)
      }
    }
  }

  /**
   * Handle quick-cast key press
   * @param {number} key - Key pressed (0-9)
   * @private
   */
  handleQuickCast(key) {
    console.log(`🎮 Key ${key} pressed`)

    // Convert key to slot index (1→0, 2→1, ... 0→9)
    const slot = this.skillInventoryManager.keyToSlot(String(key))
    console.log(`🎒 Checking slot ${slot} for skill`)

    // Get skill at that slot
    const skillName = this.skillInventoryManager.getSkillAtSlot(slot)

    if (!skillName) {
      console.log(`⚠️ No skill in slot ${slot} (key ${key})`)
      return
    }

    console.log(`✓ Found skill "${skillName}" in slot ${slot}`)

    // Get player direction (facing left or right)
    const direction = this.getPlayerDirection()

    // Use the skill (spawn projectile)
    this.useSkill(skillName, direction)
  }

  /**
   * Get player facing direction
   * @returns {number} - 1 for right, -1 for left
   * @private
   */
  getPlayerDirection() {
    // Use playerController's facing direction if available
    if (this.playerController) {
      return this.playerController.getFacingDirection()
    }

    // Fallback: Check player velocity to determine direction
    if (this.player.body.velocity.x > 0) return 1
    if (this.player.body.velocity.x < 0) return -1

    // Default to right if not moving
    return 1
  }

  /**
   * Use a skill (spawn projectile)
   * @param {string} skillName - Name of skill to use
   * @param {number} direction - Direction to fire (1=right, -1=left)
   */
  useSkill(skillName, direction) {
    if (!this.player || !this.player.body) {
      console.warn("⚠️ Cannot use skill - player not ready")
      return
    }

    console.log(`⚔️ Using skill: ${skillName} (direction: ${direction > 0 ? 'right' : 'left'})`)

    // Get skill configuration
    const skillConfig = this.getSkillConfig(skillName)

    // Calculate spawn position at mid-character height
    const spawnX = this.player.x
    const spawnY = this.player.y + (this.player.body.height / 4) // Mid-height of character

    // Spawn projectile
    const projectile = this.spawnProjectile(
      spawnX,
      spawnY,
      direction,
      skillConfig,
      skillName
    )

    // Play sound effect
    // this.soundManager.playSkillCast() // TODO: Add sound effect

    return projectile
  }

  /**
   * Get configuration for a skill
   * @param {string} skillName - Name of the skill
   * @returns {Object} - Skill configuration
   * @private
   */
  getSkillConfig(skillName) {
    // Skill-specific configurations
    const skillConfigs = {
      "Ruby": { color: "#FF0066", icon: "◆", range: 150 },
      "JavaScript": { color: "#F7DF1E", icon: "JS", range: 150 },
      "Git": { color: "#F05032", icon: "±", range: 150 },
      "Rails": { color: "#CC0000", icon: "╬", range: 150 },
      "Testing": { color: "#00FF00", icon: "✓", range: 150 },
      "PostgreSQL": { color: "#336791", icon: "⚊", range: 150 },
      "React": { color: "#61DAFB", icon: "⚛", range: 150 }
    }

    return skillConfigs[skillName] || {
      color: "#FFFFFF",
      icon: "•",
      range: this.config.baseRange
    }
  }

  /**
   * Spawn a projectile
   * @param {number} x - Spawn X position
   * @param {number} y - Spawn Y position
   * @param {number} direction - Direction (1=right, -1=left)
   * @param {Object} skillConfig - Skill configuration
   * @param {string} skillName - Actual skill name for damage calculation
   * @returns {Object} - Projectile object
   * @private
   */
  spawnProjectile(x, y, direction, skillConfig, skillName) {
    if (this.debugMode) {
      console.log(`🎯 spawnProjectile called with skillName: "${skillName}"`)
    }

    // Create projectile sprite (text-based)
    const projectile = this.scene.add.text(x, y, skillConfig.icon, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: skillConfig.color,
      fontStyle: "bold"
    }).setOrigin(0.5).setDepth(50)

    // Add physics - explicitly enable the body
    this.scene.physics.add.existing(projectile)
    projectile.body.enable = true
    projectile.body.setAllowGravity(false)
    projectile.body.setImmovable(false)
    projectile.body.setSize(this.config.projectileSize, this.config.projectileSize)

    if (this.debugMode) {
      console.log(`🔧 Projectile physics body created:`, projectile.body)
      console.log(`🔧 Body enabled: ${projectile.body.enable}`)
      console.log(`🔧 Allow gravity: ${projectile.body.allowGravity}`)
    }

    // Store projectile data
    projectile.setData('skill', skillConfig)
    projectile.setData('skillName', skillName) // Store actual skill name for damage calculation
    projectile.setData('direction', direction)
    projectile.setData('state', 'outward')

    if (this.debugMode) {
      console.log(`✓ Projectile data set - skillName: "${projectile.getData('skillName')}"`)
      console.log(`✓ Projectile data verification:`, {
        skill: projectile.getData('skill'),
        skillName: projectile.getData('skillName'),
        direction: projectile.getData('direction')
      })
    }
    projectile.setData('spawnX', x)
    projectile.setData('spawnY', y)
    projectile.setData('distanceTraveled', 0)
    projectile.setData('maxRange', skillConfig.range)

    // Add to group and tracking array FIRST
    this.projectilesGroup.add(projectile)
    this.activeProjectiles.push(projectile)

    // Set initial velocity AFTER adding to group (group might reset it)
    const velocityX = direction * this.config.speed
    projectile.body.setVelocity(velocityX, 0)

    console.log(`✓ Spawned projectile for ${skillConfig.icon} at (${x}, ${y})`)
    console.log(`🚀 Velocity set to: (${velocityX}, 0)`)
    console.log(`📍 State: ${projectile.getData('state')}, Range: ${skillConfig.range}`)
    console.log(`🔍 Final velocity check: (${projectile.body.velocity.x}, ${projectile.body.velocity.y})`)

    // Add rotation for visual effect
    this.scene.tweens.add({
      targets: projectile,
      angle: 360,
      duration: 1000,
      repeat: -1,
      ease: 'Linear'
    })

    return projectile
  }

  /**
   * Update all active projectiles (boomerang behavior)
   * @param {number} delta - Time since last frame
   * @private
   */
  updateProjectiles(delta) {
    if (!this.player) return

    // Update each projectile
    for (let i = this.activeProjectiles.length - 1; i >= 0; i--) {
      const projectile = this.activeProjectiles[i]

      if (!projectile || !projectile.body) {
        this.activeProjectiles.splice(i, 1)
        continue
      }

      const state = projectile.getData('state')

      if (state === 'outward') {
        this.updateOutwardProjectile(projectile, delta)
      } else if (state === 'returning') {
        this.updateReturningProjectile(projectile, delta)
      }
    }
  }

  /**
   * Update projectile in outward state
   * @param {Object} projectile - Projectile sprite
   * @param {number} delta - Time delta
   * @private
   */
  updateOutwardProjectile(projectile, delta) {
    const spawnX = projectile.getData('spawnX')
    const maxRange = projectile.getData('maxRange')
    const distanceTraveled = Math.abs(projectile.x - spawnX)

    projectile.setData('distanceTraveled', distanceTraveled)

    // Debug logging every 10 frames
    if (Math.random() < 0.1) {
      console.log(`📍 Projectile at x=${projectile.x.toFixed(1)}, distance=${distanceTraveled.toFixed(1)}/${maxRange}`)
      console.log(`🚀 Velocity: (${projectile.body.velocity.x}, ${projectile.body.velocity.y})`)
    }

    // Check if reached max range
    if (distanceTraveled >= maxRange) {
      console.log(`↩️ Projectile reached max range, returning...`)
      this.switchToReturning(projectile)
    }
  }

  /**
   * Switch projectile to returning state
   * @param {Object} projectile - Projectile sprite
   * @private
   */
  switchToReturning(projectile) {
    projectile.setData('state', 'returning')

    // Stop current velocity
    projectile.body.setVelocity(0, 0)

    // Change color slightly to indicate return
    projectile.setAlpha(0.7)
  }

  /**
   * Update projectile in returning state
   * @param {Object} projectile - Projectile sprite
   * @param {number} delta - Time delta
   * @private
   */
  updateReturningProjectile(projectile, delta) {
    if (!this.player) return

    // Move toward player
    const dx = this.player.x - projectile.x
    const dy = this.player.y - projectile.y
    const distance = Math.sqrt(dx * dx + dy * dy)

    // Check if reached player
    if (distance < 20) {
      console.log(`✓ Projectile returned to player`)
      this.destroyProjectile(projectile)
      return
    }

    // Calculate velocity toward player
    const angle = Math.atan2(dy, dx)
    const velocityX = Math.cos(angle) * this.config.returnSpeed
    const velocityY = Math.sin(angle) * this.config.returnSpeed

    projectile.body.setVelocity(velocityX, velocityY)
  }

  /**
   * Destroy a projectile
   * @param {Object} projectile - Projectile sprite
   * @private
   */
  destroyProjectile(projectile) {
    // Remove from tracking array
    const index = this.activeProjectiles.indexOf(projectile)
    if (index > -1) {
      this.activeProjectiles.splice(index, 1)
    }

    // Remove from group
    this.projectilesGroup.remove(projectile, true, true)
  }

  /**
   * Setup collision detection with enemies
   * @param {Object} enemiesGroup - Phaser physics group of enemies
   */
  setupEnemyCollision(enemiesGroup) {
    this.scene.physics.add.overlap(
      this.projectilesGroup,
      enemiesGroup,
      (projectile, enemy) => {
        this.handleProjectileEnemyCollision(projectile, enemy)
      },
      null,
      this
    )

    console.log("✓ Projectile-enemy collision enabled")
  }

  /**
   * Setup collision detection with boss
   * @param {Object} bossSprite - Boss sprite
   * @param {Function} onHitCallback - Callback when projectile hits boss (skillName)
   */
  setupBossCollision(bossSprite, onHitCallback) {
    if (!bossSprite || !this.projectilesGroup) {
      console.warn("⚠️ Cannot setup boss collision - missing boss or projectiles")
      console.warn(`  bossSprite: ${!!bossSprite}, projectilesGroup: ${!!this.projectilesGroup}`)
      return
    }

    console.log("🎯 Setting up boss collision detection...")
    console.log(`  Boss sprite:`, bossSprite)
    console.log(`  Boss body:`, bossSprite.body)
    console.log(`  Boss body enabled: ${bossSprite.body?.enable}`)
    console.log(`  Boss body size: ${bossSprite.body?.width}x${bossSprite.body?.height}`)
    console.log(`  Boss position: (${bossSprite.x}, ${bossSprite.y})`)
    console.log(`  Projectiles group size: ${this.projectilesGroup.getLength()}`)

    this.scene.physics.add.overlap(
      this.projectilesGroup,
      bossSprite,
      (projectile, boss) => {
        console.log(`💥 COLLISION DETECTED! Projectile hit boss!`)
        const skillName = projectile.getData('skillName')
        console.log(`  Skill: ${skillName}`)
        if (skillName && onHitCallback) {
          console.log(`  Calling damage callback...`)
          onHitCallback(skillName)
        }
      },
      null,
      this
    )

    console.log("✓ Projectile-boss collision enabled")
  }

  /**
   * Handle projectile hitting enemy
   * @param {Object} projectile - Projectile sprite
   * @param {Object} enemy - Enemy sprite
   * @private
   */
  handleProjectileEnemyCollision(projectile, enemy) {
    if (!projectile || !enemy) return

    // Get skill data from projectile
    const skillConfig = projectile.getData('skill')
    const skillName = this.getSkillNameFromProjectile(projectile)

    console.log(`💥 Projectile hit enemy! Skill: ${skillName}`)

    // Apply damage through EnemyManager
    if (this.enemyManager) {
      const damage = this.enemyManager.takeDamage(enemy, skillName)
      console.log(`✓ Dealt ${damage} damage`)
    }

    // Visual feedback
    this.showHitEffect(projectile.x, projectile.y)

    // Don't destroy projectile - it continues (can hit multiple enemies)
    // This allows boomerang to hit on both outward and return
  }

  /**
   * Get skill name from projectile for damage calculation
   * @param {Object} projectile - Projectile sprite
   * @returns {string} - Skill name
   * @private
   */
  getSkillNameFromProjectile(projectile) {
    return projectile.getData('skillName') || "Unknown"
  }

  /**
   * Show visual effect when projectile hits
   * @param {number} x - X position
   * @param {number} y - Y position
   * @private
   */
  showHitEffect(x, y) {
    const hitText = this.scene.add.text(x, y, "💥", {
      fontFamily: "Courier New, monospace",
      fontSize: "20px"
    }).setOrigin(0.5).setDepth(60)

    this.scene.tweens.add({
      targets: hitText,
      y: hitText.y - 30,
      alpha: 0,
      duration: 500,
      ease: 'Power2',
      onComplete: () => hitText.destroy()
    })
  }

  /**
   * Cleanup
   */
  destroy() {
    // Destroy all projectiles
    this.activeProjectiles.forEach(projectile => {
      if (projectile) projectile.destroy()
    })
    this.activeProjectiles = []

    if (this.projectilesGroup) {
      this.projectilesGroup.clear(true, true)
      this.projectilesGroup = null
    }

    if (this.debugGraphics) {
      this.debugGraphics.destroy()
      this.debugGraphics = null
    }

    console.log("🧹 CombatManager: Cleaned up")
  }
}
