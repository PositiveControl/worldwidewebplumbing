import * as Phaser from "phaser"

export class LevelScene extends Phaser.Scene {
  constructor() {
    super({ key: "LevelScene" })
  }

  init(data) {
    this.levelId = data.levelId || 1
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
  }

  createPlayer() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // ASCII player sprite
    const playerArt = " _O_ \n /|\\ \n / \\ "

    this.player = this.add.text(100, height - 150, playerArt, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#00FF00"
    })

    // Enable physics
    this.physics.add.existing(this.player)
    this.player.body.setCollideWorldBounds(true)
    this.player.body.setSize(40, 60)

    // Collide with ground
    this.physics.add.collider(this.player, this.ground)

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

    // Position collectibles across the level
    const width = this.cameras.main.width
    const groundY = this.cameras.main.height - 50
    const spacing = width / (collectibles.length + 1)

    collectibles.forEach((name, index) => {
      const collectibleData = collectibleArt[name]
      if (!collectibleData) {
        console.warn(`Unknown collectible: ${name}`)
        return
      }

      // Position at intervals across the screen, above ground
      const x = spacing * (index + 1)
      const y = groundY - 100 - (index % 2) * 50 // Vary height slightly

      console.log(`💎 Creating collectible ${name} at x=${x}, y=${y}`)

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

    // ASCII art for enemies
    const enemyArt = {
      "bug_merge_conflict": {
        art: " /\\ \n(XX)\n \\/ ",
        color: "#FF0000",
        speed: 50
      },
      "memory_leak": {
        art: "~~~~\n || \n \\/ ",
        color: "#00FFFF",
        speed: 30
      },
      "tech_debt": {
        art: "╔══╗\n║XX║\n╚══╝",
        color: "#AA5500",
        speed: 40
      },
      "broken_build": {
        art: " ___ \n|! !|\n|___|",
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

      const enemy = this.add.text(x, y, enemyData.art, {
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
      this.enemiesGroup.add(enemy)

      // Set initial movement direction and speed
      enemy.setData("speed", enemyData.speed)
      enemy.setData("direction", 1) // 1 = right, -1 = left
      enemy.setData("type", type)
      enemy.body.setVelocityX(enemyData.speed)

      // Collide with ground
      this.physics.add.collider(enemy, this.ground)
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

    // Touch/mobile controls
    this.input.on("pointerdown", (pointer) => {
      // Tap to jump
      if (this.player.body.touching.down) {
        this.player.body.setVelocityY(-400)
      }
    })

    console.log("✓ Controls setup")
  }

  update() {
    if (!this.player || !this.player.body || !this.cursors) return

    // Don't allow movement if level is complete
    if (this.levelComplete) {
      this.player.body.setVelocity(0, 0)
      return
    }

    // Player movement
    const speed = 200

    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      this.player.body.setVelocityX(-speed)
    } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
      this.player.body.setVelocityX(speed)
    } else {
      this.player.body.setVelocityX(0)
    }

    // Jump
    if ((this.cursors.up.isDown || this.wasd.up.isDown || this.spaceBar.isDown)
        && this.player.body.touching.down) {
      this.player.body.setVelocityY(-400)
    }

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
      })
    }
  }
}
