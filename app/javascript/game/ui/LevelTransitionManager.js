/**
 * LevelTransitionManager
 *
 * Handles smooth visual transitions between levels.
 *
 * Features:
 * - Fade in/out effects
 * - Slide transitions
 * - Level intro screens with metadata
 * - Career milestone displays
 * - Theme-based color shifts
 */

import * as Phaser from "phaser"

export class LevelTransitionManager {
  constructor(scene) {
    this.scene = scene
    this.isTransitioning = false
    this.elements = []
  }

  /**
   * Show level intro with metadata
   * @param {Object} levelData - Level data including metadata
   * @param {Function} onComplete - Callback when intro is done
   */
  showLevelIntro(levelData, onComplete) {
    if (this.isTransitioning) return

    this.isTransitioning = true
    console.log(`🎬 Showing level intro for Level ${levelData.order}`)

    const width = this.scene.cameras.main.width
    const height = this.scene.cameras.main.height
    const centerX = width / 2
    const centerY = height / 2

    // Black overlay for fade in
    const overlay = this.scene.add.rectangle(0, 0, width, height, 0x000000, 1)
      .setOrigin(0)
      .setDepth(500)

    // Zone theme color
    const themeColor = levelData.config?.theme?.color || "#00FFFF"

    // Level number and title
    const levelText = this.scene.add.text(
      centerX, centerY - 80,
      `LEVEL ${levelData.order}`,
      {
        fontFamily: "Courier New, monospace",
        fontSize: "32px",
        color: themeColor,
        fontStyle: "bold"
      }
    ).setOrigin(0.5).setDepth(501).setAlpha(0)

    const titleText = this.scene.add.text(
      centerX, centerY - 20,
      levelData.title,
      {
        fontFamily: "Courier New, monospace",
        fontSize: "20px",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5).setDepth(501).setAlpha(0)

    // Difficulty and zone
    const difficultyStars = "★".repeat(levelData.difficulty) + "☆".repeat(5 - levelData.difficulty)
    const metaText = this.scene.add.text(
      centerX, centerY + 30,
      `${difficultyStars}\n${levelData.zone.toUpperCase()} ZONE`,
      {
        fontFamily: "Courier New, monospace",
        fontSize: "14px",
        color: "#AAAAAA",
        align: "center"
      }
    ).setOrigin(0.5).setDepth(501).setAlpha(0)

    // Estimated duration
    const durationText = this.scene.add.text(
      centerX, centerY + 90,
      `Est. Time: ${levelData.metadata?.estimated_duration || "Unknown"}`,
      {
        fontFamily: "Courier New, monospace",
        fontSize: "12px",
        color: "#666666"
      }
    ).setOrigin(0.5).setDepth(501).setAlpha(0)

    this.elements = [overlay, levelText, titleText, metaText, durationText]

    // Animation sequence
    this.scene.tweens.add({
      targets: [levelText, titleText, metaText, durationText],
      alpha: 1,
      duration: 500,
      delay: 300,
      ease: 'Power2'
    })

    this.scene.tweens.add({
      targets: overlay,
      alpha: 0,
      duration: 600,
      delay: 2000,
      ease: 'Power2',
      onComplete: () => {
        this.hideIntro(onComplete)
      }
    })
  }

  /**
   * Hide intro elements
   */
  hideIntro(onComplete) {
    this.scene.tweens.add({
      targets: this.elements,
      alpha: 0,
      duration: 400,
      ease: 'Power2',
      onComplete: () => {
        this.elements.forEach(el => el.destroy())
        this.elements = []
        this.isTransitioning = false
        if (onComplete) onComplete()
      }
    })
  }

  /**
   * Show career milestone screen (between major level groups)
   * @param {Object} milestoneData - Career milestone info
   * @param {Function} onComplete - Callback when done
   */
  showMilestone(milestoneData, onComplete) {
    console.log(`🏆 Showing milestone: ${milestoneData.title}`)

    const width = this.scene.cameras.main.width
    const height = this.scene.cameras.main.height
    const centerX = width / 2
    const centerY = height / 2

    // Dark overlay
    const overlay = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0.95)
      .setOrigin(0)
      .setDepth(500)
      .setAlpha(0)

    // Milestone content
    const titleText = this.scene.add.text(
      centerX, centerY - 60,
      "NEW MILESTONE UNLOCKED",
      {
        fontFamily: "Courier New, monospace",
        fontSize: "18px",
        color: "#FFD700",
        fontStyle: "bold"
      }
    ).setOrigin(0.5).setDepth(501).setAlpha(0)

    const milestoneText = this.scene.add.text(
      centerX, centerY,
      milestoneData.title,
      {
        fontFamily: "Courier New, monospace",
        fontSize: "24px",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5).setDepth(501).setAlpha(0)

    const companyText = this.scene.add.text(
      centerX, centerY + 40,
      milestoneData.company,
      {
        fontFamily: "Courier New, monospace",
        fontSize: "16px",
        color: "#00FFFF"
      }
    ).setOrigin(0.5).setDepth(501).setAlpha(0)

    this.elements = [overlay, titleText, milestoneText, companyText]

    // Fade in
    this.scene.tweens.add({
      targets: this.elements,
      alpha: 1,
      duration: 600,
      ease: 'Power2'
    })

    // Hold for 3 seconds then fade out
    this.scene.time.delayedCall(3000, () => {
      this.scene.tweens.add({
        targets: this.elements,
        alpha: 0,
        duration: 600,
        ease: 'Power2',
        onComplete: () => {
          this.elements.forEach(el => el.destroy())
          this.elements = []
          if (onComplete) onComplete()
        }
      })
    })
  }

  /**
   * Quick fade transition (for restarts)
   * @param {Function} onComplete - Callback at middle of fade
   */
  quickFade(onComplete) {
    const width = this.scene.cameras.main.width
    const height = this.scene.cameras.main.height

    const overlay = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0)
      .setOrigin(0)
      .setDepth(500)

    // Fade to black
    this.scene.tweens.add({
      targets: overlay,
      alpha: 1,
      duration: 300,
      ease: 'Power2',
      onComplete: () => {
        if (onComplete) onComplete()

        // Fade back in
        this.scene.tweens.add({
          targets: overlay,
          alpha: 0,
          duration: 300,
          ease: 'Power2',
          onComplete: () => overlay.destroy()
        })
      }
    })
  }

  /**
   * Check if currently transitioning
   */
  getIsTransitioning() {
    return this.isTransitioning
  }

  /**
   * Cleanup
   */
  destroy() {
    this.elements.forEach(el => {
      if (el) el.destroy()
    })
    this.elements = []
    this.isTransitioning = false
  }
}
