import * as Phaser from "phaser"
import { SoundManager } from "game/utils/SoundManager"
import { SeededRandom } from "game/utils/SeededRandom"
import { PlatformGenerator } from "game/generators/PlatformGenerator"
import { CollectibleManager } from "game/managers/CollectibleManager"
import { EnemyManager } from "game/managers/EnemyManager"
import { PlayerController } from "game/entities/PlayerController"

export class LevelScene extends Phaser.Scene {
  constructor() {
    super({ key: "LevelScene" })
  }

  init(data) {
    this.levelId = data.levelId || 1
    // Use provided seed or generate new one
    this.levelSeed = data.seed || Math.floor(Math.random() * 1000000)
    this.rng = new SeededRandom(this.levelSeed)
    console.log(`🎲 Level ${this.levelId} seed: ${this.levelSeed}`)
  }

  async create() {
    console.log(`🎮 LevelScene: Loading level ${this.levelId}`)

    // Initialize tracking
    this.exitDoor = null
    this.levelComplete = false

    // Initialize sound manager
    if (!this.registry.get("soundManager")) {
      this.registry.set("soundManager", new SoundManager())
    }
    this.soundManager = this.registry.get("soundManager")

    // Load level data from API
    await this.loadLevelData()

    // Create level
    this.createLevel()
    this.createPlayer()
    this.createCollectibles()
    this.createEnemies()
    this.createUI()
    this.setupControls()
  }

  async loadLevelData() {
    try {
      const response = await fetch(`/api/game/levels/${this.levelId}`)
      this.levelData = await response.json()
      console.log("✓ Level data loaded:", this.levelData)
    } catch (error) {
      console.error("Failed to load level:", error)
      this.levelData = { title: "Error", description: "Failed to load level" }
    }
  }

  createLevel() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Background
    this.add.rectangle(0, 0, width, height, 0x000000).setOrigin(0)

    // Level title
    this.add.text(20, 20, this.levelData.title, {
      fontFamily: "Courier New, monospace",
      fontSize: "18px",
      color: "#00FFFF"
    })

    // Simple platform (ground)
    const groundY = height - 50
    const groundText = "█".repeat(Math.floor(width / 12))

    this.ground = this.add.text(0, groundY, groundText, {
      fontFamily: "Courier New, monospace",
      fontSize: "20px",
      color: "#666666"
    })

    // Enable physics on ground
    this.physics.add.existing(this.ground, true) // true = static body

    // Generate platforms using PlatformGenerator
    const platformGenerator = new PlatformGenerator(this, this.rng, {
      width,
      height,
      groundY
    })

