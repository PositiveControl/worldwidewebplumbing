import * as Phaser from "phaser"
import { BootScene } from "game/scenes/BootScene"
import { MenuScene } from "game/scenes/MenuScene"
import { SavesScene } from "game/scenes/SavesScene"
import { LevelScene } from "game/scenes/LevelScene"
import { DebugConfig } from "game/config/debug_config"

export function gameConfig(parentElementId) {
  console.log("⚙️ Creating game config for parent:", parentElementId)

  // Mobile-first responsive sizing
  const width = window.innerWidth
  const height = window.innerHeight

  // Calculate game dimensions (mobile-first)
  let gameWidth = Math.min(width, 800)
  let gameHeight = Math.min(height, 600)

  // Adjust for mobile portrait
  if (width < 768 && height > width) {
    gameWidth = width
    gameHeight = Math.min(height * 0.7, 600)
  }

  console.log(`📐 Game dimensions: ${gameWidth}x${gameHeight}`)

  return {
    type: Phaser.AUTO,
    width: gameWidth,
    height: gameHeight,
    parent: parentElementId,
    backgroundColor: "#000000",

    // Physics configuration
    physics: {
      default: "arcade",
      arcade: {
        gravity: { y: 800 },
        debug: DebugConfig.physics // Controlled by central debug config
      }
    },

    // Scenes
    scene: [BootScene, MenuScene, SavesScene, LevelScene],

    // Scale configuration for responsive design
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: gameWidth,
      height: gameHeight
    },

    // Rendering
    render: {
      pixelArt: false, // ASCII art doesn't need pixel art mode
      antialias: true
    },

    // Input
    input: {
      activePointers: 1 // Touch support
    }
  }
}
