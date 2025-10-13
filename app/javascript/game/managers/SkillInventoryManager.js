/**
 * SkillInventoryManager
 *
 * Manages player's collected skills inventory for combat system.
 *
 * Responsibilities:
 * - Track collected skills (max 10)
 * - Provide skill access by slot index (0-9)
 * - Handle skill addition from collectibles
 * - Validate skill availability
 *
 * Key Mapping:
 * - Press 1 → slot 0 (first skill)
 * - Press 2 → slot 1 (second skill)
 * - Press 3-9 → slots 2-8
 * - Press 0 → slot 9 (tenth skill)
 */

export class SkillInventoryManager {
  constructor() {
    this.MAX_SKILLS = 10
    this.skills = [] // Array of skill names, max 10

    console.log("🎒 SkillInventoryManager: Initialized")
  }

  /**
   * Add a skill to the inventory
   * @param {string} skillName - Name of the skill to add
   * @returns {boolean} - True if added successfully, false if inventory full
   */
  addSkill(skillName) {
    if (!skillName || typeof skillName !== 'string') {
      console.warn("⚠️ SkillInventoryManager: Invalid skill name", skillName)
      return false
    }

    // Check if already at max capacity
    if (this.skills.length >= this.MAX_SKILLS) {
      console.warn(`⚠️ SkillInventoryManager: Inventory full (${this.MAX_SKILLS} max)`)
      return false
    }

    // Check if skill already exists (don't add duplicates)
    if (this.hasSkill(skillName)) {
      console.log(`📦 SkillInventoryManager: Skill "${skillName}" already in inventory`)
      return false
    }

    // Add skill to next available slot
    this.skills.push(skillName)
    const slot = this.skills.length - 1
    const keyBinding = this.getKeyForSlot(slot)

    console.log(`✓ Added "${skillName}" to slot ${slot} (press ${keyBinding} to use)`)
    return true
  }

  /**
   * Get skill at specific inventory slot
   * @param {number} slot - Slot index (0-9)
   * @returns {string|null} - Skill name or null if slot empty
   */
  getSkillAtSlot(slot) {
    if (slot < 0 || slot >= this.MAX_SKILLS) {
      console.warn(`⚠️ SkillInventoryManager: Invalid slot ${slot} (must be 0-9)`)
      return null
    }

    return this.skills[slot] || null
  }

  /**
   * Check if player has a specific skill
   * @param {string} skillName - Name of the skill to check
   * @returns {boolean} - True if player has the skill
   */
  hasSkill(skillName) {
    return this.skills.includes(skillName)
  }

  /**
   * Get entire skill inventory
   * @returns {Array<string>} - Array of skill names
   */
  getInventory() {
    return [...this.skills] // Return copy to prevent external modification
  }

  /**
   * Get skills array (alias for getInventory)
   * @returns {Array<string>} - Array of skill names
   */
  getSkills() {
    return this.getInventory()
  }

  /**
   * Get number of skills in inventory
   * @returns {number} - Count of collected skills
   */
  getSkillCount() {
    return this.skills.length
  }

  /**
   * Check if inventory is full
   * @returns {boolean} - True if at max capacity
   */
  isFull() {
    return this.skills.length >= this.MAX_SKILLS
  }

  /**
   * Get keyboard key for a given slot index
   * @param {number} slot - Slot index (0-9)
   * @returns {string} - Key to press (0-9)
   * @private
   */
  getKeyForSlot(slot) {
    // Slot 0 = key 1, slot 1 = key 2, ... slot 9 = key 0
    if (slot === 9) return '0'
    return String(slot + 1)
  }

  /**
   * Convert key press to slot index
   * @param {string} key - Key pressed (0-9)
   * @returns {number} - Slot index (0-9)
   */
  keyToSlot(key) {
    const keyNum = parseInt(key)

    if (isNaN(keyNum) || keyNum < 0 || keyNum > 9) {
      return -1 // Invalid key
    }

    // Key 0 = slot 9, keys 1-9 = slots 0-8
    if (keyNum === 0) return 9
    return keyNum - 1
  }

  /**
   * Get skill data for display (includes slot, key binding)
   * @returns {Array<Object>} - Array of skill display objects
   */
  getSkillsForDisplay() {
    return this.skills.map((skillName, index) => ({
      slot: index,
      key: this.getKeyForSlot(index),
      name: skillName
    }))
  }

  /**
   * Clear all skills (for testing or level restart)
   */
  clear() {
    this.skills = []
    console.log("🗑️ SkillInventoryManager: Inventory cleared")
  }

  /**
   * Debug: Print current inventory state
   */
  debug() {
    console.log("🎒 Skill Inventory Debug:")
    console.log(`  Skills: ${this.skills.length}/${this.MAX_SKILLS}`)

    if (this.skills.length === 0) {
      console.log("  (empty)")
    } else {
      this.skills.forEach((skill, index) => {
        const key = this.getKeyForSlot(index)
        console.log(`  [${key}] Slot ${index}: ${skill}`)
      })
    }
  }
}
