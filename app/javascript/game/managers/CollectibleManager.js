/**
 * CollectibleManager
 *
 * Manages collectible placement, collection events, and visual effects.
 *
 * Responsibilities:
 * - Place collectibles using three placement strategies (ground/platform/between)
 * - Handle collection events and callbacks
 * - Create particle effects and animations
 * - Track collection progress
 */

export class CollectibleManager {
  constructor(scene, platformPositions, rng, soundManager) {
    this.scene = scene
    this.platformPositions = platformPositions
    this.rng = rng
    this.soundManager = soundManager

    this.collectiblesGroup = null
    this._collectedCount = 0
    this._totalCount = 0
    this.collectionCallbacks = []

    // Collectible art definitions
    this.collectibleArt = {
      "Ruby": {
        art: " /\\ \n<  >\n \\/ ",
        color: "#FF0066"
      },
      "JavaScript": {
        art: "┌────┐\n│ JS │\n└────┘",
        color: "#F7DF1E"
      },
      "Git": {
        art: "  |  \n ─┼─ \n  |  ",
        color: "#F05032"
      },
      "Rails": {
        art: "╔═╗─╔\n╠╦╝╦║\n╚╩═╩╝",
        color: "#CC0000"
      },
      "Testing": {
        art: " ✓ \n[T]\n ✓ ",
        color: "#00FF00"
      },
      "PostgreSQL": {
        art: "╔═══╗\n║ ⚊ ║\n╚═══╝",
        color: "#336791"
      },
      "React": {
        art: "     \n< ⚛ >\n     ",
        color: "#61DAFB"
      }
    }
  }

  /**
   * Create and place all collectibles
   * @param {Array} collectibleNames - Array of collectible names to place
   */
  create(collectibleNames) {
    console.log("🎨 CollectibleManager: Creating collectibles")

    if (!collectibleNames || collectibleNames.length === 0) {
      console.log("⚠ No collectibles to create")
      return
    }

    this._totalCount = collectibleNames.length

    // Create physics group
    this.collectiblesGroup = this.scene.physics.add.group({
      allowGravity: false,
      immovable: true
    })

    const width = this.scene.cameras.main.width
    const groundY = this.scene.cameras.main.height - 50

    collectibleNames.forEach((name, index) => {
      const collectibleData = this.collectibleArt[name]
      if (!collectibleData) {
        console.warn(`Unknown collectible: ${name}`)
        return
      }

      const position = this.#calculatePosition(width, groundY)
      const sprite = this.#createCollectibleSprite(position, collectibleData, name, index)

      this.collectiblesGroup.add(sprite)
    })

    console.log(`✓ Created ${this._totalCount} collectibles`)
  }

  /**
   * Calculate collectible position using placement strategies
   * @private
   */
  #calculatePosition(width, groundY) {
    let x, y
    const placementType = this.rng.next()

    if (placementType < 0.3 || this.platformPositions.length === 0) {
      // 30% chance: Ground placement
      x = 100 + this.rng.nextFloat(0, width - 200)
      y = groundY - 60 - this.rng.nextFloat(0, 40)
      console.log(`💎 Placed on GROUND at x=${x.toFixed(2)}, y=${y.toFixed(2)}`)

    } else if (placementType < 0.7) {
      // 40% chance: Platform-relative placement
      const platform = this.rng.choice(this.platformPositions)
      const aboveOrBelow = this.rng.nextBoolean() ? -1 : 1
      const verticalOffset = 40 + this.rng.nextFloat(0, 40)
      const horizontalOffset = this.rng.nextFloat(-50, 50)

      x = platform.x + horizontalOffset
      y = platform.y + (aboveOrBelow * verticalOffset)
      console.log(`💎 Placed ${aboveOrBelow > 0 ? 'BELOW' : 'ABOVE'} platform at x=${x.toFixed(2)}, y=${y.toFixed(2)}`)

    } else {
      // 30% chance: Between platforms
      if (this.platformPositions.length >= 2) {
        const idx1 = this.rng.nextInt(0, this.platformPositions.length)
        let idx2 = this.rng.nextInt(0, this.platformPositions.length)
        while (idx2 === idx1 && this.platformPositions.length > 1) {
          idx2 = this.rng.nextInt(0, this.platformPositions.length)
        }

        const platform1 = this.platformPositions[idx1]
        const platform2 = this.platformPositions[idx2]

        x = (platform1.x + platform2.x) / 2 + this.rng.nextFloat(-25, 25)
        y = (platform1.y + platform2.y) / 2 + this.rng.nextFloat(-30, 30)
        console.log(`💎 Placed BETWEEN platforms at x=${x.toFixed(2)}, y=${y.toFixed(2)}`)
      } else {
        // Fallback to ground
        x = 100 + this.rng.nextFloat(0, width - 200)
        y = groundY - 60 - this.rng.nextFloat(0, 40)
        console.log(`💎 Placed on GROUND (fallback) at x=${x.toFixed(2)}, y=${y.toFixed(2)}`)
      }
    }

