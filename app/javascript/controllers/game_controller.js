import { Controller } from "@hotwired/stimulus"
import * as Phaser from "phaser"
import { gameConfig } from "game/config/game_config"

// Connects to data-controller="game"
export default class extends Controller {
  static targets = ["container"]

  static values = {
    sessionId: Number
  }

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
      // Create analytics session first
      console.log("📊 Creating analytics session...")
      const session = await this.createSession()
      this.sessionIdValue = session.session_id
      console.log("✓ Session created:", session.session_id)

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

  async createSession() {
    const deviceType = this.detectDeviceType()

    const response = await fetch("/api/analytics/sessions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        device_info: {
          type: deviceType,
          screen_size: `${window.innerWidth}x${window.innerHeight}`,
          touch_enabled: "ontouchstart" in window
        }
      })
    })

    if (!response.ok) {
      throw new Error("Failed to create session")
    }

    return await response.json()
  }

  detectDeviceType() {
    const width = window.innerWidth
    if (width < 768) return "mobile"
    if (width < 1024) return "tablet"
    return "desktop"
  }
}
