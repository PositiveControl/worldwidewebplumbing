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

    // Collectible types will be set from level data
    this.collectibleTypes = []
  }

  /**
   * Create the collection legend UI
   * @param {Array} collectibleDefinitions - Collectible definitions from level template
   */
  create(collectibleDefinitions = []) {
    console.log("📋 CollectionLegendUI: Creating legend")

    // Convert definitions to legend format
    this.collectibleTypes = collectibleDefinitions.map(def => ({
      name: def.name,
      color: this.getRarityColor(def.rarity),
      icon: def.icon
    }))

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
      const icon = item.icon || "💎"
      const text = `${checkmark} ${icon} ${item.name}`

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
