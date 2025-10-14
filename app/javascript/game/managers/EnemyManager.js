/**
 * EnemyManager
 *
 * Manages enemy creation, AI (patrol), and collision handling.
 *
 * Responsibilities:
 * - Create and place enemies
 * - Handle patrol AI (direction reversal at boundaries)
 * - Manage enemy animations
 * - Handle player collision and damage
 */

export class EnemyManager {
  constructor(scene, ground, platforms, soundManager) {
    this.scene = scene
    this.ground = ground
    this.platforms = platforms
    this.soundManager = soundManager

    this.enemiesGroup = null
    this.collisionCallbacks = []
    this.healthBars = [] // Track health bar UI elements
    this.enemiesDefeated = 0
    this.totalEnemies = 0
    this.onAllEnemiesDefeatedCallback = null

    // Enemy art definitions (keys must match database enemy types)
    // NOTE: Frames must be distinct for animation to work correctly
    this.enemyArt = {
      "bug_merge_conflict": {
        frames: [
          " /\\ \n(XX)\n \\/ ",
          " /\\ \n(><)\n \\/ "
        ],
        color: "#FF0000",
        speed: 50
      },
      "memory_leak": {
        frames: [
          "~~~~\n || \n \\/ ",
          "~~~~\n || \n  v "
        ],
        color: "#00FFFF",
        speed: 30
      },
      "tech_debt": {
        frames: [
          "╔══╗\n║XX║\n╚══╝",
          "╔══╗\n║><║\n╚══╝"
        ],
        color: "#AA5500",
        speed: 40
      },
      "production_fire": {
        frames: [
          " ^^ \n>🔥<\n ^^ "
        ],
        color: "#FF4500",
        speed: 60
      },
      "broken_build": {
        frames: [
          " ___ \n|! !|\n|___|",
          " ___ \n|!!!|\n|___|"
        ],
        color: "#FF0000",
        speed: 35
      }
    }
  }

  /**
   * Create and place all enemies
   * @param {Array} enemyTypes - Array of enemy type strings
   */
  create(enemyTypes) {
    console.log("👾 EnemyManager: Creating enemies")

    if (!enemyTypes || enemyTypes.length === 0) {
      console.log("⚠ No enemies to create")
      return
    }

    // Create physics group
    this.enemiesGroup = this.scene.physics.add.group()

    const width = this.scene.cameras.main.width
    const groundY = this.scene.cameras.main.height - 50

    enemyTypes.forEach((type, index) => {
      const enemyData = this.enemyArt[type]
      if (!enemyData) {
        console.warn(`Unknown enemy type: ${type}`)
        return
      }

      const position = this.#calculatePosition(index, width, groundY)
      const sprite = this.#createEnemySprite(position, enemyData, type)

      this.enemiesGroup.add(sprite)

      // Setup collisions
      this.scene.physics.add.collider(sprite, this.ground)
      this.scene.physics.add.collider(sprite, this.platforms)
    })

    console.log(`✓ Created ${enemyTypes.length} enemies`)
  }

