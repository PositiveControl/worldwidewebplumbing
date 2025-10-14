import * as Phaser from "phaser"
import { SoundManager } from "game/utils/SoundManager"
import { SeededRandom } from "game/utils/SeededRandom"
import { CombatEntityHelper } from "game/utils/CombatEntityHelper"
import { PlatformGenerator } from "game/generators/PlatformGenerator"
import { CollectibleManager } from "game/managers/CollectibleManager"
import { EnemyManager } from "game/managers/EnemyManager"
import { LevelFlowManager } from "game/managers/LevelFlowManager"
import { WorldLayoutManager } from "game/managers/WorldLayoutManager"
import { PlayerController } from "game/entities/PlayerController"
import { UIManager } from "game/ui/UIManager"
import { InputController } from "game/input/InputController"
import { TooltipManager } from "game/ui/TooltipManager"
import { InteractionModal } from "game/ui/InteractionModal"
import { ContinueModal } from "game/ui/ContinueModal"
import { LevelTransitionManager } from "game/ui/LevelTransitionManager"
import { SkillInventoryManager } from "game/managers/SkillInventoryManager"
import { CombatManager } from "game/managers/CombatManager"
import { BossManager } from "game/managers/BossManager"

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

    // Only show intro if level data loaded successfully
    if (this.levelData && this.levelData.id) {
      this.transitionManager = new LevelTransitionManager(this)
      this.transitionManager.showLevelIntro(this.levelData, () => {
        console.log("✓ Level intro complete")
      })
    }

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
      startY: this.cameras.main.height - 150,
      onDeath: () => this.handlePlayerDeath()
    })
    this.playerController.create()
    this.playerController.setupCollisions(this.ground, this.platforms)
    this.player = this.playerController.getSprite()

    // UI
    this.uiManager = new UIManager(this)
    this.uiManager.create({
      levelSeed: this.levelSeed,
      totalCollectibles: this.levelData.config?.collectibles?.types?.length || 0,
      maxHealth: this.playerController.getMaxHealth(),
      collectibleDefinitions: this.levelData.config?.collectibles?.definitions || []
    })

    // Interaction UI
    this.tooltipManager = new TooltipManager(this)
    this.interactionModal = new InteractionModal(this)
    this.continueModal = new ContinueModal(this)

    // Level Flow
    this.levelFlowManager = new LevelFlowManager(
      this,
      this.player,
      this.soundManager,
      this.uiManager
    )

    // Skill Inventory (Combat System)
    this.skillInventoryManager = new SkillInventoryManager()

    // Combat Manager (Projectiles & Damage)
    this.combatManager = new CombatManager(
      this,
      this.player,
      this.skillInventoryManager,
      this.soundManager,
      null, // enemyManager (set later after enemies created)
      this.playerController // playerController for facing direction
    )
    this.combatManager.setup()

    // Boss Manager
    this.bossManager = new BossManager(
      this,
      this.ground,
      this.platforms,
      this.soundManager,
      this.playerController
    )

    // Input
    this.inputController = new InputController(this)
    this.inputController.setup()
    this.setupTouchControls()
    this.setupInteractionKey()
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
   * Setup interaction key (space bar)
   */
  setupInteractionKey() {
    this.interactionKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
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
   * Uses WorldLayoutManager for connectivity-based generation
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

    // Create WorldLayoutManager for connectivity-based generation
    this.worldLayoutManager = new WorldLayoutManager(this, this.rng, {
      width,
      height,
      groundY
      // debugMode is now controlled by DebugConfig.platforms
    })

    // Generate platforms using connectivity-based system
    // (initialization happens in PlatformGenerator)
    const platformGenerator = new PlatformGenerator(this, this.rng, {
      width,
      height,
      groundY
    })

    // Pass platform template config if available, AND layout manager
    const platformConfig = this.levelData.config?.platforms
    const { platformGroup, positions } = platformGenerator.generate(platformConfig, this.worldLayoutManager)
    this.platforms = platformGroup
    this.platformPositions = positions

    // Make pathfinder validator accessible for debugging
    window.pathfinderValidator = this.worldLayoutManager.getValidator()
    window.worldLayoutManager = this.worldLayoutManager
    window.levelScene = this

    // Load test runner for sequential placer
    if (!window.runSequentialPlacerTests) {
      import('game/utils/SequentialPlatformPlacer.test').then(module => {
        window.runSequentialPlacerTests = module.runTests
        console.log('🔧 Debug access: window.pathfinderValidator, window.worldLayoutManager, window.levelScene')
        console.log('🧪 Run tests: window.runSequentialPlacerTests()')
        console.log('🔧 Check platforms: window.worldLayoutManager.getPlatforms()')
      })
    } else {
      console.log('🔧 Debug access: window.pathfinderValidator, window.worldLayoutManager, window.levelScene')
      console.log('🧪 Run tests: window.runSequentialPlacerTests()')
      console.log('🔧 Check platforms: window.worldLayoutManager.getPlatforms()')
    }

    // Optional: Draw debug overlay
    if (this.worldLayoutManager.config.debugMode) {
      this.worldLayoutManager.drawDebugOverlay()
    }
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

    // Pass full collectible definitions from template, AND layout manager
    const definitions = this.levelData.config?.collectibles?.definitions || []
    this.collectibleManager.createFromDefinitions(definitions, this.worldLayoutManager)
    this.collectibleManager.setupCollision(this.player)

    // Register collection callback
    this.collectibleManager.onCollect((data) => {
      this.updateCollectiblesUI()

      // Add skill to inventory when collected
      if (this.skillInventoryManager && data.name) {
        const added = this.skillInventoryManager.addSkill(data.name)
        if (added) {
          console.log(`🎒 Added skill "${data.name}" to inventory (${this.skillInventoryManager.getSkillCount()}/10)`)

          // Update skill bar UI
          if (this.uiManager) {
            this.uiManager.updateSkillInventoryBar(this.skillInventoryManager)
          }
        }
      }

      // Don't spawn door here - door spawns after defeating boss/enemies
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

    // Pass full enemy definitions from template, AND layout manager
    const definitions = this.levelData.config?.enemies?.definitions || []
    console.log(`🔍 Level ${this.levelId} enemy definitions:`, definitions)
    console.log(`🔍 Enemy count: ${definitions.length}`)
    this.enemyManager.createFromDefinitions(definitions, this.worldLayoutManager)

    // Setup collision with player
    this.enemyManager.setupCollision(this.player, (player, enemy) => {
      if (!this.playerController.getIsInvulnerable()) {
        this.enemyManager.handleCollision(player, enemy, () => {
          this.playerController.takeDamage()
          this.updateHealthUI()
        })
      }
    })

    // Setup projectile collision with enemies (combat system)
    if (this.combatManager) {
      this.combatManager.setEnemyManager(this.enemyManager)
      this.combatManager.setupEnemyCollision(this.enemyManager.enemiesGroup)
    }

    // Setup boss spawn callback when all enemies defeated
    this.enemyManager.onAllEnemiesDefeated(() => {
      console.log("🎊 All enemies defeated! Spawning boss...")
      this.spawnBoss()
    })
  }

  /**
   * Spawn boss (called when all enemies defeated)
   */
  spawnBoss() {
    const bossConfig = this.levelData.config?.boss
    console.log(`🔍 Boss config:`, bossConfig)
    if (!bossConfig || !bossConfig.enabled) {
      console.log("ℹ️ No boss configured, spawning exit door...")
      console.log(`🔍 Collectibles: ${this.collectibleManager.collectedCount}/${this.collectibleManager.totalCount}`)
      // No boss - proceed to level complete
      this.levelFlowManager.spawnExitDoor(
        this.collectibleManager.collectedCount,
        this.collectibleManager.totalCount
      )
      console.log("✅ Exit door spawned!")
      return
    }

    // Spawn the boss
    this.bossManager.spawnBoss(bossConfig)

    // Setup boss-player collision (same pattern as enemies)
    this.bossManager.setupPlayerCollision(() => {
      this.playerController.takeDamage()
      this.updateHealthUI()
    })

    // Setup projectile collision with boss using shared helper
    const bossSprite = this.bossManager.getBossSprite()
    if (this.combatManager && bossSprite) {
      CombatEntityHelper.setupProjectileCollision(
        this,
        this.combatManager.projectilesGroup,
        bossSprite,
        (skillName, projectile) => {
          this.bossManager.takeDamage(skillName)
          // Destroy projectile on hit
          if (projectile) {
            projectile.destroy()
          }
        }
      )
    }

    // Setup boss defeated callback
    this.bossManager.onBossDefeated(() => {
      console.log("🎉 Boss defeated! Level complete!")
      // Spawn exit door
      this.levelFlowManager.spawnExitDoor(
        this.collectibleManager.collectedCount,
        this.collectibleManager.totalCount
      )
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
  // DEATH / CONTINUE
  // ============================================================================

  /**
   * Handle player death - show continue modal
   */
  handlePlayerDeath() {
    console.log("💀 LevelScene: Player died, showing continue modal")

    // Hide tooltips
    if (this.tooltipManager) {
      this.tooltipManager.hide()
    }

    // Show continue modal
    if (this.continueModal) {
      this.continueModal.show({
        onAccept: () => this.restartLevel(),
        onDecline: () => this.returnToMenu()
      })
    }
  }

  /**
   * Restart current level (continue after death)
   */
  restartLevel() {
    console.log("♻️ LevelScene: Restarting level")

    // Respawn player
    if (this.playerController) {
      this.playerController.respawn()
    }

    // Update UI
    if (this.uiManager) {
      this.updateHealthUI()
    }
  }

  /**
   * Return to main menu (give up)
   */
  returnToMenu() {
    console.log("🏠 LevelScene: Returning to menu")
    this.scene.start("MenuScene")
  }

  // ============================================================================
  // GAME LOOP
  // ============================================================================

  /**
   * Update game state each frame
   */
  update(time, delta) {
    if (!this.player || !this.player.body || !this.inputController?.isReady()) return

    // Update UI for keyboard input (level complete screen)
    if (this.uiManager) {
      this.uiManager.update()
    }

    // Update modals for keyboard input
    if (this.interactionModal) {
      this.interactionModal.update()
    }
    if (this.continueModal) {
      this.continueModal.update()
    }

    // Don't allow movement if level is complete, modal is active, or transitioning
    if (this.levelFlowManager.getIsComplete() ||
        this.interactionModal?.getIsActive() ||
        this.continueModal?.getIsActive() ||
        this.transitionManager?.getIsTransitioning()) {
      this.playerController.stopMovement()
      return
    }

    // Update collectible proximity detection and tooltips
    if (this.collectibleManager) {
      this.collectibleManager.update(this.player)
    }

    // Check for interaction key press (space)
    if (Phaser.Input.Keyboard.JustDown(this.interactionKey)) {
      if (this.collectibleManager) {
        this.collectibleManager.tryInteract()
      }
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

    // Update combat system (projectiles, boomerang behavior)
    if (this.combatManager) {
      this.combatManager.update(delta)
    }

    // Update boss (movement, animation, phases)
    if (this.bossManager) {
      this.bossManager.update(delta)
    }
  }

  /**
   * Cleanup when scene shuts down
   */
  shutdown() {
    console.log("🧹 LevelScene: Cleaning up...")

    // Destroy UI manager
    if (this.uiManager) {
      this.uiManager.destroy()
      this.uiManager = null
    }

    // Destroy interaction UI
    if (this.tooltipManager) {
      this.tooltipManager.destroy()
      this.tooltipManager = null
    }

    if (this.interactionModal) {
      this.interactionModal.destroy()
      this.interactionModal = null
    }

    if (this.continueModal) {
      this.continueModal.destroy()
      this.continueModal = null
    }

    if (this.transitionManager) {
      this.transitionManager.destroy()
      this.transitionManager = null
    }

    // Destroy combat manager
    if (this.combatManager) {
      this.combatManager.destroy()
      this.combatManager = null
    }

    // Destroy boss manager
    if (this.bossManager) {
      this.bossManager.destroy()
      this.bossManager = null
    }

    // Clear references
    this.playerController = null
    this.collectibleManager = null
    this.enemyManager = null
    this.levelFlowManager = null
    this.inputController = null
    this.skillInventoryManager = null
  }
}
