/**
 * LevelFlowManager
 *
 * Manages level progression and completion flow.
 *
 * Responsibilities:
 * - Spawn and manage exit door
 * - Handle level completion logic
 * - Trigger level transitions
 * - Coordinate with UIManager for completion screens
 */

export class LevelFlowManager {
  constructor(scene, player, soundManager, uiManager, config = {}) {
    this.scene = scene
    this.player = player
    this.soundManager = soundManager
    this.uiManager = uiManager

    // Configuration
    this.config = {
      totalLevels: config.totalLevels || 5,
      doorX: config.doorX || (this.scene.cameras.main.width - 100),
      doorY: config.doorY || (this.scene.cameras.main.height - 130),
      doorArt: config.doorArt || "╔═══╗\n║>>>║\n╚═══╝",
      doorColor: config.doorColor || "#00FF00"
    }

    // State
    this.exitDoor = null
    this.isComplete = false
  }

  /**
   * Spawn exit door
   * @param {number} collectedCount - Items collected
   * @param {number} totalCount - Total items
   */
  spawnExitDoor(collectedCount, totalCount) {
    if (this.exitDoor) {
      console.warn("Exit door already spawned!")
      return
    }

    console.log("🚪 LevelFlowManager: Spawning exit door")

    // Play door sound
    this.soundManager.playDoorOpen()

    // Create door sprite
    this.exitDoor = this.scene.add.text(
      this.config.doorX,
      this.config.doorY,
      this.config.doorArt,
      {
        fontFamily: "Courier New, monospace",
        fontSize: "20px",
        color: this.config.doorColor,
        align: "center",
        backgroundColor: "#000000"
      }
    ).setOrigin(0.5).setDepth(15)

    // Add physics
    this.scene.physics.add.existing(this.exitDoor)
    this.exitDoor.body.setAllowGravity(false)
    this.exitDoor.body.setImmovable(true)

    // Tighter hitbox for door
    this.exitDoor.body.setSize(40, 45)
    this.exitDoor.body.setOffset(10, 5)

    // Add overlap detection with player
    this.scene.physics.add.overlap(
      this.player,
      this.exitDoor,
      (player, door) => this.handleExitDoor(player, door, collectedCount, totalCount),
      null,
      this.scene
    )

    // Add glowing effect with tweens
    this.scene.tweens.add({
      targets: this.exitDoor,
      alpha: { from: 1, to: 0.5 },
      duration: 500,
      yoyo: true,
      repeat: -1
    })

    // Show message using UIManager
    this.uiManager.showMessage("Exit Door Opened!", 2000, {
      fontSize: "24px",
      color: "#00FF00"
    })

    console.log("✓ Exit door spawned")
  }

  /**
   * Handle player entering exit door
   * @private
   */
  handleExitDoor(player, door, collectedCount, totalCount) {
    if (this.isComplete) return

    console.log("🎉 LevelFlowManager: Level complete!")
    this.isComplete = true

    // Play level complete sound
    this.soundManager.playLevelComplete()

    // Disable player controls
    player.body.setVelocity(0, 0)

    // Track level completion analytics
    this.#trackLevelComplete(collectedCount, totalCount)

    // Show level complete screen
    this.showLevelComplete(collectedCount, totalCount)
  }

  /**
   * Track level completion in analytics
   * @private
   */
  #trackLevelComplete(collectedCount, totalCount) {
    const analyticsManager = this.scene.registry.get('analyticsManager')
    if (analyticsManager && analyticsManager.isReady()) {
      const levelTime = (Date.now() - this.scene.levelStartTime) / 1000

      analyticsManager.trackEvent('level_completed', this.scene.levelId, {
        time_seconds: Math.floor(levelTime),
        collectibles_found: collectedCount,
        total_collectibles: totalCount,
        deaths: this.scene.levelDeaths || 0
      })

      // Update session stats
      analyticsManager.updateSession({
        levels_completed: this.scene.levelId,
        collectibles_found: collectedCount,
        deaths: this.scene.levelDeaths || 0
      })
    }
  }

  /**
   * Show level complete screen
   * @private
   */
  showLevelComplete(collectedCount, totalCount) {
    this.uiManager.showLevelComplete({
      collected: collectedCount,
      total: totalCount,
      onNextLevel: () => this.loadNextLevel()
    })
  }

  /**
   * Load next level or show game complete
   */
  loadNextLevel() {
    const currentLevelId = this.scene.levelId
    const nextLevelId = currentLevelId + 1

    // Update session total with completed level's collectibles
    const collectedThisLevel = this.scene.collectibleManager?.collectedCount || 0
    const currentSessionTotal = this.scene.registry.get('sessionTotalCollectibles') || 0
    const newSessionTotal = currentSessionTotal + collectedThisLevel
    this.scene.registry.set('sessionTotalCollectibles', newSessionTotal)
    console.log(`📊 Level ${currentLevelId} complete! Collected: ${collectedThisLevel}, Session total: ${newSessionTotal}`)

    // Update UI with new session total
    if (this.scene.uiManager) {
      this.scene.uiManager.updateSessionTotal(newSessionTotal)
    }

    // Check if next level exists
    if (nextLevelId <= this.config.totalLevels) {
      console.log(`🔄 LevelFlowManager: Loading level ${nextLevelId}...`)

      // Generate seed for next level before saving
      const nextLevelSeed = Math.floor(Math.random() * 1000000)

      // Save game progress with seed before loading next level
      this.#saveGameProgress(nextLevelId, nextLevelSeed)

      // Start next level with the generated seed
      this.scene.scene.restart({ levelId: nextLevelId, seed: nextLevelSeed })
    } else {
      // Game complete!
      console.log("🎊 LevelFlowManager: Game complete!")
      this.showGameComplete()
    }
  }

  /**
   * Save game progress
   * @private
   */
  #saveGameProgress(currentLevel, levelSeed) {
    const analyticsManager = this.scene.registry.get('analyticsManager')
    if (analyticsManager && analyticsManager.isReady()) {
      const sessionTotal = this.scene.registry.get('sessionTotalCollectibles') || 0
      const collectedItems = this.scene.registry.get('collectedItemTypes') || []

      analyticsManager.saveGame({
        currentLevel: currentLevel,
        levelSeed: levelSeed,
        collectiblesCollected: this.scene.collectibleManager?.collectedCount || 0,
        totalCollectibles: sessionTotal,
        collectedItems: collectedItems
      })
    }
  }

  /**
   * Show game complete screen
   */
  showGameComplete() {
    // Track game completion analytics
    this.#trackGameComplete()

    this.uiManager.showGameComplete()
  }

  /**
   * Track game completion in analytics
   * @private
   */
  #trackGameComplete() {
    const analyticsManager = this.scene.registry.get('analyticsManager')
    if (analyticsManager && analyticsManager.isReady()) {
      const gameStartTime = this.scene.registry.get('gameStartTime')
      const totalTime = gameStartTime ? (Date.now() - gameStartTime) / 1000 : 0

      analyticsManager.trackEvent('game_completed', null, {
        final_level: this.scene.levelId,
        total_time_seconds: Math.floor(totalTime)
      })

      // End session as completed
      analyticsManager.endSession(true)
    }
  }

  /**
   * Check if level is complete
   */
  getIsComplete() {
    return this.isComplete
  }

  /**
   * Check if exit door can be spawned
   * @param {number} collectedCount - Items collected
   * @param {number} totalCount - Total items
   */
  canSpawnExit(collectedCount, totalCount) {
    return collectedCount >= totalCount && !this.exitDoor
  }
}
