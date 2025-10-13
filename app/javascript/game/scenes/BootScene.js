import * as Phaser from "phaser"
import { AnalyticsManager } from "game/managers/AnalyticsManager"

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" })
  }

  preload() {
    console.log("⚙️ BootScene: Loading assets...")
    // No assets to load yet, but preload must exist
  }

  async create() {
    console.log("✓ BootScene: Assets loaded")

    // Show loading text while fetching config
    this.createLoadingText()

    // Initialize analytics session
    await this.initializeAnalytics()

    // Load game configuration from API
    this.loadGameConfig()
  }

  async initializeAnalytics() {
    try {
      this.analyticsManager = new AnalyticsManager(this)
      await this.analyticsManager.initialize()

      // Store game start time for total duration tracking
      this.registry.set('gameStartTime', Date.now())

      // Track game started event
      if (this.analyticsManager.isReady()) {
        this.analyticsManager.trackEvent('game_started', null, {
          timestamp: Date.now()
        })
      }
    } catch (error) {
      console.error('Analytics initialization failed:', error)
      // Continue without analytics - don't break the game
    }
  }

  async loadGameConfig() {
    try {
      console.log("📡 Fetching game config from /api/game/config...")
      const response = await fetch("/api/game/config")
      console.log("📡 Response status:", response.status, response.statusText)

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const config = await response.json()
      console.log("📦 Config data received:", config)

      // Store config in registry for access across scenes
      this.registry.set("gameConfig", config)

      console.log("✓ Game config loaded, starting MenuScene...")

      // Move to menu scene
      this.scene.start("MenuScene")
    } catch (error) {
      console.error("❌ Failed to load game config:", error)
      console.error("Error details:", error.message, error.stack)
      this.createErrorText()
    }
  }

  createLoadingText() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    this.add.text(width / 2, height / 2, "Loading...", {
      fontFamily: "Courier New, monospace",
      fontSize: "24px",
      color: "#00FF00"
    }).setOrigin(0.5)
  }

  createErrorText() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    this.add.text(width / 2, height / 2, "Failed to load game :(", {
      fontFamily: "Courier New, monospace",
      fontSize: "18px",
      color: "#FF0000"
    }).setOrigin(0.5)
  }
}
