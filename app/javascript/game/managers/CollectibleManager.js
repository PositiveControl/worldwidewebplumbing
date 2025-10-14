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
 * - Manage interaction flow (tooltips, modals)
 */

import * as Phaser from "phaser"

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

    // Interaction state
    this.nearestCollectible = null
    this.interactionRange = 80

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
   * Create collectibles from level template definitions
   * @param {Array} definitions - Array of collectible definition objects
   * @param {WorldLayoutManager} layoutManager - Optional layout manager for connectivity-based placement
   */
  createFromDefinitions(definitions, layoutManager = null) {
    console.log("🎨 CollectibleManager: Creating collectibles from definitions")

    if (!definitions || definitions.length === 0) {
      console.log("⚠ No collectibles to create")
      return
    }

    this._totalCount = definitions.length

    // Create physics group
    this.collectiblesGroup = this.scene.physics.add.group({
      allowGravity: false,
      immovable: true
    })

    const width = this.scene.cameras.main.width
    const groundY = this.scene.cameras.main.height - 50

    definitions.forEach((definition, index) => {
      // Create art from definition (use icon if available, otherwise fallback to generic art)
      const collectibleData = {
        art: definition.icon || "💎",
        color: this.getRarityColor(definition.rarity)
      }

      // Use layout manager for connectivity-based placement if available
      let position
      if (layoutManager) {
        const collectiblePos = layoutManager.getCollectiblePosition()

        if (collectiblePos) {
          position = { x: collectiblePos.x, y: collectiblePos.y }
          console.log(`💎 Placed collectible on ${collectiblePos.surface} at (${collectiblePos.x.toFixed(0)}, ${collectiblePos.y.toFixed(0)})`)
        } else {
          console.warn(`⚠️ Could not find safe position for collectible ${definition.name}, using fallback`)
          position = this.#calculatePosition(width, groundY)
        }
      } else {
        // Fallback to legacy positioning
        position = this.#calculatePosition(width, groundY)
      }

      const sprite = this.#createCollectibleSprite(position, collectibleData, definition.name, index)

      // Store the full definition on the sprite for interaction modals
      sprite.setData('definition', definition)

      this.collectiblesGroup.add(sprite)

      // Reserve space in layout manager if provided
      if (layoutManager) {
        layoutManager.reserveSpace(
          position.x,
          position.y,
          30, // Collectible width
          30, // Collectible height
          'collectible',
          { name: definition.name, definition }
        )
      }
    })

    const mode = layoutManager ? 'connectivity-based' : 'legacy'
    console.log(`✓ Created ${this._totalCount} collectibles from definitions (${mode})`)
  }

  /**
   * Get color based on rarity
   */
  getRarityColor(rarity) {
    const rarityColors = {
      common: "#AAAAAA",
      uncommon: "#00FF00",
      rare: "#0099FF",
      epic: "#9966FF",
      legendary: "#FFD700"
    }
    return rarityColors[rarity] || rarityColors.common
  }

  /**
   * Calculate collectible position using placement strategies
   * @private
   */
  #calculatePosition(width, groundY) {
    let x, y
    const placementType = this.rng.next()

    if (placementType < 0.4 || this.platformPositions.length === 0) {
      // 40% chance: Ground placement
      x = 100 + this.rng.nextFloat(0, width - 200)
      y = groundY - 60 - this.rng.nextFloat(0, 30)
      console.log(`💎 Placed on GROUND at x=${x.toFixed(2)}, y=${y.toFixed(2)}`)

    } else if (placementType < 0.9) {
      // 50% chance: Above platform (reachable)
      const platform = this.rng.choice(this.platformPositions)
      // Only place ABOVE platforms (negative offset = up)
      const verticalOffset = 40 + this.rng.nextFloat(0, 30) // 40-70 pixels above
      const horizontalOffset = this.rng.nextFloat(-30, 30) // Closer to platform center

      x = platform.x + horizontalOffset
      y = platform.y - verticalOffset // Always above (negative = up)
      console.log(`💎 Placed ABOVE platform at x=${x.toFixed(2)}, y=${y.toFixed(2)}`)

    } else {
      // 10% chance: Between adjacent platforms (safer)
      if (this.platformPositions.length >= 2) {
        // Find two adjacent platforms for more reliable placement
        const sortedPlatforms = [...this.platformPositions].sort((a, b) => a.x - b.x)
        const idx1 = this.rng.nextInt(0, sortedPlatforms.length - 1)
        const platform1 = sortedPlatforms[idx1]
        const platform2 = sortedPlatforms[idx1 + 1]

        // Only place between if platforms are reasonably close (< 300px apart)
        const distance = Math.abs(platform2.x - platform1.x)
        if (distance < 300) {
          x = (platform1.x + platform2.x) / 2 + this.rng.nextFloat(-20, 20)
          const avgY = (platform1.y + platform2.y) / 2
          y = avgY - this.rng.nextFloat(20, 60) // Above the midpoint
          console.log(`💎 Placed BETWEEN adjacent platforms at x=${x.toFixed(2)}, y=${y.toFixed(2)}`)
        } else {
          // Fallback to above a random platform if too far apart
          const platform = this.rng.choice(this.platformPositions)
          x = platform.x + this.rng.nextFloat(-30, 30)
          y = platform.y - (40 + this.rng.nextFloat(0, 30))
          console.log(`💎 Placed ABOVE platform (fallback) at x=${x.toFixed(2)}, y=${y.toFixed(2)}`)
        }
      } else {
        // Fallback to ground
        x = 100 + this.rng.nextFloat(0, width - 200)
        y = groundY - 60 - this.rng.nextFloat(0, 30)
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
    // Disable physics body immediately to prevent multiple collections
    if (!collectible.body || !collectible.body.enable) {
      return // Already collected
    }
    collectible.body.enable = false

    const name = collectible.getData("name")
    const definition = collectible.getData("definition")

    // Get color from either template definition or legacy art
    let color
    if (definition) {
      color = this.getRarityColor(definition.rarity)
    } else {
      const collectibleData = this.collectibleArt[name]
      color = collectibleData?.color || "#FFFFFF"
    }

    console.log(`✨ Collected: ${name}`)

    // Track collected item type in registry (session-wide)
    const collectedTypes = this.scene.registry.get('collectedItemTypes') || []
    if (!collectedTypes.includes(name)) {
      collectedTypes.push(name)
      this.scene.registry.set('collectedItemTypes', collectedTypes)
      console.log(`📋 Added ${name} to collection. Total unique: ${collectedTypes.length}`)

      // Update collection legend
      if (this.scene.collectionLegend) {
        this.scene.collectionLegend.markCollected(name, color)
      }
    }

    // Visual feedback
    this.#showCollectionFeedback(collectible, name)

    // Sound effect
    this.soundManager.playCollect()

    // Destroy collectible with animation
    this.#animateDestroy(collectible)

    // Update per-level count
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
   * Setup collision detection with player (no longer auto-collects)
   * @param {Phaser.GameObjects.Text} player - Player sprite
   */
  setupCollision(player) {
    // No automatic collection - now interaction-based
    // Proximity checking is done in update() method
  }

  /**
   * Update proximity detection and tooltips
   * Called every frame from LevelScene
   * @param {Object} player - Player sprite
   */
  update(player) {
    if (!this.collectiblesGroup || !player) return

    // Find nearest collectible within interaction range
    let nearestDist = Infinity
    let nearestItem = null

    this.collectiblesGroup.children.entries.forEach(collectible => {
      if (!collectible.body || !collectible.body.enable) return // Skip collected items

      const dist = Phaser.Math.Distance.Between(
        player.x, player.y,
        collectible.x, collectible.y
      )

      if (dist < nearestDist && dist <= this.interactionRange) {
        nearestDist = dist
        nearestItem = collectible
      }
    })

    // Update nearest collectible and tooltip
    this.nearestCollectible = nearestItem

    if (this.scene.tooltipManager) {
      if (nearestItem) {
        this.scene.tooltipManager.update(player, nearestItem, this.interactionRange)
      } else {
        if (this.scene.tooltipManager.getIsVisible()) {
          this.scene.tooltipManager.hide()
        }
      }
    }
  }

  /**
   * Attempt to interact with nearest collectible
   * Called when player presses interaction key (space)
   */
  tryInteract() {
    if (!this.nearestCollectible) return false
    if (this.scene.interactionModal?.getIsActive()) return false

    const collectible = this.nearestCollectible
    const name = collectible.getData("name")

    // Check if this collectible has a definition (from template)
    const definition = collectible.getData("definition")

    let modalConfig
    if (definition) {
      // Use definition data from template
      console.log(`🤝 Interacting with template collectible: ${name}`)
      modalConfig = {
        name: definition.name,
        art: definition.icon || "💎",
        color: this.getRarityColor(definition.rarity),
        description: definition.description,
        interaction: definition.interaction, // Rich interaction data
        type: definition.type,
        onAccept: () => {
          this.handleCollection(collectible)
        },
        onDecline: () => {
          console.log(`❌ Declined: ${name}`)
        }
      }
    } else {
      // Fallback to old collectible art system
      const collectibleData = this.collectibleArt[name]
      if (!collectibleData) return false

      console.log(`🤝 Interacting with legacy collectible: ${name}`)
      modalConfig = {
        name: name,
        art: collectibleData.art,
        color: collectibleData.color,
        description: this.#getCollectibleDescription(name),
        onAccept: () => {
          this.handleCollection(collectible)
        },
        onDecline: () => {
          console.log(`❌ Declined: ${name}`)
        }
      }
    }

    // Hide tooltip
    if (this.scene.tooltipManager) {
      this.scene.tooltipManager.hide()
    }

    // Show interaction modal
    if (this.scene.interactionModal) {
      this.scene.interactionModal.show(modalConfig)
    }

    return true
  }

  /**
   * Get description text for collectible
   * @private
   */
  #getCollectibleDescription(name) {
    const descriptions = {
      "Ruby": "A powerful programming language. Accept this skill?",
      "JavaScript": "The language of the web. Accept this skill?",
      "Git": "Version control mastery. Accept this skill?",
      "Rails": "Full-stack web framework. Accept this skill?",
      "Testing": "Quality assurance expertise. Accept this skill?",
      "PostgreSQL": "Database management skills. Accept this skill?",
      "React": "Modern frontend framework. Accept this skill?"
    }

    return descriptions[name] || "Collect this item?"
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
