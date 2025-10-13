/**
 * ContinueModal
 *
 * Modal shown when player dies with countdown and continue/decline options.
 *
 * Features:
 * - Countdown from 10 to 1
 * - Accept button (restart level)
 * - Decline button (return to menu)
 * - Auto-decline when countdown reaches 0
 */

import * as Phaser from "phaser"

export class ContinueModal {
  constructor(scene) {
    this.scene = scene
    this.elements = []
    this.isActive = false
    this.countdownTimer = null
    this.countdownText = null
    this.currentCount = 10
    this.soundManager = null
    this.config = null
    this.spaceKey = null
    this.escKey = null
  }

  /**
   * Show continue modal with countdown
   * @param {Object} config - { onAccept, onDecline }
   */
  show(config = {}) {
    if (this.isActive) {
      console.warn("Continue modal already active")
      return
    }

    this.isActive = true
    this.currentCount = 10
    this.config = config
    this.soundManager = this.scene.registry.get('soundManager')
    console.log("💀 ContinueModal: Showing death screen")

    // Get or create keyboard keys (don't replace existing)
    if (!this.spaceKey) {
      this.spaceKey = this.scene.input.keyboard.addKey('SPACE', false)
    }
    if (!this.escKey) {
      this.escKey = this.scene.input.keyboard.addKey('ESC', false)
    }

    const width = this.scene.cameras.main.width
    const height = this.scene.cameras.main.height
    const centerX = width / 2
    const centerY = height / 2

    // Dim background
    const overlay = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0.9)
      .setOrigin(0)
      .setDepth(300)
      .setInteractive()

    // Modal background
    const modalWidth = Math.min(400, width - 40)
    const modalHeight = 280
    const modalBg = this.scene.add.rectangle(
      centerX, centerY,
      modalWidth, modalHeight,
      0x330000
    ).setDepth(301)

    // Modal border
    const modalBorder = this.scene.add.rectangle(
      centerX, centerY,
      modalWidth + 4, modalHeight + 4,
      0xFF0000
    ).setDepth(300).setFillStyle()
    modalBorder.setStrokeStyle(2, 0xFF0000)

    // Death message
    const titleText = this.scene.add.text(
      centerX, centerY - 90,
      "YOU DIED",
      {
        fontFamily: "Courier New, monospace",
        fontSize: "32px",
        color: "#FF0000",
        fontStyle: "bold"
      }
    ).setOrigin(0.5).setDepth(302)

    // Countdown label
    const labelText = this.scene.add.text(
      centerX, centerY - 30,
      "Continue in:",
      {
        fontFamily: "Courier New, monospace",
        fontSize: "16px",
        color: "#CCCCCC"
      }
    ).setOrigin(0.5).setDepth(302)

    // Countdown number
    this.countdownText = this.scene.add.text(
      centerX, centerY + 10,
      this.currentCount.toString(),
      {
        fontFamily: "Courier New, monospace",
        fontSize: "48px",
        color: "#FFFF00",
        fontStyle: "bold"
      }
    ).setOrigin(0.5).setDepth(302)

    // Accept button
    const acceptBtn = this.scene.add.text(
      centerX - 80, centerY + 90,
      "[ CONTINUE ]",
      {
        fontFamily: "Courier New, monospace",
        fontSize: "16px",
        color: "#00FF00",
        backgroundColor: "#003300",
        padding: { x: 15, y: 8 }
      }
    ).setOrigin(0.5).setDepth(302)
    .setInteractive({ useHandCursor: true })
    .on("pointerover", () => acceptBtn.setColor("#FFFF00"))
    .on("pointerout", () => acceptBtn.setColor("#00FF00"))
    .on("pointerdown", () => {
      this.acceptAction()
    })

    // Decline button
    const declineBtn = this.scene.add.text(
      centerX + 80, centerY + 90,
      "[ GIVE UP ]",
      {
        fontFamily: "Courier New, monospace",
        fontSize: "16px",
        color: "#888888",
        backgroundColor: "#222222",
        padding: { x: 15, y: 8 }
      }
    ).setOrigin(0.5).setDepth(302)
    .setInteractive({ useHandCursor: true })
    .on("pointerover", () => declineBtn.setColor("#FFFFFF"))
    .on("pointerout", () => declineBtn.setColor("#888888"))
    .on("pointerdown", () => {
      this.declineAction()
    })

    // Store elements for cleanup
    this.elements = [
      overlay,
      modalBorder,
      modalBg,
      titleText,
      labelText,
      this.countdownText,
      acceptBtn,
      declineBtn
    ]

    // Start countdown timer
    this.countdownTimer = this.scene.time.addEvent({
      delay: 1000,
      callback: () => {
        this.currentCount--

        if (this.countdownText) {
          this.countdownText.setText(this.currentCount.toString())

          // Flash red when low
          if (this.currentCount <= 3) {
            this.countdownText.setColor("#FF0000")
          }
        }

        // Play beep on even numbers only (alternating pattern)
        if (this.soundManager && this.currentCount % 2 === 0) {
          this.soundManager.playCountdownBeep()
        }

        // Time's up - auto-decline
        if (this.currentCount <= 0) {
          console.log("⏰ Continue timer expired")
          this.declineAction()
        }
      },
      repeat: 9 // Repeat 9 times (10 down to 1)
    })

    console.log("✓ Continue modal shown with countdown")
  }

  /**
   * Update - check for keyboard input
   */
  update() {
    if (!this.isActive) return

    // Check for spacebar (accept/continue)
    if (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.acceptAction()
    }

    // Check for ESC (decline/give up)
    if (this.escKey && Phaser.Input.Keyboard.JustDown(this.escKey)) {
      this.declineAction()
    }
  }

  /**
   * Handle accept action (continue)
   */
  acceptAction() {
    // Store callback before hiding (hide() clears config)
    const callback = this.config?.onAccept
    this.hide()
    if (callback) {
      callback()
    }
  }

  /**
   * Handle decline action (give up)
   */
  declineAction() {
    // Store callback before hiding (hide() clears config)
    const callback = this.config?.onDecline
    this.hide()
    if (callback) {
      callback()
    }
  }

  /**
   * Hide and destroy modal
   */
  hide() {
    if (!this.isActive) return

    console.log("💀 ContinueModal: Hiding")

    // Stop countdown timer
    if (this.countdownTimer) {
      this.countdownTimer.remove()
      this.countdownTimer = null
    }

    // Destroy elements
    this.elements.forEach(element => {
      if (element) element.destroy()
    })
    this.elements = []
    this.countdownText = null
    this.config = null
    this.isActive = false
  }

  /**
   * Check if modal is currently active
   */
  getIsActive() {
    return this.isActive
  }

  /**
   * Cleanup
   */
  destroy() {
    this.hide()
  }
}