  /**
   * Create enemies from level template definitions
   * @param {Array} definitions - Array of enemy definition objects
   * @param {WorldLayoutManager} layoutManager - Optional layout manager for connectivity-based placement
   */
  createFromDefinitions(definitions, layoutManager = null) {
    console.log("👾 EnemyManager: Creating enemies from definitions")

    if (!definitions || definitions.length === 0) {
      console.log("⚠ No enemies to create")
      return
    }

    // Create physics group
    this.enemiesGroup = this.scene.physics.add.group()

    const width = this.scene.cameras.main.width
    const groundY = this.scene.cameras.main.height - 50

    let enemyIndex = 0
    definitions.forEach((definition) => {
      const count = definition.count || 1

      // Create multiple instances of this enemy type
      for (let i = 0; i < count; i++) {
        // Build enemy data from template definition
        const enemyData = {
          frames: definition.art?.frames || ["?"],
          color: definition.art?.color || "#FF0000",
          speed: definition.stats?.speed || 50,
          animation_speed: definition.art?.animation_speed || 1000
        }

        // Use layout manager for connectivity-based placement if available
        let position
        if (layoutManager) {
          const enemyPos = layoutManager.getEnemyPosition()

          if (enemyPos) {
            position = { x: enemyPos.x, y: enemyPos.y }
            console.log(`👾 Placed enemy on ${enemyPos.surface} at (${enemyPos.x.toFixed(0)}, ${enemyPos.y.toFixed(0)})`)
          } else {
            console.warn(`⚠️ Could not find safe position for enemy ${definition.type}, using fallback`)
            position = this.#calculatePosition(enemyIndex, width, groundY)
          }
        } else {
          // Fallback to legacy positioning
          position = this.#calculatePosition(enemyIndex, width, groundY)
        }

        const sprite = this.#createEnemySprite(position, enemyData, definition.type)

        // Store definition on sprite for future reference
        sprite.setData('definition', definition)

        // Store combat stats from definition
        sprite.setData('maxHealth', definition.stats?.health || 3)
        sprite.setData('health', definition.stats?.health || 3)
        sprite.setData('weakness', definition.combat?.weakness || [])
        sprite.setData('resistance', definition.combat?.resistance || [])

        // Create health bar for this enemy
        this.#createHealthBar(sprite)

        this.enemiesGroup.add(sprite)
        this.totalEnemies++

        // Setup collisions
        this.scene.physics.add.collider(sprite, this.ground)
        this.scene.physics.add.collider(sprite, this.platforms)

        // Reserve space in layout manager if provided
        if (layoutManager) {
          layoutManager.reserveSpace(
            position.x,
            position.y,
            40, // Enemy width
            60, // Enemy height
            'enemy',
            { type: definition.type, definition }
          )
        }

        enemyIndex++
      }
    })

    const mode = layoutManager ? 'connectivity-based' : 'legacy'
    console.log(`✓ Created ${enemyIndex} enemies from definitions (${mode})`)
  }

