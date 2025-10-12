import * as Phaser from "phaser"
import { SoundManager } from "game/utils/SoundManager"
import { SeededRandom } from "game/utils/SeededRandom"
import { PlatformGenerator } from "game/generators/PlatformGenerator"
import { CollectibleManager } from "game/managers/CollectibleManager"
import { EnemyManager } from "game/managers/EnemyManager"
import { LevelFlowManager } from "game/managers/LevelFlowManager"
import { PlayerController } from "game/entities/PlayerController"
import { UIManager } from "game/ui/UIManager"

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
    this.createUI()
    this.createLevelFlow()
    this.createCollectibles()
    this.createEnemies()
    this.setupControls()
  }

  createLevelFlow() {
    // Initialize LevelFlowManager
    this.levelFlowManager = new LevelFlowManager(
      this,
      this.player,
      this.soundManager,
      this.uiManager
    )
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
        this.levelFlowManager.spawnExitDoor(
          this.collectibleManager.collectedCount,
          this.collectibleManager.totalCount
        )
      }
    })
  }

  updateCollectiblesUI() {
    this.uiManager.updateCollectibles(
      this.collectibleManager.collectedCount,
      this.collectibleManager.totalCount
    )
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
    this.uiManager.updateHealth(
      this.playerController.getHealth(),
      this.playerController.getMaxHealth()
    )
  }

  createUI() {
    // Initialize UIManager
    this.uiManager = new UIManager(this)

    // Create UI elements
    this.uiManager.create({
      levelSeed: this.levelSeed,
      totalCollectibles: this.levelData.config?.collectibles?.length || 0,
      maxHealth: this.playerController.getMaxHealth()
    })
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
    if (this.levelFlowManager.getIsComplete()) {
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
