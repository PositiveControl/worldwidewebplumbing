/**
 * UIManager
 *
 * Manages all UI elements in the level.
 *
 * Responsibilities:
 * - Create and update health display
 * - Create and update collectibles counter
 * - Display seed information
 * - Show level complete screen
 * - Show game complete screen
 * - Handle UI animations and interactions
 * - Manage collection legend UI
 */

import * as Phaser from "phaser"
import { ScoringConfig } from "game/config/scoring_config"

export class UIManager {
  constructor(scene) {
    this.scene = scene

    // UI element references
    this.healthText = null
    this.collectiblesText = null
    this.sessionTotalText = null
    this.seedText = null
    this.levelCompleteElements = []

    // Skill inventory UI (Phase 4)
    this.skillBarSlots = [] // Array of 10 slot UI elements
    this.allSkillNames = [] // All available skill names in level

    // Level complete state
    this.isLevelCompleteActive = false
    this.spaceKey = null
    this.onNextLevelCallback = null
  }

  /**
   * Create all UI elements
   * @param {Object} config - { levelSeed, totalCollectibles, maxHealth, collectibleDefinitions }
   */
  create(config = {}) {
    console.log("🖥️ UIManager: Creating UI")

    const width = this.scene.cameras.main.width
    const height = this.scene.cameras.main.height

    // Health/Lives
    const maxHealth = config.maxHealth || 3
    const hearts = "♥ ".repeat(maxHealth)
    this.healthText = this.scene.add.text(width - 100, 20, hearts, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#FF0000"
    })

    // Collectibles counter (per-level)
    const total = config.totalCollectibles || 0
    this.collectiblesText = this.scene.add.text(width - 100, 50, `Items: 0/${total}`, {
      fontFamily: "Courier New, monospace",
      fontSize: "14px",
      color: "#FFFF00"
    })

    // Session total counter
    const sessionTotal = this.scene.registry.get('sessionTotalCollectibles') || 0
    this.sessionTotalText = this.scene.add.text(width - 100, 70, `Total: ${sessionTotal}`, {
      fontFamily: "Courier New, monospace",
      fontSize: "12px",
      color: "#AAAAAA"
    })

    // Display seed (for debugging/sharing)
    if (config.levelSeed !== undefined) {
      this.seedText = this.scene.add.text(10, height - 30, `Seed: ${config.levelSeed}`, {
        fontFamily: "Courier New, monospace",
        fontSize: "12px",
        color: "#666666"
      }).setDepth(200)
    }

    // Skill inventory UI (Phase 4) - replaces collection legend
    this.createSkillInventoryBar(config.collectibleDefinitions || [])

