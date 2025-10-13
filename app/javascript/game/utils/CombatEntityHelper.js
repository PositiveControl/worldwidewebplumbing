/**
 * CombatEntityHelper
 *
 * Shared utility for combat entity logic (enemies and bosses)
 * Provides common functionality for:
 * - Damage calculation (weakness/resistance)
 * - Health management
 * - Visual feedback (damage numbers, health bars)
 * - Collision handling
 */

export class CombatEntityHelper {
  // Debug mode flag - set to true to enable debug logging
  static debugMode = false
  /**
   * Calculate damage based on skill and entity weaknesses/resistances
   * @param {string} skillName - Name of skill used
   * @param {Object} entity - Entity sprite with weakness/resistance data
   * @param {number} baseDamage - Base damage amount (default 1)
   * @returns {Object} - { damage, isCritical, isResisted, isImmune }
   */
  static calculateDamage(skillName, entity, baseDamage = 1) {
    const weakness = entity.getData('weakness') || []
    const resistance = entity.getData('resistance') || []

    // Check weakness (2x damage)
    if (weakness.includes(skillName)) {
      return {
        damage: baseDamage * 2,
        isCritical: true,
        isResisted: false,
        isImmune: false
      }
    }

    // Check resistance (0.5x damage)
    if (resistance.includes(skillName)) {
      return {
        damage: Math.ceil(baseDamage * 0.5),
        isCritical: false,
        isResisted: true,
        isImmune: false
      }
    }

    // For bosses - if not a weakness, they're immune
    if (entity.getData('isBoss')) {
      return {
        damage: 0,
        isCritical: false,
        isResisted: false,
        isImmune: true
      }
    }

    // Normal damage for regular enemies
    return {
      damage: baseDamage,
      isCritical: false,
      isResisted: false,
      isImmune: false
    }
  }

  /**
   * Apply damage to entity and return result
   * @param {Object} entity - Entity sprite
   * @param {Object} damageResult - Result from calculateDamage
   * @returns {Object} - { newHealth, wasDeath }
   */
  static applyDamage(entity, damageResult) {
    const currentHealth = entity.getData('health') || 0
    const newHealth = Math.max(0, currentHealth - damageResult.damage)

    entity.setData('health', newHealth)

    return {
      newHealth,
      wasDeath: newHealth <= 0
    }
  }

  /**
   * Show floating damage number above entity
   * @param {Object} scene - Phaser scene
   * @param {Object} entity - Entity sprite
   * @param {Object} damageResult - Result from calculateDamage
   */
  static showDamageNumber(scene, entity, damageResult) {
    let color, text

    if (damageResult.isImmune) {
      color = "#999999"
      text = "Immune"
    } else if (damageResult.damage === 0) {
      color = "#999999"
      text = "Miss"
    } else if (damageResult.isCritical) {
      color = "#FFFF00"
      text = `-${damageResult.damage}!`
    } else if (damageResult.isResisted) {
      color = "#888888"
      text = `-${damageResult.damage}`
    } else {
      color = "#FFFFFF"
      text = `-${damageResult.damage}`
    }

    const damageText = scene.add.text(
      entity.x,
      entity.y - 40,
      text,
      {
        fontFamily: "Courier New, monospace",
        fontSize: damageResult.isCritical ? "20px" : "16px",
        color: color,
        fontStyle: "bold"
      }
    ).setOrigin(0.5).setDepth(100)

    scene.tweens.add({
      targets: damageText,
      y: damageText.y - 50,
      alpha: 0,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => damageText.destroy()
    })
  }

  /**
   * Setup player collision for an entity
   * @param {Object} scene - Phaser scene
   * @param {Object} entity - Entity sprite
   * @param {Object} player - Player sprite
   * @param {Function} onDamageCallback - Callback when player takes damage
   */
  static setupPlayerCollision(scene, entity, player, onDamageCallback) {
    scene.physics.add.overlap(
      entity,
      player,
      () => {
        if (onDamageCallback) {
          onDamageCallback()
        }
      },
      null,
      scene
    )
  }

