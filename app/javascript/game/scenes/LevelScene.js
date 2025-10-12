import * as Phaser from "phaser"
import { SoundManager } from "game/utils/SoundManager"
import { SeededRandom } from "game/utils/SeededRandom"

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
    this.collectedCount = 0
    this.collectiblesGroup = null
    this.enemiesGroup = null
    this.playerHealth = 3
    this.isInvulnerable = false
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

    // Create platforms with random count (2-7)
    this.platforms = this.physics.add.staticGroup()
    this.platformPositions = [] // Store for collectible placement

    const platformCount = this.rng.nextInt(2, 8) // 2-7 platforms
    const spacing = (width - 200) / (platformCount + 1) // Distribute across screen

    // Player can jump 100 units. Ground is at height-50, so player can reach height-150
    // groundY already declared above at line 74
    const maxJumpReach = groundY - 100 // y=450 for height=600
    const minPlatformY = maxJumpReach - 20 // y=430 (slightly higher for safety)
    const maxPlatformY = groundY - 30 // y=520 (at least 30 units above ground)

    const minHorizontalSpacing = 60
    const minVerticalSpacing = 40

    for (let i = 0; i < platformCount; i++) {
      // Variable platform size: 5-11 characters
      const platformLength = this.rng.nextInt(5, 12) // 5-11
      const platformArt = "═".repeat(platformLength)
      const platformWidth = platformLength * 10 // Approximate width per character

      let x, y, attempts = 0
      let validPosition = false

      // Try to find a valid position (max 10 attempts)
      while (!validPosition && attempts < 10) {
        // X position: evenly spaced across level with small random offset
        const baseX = 100 + spacing * (i + 1)
        x = baseX + this.rng.nextFloat(-20, 20)

        // Y position: random height within reachable range
        y = minPlatformY + this.rng.nextFloat(0, maxPlatformY - minPlatformY)

        // Check for overlaps with existing platforms
        validPosition = true
        for (const existing of this.platformPositions) {
          const xDist = Math.abs(x - existing.x)
          const yDist = Math.abs(y - existing.y)

          // Check if too close horizontally and vertically
          if (xDist < minHorizontalSpacing && yDist < minVerticalSpacing) {
            validPosition = false
            break
          }
        }

        attempts++
      }

      const platform = this.add.text(x, y, platformArt, {
        fontFamily: "Courier New, monospace",
        fontSize: "16px",
        color: "#888888"
      })
      this.platforms.add(platform)

      // Store position for collectible placement (include width for better placement)
      this.platformPositions.push({ x, y, width: platformWidth })
    }

    console.log(`✓ Created ${platformCount} platforms (all within jump reach)`)
  }

  createPlayer() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Player animation frames
    this.playerFrames = {
      idle: " _O_ \n /|\\ \n / \\ ",
      walk1: " _O_ \n /|\\ \n /> \\ ",
      walk2: " _O_ \n /|\\ \n / \\ ",
      walk3: " _O_ \n /|\\ \n / <\\",
      jump: "  O  \n /|\\ \n / \\ ",
      death: "  x  \n /|\\ \n / \\ "
    }

    this.player = this.add.text(100, height - 150, this.playerFrames.idle, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#00FF00"
    })

    // Enable physics
    this.physics.add.existing(this.player)
    this.player.body.setCollideWorldBounds(true)
    // Tighter hitbox - only the visible character area
    this.player.body.setSize(30, 45)
    this.player.body.setOffset(5, 5) // Center the hitbox on the character

    // Collide with ground and platforms
    this.physics.add.collider(this.player, this.ground)
    this.physics.add.collider(this.player, this.platforms)

    // Animation state
    this.playerAnimState = 'idle'
    this.walkFrameIndex = 0
    this.walkFrameTimer = 0

    console.log("✓ Player created")
  }

  createCollectibles() {
    console.log("🎨 createCollectibles called")
    console.log("📦 Level data:", this.levelData)
    console.log("⚙️ Level config:", this.levelData?.config)

    // ASCII art for collectibles
    const collectibleArt = {
      "Ruby": {
        art: " /\\ \n<  >\n \\/ ",
        color: "#FF0066"
      },
      "JavaScript": {
        art: "┌────┐\n│ JS │\n└────┘",
        color: "#F7DF1E"
      },
      "Git": {
        art: "  |  \n ─┼─ \n  |  ",
        color: "#F05032"
      },
      "Rails": {
        art: "╔═╗─╔\n╠╦╝╦║\n╚╩═╩╝",
        color: "#CC0000"
      },
      "Testing": {
        art: " ✓ \n[T]\n ✓ ",
        color: "#00FF00"
      },
      "PostgreSQL": {
        art: "╔═══╗\n║ ⚊ ║\n╚═══╝",
        color: "#336791"
      },
      "React": {
        art: "     \n< ⚛ >\n     ",
        color: "#61DAFB"
      }
    }

    // Get collectibles from level config
    const collectibles = this.levelData.config?.collectibles || []
    if (collectibles.length === 0) {
      console.log("⚠ No collectibles configured for this level")
      return
    }

    // Create physics group for collectibles
    this.collectiblesGroup = this.physics.add.group({
      allowGravity: false,
      immovable: true
    })

    // Position collectibles independently with varied placement strategies
    const width = this.cameras.main.width
    const groundY = this.cameras.main.height - 50

    collectibles.forEach((name, index) => {
      const collectibleData = collectibleArt[name]
      if (!collectibleData) {
        console.warn(`Unknown collectible: ${name}`)
        return
      }

      let x, y
      const placementType = this.rng.next()

      if (placementType < 0.3 || this.platformPositions.length === 0) {
        // 30% chance: Place on ground level (or always if no platforms)
        x = 100 + this.rng.nextFloat(0, width - 200)
        y = groundY - 60 - this.rng.nextFloat(0, 40) // 60-100 units above ground
        console.log(`💎 ${name} placed on GROUND at x=${x}, y=${y}`)

      } else if (placementType < 0.7) {
        // 40% chance: Place near a random platform
        const platform = this.rng.choice(this.platformPositions)

        // Above or below platform (within jump reach ~80 units)
        const aboveOrBelow = this.rng.nextBoolean() ? -1 : 1
        const verticalOffset = 40 + this.rng.nextFloat(0, 40) // 40-80 units away

        // Horizontal offset from platform
        const horizontalOffset = this.rng.nextFloat(-50, 50)

        x = platform.x + horizontalOffset
        y = platform.y + (aboveOrBelow * verticalOffset)
        console.log(`💎 ${name} placed ${aboveOrBelow > 0 ? 'BELOW' : 'ABOVE'} platform at x=${x}, y=${y}`)

      } else {
        // 30% chance: Place between two platforms (if we have 2+)
        if (this.platformPositions.length >= 2) {
          const idx1 = this.rng.nextInt(0, this.platformPositions.length)
          let idx2 = this.rng.nextInt(0, this.platformPositions.length)
          while (idx2 === idx1 && this.platformPositions.length > 1) {
            idx2 = this.rng.nextInt(0, this.platformPositions.length)
          }

          const platform1 = this.platformPositions[idx1]
          const platform2 = this.platformPositions[idx2]

          // Midpoint between platforms
          x = (platform1.x + platform2.x) / 2 + this.rng.nextFloat(-25, 25)
          y = (platform1.y + platform2.y) / 2 + this.rng.nextFloat(-30, 30)

          console.log(`💎 ${name} placed BETWEEN platforms at x=${x}, y=${y}`)
        } else {
          // Fallback to ground if not enough platforms
          x = 100 + this.rng.nextFloat(0, width - 200)
          y = groundY - 60 - this.rng.nextFloat(0, 40)
          console.log(`💎 ${name} placed on GROUND (fallback) at x=${x}, y=${y}`)
        }
      }

      // Ensure collectible stays within bounds
      x = Math.max(50, Math.min(width - 50, x))
      y = Math.max(50, Math.min(groundY - 30, y))

      const collectible = this.add.text(x, y, collectibleData.art, {
        fontFamily: "Courier New, monospace",
        fontSize: "16px",
        color: collectibleData.color,
        align: "center",
        backgroundColor: "#222222"
      }).setOrigin(0.5)

      // Set depth to ensure it's above other elements
      collectible.setDepth(10)

      // Add to physics group
      this.physics.add.existing(collectible)
      collectible.body.setAllowGravity(false) // Float in place
      collectible.body.setImmovable(true) // Don't move from collisions
      collectible.body.setVelocity(0, 0) // Ensure no movement
      // Tighter hitbox for collectibles
      collectible.body.setSize(30, 30)
      collectible.body.setOffset(5, 5)
      this.collectiblesGroup.add(collectible)

      // Store name for reference
      collectible.setData("name", name)

      // Add floating animation
      this.tweens.add({
        targets: collectible,
        y: collectible.y - 10,
        duration: 1000 + (index * 200), // Stagger animations
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      })

      // Add subtle scale pulse
      this.tweens.add({
        targets: collectible,
        scaleX: 1.1,
        scaleY: 1.1,
        duration: 800 + (index * 150),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      })
    })

    // Set up collision with player
    this.physics.add.overlap(
      this.player,
      this.collectiblesGroup,
      this.collectItem,
      null,
      this
    )

    console.log(`✓ Created ${collectibles.length} collectibles`)
  }

  collectItem(player, collectible) {
    const name = collectible.getData("name")
    console.log(`✨ Collected: ${name}`)

    // Visual effect - popup text
    const popupText = this.add.text(collectible.x, collectible.y - 30, `+${name}!`, {
      fontFamily: "Courier New, monospace",
      fontSize: "14px",
      color: "#FFFF00"
    }).setOrigin(0.5).setDepth(50)

    // Animate popup
    this.tweens.add({
      targets: popupText,
      y: popupText.y - 40,
      alpha: 0,
      duration: 800,
      ease: 'Power2',
      onComplete: () => popupText.destroy()
    })

    // Create particle effect
    this.createCollectParticles(collectible.x, collectible.y, collectible.style.color)

    // Play collect sound
    this.soundManager.playCollect()

    // Scale up and fade out collectible before destroying
    this.tweens.add({
      targets: collectible,
      scaleX: 2,
      scaleY: 2,
      alpha: 0,
      duration: 300,
      ease: 'Power2',
      onComplete: () => collectible.destroy()
    })

    // Update counter
    this.collectedCount++
    this.updateCollectiblesUI()

    // Check if all collectibles collected
    const totalCollectibles = this.levelData.config?.collectibles?.length || 0
    if (this.collectedCount >= totalCollectibles) {
      this.spawnExitDoor()
    }

    // TODO: Track in analytics
  }

  createCollectParticles(x, y, color) {
    // Create simple particle burst using text characters
    const particles = ['*', '+', '·', '•']

    for (let i = 0; i < 8; i++) {
      const particle = this.add.text(x, y, particles[i % particles.length], {
        fontFamily: "Courier New, monospace",
        fontSize: "12px",
        color: color
      }).setOrigin(0.5).setDepth(40)

      const angle = (Math.PI * 2 / 8) * i
      const distance = 50

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance,
        alpha: 0,
        duration: 600,
        ease: 'Power2',
        onComplete: () => particle.destroy()
      })
    }
  }

  updateCollectiblesUI() {
    const total = this.levelData.config?.collectibles?.length || 0
    this.collectiblesText.setText(`Items: ${this.collectedCount}/${total}`)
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
    console.log("👾 createEnemies called")

    // ASCII art for enemies with animation frames
    const enemyArt = {
      "bug_merge_conflict": {
        frames: [
          " /\\ \n(XX)\n \\/ ",
          " /\\ \n(><)\n \\/ "
        ],
        color: "#FF0000",
        speed: 50
      },
      "memory_leak": {
        frames: [
          "~~~~\n || \n \\/ ",
          "~~~~\n || \n  v "
        ],
        color: "#00FFFF",
        speed: 30
      },
      "tech_debt": {
        frames: [
          "╔══╗\n║XX║\n╚══╝",
          "╔══╗\n║><║\n╚══╝"
        ],
        color: "#AA5500",
        speed: 40
      },
      "broken_build": {
        frames: [
          " ___ \n|! !|\n|___|",
          " ___ \n|!!!|\n|___|"
        ],
        color: "#FF0000",
        speed: 0
      }
    }

    // Get enemies from level config
    const enemies = this.levelData.config?.enemies || []
    if (enemies.length === 0) {
      console.log("⚠ No enemies configured for this level")
      return
    }

    // Create physics group for enemies
    this.enemiesGroup = this.physics.add.group({
      allowGravity: true,
      immovable: false
    })

    const width = this.cameras.main.width
    const groundY = this.cameras.main.height - 50

    enemies.forEach((type, index) => {
      const enemyData = enemyArt[type]
      if (!enemyData) {
        console.warn(`Unknown enemy type: ${type}`)
        return
      }

      // Position enemies at different locations
      const x = 200 + (index * 250)
      const y = groundY - 80

      console.log(`👾 Creating enemy ${type} at x=${x}, y=${y}`)

      const enemy = this.add.text(x, y, enemyData.frames[0], {
        fontFamily: "Courier New, monospace",
        fontSize: "14px",
        color: enemyData.color,
        align: "center",
        backgroundColor: "#000000"
      }).setOrigin(0.5)

      enemy.setDepth(5)

      // Add physics
      this.physics.add.existing(enemy)
      enemy.body.setCollideWorldBounds(true)
      enemy.body.setBounce(0)
      // Tighter hitbox - only visible enemy area
      enemy.body.setSize(25, 35)
      enemy.body.setOffset(5, 3) // Center the hitbox
      this.enemiesGroup.add(enemy)

      // Set initial movement direction and speed
      enemy.setData("speed", enemyData.speed)
      enemy.setData("direction", 1) // 1 = right, -1 = left
      enemy.setData("type", type)
      enemy.setData("frames", enemyData.frames)
      enemy.setData("frameIndex", 0)
      enemy.setData("frameTimer", 0)
      enemy.body.setVelocityX(enemyData.speed)

      // Collide with ground and platforms
      this.physics.add.collider(enemy, this.ground)
      this.physics.add.collider(enemy, this.platforms)
    })

    // Set up collision with player (damage)
    this.physics.add.overlap(
      this.player,
      this.enemiesGroup,
      this.hitEnemy,
      null,
      this
    )

    console.log(`✓ Created ${enemies.length} enemies`)
  }

  hitEnemy(player, enemy) {
    if (this.isInvulnerable) return

    console.log(`💥 Hit enemy: ${enemy.getData("type")}`)

    // Take damage
    this.playerHealth--
    this.updateHealthUI()

    // Play damage sound
    this.soundManager.playDamage()

    // Screen shake
    this.cameras.main.shake(200, 0.01)

    // Flash screen red
    this.cameras.main.flash(200, 255, 0, 0, false, (camera, progress) => {
      if (progress === 1) {
        // Flash complete
      }
    })

    // Damage popup
    const damageText = this.add.text(player.x, player.y - 50, "-1 HP", {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#FF0000"
    }).setOrigin(0.5).setDepth(50)

    this.tweens.add({
      targets: damageText,
      y: damageText.y - 30,
      alpha: 0,
      duration: 600,
      ease: 'Power2',
      onComplete: () => damageText.destroy()
    })

    // Invulnerability frames (1 second) with flicker
    this.isInvulnerable = true

    // Create flicker effect
    this.tweens.add({
      targets: this.player,
      alpha: 0.3,
      duration: 100,
      yoyo: true,
      repeat: 9, // Flicker 10 times
      onComplete: () => {
        this.isInvulnerable = false
        this.player.setAlpha(1)
      }
    })

    // Knockback
    const knockbackDirection = player.x < enemy.x ? -1 : 1
    player.body.setVelocityX(knockbackDirection * 300)
    player.body.setVelocityY(-200)

    // Check for death
    if (this.playerHealth <= 0) {
      this.playerDeath()
    }
  }

  playerDeath() {
    console.log("💀 Player died!")

    // Play death sound
    this.soundManager.playDeath()

    // TODO: Implement respawn or game over
    this.playerHealth = 3
    this.updateHealthUI()

    // Respawn at start
    this.player.setPosition(100, this.cameras.main.height - 150)
  }

  updateHealthUI() {
    const hearts = "♥ ".repeat(this.playerHealth)
    const empty = "♡ ".repeat(3 - this.playerHealth)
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

  updatePlayerAnimation(isMoving, delta) {
    if (!this.player || !this.player.body) return

    let newFrame = this.playerFrames.idle

    // Check if jumping (not on ground)
    if (!this.player.body.touching.down) {
      newFrame = this.playerFrames.jump
      this.playerAnimState = 'jump'
    }
    // Check if walking
    else if (isMoving) {
      // Cycle through walk frames
      this.walkFrameTimer += delta

      if (this.walkFrameTimer >= 150) { // Change frame every 150ms
        this.walkFrameTimer = 0
        this.walkFrameIndex = (this.walkFrameIndex + 1) % 3
      }

      // Select walk frame
      if (this.walkFrameIndex === 0) {
        newFrame = this.playerFrames.walk1
      } else if (this.walkFrameIndex === 1) {
        newFrame = this.playerFrames.walk2
      } else {
        newFrame = this.playerFrames.walk3
      }

      this.playerAnimState = 'walk'
    }
    // Idle
    else {
      newFrame = this.playerFrames.idle
      this.playerAnimState = 'idle'
      this.walkFrameIndex = 0
      this.walkFrameTimer = 0
    }

    // Update player sprite if frame changed
    if (this.player.text !== newFrame) {
      this.player.setText(newFrame)
    }
  }

  update(time, delta) {
    if (!this.player || !this.player.body || !this.cursors) return

    // Don't allow movement if level is complete
    if (this.levelComplete) {
      this.player.body.setVelocity(0, 0)
      return
    }

    // Player movement
    const speed = 200
    let isMoving = false

    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      this.player.body.setVelocityX(-speed)
      isMoving = true
    } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
      this.player.body.setVelocityX(speed)
      isMoving = true
    } else {
      this.player.body.setVelocityX(0)
    }

    // Jump
    if ((this.cursors.up.isDown || this.wasd.up.isDown || this.spaceBar.isDown)
        && this.player.body.touching.down) {
      this.player.body.setVelocityY(-400)
      this.soundManager.playJump()
    }

    // Update player animation
    this.updatePlayerAnimation(isMoving, delta)

    // Enemy AI - patrol left-right
    if (this.enemiesGroup) {
      this.enemiesGroup.children.entries.forEach(enemy => {
        if (!enemy.body) return

        const speed = enemy.getData("speed")
        const direction = enemy.getData("direction")

        // Simple patrol: reverse direction at world bounds
        if (enemy.body.blocked.right || enemy.x >= this.cameras.main.width - 50) {
          enemy.setData("direction", -1)
          enemy.body.setVelocityX(-speed)
        } else if (enemy.body.blocked.left || enemy.x <= 50) {
          enemy.setData("direction", 1)
          enemy.body.setVelocityX(speed)
        }

        // Update enemy animation
        const frames = enemy.getData("frames")
        if (frames && frames.length > 1) {
          let frameTimer = enemy.getData("frameTimer") + delta

          if (frameTimer >= 300) { // Change frame every 300ms
            frameTimer = 0
            const frameIndex = (enemy.getData("frameIndex") + 1) % frames.length
            enemy.setData("frameIndex", frameIndex)
            enemy.setText(frames[frameIndex])
          }

          enemy.setData("frameTimer", frameTimer)
        }
      })
    }
  }
}