    const { platformGroup, positions } = platformGenerator.generate()
    this.platforms = platformGroup
    this.platformPositions = positions
  }

  createPlayer() {
    // Initialize PlayerController
    this.playerController = new PlayerController(this, this.soundManager, {
      startY: this.cameras.main.height - 150
    })

    // Create player sprite
    this.playerController.create()

    // Setup collisions with world objects
    this.playerController.setupCollisions(this.ground, this.platforms)

    // Keep reference to sprite for backward compatibility
    this.player = this.playerController.getSprite()
  }

  createCollectibles() {
    // Initialize CollectibleManager
    this.collectibleManager = new CollectibleManager(
      this,
      this.platformPositions,
      this.rng,
      this.soundManager
    )

    // Create collectibles
    const collectibles = this.levelData.config?.collectibles || []
    this.collectibleManager.create(collectibles)

    // Setup collision with player
    this.collectibleManager.setupCollision(this.player)

    // Register collection callback
    this.collectibleManager.onCollect((data) => {
      this.updateCollectiblesUI()

      // Spawn exit door when all collectibles collected
      if (data.isComplete) {
        this.spawnExitDoor()
      }
    })
  }

  updateCollectiblesUI() {
    const collected = this.collectibleManager.collectedCount
    const total = this.collectibleManager.totalCount
    this.collectiblesText.setText(`Items: ${collected}/${total}`)
  }

  spawnExitDoor() {
    console.log("🚪 Spawning exit door!")

    // Play door sound
    this.soundManager.playDoorOpen()

    const width = this.cameras.main.width
    const groundY = this.cameras.main.height - 50

    // Exit door ASCII art
    const doorArt = "╔═══╗\n║>>>║\n╚═══╝"

    // Position at the right side of the level
    const doorX = width - 100
    const doorY = groundY - 80

    this.exitDoor = this.add.text(doorX, doorY, doorArt, {
      fontFamily: "Courier New, monospace",
      fontSize: "20px",
      color: "#00FF00",
      align: "center",
      backgroundColor: "#000000"
    }).setOrigin(0.5)

    this.exitDoor.setDepth(15)

    // Add physics
    this.physics.add.existing(this.exitDoor)
    this.exitDoor.body.setAllowGravity(false)
    this.exitDoor.body.setImmovable(true)
    // Tighter hitbox for door
    this.exitDoor.body.setSize(40, 45)
    this.exitDoor.body.setOffset(10, 5)

    // Add overlap detection with player
    this.physics.add.overlap(
      this.player,
      this.exitDoor,
      this.enterExitDoor,
      null,
      this
    )

    // Add glowing effect with tweens
    this.tweens.add({
      targets: this.exitDoor,
      alpha: { from: 1, to: 0.5 },
      duration: 500,
      yoyo: true,
      repeat: -1
    })

    // Show message
    const message = this.add.text(width / 2, 100, "Exit Door Opened!", {
      fontFamily: "Courier New, monospace",
      fontSize: "24px",
      color: "#00FF00"
    }).setOrigin(0.5)

    // Fade out message after 2 seconds
    this.time.delayedCall(2000, () => {
      this.tweens.add({
        targets: message,
        alpha: 0,
        duration: 500,
        onComplete: () => message.destroy()
      })
    })
  }

  enterExitDoor(player, door) {
    if (this.levelComplete) return

    console.log("🎉 Level complete!")
    this.levelComplete = true

    // Play level complete sound
    this.soundManager.playLevelComplete()

    // Disable player controls
    player.body.setVelocity(0, 0)

    // Show level complete screen
    this.showLevelComplete()
  }

  showLevelComplete() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Dim background
    const overlay = this.add.rectangle(0, 0, width, height, 0x000000, 0.8)
      .setOrigin(0)
      .setDepth(100)

    // Level complete text
    const completeText = this.add.text(width / 2, height / 2 - 50, "LEVEL COMPLETE!", {
      fontFamily: "Courier New, monospace",
      fontSize: "32px",
      color: "#00FF00"
    }).setOrigin(0.5).setDepth(101)

    // Stats
    const statsText = this.add.text(width / 2, height / 2 + 20,
      `Items Collected: ${this.collectedCount}/${this.levelData.config?.collectibles?.length || 0}`, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#FFFF00"
    }).setOrigin(0.5).setDepth(101)

    // Next level button
    const nextButton = this.add.text(width / 2, height / 2 + 80, "▶ NEXT LEVEL", {
      fontFamily: "Courier New, monospace",
      fontSize: "20px",
      color: "#00FFFF",
      backgroundColor: "#222222",
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setDepth(101).setInteractive()

    nextButton.on('pointerover', () => {
      nextButton.setColor("#FFFF00")
    })

    nextButton.on('pointerout', () => {
      nextButton.setColor("#00FFFF")
    })

    nextButton.on('pointerdown', () => {
      this.loadNextLevel()
    })
  }

  loadNextLevel() {
    const nextLevelId = this.levelId + 1

    // Check if next level exists (we have 5 levels total)
    if (nextLevelId <= 5) {
      console.log(`Loading level ${nextLevelId}...`)
      // Generate new seed for next level
      this.scene.restart({ levelId: nextLevelId })
    } else {
      // Game complete!
      console.log("🎊 Game complete!")
      this.showGameComplete()
    }
  }

  showGameComplete() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    this.add.text(width / 2, height / 2, "GAME COMPLETE!\n\nThanks for playing!", {
      fontFamily: "Courier New, monospace",
      fontSize: "24px",
      color: "#00FF00",
      align: "center"
    }).setOrigin(0.5).setDepth(102)

    // TODO: Show resume data / portfolio
  }

  createEnemies() {
    // Initialize EnemyManager
    this.enemyManager = new EnemyManager(
      this,
      this.ground,
      this.platforms,
      this.soundManager
    )

    // Create enemies
    const enemies = this.levelData.config?.enemies || []
    this.enemyManager.create(enemies)

    // Setup collision with player
    this.enemyManager.setupCollision(this.player, (player, enemy) => {
      if (!this.playerController.getIsInvulnerable()) {
        this.enemyManager.handleCollision(player, enemy, () => {
          // Take damage through PlayerController
          this.playerController.takeDamage()
          this.updateHealthUI()
        })
      }
    })
  }

  updateHealthUI() {
    const health = this.playerController.getHealth()
    const maxHealth = this.playerController.getMaxHealth()
    const hearts = "♥ ".repeat(health)
    const empty = "♡ ".repeat(maxHealth - health)
    this.healthText.setText(hearts + empty)
  }

  createUI() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Health/Lives
    this.healthText = this.add.text(width - 100, 20, "♥ ♥ ♥", {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#FF0000"
    })

    // Collectibles counter
    const total = this.levelData.config?.collectibles?.length || 0
    this.collectiblesText = this.add.text(width - 100, 50, `Items: 0/${total}`, {
      fontFamily: "Courier New, monospace",
      fontSize: "14px",
      color: "#FFFF00"
    })

    // Display seed (for debugging/sharing)
    this.seedText = this.add.text(10, height - 30, `Seed: ${this.levelSeed}`, {
      fontFamily: "Courier New, monospace",
      fontSize: "12px",
      color: "#666666"
    }).setDepth(200)
  }

  setupControls() {
    // Keyboard controls
    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd = {
      up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S)
    }
    this.spaceBar = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

    // Seed replay shortcut (R key)
    this.rKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R)
    this.rKey.on('down', () => {
      const seedInput = prompt(`Enter seed to replay (current: ${this.levelSeed}):`)
      if (seedInput !== null && seedInput.trim() !== '') {
        const newSeed = parseInt(seedInput.trim())
        if (!isNaN(newSeed)) {
          console.log(`🔄 Restarting level with seed: ${newSeed}`)
          this.scene.restart({ levelId: this.levelId, seed: newSeed })
        } else {
          console.warn('Invalid seed - must be a number')
        }
      }
    })

    // Touch/mobile controls
    this.input.on("pointerdown", (pointer) => {
      // Tap to jump
      if (this.player.body.touching.down) {
        this.player.body.setVelocityY(-400)
        this.soundManager.playJump()
      }
    })

    console.log("✓ Controls setup")
  }

  update(time, delta) {
    if (!this.player || !this.player.body || !this.cursors) return

    // Don't allow movement if level is complete
    if (this.levelComplete) {
      this.playerController.stopMovement()
      return
    }

    // Gather input state
    const input = {
      left: this.cursors.left.isDown || this.wasd.left.isDown,
      right: this.cursors.right.isDown || this.wasd.right.isDown,
      jump: this.cursors.up.isDown || this.wasd.up.isDown || this.spaceBar.isDown
    }

    // Handle player movement and animation through PlayerController
    const isMoving = this.playerController.handleMovement(input)
    this.playerController.updateAnimation(isMoving, delta)

    // Update enemies (AI and animation)
    if (this.enemyManager) {
      this.enemyManager.update(delta)
    }
  }
}