  /**
   * Setup projectile collision for an entity
   * @param {Object} scene - Phaser scene
   * @param {Object} projectilesGroup - Projectiles physics group
   * @param {Object} entity - Entity sprite
   * @param {Function} onHitCallback - Callback when projectile hits (skillName)
   */
  static setupProjectileCollision(scene, projectilesGroup, entity, onHitCallback) {
    if (!projectilesGroup || !entity) {
      console.warn("⚠️ Cannot setup projectile collision - missing group or entity")
      return
    }

    if (CombatEntityHelper.debugMode) {
      console.log(`🎯 Setting up projectile collision for entity at (${entity.x}, ${entity.y})`)
      console.log(`  Entity body:`, entity.body)
      console.log(`  Entity body enabled: ${entity.body?.enable}`)
      console.log(`  Projectiles group size: ${projectilesGroup.getLength()}`)
    }

    scene.physics.add.overlap(
      projectilesGroup,
      entity,
      (obj1, obj2) => {
        if (CombatEntityHelper.debugMode) {
          console.log(`💥 COLLISION DETECTED!`)
          console.log(`  Object 1 type:`, obj1.type)
          console.log(`  Object 2 type:`, obj2.type)
        }

        // Determine which is projectile and which is entity
        // Projectiles are Text objects from the projectilesGroup
        let projectile, hitEntity

        if (obj1.getData && obj1.getData('skillName') !== undefined) {
          projectile = obj1
          hitEntity = obj2
        } else if (obj2.getData && obj2.getData('skillName') !== undefined) {
          projectile = obj2
          hitEntity = obj1
        } else {
          // Fallback: check if either has skillName data at all
          const obj1HasSkill = obj1.data?.values?.skillName
          const obj2HasSkill = obj2.data?.values?.skillName

          if (obj1HasSkill) {
            projectile = obj1
            hitEntity = obj2
          } else if (obj2HasSkill) {
            projectile = obj2
            hitEntity = obj1
          } else {
            console.error(`⚠️ Cannot determine which object is the projectile!`)
            if (CombatEntityHelper.debugMode) {
              console.error(`  Obj1 data:`, obj1.data?.values)
              console.error(`  Obj2 data:`, obj2.data?.values)
            }
            return
          }
        }

        if (CombatEntityHelper.debugMode) {
          console.log(`  Projectile identified:`, projectile)
          console.log(`  Hit entity identified:`, hitEntity)
        }

        const skillName = projectile.getData('skillName')

        if (CombatEntityHelper.debugMode) {
          console.log(`  Skill: ${skillName}`)
        }

        if (skillName && onHitCallback) {
          onHitCallback(skillName, projectile)
        } else {
          console.error(`⚠️ No skillName on projectile!`)
        }
      },
      null,
      scene
    )

    if (CombatEntityHelper.debugMode) {
      console.log("✓ Projectile collision setup complete")
    }
  }

  /**
   * Check if entity health bar should be updated
   * @param {Object} entity - Entity sprite
   * @returns {boolean}
   */
  static shouldUpdateHealthBar(entity) {
    return entity.getData('healthBarFg') !== undefined
  }

  /**
   * Update entity health bar
   * @param {Object} entity - Entity sprite
   */
  static updateHealthBar(entity) {
    const healthBarFg = entity.getData('healthBarFg')
    if (!healthBarFg) return

    const health = entity.getData('health') || 0
    const maxHealth = entity.getData('maxHealth') || 1
    const healthPercent = Math.max(0, health / maxHealth)

    healthBarFg.setScale(healthPercent, 1)

    // Color based on health
    if (healthPercent > 0.6) {
      healthBarFg.setFillStyle(0x00FF00) // Green
    } else if (healthPercent > 0.3) {
      healthBarFg.setFillStyle(0xFFFF00) // Yellow
    } else {
      healthBarFg.setFillStyle(0xFF0000) // Red
    }
  }
}
