/**
 * TooltipManager
 *
 * Manages proximity-based tooltips for interactive objects.
 *
 * Features:
 * - Show tooltip when player is within proximity range
 * - Dismissible tooltips
 * - Position above object
 * - Auto-hide when out of range
 */

import * as Phaser from "phaser"

export class TooltipManager {
  constructor(scene) {
    this.scene = scene
    this.tooltip = null
    this.isVisible = false
    this.isDismissed = false
    this.currentObject = null
  }

  /**
   * Check proximity and show/hide tooltip
   * @param {Object} player - Player sprite
   * @param {Object} object - Interactive object with { x, y, name }
   * @param {number} range - Proximity range in pixels (default: 80)
   */
  update(player, object, range = 80) {
    if (!player || !object) return

    const distance = Phaser.Math.Distance.Between(
      player.x, player.y,
      object.x, object.y
    )

    // Object changed - reset dismissed state
    if (this.currentObject !== object) {
      this.isDismissed = false
      this.currentObject = object
    }

    // Show tooltip if in range and not dismissed
    if (distance <= range && !this.isDismissed) {
      if (!this.isVisible) {
        this.show(object)
      } else {
        // Update position if already visible
        this.updatePosition(object)
      }
    } else if (distance > range) {
      // Out of range - hide and reset dismissed state
      if (this.isVisible) {
        this.hide()
      }
      if (distance > range * 1.5) {
        // Reset dismissed state when far away
        this.isDismissed = false
      }
    }
  }

  /**
   * Show tooltip above object
   * @param {Object} object - Interactive object
   */
  show(object) {
    if (this.isVisible) return

    this.isVisible = true
    console.log(`💭 Tooltip: Showing for ${object.name || 'object'}`)

    const text = `Press SPACE to interact`
    const x = object.x
    const y = object.y - 60

    // Tooltip background
    const tooltipBg = this.scene.add.rectangle(
      x, y,
      text.length * 7 + 20, 30,
      0x000000, 0.8
    ).setOrigin(0.5).setDepth(150)

    // Tooltip border
    const tooltipBorder = this.scene.add.rectangle(
      x, y,
      text.length * 7 + 20, 30
    ).setOrigin(0.5).setDepth(149)
    tooltipBorder.setStrokeStyle(1, 0xFFFFFF)
    tooltipBorder.setFillStyle()

    // Tooltip text
    const tooltipText = this.scene.add.text(x, y, text, {
      fontFamily: "Courier New, monospace",
      fontSize: "12px",
      color: "#FFFFFF"
    }).setOrigin(0.5).setDepth(151)

    // Dismiss button (small X)
    const dismissBtn = this.scene.add.text(
      x + (text.length * 7 / 2) + 5, y - 12,
      "×",
      {
        fontFamily: "Courier New, monospace",
        fontSize: "14px",
        color: "#888888"
      }
    ).setOrigin(0.5).setDepth(152)
    .setInteractive({ useHandCursor: true })
    .on("pointerover", () => dismissBtn.setColor("#FFFFFF"))
    .on("pointerout", () => dismissBtn.setColor("#888888"))
    .on("pointerdown", () => {
      this.dismiss()
    })

    this.tooltip = {
      bg: tooltipBg,
      border: tooltipBorder,
      text: tooltipText,
      dismiss: dismissBtn,
      object: object
    }
  }

  /**
   * Update tooltip position
   * @param {Object} object - Interactive object
   */
  updatePosition(object) {
    if (!this.tooltip) return

    const x = object.x
    const y = object.y - 60

    this.tooltip.bg.setPosition(x, y)
    this.tooltip.border.setPosition(x, y)
    this.tooltip.text.setPosition(x, y)
    this.tooltip.dismiss.setPosition(
      x + (this.tooltip.text.text.length * 7 / 2) + 5,
      y - 12
    )
  }

  /**
   * Hide tooltip
   */
  hide() {
    if (!this.isVisible || !this.tooltip) return

    console.log("💭 Tooltip: Hiding")

    this.tooltip.bg.destroy()
    this.tooltip.border.destroy()
    this.tooltip.text.destroy()
    this.tooltip.dismiss.destroy()

    this.tooltip = null
    this.isVisible = false
  }

  /**
   * Dismiss tooltip (won't show again for this object until out of range)
   */
  dismiss() {
    console.log("💭 Tooltip: Dismissed")
    this.isDismissed = true
    this.hide()
  }

  /**
   * Check if tooltip is currently visible
   */
  getIsVisible() {
    return this.isVisible
  }

  /**
   * Cleanup
   */
  destroy() {
    this.hide()
    this.currentObject = null
    this.isDismissed = false
  }
}
