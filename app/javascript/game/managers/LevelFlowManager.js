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

    // Show level complete screen
    this.showLevelComplete(collectedCount, totalCount)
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

    // Check if next level exists
    if (nextLevelId <= this.config.totalLevels) {
      console.log(`🔄 LevelFlowManager: Loading level ${nextLevelId}...`)
      // Generate new seed for next level
      this.scene.scene.restart({ levelId: nextLevelId })
    } else {
      // Game complete!
      console.log("🎊 LevelFlowManager: Game complete!")
      this.showGameComplete()
    }
  }

  /**
   * Show game complete screen
   */
  showGameComplete() {
    this.uiManager.showGameComplete()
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
