import * as Phaser from "phaser"

/**
 * SavesScene - Display and load previous game saves
 *
 * Shows list of all previous saves for the current visitor,
 * with date/time, level, seed, and stats.
 */
export class SavesScene extends Phaser.Scene {
  constructor() {
    super({ key: "SavesScene" })
  }

  async create() {
    console.log("💾 SavesScene: Loading previous saves...")

    const width = this.cameras.main.width
    const height = this.cameras.main.height
    const centerX = width / 2

    // Background
    this.add.rectangle(0, 0, width, height, 0x000000).setOrigin(0)

    // Title
    this.add.text(centerX, 30, "PREVIOUS SAVES", {
      fontFamily: "Courier New, monospace",
      fontSize: "24px",
      color: "#00FFFF",
      fontStyle: "bold"
    }).setOrigin(0.5)

    // Loading text
    const loadingText = this.add.text(centerX, height / 2, "Loading saves...", {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#888888"
    }).setOrigin(0.5)

    // Fetch saves from API
    try {
      const saves = await this.fetchSaves()
      loadingText.destroy()

      if (saves.length === 0) {
        this.showNoSaves(centerX, height)
      } else {
        this.displaySaves(saves, width, height)
      }
    } catch (error) {
      console.error("Failed to load saves:", error)
      loadingText.setText("Failed to load saves")
      loadingText.setColor("#FF0000")
    }

    // Back button (always visible)
    this.createBackButton(centerX, height)
  }

  async fetchSaves() {
    const response = await fetch('/api/analytics/saves', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin'
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch saves: ${response.status}`)
    }

    const data = await response.json()
    console.log(`✓ Loaded ${data.saves.length} saves`)
    return data.saves
  }

  displaySaves(saves, width, height) {
    const startY = 80
    const itemHeight = 60
    const maxVisible = Math.floor((height - 180) / itemHeight)

    // Container for scrollable content (future enhancement)
    const visibleSaves = saves.slice(0, maxVisible)

    visibleSaves.forEach((save, index) => {
      this.createSaveItem(save, index, width, startY, itemHeight)
    })

    if (saves.length > maxVisible) {
      this.add.text(width / 2, startY + (maxVisible * itemHeight) + 10,
        `Showing ${maxVisible} of ${saves.length} saves`, {
        fontFamily: "Courier New, monospace",
        fontSize: "12px",
        color: "#666666"
      }).setOrigin(0.5)
    }
  }

  createSaveItem(save, index, width, startY, itemHeight) {
    const centerX = width / 2
    const y = startY + (index * itemHeight)

    // Format date/time
    const date = new Date(save.started_at)
    const dateStr = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })

    // Save info text
    const levelInfo = `Level ${save.level || '?'}`
    const seedInfo = save.seed ? ` | Seed: ${save.seed}` : ''
    const totalInfo = save.total_collectibles !== undefined ? ` | Total: ${save.total_collectibles}` : ''
    const statsInfo = save.levels_completed ? ` | Progress: ${save.levels_completed} levels` : ''

    const infoText = `${dateStr} ${timeStr} | ${levelInfo}${seedInfo}${totalInfo}${statsInfo}`

    // Create clickable save item
    const saveText = this.add.text(centerX, y, infoText, {
      fontFamily: "Courier New, monospace",
      fontSize: "14px",
      color: "#00FF00",
      backgroundColor: "#002200",
      padding: { x: 15, y: 8 }
    }).setOrigin(0.5)
    .setInteractive({ useHandCursor: true })
    .on("pointerover", () => {
      saveText.setColor("#FFFF00")
    })
    .on("pointerout", () => {
      saveText.setColor("#00FF00")
    })
    .on("pointerdown", () => {
      this.loadSave(save)
    })
  }

  showNoSaves(centerX, height) {
    this.add.text(centerX, height / 2, "No previous saves found", {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#888888"
    }).setOrigin(0.5)
  }

  createBackButton(centerX, height) {
    const backButton = this.add.text(centerX, height - 50, "[ BACK TO MENU ]", {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#888888",
      padding: { x: 15, y: 8 }
    }).setOrigin(0.5)
    .setInteractive({ useHandCursor: true })
    .on("pointerover", () => {
      backButton.setColor("#FFFFFF")
    })
    .on("pointerout", () => {
      backButton.setColor("#888888")
    })
    .on("pointerdown", () => {
      this.scene.start("MenuScene")
    })
  }

  loadSave(save) {
    console.log(`💾 Loading save from ${save.started_at}:`, save)

    // Start level with saved data
    this.scene.start("LevelScene", {
      levelId: save.level,
      seed: save.seed
    })
  }
}