  /**
   * Calculate enemy spawn position (legacy/fallback method)
   * @private
   */
  #calculatePosition(index, width, groundY) {
    return {
      x: 200 + (index * 250),
      y: groundY - 80
    }
  }

  /**
   * Create enemy sprite with physics
   * @private
   */
  #createEnemySprite(position, enemyData, type) {
    const sprite = this.scene.add.text(position.x, position.y, enemyData.frames[0], {
      fontFamily: "Courier New, monospace",
      fontSize: "14px",
      color: enemyData.color,
      align: "center",
      backgroundColor: "#000000"
    }).setOrigin(0.5).setDepth(5)

    // Physics setup
    this.scene.physics.add.existing(sprite)
    sprite.body.setCollideWorldBounds(true)
    sprite.body.setBounce(0)
    sprite.body.setSize(25, 35)
    sprite.body.setOffset(5, 3)

    // Set AI data
    sprite.setData("speed", enemyData.speed)
    sprite.setData("direction", 1) // 1 = right, -1 = left
    sprite.setData("type", type)
    sprite.setData("frames", enemyData.frames)
    sprite.setData("frameIndex", 0)
    sprite.setData("frameTimer", 0)

    // Initial velocity
    sprite.body.setVelocityX(enemyData.speed)

    console.log(`👾 Created enemy ${type} at x=${position.x}, y=${position.y}`)

    return sprite
  }

  /**
   * Update all enemies (patrol AI, animation, health bars)
   * @param {number} delta - Time delta
   */
  update(delta) {
    if (!this.enemiesGroup) return

    this.enemiesGroup.children.entries.forEach(enemy => {
      if (!enemy.body) return

      this.#updatePatrol(enemy)
      this.#updateAnimation(enemy, delta)
      this.#updateHealthBar(enemy)
    })
  }

  /**
   * Update enemy patrol behavior
   * @private
   */
  #updatePatrol(enemy) {
    const speed = enemy.getData("speed")
    const width = this.scene.cameras.main.width

    // Reverse direction at boundaries
    if (enemy.body.blocked.right || enemy.x >= width - 50) {
      enemy.setData("direction", -1)
      enemy.body.setVelocityX(-speed)
    } else if (enemy.body.blocked.left || enemy.x <= 50) {
      enemy.setData("direction", 1)
      enemy.body.setVelocityX(speed)
    }
  }

  /**
   * Update enemy animation frames
   * @private
   */
  #updateAnimation(enemy, delta) {
    const frames = enemy.getData("frames")
    if (!frames || frames.length <= 1) return

    let frameTimer = enemy.getData("frameTimer") + delta

    if (frameTimer >= 300) {
      frameTimer = 0
      const frameIndex = (enemy.getData("frameIndex") + 1) % frames.length
      enemy.setData("frameIndex", frameIndex)
      enemy.setText(frames[frameIndex])
    }

    enemy.setData("frameTimer", frameTimer)
  }

  /**
   * Handle player-enemy collision (damage)
   * @param {Phaser.GameObjects.Text} player - Player sprite
   * @param {Phaser.GameObjects.Text} enemy - Enemy sprite
   * @param {Function} onDamage - Callback for damage event
   */
  handleCollision(player, enemy, onDamage) {
    const type = enemy.getData("type")
    console.log(`💥 Hit enemy: ${type}`)

    // Play damage sound
    this.soundManager.playDamage()

    // Screen effects
    this.scene.cameras.main.shake(200, 0.01)
    this.scene.cameras.main.flash(200, 255, 0, 0, false)

    // Damage popup
    const damageText = this.scene.add.text(player.x, player.y - 50, "-1 HP", {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#FF0000"
    }).setOrigin(0.5).setDepth(50)

    this.scene.tweens.add({
      targets: damageText,
      y: damageText.y - 30,
      alpha: 0,
      duration: 600,
      ease: 'Power2',
      onComplete: () => damageText.destroy()
    })

    // Knockback
    const knockbackDirection = player.x < enemy.x ? -1 : 1
    player.body.setVelocityX(knockbackDirection * 300)
    player.body.setVelocityY(-200)

    // Notify callback
    if (onDamage) {
      onDamage(enemy)
    }
  }

  /**
   * Setup collision detection with player
   * @param {Phaser.GameObjects.Text} player - Player sprite
   * @param {Function} onCollision - Collision callback
   */
  setupCollision(player, onCollision) {
    this.scene.physics.add.overlap(
      player,
      this.enemiesGroup,
      (p, e) => onCollision(p, e),
      null,
      this.scene
    )
  }

  /**
   * Get enemies group
   */
  get group() {
    return this.enemiesGroup
  }

  /**
   * Get enemy count
   */
  get count() {
    return this.enemiesGroup ? this.enemiesGroup.children.entries.length : 0
  }

  // ============================================================================
  // COMBAT SYSTEM (Phase 3)
  // ============================================================================

  /**
   * Create health bar UI for enemy
   * @param {Object} enemy - Enemy sprite
   * @private
   */
  #createHealthBar(enemy) {
    const maxHealth = enemy.getData('maxHealth')

    // Health bar background (red)
    const barBg = this.scene.add.rectangle(
      enemy.x,
      enemy.y - 40,
      50,
      6,
      0x660000
    ).setOrigin(0.5).setDepth(20)

    // Health bar foreground (green)
    const barFg = this.scene.add.rectangle(
      enemy.x,
      enemy.y - 40,
      50,
      6,
      0x00FF00
    ).setOrigin(0.5).setDepth(21)

    // Store health bar references on enemy
    enemy.setData('healthBarBg', barBg)
    enemy.setData('healthBarFg', barFg)

    // Track in array for cleanup
    this.healthBars.push(barBg, barFg)
  }

  /**
   * Update health bar position and size
   * @param {Object} enemy - Enemy sprite
   * @private
   */
  #updateHealthBar(enemy) {
    const barBg = enemy.getData('healthBarBg')
    const barFg = enemy.getData('healthBarFg')

    if (!barBg || !barFg) return

    const health = enemy.getData('health')
    const maxHealth = enemy.getData('maxHealth')
    const healthPercent = Math.max(0, health / maxHealth)

    // Update position to follow enemy
    barBg.x = enemy.x
    barBg.y = enemy.y - 40
    barFg.x = enemy.x
    barFg.y = enemy.y - 40

    // Update foreground width based on health
    barFg.setScale(healthPercent, 1)

    // Change color based on health
    if (healthPercent > 0.6) {
      barFg.setFillStyle(0x00FF00) // Green
    } else if (healthPercent > 0.3) {
      barFg.setFillStyle(0xFFFF00) // Yellow
    } else {
      barFg.setFillStyle(0xFF0000) // Red
    }
  }

  /**
   * Apply damage to enemy from skill
   * @param {Object} enemy - Enemy sprite
   * @param {string} skillName - Name of skill used
   * @returns {number} - Actual damage dealt
   */
  takeDamage(enemy, skillName) {
    if (!enemy || !enemy.body || !enemy.body.enable) {
      return 0
    }

    const health = enemy.getData('health')
    if (health <= 0) {
      return 0 // Already dead
    }

    // Calculate damage based on weakness/resistance
    const damage = this.calculateDamage(enemy, skillName)

    console.log(`💥 Enemy hit with ${skillName}: ${damage} damage`)

    // Apply damage
    const newHealth = Math.max(0, health - damage)
    enemy.setData('health', newHealth)

    // Update health bar
    this.#updateHealthBar(enemy)

    // Show damage number
    this.#showDamageNumber(enemy, damage)

    // Check if enemy died
    if (newHealth <= 0) {
      this.handleEnemyDeath(enemy)
    }

    return damage
  }

  /**
   * Calculate damage based on weaknesses
   * Enemies are ONLY vulnerable to their weaknesses, immune to everything else
   * @param {Object} enemy - Enemy sprite
   * @param {string} skillName - Skill being used
   * @returns {number} - Calculated damage
   */
  calculateDamage(enemy, skillName) {
    const baseDamage = 1
    const weakness = enemy.getData('weakness') || []

    // Check for weakness (only source of damage)
    if (weakness.includes(skillName)) {
      console.log(`🎯 Weakness! ${skillName} is super effective!`)
      return baseDamage * 2
    }

    // Immune to everything except weaknesses
    console.log(`🛡️ Immune! ${skillName} has no effect on ${enemy.getData('name')}`)
    return 0
  }

  /**
   * Show damage number or immunity message above enemy
   * @param {Object} enemy - Enemy sprite
   * @param {number} damage - Damage amount
   * @private
   */
  #showDamageNumber(enemy, damage) {
    let color, text

    if (damage === 0) {
      // Immune - show "Unaffected"
      color = "#999999"
      text = "Unaffected"
    } else if (damage >= 2) {
      // Weakness hit
      color = "#FFFF00"
      text = `-${damage}!`
    } else {
      // Normal damage
      color = "#FFFFFF"
      text = `-${damage}`
    }

    const damageText = this.scene.add.text(
      enemy.x,
      enemy.y - 50,
      text,
      {
        fontFamily: "Courier New, monospace",
        fontSize: "16px",
        color: color,
        fontStyle: "bold"
      }
    ).setOrigin(0.5).setDepth(60)

    this.scene.tweens.add({
      targets: damageText,
      y: damageText.y - 40,
      alpha: 0,
      duration: 800,
      ease: 'Power2',
      onComplete: () => damageText.destroy()
    })
  }

  /**
   * Handle enemy death
   * @param {Object} enemy - Enemy sprite
   */
  handleEnemyDeath(enemy) {
    const type = enemy.getData('type')
    console.log(`💀 Enemy defeated: ${type}`)

    // Remove health bars
    const barBg = enemy.getData('healthBarBg')
    const barFg = enemy.getData('healthBarFg')
    if (barBg) barBg.destroy()
    if (barFg) barFg.destroy()

    // Death animation
    this.scene.tweens.add({
      targets: enemy,
      alpha: 0,
      angle: 360,
      scaleX: 0.5,
      scaleY: 0.5,
      duration: 500,
      ease: 'Power2',
      onComplete: () => {
        enemy.destroy()
      }
    })

    // Particle effect
    this.#createDeathParticles(enemy.x, enemy.y)

    // Increment defeated counter
    this.enemiesDefeated++
    console.log(`📊 Enemies: ${this.enemiesDefeated}/${this.totalEnemies} defeated`)

    // Check if all enemies defeated
    if (this.enemiesDefeated >= this.totalEnemies) {
      console.log("🎊 All enemies defeated!")
      if (this.onAllEnemiesDefeatedCallback) {
        console.log("✅ Calling onAllEnemiesDefeated callback...")
        this.onAllEnemiesDefeatedCallback()
      } else {
        console.warn("⚠️ No onAllEnemiesDefeated callback registered!")
      }
    }
  }

  /**
   * Create particle effect for enemy death
   * @param {number} x - X position
   * @param {number} y - Y position
   * @private
   */
  #createDeathParticles(x, y) {
    const particles = ['*', '+', '·', '•', 'x']

    for (let i = 0; i < 12; i++) {
      const particle = this.scene.add.text(x, y, particles[i % particles.length], {
        fontFamily: "Courier New, monospace",
        fontSize: "12px",
        color: "#FF0000"
      }).setOrigin(0.5).setDepth(50)

      const angle = (Math.PI * 2 / 12) * i
      const distance = 60

      this.scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance,
        alpha: 0,
        duration: 700,
        ease: 'Power2',
        onComplete: () => particle.destroy()
      })
    }
  }

  /**
   * Register callback for when all enemies are defeated
   * @param {Function} callback - Callback function
   */
  onAllEnemiesDefeated(callback) {
    this.onAllEnemiesDefeatedCallback = callback
  }
}
