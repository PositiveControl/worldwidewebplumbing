/**
 * UIManager
 *
 * Manages all UI elements in the level.
 *
 * Responsibilities:
 * - Create and update health display
 * - Create and update collectibles counter
 * - Display seed information
 * - Show level complete screen
 * - Show game complete screen
 * - Handle UI animations and interactions
 * - Manage collection legend UI
 */

import * as Phaser from "phaser"
import { CollectionLegendUI } from "game/ui/CollectionLegendUI"

export class UIManager {
  constructor(scene) {
    this.scene = scene

    // UI element references
    this.healthText = null
    this.collectiblesText = null
    this.sessionTotalText = null
    this.seedText = null
    this.collectionLegend = null
    this.levelCompleteElements = []

    // Level complete state
    this.isLevelCompleteActive = false
    this.spaceKey = null
    this.onNextLevelCallback = null
  }

  /**
   * Create all UI elements
   * @param {Object} config - { levelSeed, totalCollectibles, maxHealth, collectibleDefinitions }
   */
  create(config = {}) {
    console.log("🖥️ UIManager: Creating UI")

    const width = this.scene.cameras.main.width
    const height = this.scene.cameras.main.height

    // Health/Lives
    const maxHealth = config.maxHealth || 3
    const hearts = "♥ ".repeat(maxHealth)
    this.healthText = this.scene.add.text(width - 100, 20, hearts, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#FF0000"
    })

    // Collectibles counter (per-level)
    const total = config.totalCollectibles || 0
    this.collectiblesText = this.scene.add.text(width - 100, 50, `Items: 0/${total}`, {
      fontFamily: "Courier New, monospace",
      fontSize: "14px",
      color: "#FFFF00"
    })

    // Session total counter
    const sessionTotal = this.scene.registry.get('sessionTotalCollectibles') || 0
    this.sessionTotalText = this.scene.add.text(width - 100, 70, `Total: ${sessionTotal}`, {
      fontFamily: "Courier New, monospace",
      fontSize: "12px",
      color: "#AAAAAA"
    })

    // Display seed (for debugging/sharing)
    if (config.levelSeed !== undefined) {
      this.seedText = this.scene.add.text(10, height - 30, `Seed: ${config.levelSeed}`, {
        fontFamily: "Courier New, monospace",
        fontSize: "12px",
        color: "#666666"
      }).setDepth(200)
    }

    // Collection legend (session-wide progress)
    this.collectionLegend = new CollectionLegendUI(this.scene)
    this.collectionLegend.create(config.collectibleDefinitions || [])

    // Store reference in scene for CollectibleManager to access
    this.scene.collectionLegend = this.collectionLegend

