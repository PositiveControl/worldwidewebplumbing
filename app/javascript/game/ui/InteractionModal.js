/**
 * InteractionModal
 *
 * Modal dialog for object interactions with accept/decline options.
 *
 * Features:
 * - Display item name, description, and colored icon
 * - Accept/Decline buttons (Space to accept, ESC to decline)
 * - Callback support for user choice
 *
 * TODO: Future enhancements
 * - Forced bug acceptance (no decline option)
 * - Portal interactions (teleport to new areas)
 * - Multi-choice interactions (more than 2 options)
 * - Item requirements/prerequisites
 * - State-based interactions (changes based on game progress)
 */

import * as Phaser from "phaser"

export class InteractionModal {
  constructor(scene) {
    this.scene = scene
    this.elements = []
    this.isActive = false
    this.config = null
    this.spaceKey = null
    this.escKey = null
  }

  /**
   * Show interaction modal
   * @param {Object} config - { name, art, color, description, onAccept, onDecline }
   */
  show(config = {}) {
    if (this.isActive) {
      console.warn("Modal already active")
      return
    }

    this.isActive = true
    this.config = config
    console.log(`💬 InteractionModal: Showing for ${config.name}`)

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
    const overlay = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0.85)
      .setOrigin(0)
      .setDepth(200)
      .setInteractive()

    // Modal background (larger if we have interaction data)
    const hasInteraction = config.interaction && config.interaction.text
    const modalWidth = Math.min(500, width - 40)
    const modalHeight = hasInteraction ? 350 : 250
    const modalBg = this.scene.add.rectangle(
      centerX, centerY,
      modalWidth, modalHeight,
      0x222222
    ).setDepth(201)

    // Modal border
    const modalBorder = this.scene.add.rectangle(
      centerX, centerY,
      modalWidth + 4, modalHeight + 4,
      0x00FFFF
    ).setDepth(200).setFillStyle()
    modalBorder.setStrokeStyle(2, 0x00FFFF)

    // Item name (title)
    const titleText = this.scene.add.text(
      centerX, centerY - 90,
      config.name || "Unknown Item",
      {
        fontFamily: "Courier New, monospace",
        fontSize: "20px",
        color: config.color || "#FFFFFF",
        fontStyle: "bold"
      }
    ).setOrigin(0.5).setDepth(202)

    // Item art/icon
    const artText = this.scene.add.text(
      centerX, centerY - 40,
      config.art || "?",
      {
        fontFamily: "Courier New, monospace",
        fontSize: "16px",
        color: config.color || "#FFFFFF",
        align: "center"
      }
    ).setOrigin(0.5).setDepth(202)

    // Description
    const description = config.description || "Collect this item?"
    const descText = this.scene.add.text(
      centerX, centerY + 20,
      description,
      {
        fontFamily: "Courier New, monospace",
        fontSize: "14px",
        color: "#CCCCCC",
        align: "center",
        wordWrap: { width: modalWidth - 40 }
      }
    ).setOrigin(0.5).setDepth(202)

    // Interaction text (if available from template)
    let interactionText = null
    let codeExample = null
    if (config.interaction) {
      if (config.interaction.text) {
        interactionText = this.scene.add.text(
          centerX, centerY + 70,
          config.interaction.text,
          {
            fontFamily: "Courier New, monospace",
            fontSize: "12px",
            color: "#AAAAAA",
            align: "center",
            wordWrap: { width: modalWidth - 60 }
          }
        ).setOrigin(0.5).setDepth(202)
      }

      if (config.interaction.code_example) {
        codeExample = this.scene.add.text(
          centerX, centerY + 130,
          config.interaction.code_example,
          {
            fontFamily: "Courier New, monospace",
            fontSize: "11px",
            color: "#00FF00",
            backgroundColor: "#001100",
            padding: { x: 10, y: 5 },
            align: "left"
          }
        ).setOrigin(0.5).setDepth(202)
      }
    }

    // Accept button (position depends on whether we have interaction content)
    const buttonY = hasInteraction ? centerY + 180 : centerY + 80
    const acceptBtn = this.scene.add.text(
      centerX - 60, buttonY,
      "[ Learn ]",
      {
        fontFamily: "Courier New, monospace",
        fontSize: "16px",
        color: "#00FF00",
        backgroundColor: "#003300",
        padding: { x: 15, y: 8 }
      }
    ).setOrigin(0.5).setDepth(202)
    .setInteractive({ useHandCursor: true })
    .on("pointerover", () => acceptBtn.setColor("#FFFF00"))
    .on("pointerout", () => acceptBtn.setColor("#00FF00"))
    .on("pointerdown", () => {
      this.acceptAction()
    })

    // Decline button
    const declineBtn = this.scene.add.text(
      centerX + 60, buttonY,
      "[ DECLINE ]",
      {
        fontFamily: "Courier New, monospace",
        fontSize: "16px",
        color: "#FF0000",
        backgroundColor: "#330000",
        padding: { x: 15, y: 8 }
      }
    ).setOrigin(0.5).setDepth(202)
    .setInteractive({ useHandCursor: true })
    .on("pointerover", () => declineBtn.setColor("#FF8888"))
    .on("pointerout", () => declineBtn.setColor("#FF0000"))
    .on("pointerdown", () => {
      this.declineAction()
    })

    // Store elements for cleanup
    this.elements = [
      overlay,
      modalBorder,
      modalBg,
      titleText,
      artText,
      descText,
      acceptBtn,
      declineBtn
    ]

    // Add optional elements if they exist
    if (interactionText) this.elements.push(interactionText)
    if (codeExample) this.elements.push(codeExample)

    console.log("✓ Interaction modal shown")
  }

  /**
   * Update - check for keyboard input
   */
  update() {
    if (!this.isActive) return

    // Check for spacebar (accept)
    if (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.acceptAction()
    }

    // Check for ESC (decline)
    if (this.escKey && Phaser.Input.Keyboard.JustDown(this.escKey)) {
      this.declineAction()
    }
  }

  /**
   * Handle accept action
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
   * Handle decline action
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

    console.log("💬 InteractionModal: Hiding")

    this.elements.forEach(element => {
      if (element) element.destroy()
    })
    this.elements = []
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
