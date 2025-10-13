import * as Phaser from "phaser"

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: "MenuScene" })
  }

  create() {
    console.log("📋 MenuScene: Creating menu...")

    const width = this.cameras.main.width
    const height = this.cameras.main.height
    const centerX = width / 2
    const centerY = height / 2

    // Title
    this.add.text(centerX, centerY - 100, "PIPELINE PLUMBER", {
      fontFamily: "Courier New, monospace",
      fontSize: "32px",
      color: "#00FFFF",
      fontStyle: "bold"
    }).setOrigin(0.5)

    // Subtitle
    this.add.text(centerX, centerY - 50, "Fix bugs, connect systems, one pipe at a time", {
      fontFamily: "Courier New, monospace",
      fontSize: "14px",
      color: "#AAAAAA"
    }).setOrigin(0.5)

    // ASCII art logo
    const logo = [
      "   ╔═══╗",
      "   ║ ≡ ║",
      "═══╩═══╩═══",
      "   PIPES  "
    ].join("\n")

    this.add.text(centerX, centerY + 20, logo, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#00FFFF",
      align: "center"
    }).setOrigin(0.5)

    // Check for save data
    const saveData = this.registry.get('saveData')
    const hasSaveData = saveData && saveData.level

    // Resume button (if save data exists)
    if (hasSaveData) {
      const resumeButton = this.add.text(centerX, centerY + 100, `[ RESUME - Level ${saveData.level} ]`, {
        fontFamily: "Courier New, monospace",
        fontSize: "20px",
        color: "#FFFF00",
        backgroundColor: "#333300",
        padding: { x: 20, y: 10 }
      }).setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerover", () => {
        resumeButton.setColor("#FFFFFF")
      })
      .on("pointerout", () => {
        resumeButton.setColor("#FFFF00")
      })
      .on("pointerdown", () => {
        this.resumeGame(saveData.level)
      })

      // New game button (below resume)
      const newGameButton = this.add.text(centerX, centerY + 150, "[ NEW GAME ]", {
        fontFamily: "Courier New, monospace",
        fontSize: "16px",
        color: "#888888",
        padding: { x: 20, y: 10 }
      }).setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerover", () => {
        newGameButton.setColor("#00FF00")
      })
      .on("pointerout", () => {
        newGameButton.setColor("#888888")
      })
      .on("pointerdown", () => {
        this.startGame()
      })
    } else {
      // Start button (no save data)
      const startButton = this.add.text(centerX, centerY + 120, "[ START GAME ]", {
        fontFamily: "Courier New, monospace",
        fontSize: "20px",
        color: "#00FF00",
        backgroundColor: "#003300",
        padding: { x: 20, y: 10 }
      }).setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerover", () => {
        startButton.setColor("#FFFF00")
      })
      .on("pointerout", () => {
        startButton.setColor("#00FF00")
      })
      .on("pointerdown", () => {
        this.startGame()
      })
    }

    // View Saves button (if saves exist)
    if (hasSaveData) {
      const savesButton = this.add.text(centerX, centerY + 200, "[ VIEW ALL SAVES ]", {
        fontFamily: "Courier New, monospace",
        fontSize: "14px",
        color: "#00FFFF",
        padding: { x: 15, y: 8 }
      }).setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerover", () => {
        savesButton.setColor("#FFFFFF")
      })
      .on("pointerout", () => {
        savesButton.setColor("#00FFFF")
      })
      .on("pointerdown", () => {
        this.viewSaves()
      })
    }

    // Recruiter shortcut (small, at bottom)
    const shortcutButton = this.add.text(centerX, height - 40, "[skip to end]", {
      fontFamily: "Courier New, monospace",
      fontSize: "12px",
      color: "#666666"
    }).setOrigin(0.5)
    .setInteractive({ useHandCursor: true })
    .on("pointerover", () => {
      shortcutButton.setColor("#FFAA00")
    })
    .on("pointerout", () => {
      shortcutButton.setColor("#666666")
    })
    .on("pointerdown", () => {
      this.useShortcut()
    })

    // Instructions
    const isMobile = this.sys.game.device.input.touch
    const controls = isMobile
      ? "Touch to jump • Swipe to move"
      : "Arrow keys or WASD to move • Space to jump"

    this.add.text(centerX, height - 80, controls, {
      fontFamily: "Courier New, monospace",
      fontSize: "12px",
      color: "#888888"
    }).setOrigin(0.5)
  }

  startGame() {
    console.log("🎮 Starting new game from Level 1")
    // Clear save data on new game
    this.registry.remove('saveData')
    // Reset session total collectibles to 0
    this.registry.set('sessionTotalCollectibles', 0)
    // Reset collected item types
    this.registry.set('collectedItemTypes', [])
    this.scene.start("LevelScene", { levelId: 1 })
  }

  resumeGame(levelId) {
    const saveData = this.registry.get('saveData')
    const seed = saveData?.seed

    console.log(`🎮 Resuming game from Level ${levelId}${seed ? ` with seed ${seed}` : ''}`)

    this.scene.start("LevelScene", {
      levelId: levelId,
      seed: seed
    })
  }

  viewSaves() {
    console.log("💾 Opening saves screen...")
    this.scene.start("SavesScene")
  }

  useShortcut() {
    console.log("😏 Recruiter took the shortcut!")
    // Track shortcut usage
    this.trackEvent("shortcut_used")

    // Show shame message then skip to resume
    this.showShameMessage()
  }

  showShameMessage() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    const centerX = width / 2
    const centerY = height / 2

    // Dim background
    const overlay = this.add.rectangle(0, 0, width, height, 0x000000, 0.8)
      .setOrigin(0)

    // Shame message
    const message = [
      "╔═══════════════════════════════════════╗",
      "║                                       ║",
      "║    🤔 You took the shortcut...        ║",
      "║                                       ║",
      "║  You skipped 147 bugs and 23 deploys ║",
      "║                                       ║",
      "║      Missing out on the fun, eh?      ║",
      "║                                       ║",
      "╚═══════════════════════════════════════╝"
    ].join("\n")

    this.add.text(centerX, centerY - 50, message, {
      fontFamily: "Courier New, monospace",
      fontSize: "14px",
      color: "#FFAA00",
      align: "center"
    }).setOrigin(0.5)

    // OK button
    const okButton = this.add.text(centerX, centerY + 100, "[ View Resume Anyway ]", {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#FFFFFF",
      backgroundColor: "#444444",
      padding: { x: 15, y: 8 }
    }).setOrigin(0.5)
    .setInteractive({ useHandCursor: true })
    .on("pointerdown", () => {
      // In real implementation, redirect to resume page
      window.location.href = "/api/resume/experience"
    })
  }

  async trackEvent(eventType) {
    // Track analytics event
    try {
      await fetch("/api/analytics/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: this.registry.get("sessionId"),
          event_type: eventType,
          occurred_at: new Date().toISOString(),
          metadata: {}
        })
      })
    } catch (error) {
      console.error("Failed to track event:", error)
    }
  }
}