    console.log("✓ UI created")
  }

  /**
   * Create skill inventory UI on left side of screen
   * Skills appear dynamically as they're collected, in collection order
   * @param {Array} collectibleDefinitions - All collectible skill definitions from level
   */
  createSkillInventoryBar(collectibleDefinitions = []) {
    // Extract skill names from collectible definitions (for reference)
    this.allSkillNames = collectibleDefinitions
      .map(def => def.name)
      .filter(name => name) // Remove undefined/null
      .slice(0, 10) // Max 10 skills

    // Skill bar slots will be created dynamically as skills are collected
    // This is just initialization
    console.log(`✓ Skill inventory UI ready (${this.allSkillNames.length} skills available in level)`)
  }

  /**
   * Update skill inventory UI based on collected skills
   * Creates/updates slots dynamically in collection order
   * @param {Object} skillInventoryManager - Reference to SkillInventoryManager
   */
  updateSkillInventoryBar(skillInventoryManager) {
    if (!skillInventoryManager) return

    const collectedSkills = skillInventoryManager.getSkills()
    const currentCount = collectedSkills.length

    // Create new slots for any newly collected skills
    for (let slotIndex = this.skillBarSlots.length; slotIndex < currentCount; slotIndex++) {
      const skillName = collectedSkills[slotIndex]
      this.createSkillSlot(slotIndex, skillName)
    }
  }

  /**
   * Create a single skill slot UI element
   * @param {number} slotIndex - Slot index (0-9)
   * @param {string} skillName - Name of the skill
   * @private
   */
  createSkillSlot(slotIndex, skillName) {
    const slotWidth = 150
    const slotHeight = 40
    const slotSpacing = 3
    const startX = 10
    const startY = 80

    const x = startX
    const y = startY + (slotIndex * (slotHeight + slotSpacing))

    // Slot background
    const slotBg = this.scene.add.rectangle(x, y, slotWidth, slotHeight, 0x2a3d2a)
      .setOrigin(0)
      .setDepth(90)
      .setAlpha(1.0)

    // Slot border (green for collected)
    const slotBorder = this.scene.add.rectangle(x, y, slotWidth, slotHeight)
      .setOrigin(0)
      .setStrokeStyle(2, 0x00cc00)
      .setDepth(91)

    // Key binding label - actual key for this slot
    const keyLabel = slotIndex === 9 ? "0" : String(slotIndex + 1)
    const keyText = this.scene.add.text(x + 6, y + slotHeight / 2, keyLabel, {
      fontFamily: "Courier New, monospace",
      fontSize: "14px",
      color: "#00ff00",
      fontStyle: "bold"
    }).setOrigin(0, 0.5).setDepth(92)

    // Skill icon
    const skillIcon = this.getSkillIcon(skillName)
    const iconText = this.scene.add.text(x + 24, y + slotHeight / 2, skillIcon, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#ffffff",
      fontStyle: "bold"
    }).setOrigin(0, 0.5).setDepth(92)

    // Skill name
    const nameText = this.scene.add.text(x + 45, y + slotHeight / 2, skillName, {
      fontFamily: "Courier New, monospace",
      fontSize: "11px",
      color: "#cccccc"
    }).setOrigin(0, 0.5).setDepth(92)

    // Store slot reference
    this.skillBarSlots.push({
      slot: slotIndex,
      skillName: skillName,
      slotBg,
      slotBorder,
      keyText,
      iconText,
      nameText,
      isCollected: true
    })

    console.log(`✓ Created slot ${slotIndex + 1} (key: ${keyLabel}) for skill "${skillName}"`)
  }

  /**
   * Get icon/abbreviation for a skill
   * @param {string} skillName - Name of the skill
   * @returns {string} - Icon or abbreviation
   * @private
   */
  getSkillIcon(skillName) {
    const skillIcons = {
      "Ruby": "◆",
      "JavaScript": "JS",
      "Git": "±",
      "Rails": "╬",
      "Testing": "✓",
      "PostgreSQL": "⚊",
      "React": "⚛",
      "TypeScript": "TS",
      "Docker": "🐋",
      "AWS": "☁"
    }

    return skillIcons[skillName] || skillName.substring(0, 2).toUpperCase()
  }

  /**
   * Update health display
   * @param {number} current - Current health
   * @param {number} max - Maximum health
   */
  updateHealth(current, max) {
    if (!this.healthText) return

    const hearts = "♥ ".repeat(current)
    const empty = "♡ ".repeat(max - current)
    this.healthText.setText(hearts + empty)
  }

  /**
   * Update collectibles counter
   * @param {number} collected - Number collected
   * @param {number} total - Total collectibles
   */
  updateCollectibles(collected, total) {
    if (!this.collectiblesText) return

    this.collectiblesText.setText(`Items: ${collected}/${total}`)
  }

  /**
   * Update session total collectibles counter
   * @param {number} total - Total collectibles across all levels in session
   */
  updateSessionTotal(total) {
    if (!this.sessionTotalText) return

    this.sessionTotalText.setText(`Total: ${total}`)
  }

  /**
   * Show level complete screen
   * @param {Object} data - { collected, total, onNextLevel }
   */
  showLevelComplete(data = {}) {
    console.log("🎊 UIManager: Showing level complete screen")

    this.isLevelCompleteActive = true
    this.onNextLevelCallback = data.onNextLevel

    // Setup spacebar key
    if (!this.spaceKey) {
      this.spaceKey = this.scene.input.keyboard.addKey('SPACE', false)
    }

    const width = this.scene.cameras.main.width
    const height = this.scene.cameras.main.height

    // Calculate stats
    const levelTime = this.scene.levelStartTime ? (Date.now() - this.scene.levelStartTime) / 1000 : 0
    const minutes = Math.floor(levelTime / 60)
    const seconds = Math.floor(levelTime % 60)
    const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`
    const deaths = this.scene.levelDeaths || 0
    const collected = data.collected || 0
    const total = data.total || 0
    const levelTitle = this.scene.levelData?.title || `Level ${this.scene.levelId}`

    // Calculate grade
    const grade = this.#calculateGrade(collected, total, deaths, levelTime)

    // Dim background
    const overlay = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0.85)
      .setOrigin(0)
      .setDepth(100)
      .setAlpha(0)

    // Fade in overlay
    this.scene.tweens.add({
      targets: overlay,
      alpha: 0.85,
      duration: 300,
      ease: 'Power2'
    })

    // Victory banner
    const banner = this.scene.add.text(width / 2, height / 2 - 120, "★ VICTORY! ★", {
      fontFamily: "Courier New, monospace",
      fontSize: "36px",
      color: "#FFD700",
      fontStyle: "bold"
    }).setOrigin(0.5).setDepth(101).setAlpha(0)

    // Level title
    const titleText = this.scene.add.text(width / 2, height / 2 - 75, levelTitle, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#AAAAAA"
    }).setOrigin(0.5).setDepth(101).setAlpha(0)

    // Grade display
    const gradeText = this.scene.add.text(width / 2, height / 2 - 35, `Grade: ${grade.letter}`, {
      fontFamily: "Courier New, monospace",
      fontSize: "28px",
      color: grade.color,
      fontStyle: "bold"
    }).setOrigin(0.5).setDepth(101).setAlpha(0)

    // Stats panel
    const statsPanel = this.scene.add.text(width / 2, height / 2 + 30,
      `⏱️  Time: ${timeStr}\n` +
      `💀 Deaths: ${deaths}\n` +
      `📦 Items: ${collected}/${total}`, {
      fontFamily: "Courier New, monospace",
      fontSize: "16px",
      color: "#FFFFFF",
      align: "left",
      lineSpacing: 8
    }).setOrigin(0.5).setDepth(101).setAlpha(0)

    // Next level button
    const nextButton = this.scene.add.text(width / 2, height / 2 + 120, "▶ CONTINUE [SPACE]", {
      fontFamily: "Courier New, monospace",
      fontSize: "18px",
      color: "#00FF00",
      backgroundColor: "#1a1a1a",
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setDepth(101).setInteractive().setAlpha(0)

    // Button hover effects
    nextButton.on('pointerover', () => {
      nextButton.setColor("#FFFF00")
      nextButton.setScale(1.05)
    })

    nextButton.on('pointerout', () => {
      nextButton.setColor("#00FF00")
      nextButton.setScale(1)
    })

    // Button click
    if (data.onNextLevel) {
      nextButton.on('pointerdown', () => {
        data.onNextLevel()
      })
    }

    // Animate elements in sequence
    this.scene.tweens.add({
      targets: banner,
      alpha: 1,
      y: height / 2 - 110,
      duration: 400,
      ease: 'Back.out'
    })

    this.scene.tweens.add({
      targets: titleText,
      alpha: 1,
      duration: 300,
      delay: 200,
      ease: 'Power2'
    })

    this.scene.tweens.add({
      targets: gradeText,
      alpha: 1,
      scale: { from: 0.5, to: 1 },
      duration: 400,
      delay: 400,
      ease: 'Back.out'
    })

    this.scene.tweens.add({
      targets: statsPanel,
      alpha: 1,
      duration: 300,
      delay: 600,
      ease: 'Power2'
    })

    this.scene.tweens.add({
      targets: nextButton,
      alpha: 1,
      duration: 300,
      delay: 800,
      ease: 'Power2'
    })

    // Pulsing effect on button
    this.scene.tweens.add({
      targets: nextButton,
      alpha: 0.7,
      duration: 800,
      delay: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut'
    })

    // Track elements for cleanup
    this.levelCompleteElements = [overlay, banner, titleText, gradeText, statsPanel, nextButton]
  }

  /**
   * Calculate grade based on performance
   * @private
   */
  #calculateGrade(collected, total, deaths, timeSeconds) {
    let score = ScoringConfig.baseScore

    // Deduct for missing collectibles
    const collectionRate = total > 0 ? (collected / total) : 1
    score -= (1 - collectionRate) * ScoringConfig.penalties.collectibles.weight

    // Deduct for deaths (capped)
    const deathPenalty = deaths * ScoringConfig.penalties.deaths.perDeath
    score -= Math.min(deathPenalty, ScoringConfig.penalties.deaths.maxPenalty)

    // Deduct for slow time (capped)
    const parTime = ScoringConfig.penalties.time.parTimeSeconds
    if (timeSeconds > parTime) {
      const overtimeMinutes = (timeSeconds - parTime) / 60
      const timePenalty = overtimeMinutes * ScoringConfig.penalties.time.perMinuteOverPar
      score -= Math.min(timePenalty, ScoringConfig.penalties.time.maxPenalty)
    }

    score = Math.max(0, Math.round(score))

    // Find grade from thresholds (must be sorted descending)
    const grade = ScoringConfig.thresholds.find(g => score >= g.minScore)

    return {
      letter: grade?.letter || 'F',
      color: grade?.color || '#FF0000',
      score
    }
  }

  /**
   * Show game complete screen
   */
  showGameComplete() {
    console.log("🎊 UIManager: Showing game complete screen")

    const width = this.scene.cameras.main.width
    const height = this.scene.cameras.main.height

    // Dim background
    const overlay = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0.8)
      .setOrigin(0)
      .setDepth(100)

    const completeText = this.scene.add.text(width / 2, height / 2, "GAME COMPLETE!\n\nThanks for playing!", {
      fontFamily: "Courier New, monospace",
      fontSize: "24px",
      color: "#00FF00",
      align: "center"
    }).setOrigin(0.5).setDepth(102)

    // TODO: Show resume data / portfolio

    this.levelCompleteElements = [overlay, completeText]
  }

  /**
   * Update - check for keyboard input on level complete screen
   */
  update() {
    if (!this.isLevelCompleteActive) return

    // Check for spacebar to proceed to next level
    if (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      if (this.onNextLevelCallback) {
        this.isLevelCompleteActive = false
        this.onNextLevelCallback()
        this.onNextLevelCallback = null
      }
    }
  }

  /**
   * Show a temporary message
   * @param {string} text - Message to display
   * @param {number} duration - Duration in ms (default 2000)
   * @param {Object} options - Text style options
   */
  showMessage(text, duration = 2000, options = {}) {
    const width = this.scene.cameras.main.width
    const height = this.scene.cameras.main.height

    const defaultOptions = {
      fontFamily: "Courier New, monospace",
      fontSize: "18px",
      color: "#FFFFFF",
      backgroundColor: "#000000",
      padding: { x: 20, y: 10 }
    }

    const messageText = this.scene.add.text(
      width / 2,
      height / 2,
      text,
      { ...defaultOptions, ...options }
    ).setOrigin(0.5).setDepth(150)

    // Fade out and destroy
    this.scene.tweens.add({
      targets: messageText,
      alpha: 0,
      duration: duration * 0.3,
      delay: duration * 0.7,
      onComplete: () => messageText.destroy()
    })

    return messageText
  }

  /**
   * Clean up all UI elements
   */
  destroy() {
    if (this.healthText) this.healthText.destroy()
    if (this.collectiblesText) this.collectiblesText.destroy()
    if (this.sessionTotalText) this.sessionTotalText.destroy()
    if (this.seedText) this.seedText.destroy()

    // Clean up skill bar slots
    this.skillBarSlots.forEach(slot => {
      if (slot.slotBg) slot.slotBg.destroy()
      if (slot.slotBorder) slot.slotBorder.destroy()
      if (slot.keyText) slot.keyText.destroy()
      if (slot.iconText) slot.iconText.destroy()
      if (slot.nameText) slot.nameText.destroy()
    })
    this.skillBarSlots = []

    this.levelCompleteElements.forEach(element => {
      if (element) element.destroy()
    })
    this.levelCompleteElements = []

    // Clean up level complete state
    this.isLevelCompleteActive = false
    this.onNextLevelCallback = null
  }
}
