import * as Phaser from "phaser"
import { SoundManager } from "game/utils/SoundManager"
import { SeededRandom } from "game/utils/SeededRandom"
import { PlatformGenerator } from "game/generators/PlatformGenerator"
import { CollectibleManager } from "game/managers/CollectibleManager"
import { EnemyManager } from "game/managers/EnemyManager"
import { LevelFlowManager } from "game/managers/LevelFlowManager"
import { PlayerController } from "game/entities/PlayerController"
import { UIManager } from "game/ui/UIManager"
import { InputController } from "game/input/InputController"

/**
 * LevelScene - Main game level orchestrator
 *
 * Coordinates all game managers and controllers to run the level.
 * Responsibilities:
 * - Initialize and coordinate all managers/controllers
 * - Load level data from API
 * - Create game world (ground, platforms)
 * - Manage game loop (update)
 */
export class LevelScene extends Phaser.Scene {
  constructor() {
    super({ key: "LevelScene" })
  }

  /**
   * Initialize scene with level ID and seed
   */
  init(data) {
    this.levelId = data.levelId || 1
    this.levelSeed = data.seed || Math.floor(Math.random() * 1000000)
    this.rng = new SeededRandom(this.levelSeed)
    this.levelStartTime = Date.now()
    this.levelDeaths = 0
    console.log(`🎲 Level ${this.levelId} seed: ${this.levelSeed}`)
  }

  /**
   * Create scene - main initialization entry point
   */
  async create() {
    console.log(`🎮 LevelScene: Loading level ${this.levelId}`)

    this.initializeSoundManager()
    await this.loadLevelData()
    this.createLevel()
    this.initializeManagers()
    this.createCollectibles()
    this.createEnemies()
    this.trackLevelStart()
  }

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  /**
   * Initialize sound manager singleton
   */
  initializeSoundManager() {
    if (!this.registry.get("soundManager")) {
      this.registry.set("soundManager", new SoundManager())
    }
    this.soundManager = this.registry.get("soundManager")
  }

  /**
   * Initialize all managers and controllers
   */
  initializeManagers() {
    // Player
    this.playerController = new PlayerController(this, this.soundManager, {
      startY: this.cameras.main.height - 150
    })
    this.playerController.create()
    this.playerController.setupCollisions(this.ground, this.platforms)
    this.player = this.playerController.getSprite()

    // UI
    this.uiManager = new UIManager(this)
    this.uiManager.create({
      levelSeed: this.levelSeed,
      totalCollectibles: this.levelData.config?.collectibles?.length || 0,
      maxHealth: this.playerController.getMaxHealth()
    })

    // Level Flow
    this.levelFlowManager = new LevelFlowManager(
      this,
      this.player,
      this.soundManager,
      this.uiManager
    )

    // Input
    this.inputController = new InputController(this)
    this.inputController.setup()
    this.setupTouchControls()
  }

  /**
   * Setup touch/mobile jump controls
   */
  setupTouchControls() {
    this.inputController.onTouchJump((pointer) => {
      if (this.player.body.touching.down) {
        this.player.body.setVelocityY(this.playerController.config.jumpPower)
        this.soundManager.playJump()
      }
    })
  }

  /**
   * Load level data from API
   */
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

  /**
   * Track level start analytics event
   */
  trackLevelStart() {
    const analyticsManager = this.registry.get('analyticsManager')
    if (analyticsManager && analyticsManager.isReady()) {
      analyticsManager.trackEvent('level_started', this.levelId, {
        seed: this.levelSeed,
        timestamp: this.levelStartTime
      })
    }
  }

  // ============================================================================
  // WORLD CREATION
  // ============================================================================

  /**
   * Create level world (background, ground, platforms)
   */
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

  // ============================================================================
  // ENTITY CREATION
  // ============================================================================

  /**
   * Create and setup collectibles
   */
  createCollectibles() {
    this.collectibleManager = new CollectibleManager(
      this,
      this.platformPositions,
      this.rng,
      this.soundManager
    )

    const collectibles = this.levelData.config?.collectibles || []
    this.collectibleManager.create(collectibles)
    this.collectibleManager.setupCollision(this.player)

    // Register collection callback
    this.collectibleManager.onCollect((data) => {
      this.updateCollectiblesUI()

      if (data.isComplete) {
        this.levelFlowManager.spawnExitDoor(
          this.collectibleManager.collectedCount,
          this.collectibleManager.totalCount
        )
      }
    })
  }

  /**
   * Create and setup enemies
   */
  createEnemies() {
    this.enemyManager = new EnemyManager(
      this,
      this.ground,
      this.platforms,
      this.soundManager
    )

    const enemies = this.levelData.config?.enemies || []
    this.enemyManager.create(enemies)

    // Setup collision with player
    this.enemyManager.setupCollision(this.player, (player, enemy) => {
      if (!this.playerController.getIsInvulnerable()) {
        this.enemyManager.handleCollision(player, enemy, () => {
          this.playerController.takeDamage()
          this.updateHealthUI()
        })
      }
    })
  }

  // ============================================================================
  // UI UPDATES
  // ============================================================================

  /**
   * Update collectibles counter UI
   */
  updateCollectiblesUI() {
    this.uiManager.updateCollectibles(
      this.collectibleManager.collectedCount,
      this.collectibleManager.totalCount
    )
  }

  /**
   * Update health display UI
   */
  updateHealthUI() {
    this.uiManager.updateHealth(
      this.playerController.getHealth(),
      this.playerController.getMaxHealth()
    )
  }

  // ============================================================================
  // GAME LOOP
  // ============================================================================

  /**
   * Update game state each frame
   */
  update(time, delta) {
    if (!this.player || !this.player.body || !this.inputController?.isReady()) return

    // Don't allow movement if level is complete
    if (this.levelFlowManager.getIsComplete()) {
      this.playerController.stopMovement()
      return
    }

    // Get input state from InputController
    const input = this.inputController.getMovementInput()

    // Handle player movement and animation through PlayerController
    const isMoving = this.playerController.handleMovement(input)
    this.playerController.updateAnimation(isMoving, delta)

    // Update enemies (AI and animation)
    if (this.enemyManager) {
      this.enemyManager.update(delta)
    }
  }
}