    console.log("✓ UI created")
  }

  /**
   * Update health display
   * @param {number} current - Current health
   * @param {number} max - Maximum health
   */
  updateHealth(current, max) {
    if (!this.healthText) return

    const hearts = "♥ ".repeat(current)
    const empty = "♡ ".repeat(max - current)
    this.healthText.setText(hearts + empty)
  }

  /**
   * Update collectibles counter
   * @param {number} collected - Number collected
   * @param {number} total - Total collectibles
   */
  updateCollectibles(collected, total) {
    if (!this.collectiblesText) return

    this.collectiblesText.setText(`Items: ${collected}/${total}`)
  }

  /**
   * Update session total collectibles counter
   * @param {number} total - Total collectibles across all levels in session
   */
  updateSessionTotal(total) {
    if (!this.sessionTotalText) return

    this.sessionTotalText.setText(`Total: ${total}`)
  }

  /**
   * Show level complete screen
   * @param {Object} data - { collected, total, onNextLevel }
   */
  showLevelComplete(data = {}) {
    console.log("🎊 UIManager: Showing level complete screen")

    this.isLevelCompleteActive = true
    this.onNextLevelCallback = data.onNextLevel

    // Setup spacebar key
    if (!this.spaceKey) {
      this.spaceKey = this.scene.input.keyboard.addKey('SPACE', false)
    }

    const width = this.scene.cameras.main.width
    const height = this.scene.cameras.main.height

    // Dim background
    const overlay = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0.8)
      .setOrigin(0)
      .setDepth(100)

    // Level complete text
    const completeText = this.scene.add.text(width / 2, height / 2 - 50, "LEVEL COMPLETE!", {
      fontFamily: "Courier New, monospace",
      fontSize: "32px",
      color: "#00FF00"
    }).setOrigin(0.5).setDepth(101)

    // Stats
    const collected = data.collected || 0
    const total = data.total || 0
    const statsText = this.scene.add.text(width / 2, height / 2 + 20,
      `Items Collected: ${collected}/${total}`, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#FFFF00"
    }).setOrigin(0.5).setDepth(101)

    // Next level button
    const nextButton = this.scene.add.text(width / 2, height / 2 + 80, "▶ NEXT LEVEL", {
      fontFamily: "Courier New, monospace",
      fontSize: "20px",
      color: "#00FFFF",
      backgroundColor: "#222222",
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setDepth(101).setInteractive()

    nextButton.on('pointerover', () => {
      nextButton.setColor("#FFFF00")
    })

    nextButton.on('pointerout', () => {
      nextButton.setColor("#00FFFF")
    })

    if (data.onNextLevel) {
      nextButton.on('pointerdown', () => {
        data.onNextLevel()
      })
    }

    // Track elements for cleanup
    this.levelCompleteElements = [overlay, completeText, statsText, nextButton]
  }

  /**
   * Show game complete screen
   */
  showGameComplete() {
    console.log("🎊 UIManager: Showing game complete screen")

    const width = this.scene.cameras.main.width
    const height = this.scene.cameras.main.height

    // Dim background
    const overlay = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0.8)
      .setOrigin(0)
      .setDepth(100)

    const completeText = this.scene.add.text(width / 2, height / 2, "GAME COMPLETE!\n\nThanks for playing!", {
      fontFamily: "Courier New, monospace",
      fontSize: "24px",
      color: "#00FF00",
      align: "center"
    }).setOrigin(0.5).setDepth(102)

    // TODO: Show resume data / portfolio

    this.levelCompleteElements = [overlay, completeText]
  }

  /**
   * Update - check for keyboard input on level complete screen
   */
  update() {
    if (!this.isLevelCompleteActive) return

    // Check for spacebar to proceed to next level
    if (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      if (this.onNextLevelCallback) {
        this.isLevelCompleteActive = false
        this.onNextLevelCallback()
        this.onNextLevelCallback = null
      }
    }
  }

  /**
   * Show a temporary message
   * @param {string} text - Message to display
   * @param {number} duration - Duration in ms (default 2000)
   * @param {Object} options - Text style options
   */
  showMessage(text, duration = 2000, options = {}) {
    const width = this.scene.cameras.main.width
    const height = this.scene.cameras.main.height

    const defaultOptions = {
      fontFamily: "Courier New, monospace",
      fontSize: "18px",
      color: "#FFFFFF",
      backgroundColor: "#000000",
      padding: { x: 20, y: 10 }
    }

    const messageText = this.scene.add.text(
      width / 2,
      height / 2,
      text,
      { ...defaultOptions, ...options }
    ).setOrigin(0.5).setDepth(150)

    // Fade out and destroy
    this.scene.tweens.add({
      targets: messageText,
      alpha: 0,
      duration: duration * 0.3,
      delay: duration * 0.7,
      onComplete: () => messageText.destroy()
    })

    return messageText
  }

  /**
   * Clean up all UI elements
   */
  destroy() {
    if (this.healthText) this.healthText.destroy()
    if (this.collectiblesText) this.collectiblesText.destroy()
    if (this.sessionTotalText) this.sessionTotalText.destroy()
    if (this.seedText) this.seedText.destroy()

    if (this.collectionLegend) {
      this.collectionLegend.destroy()
      this.collectionLegend = null
    }

    this.levelCompleteElements.forEach(element => {
      if (element) element.destroy()
    })
    this.levelCompleteElements = []

    // Clean up level complete state
    this.isLevelCompleteActive = false
    this.onNextLevelCallback = null
  }
}