    // Ensure within bounds
    x = Math.max(50, Math.min(width - 50, x))
    y = Math.max(50, Math.min(groundY - 30, y))

    return { x, y }
  }

  /**
   * Create collectible sprite with animations
   * @private
   */
  #createCollectibleSprite(position, collectibleData, name, index) {
    const sprite = this.scene.add.text(position.x, position.y, collectibleData.art, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: collectibleData.color,
      align: "center",
      backgroundColor: "#222222"
    }).setOrigin(0.5).setDepth(10)

    // Physics setup
    this.scene.physics.add.existing(sprite)
    sprite.body.setAllowGravity(false)
    sprite.body.setImmovable(true)
    sprite.body.setVelocity(0, 0)
    sprite.body.setSize(30, 30)
    sprite.body.setOffset(5, 5)

    // Store metadata
    sprite.setData("name", name)

    // Floating animation
    this.scene.tweens.add({
      targets: sprite,
      y: sprite.y - 10,
      duration: 1000 + (index * 200),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    })

    // Scale pulse animation
    this.scene.tweens.add({
      targets: sprite,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 800 + (index * 150),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    })

    return sprite
  }

  /**
   * Handle collectible collection
   * @param {Phaser.GameObjects.Text} collectible - The collectible sprite
   */
  handleCollection(collectible) {
    const name = collectible.getData("name")
    console.log(`✨ Collected: ${name}`)

    // Visual feedback
    this.#showCollectionFeedback(collectible, name)

    // Sound effect
    this.soundManager.playCollect()

    // Destroy collectible with animation
    this.#animateDestroy(collectible)

    // Update count
    this._collectedCount++

    // Track analytics
    this.#trackCollection(name)

    // Notify callbacks
    this.#notifyCallbacks(name)
  }

  /**
   * Track collectible collection in analytics
   * @private
   */
  #trackCollection(collectibleName) {
    const analyticsManager = this.scene.registry.get('analyticsManager')
    if (analyticsManager && analyticsManager.isReady()) {
      analyticsManager.trackEvent('collectible_found', this.scene.levelId, {
        collectible_name: collectibleName,
        collected_count: this._collectedCount,
        total_count: this._totalCount
      })
    }
  }

  /**
   * Show collection feedback (popup text + particles)
   * @private
   */
  #showCollectionFeedback(collectible, name) {
    // Popup text
    const popupText = this.scene.add.text(
      collectible.x,
      collectible.y - 30,
      `+${name}!`,
      {
        fontFamily: "Courier New, monospace",
        fontSize: "14px",
        color: "#FFFF00"
      }
    ).setOrigin(0.5).setDepth(50)

    this.scene.tweens.add({
      targets: popupText,
      y: popupText.y - 40,
      alpha: 0,
      duration: 800,
      ease: 'Power2',
      onComplete: () => popupText.destroy()
    })

    // Particle effect
    this.#createParticles(collectible.x, collectible.y, collectible.style.color)
  }

  /**
   * Create particle burst effect
   * @private
   */
  #createParticles(x, y, color) {
    const particles = ['*', '+', '·', '•']

    for (let i = 0; i < 8; i++) {
      const particle = this.scene.add.text(x, y, particles[i % particles.length], {
        fontFamily: "Courier New, monospace",
        fontSize: "12px",
        color: color
      }).setOrigin(0.5).setDepth(40)

      const angle = (Math.PI * 2 / 8) * i
      const distance = 50

      this.scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance,
        alpha: 0,
        duration: 600,
        ease: 'Power2',
        onComplete: () => particle.destroy()
      })
    }
  }

  /**
   * Animate collectible destruction
   * @private
   */
  #animateDestroy(collectible) {
    this.scene.tweens.add({
      targets: collectible,
      scaleX: 2,
      scaleY: 2,
      alpha: 0,
      duration: 300,
      ease: 'Power2',
      onComplete: () => collectible.destroy()
    })
  }

  /**
   * Notify all registered callbacks
   * @private
   */
  #notifyCallbacks(collectibleName) {
    this.collectionCallbacks.forEach(callback => {
      callback({
        name: collectibleName,
        collected: this._collectedCount,
        total: this._totalCount,
        isComplete: this.isComplete
      })
    })
  }

  /**
   * Register callback for collection events
   * @param {Function} callback - Callback function
   */
  onCollect(callback) {
    this.collectionCallbacks.push(callback)
  }

  /**
   * Setup collision detection with player
   * @param {Phaser.GameObjects.Text} player - Player sprite
   */
  setupCollision(player) {
    this.scene.physics.add.overlap(
      player,
      this.collectiblesGroup,
      (p, c) => this.handleCollection(c),
      null,
      this
    )
  }

  /**
   * Get current collection state
   */
  get collectedCount() {
    return this._collectedCount
  }

  get totalCount() {
    return this._totalCount
  }

  get isComplete() {
    return this._collectedCount >= this._totalCount && this._totalCount > 0
  }

  get group() {
    return this.collectiblesGroup
  }
}
