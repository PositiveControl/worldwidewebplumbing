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
   */
  createFromDefinitions(definitions) {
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

        const position = this.#calculatePosition(enemyIndex, width, groundY)
        const sprite = this.#createEnemySprite(position, enemyData, definition.type)

        // Store definition on sprite for future reference
        sprite.setData('definition', definition)

        this.enemiesGroup.add(sprite)

        // Setup collisions
        this.scene.physics.add.collider(sprite, this.ground)
        this.scene.physics.add.collider(sprite, this.platforms)

        enemyIndex++
      }
    })

    console.log(`✓ Created ${enemyIndex} enemies from definitions`)
  }

  /**
   * Calculate enemy spawn position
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
   * Update all enemies (patrol AI and animation)
   * @param {number} delta - Time delta
   */
  update(delta) {
    if (!this.enemiesGroup) return

    this.enemiesGroup.children.entries.forEach(enemy => {
      if (!enemy.body) return

      this.#updatePatrol(enemy)
      this.#updateAnimation(enemy, delta)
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
}
