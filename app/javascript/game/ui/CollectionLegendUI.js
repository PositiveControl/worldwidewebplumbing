/**
 * CollectionLegendUI
 *
 * Displays session-wide collection progress for all collectible types.
 *
 * Features:
 * - Shows all collectible types with checkmarks
 * - Collected items: colored text with ✓
 * - Uncollected items: grey text
 * - Updates in real-time during gameplay
 */

export class CollectionLegendUI {
  constructor(scene) {
    this.scene = scene

    // UI element references
    this.container = null
    this.itemTexts = {}

    // All collectible types (should match CollectibleManager.collectibleArt)
    this.collectibleTypes = [
      { name: "Ruby", color: "#FF0066" },
      { name: "JavaScript", color: "#F7DF1E" },
      { name: "Git", color: "#F05032" },
      { name: "Rails", color: "#CC0000" },
      { name: "Testing", color: "#00FF00" },
      { name: "PostgreSQL", color: "#336791" },
      { name: "React", color: "#61DAFB" }
    ]
  }

  /**
   * Create the collection legend UI
   */
  create() {
    console.log("📋 CollectionLegendUI: Creating legend")

    const startX = 15
    const startY = 80
    const lineHeight = 20

    // Title
    this.scene.add.text(startX, startY - 30, "COLLECTION", {
      fontFamily: "Courier New, monospace",
      fontSize: "14px",
      color: "#AAAAAA",
      fontStyle: "bold"
    })

    // Get collected items from registry
    const collectedItems = this.scene.registry.get('collectedItemTypes') || []

    // Create text for each collectible type
    this.collectibleTypes.forEach((item, index) => {
      const y = startY + (index * lineHeight)
      const isCollected = collectedItems.includes(item.name)

      const checkmark = isCollected ? "✓" : " "
      const color = isCollected ? item.color : "#444444"
      const text = `${checkmark} ${item.name}`

      const textObj = this.scene.add.text(startX, y, text, {
        fontFamily: "Courier New, monospace",
        fontSize: "12px",
        color: color
      })

      this.itemTexts[item.name] = textObj
    })

    console.log("✓ Collection legend created")
  }

  /**
   * Update legend when an item is collected
   * @param {string} itemName - Name of collected item
   * @param {string} itemColor - Color of the item
   */
  markCollected(itemName, itemColor) {
    const textObj = this.itemTexts[itemName]
    if (!textObj) return

    // Update text with checkmark and color
    textObj.setText(`✓ ${itemName}`)
    textObj.setColor(itemColor)

    console.log(`📋 Legend updated: ${itemName} collected`)
  }

  /**
   * Destroy all UI elements
   */
  destroy() {
    Object.values(this.itemTexts).forEach(text => {
      if (text) text.destroy()
    })
    this.itemTexts = {}
  }
}
