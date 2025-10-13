import { Controller } from "@hotwired/stimulus"
import * as Phaser from "phaser"
import { gameConfig } from "game/config/game_config"

// Connects to data-controller="game"
export default class extends Controller {
  static targets = ["container"]

  connect() {
    console.log("🎮 Game controller connected")
    console.log("Container target:", this.containerTarget)
    this.initializeGame()
  }

  disconnect() {
    console.log("👋 Game controller disconnected")
    if (this.game) {
      this.game.destroy(true)
    }
  }

  async initializeGame() {
    console.log("🎲 Initializing game...")

    try {
      // Session creation now handled by AnalyticsManager in BootScene
      // Initialize Phaser with our config
      console.log("🎮 Creating Phaser game instance...")
      const config = gameConfig(this.containerTarget.id)
      this.game = new Phaser.Game(config)

      console.log("✨ Phaser game initialized!")
    } catch (error) {
      console.error("❌ Failed to initialize game:", error)
      console.error("Error stack:", error.stack)
    }
  }
}
