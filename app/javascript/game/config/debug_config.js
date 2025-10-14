/**
 * Debug Configuration
 *
 * Central location for all debug settings across the game.
 * Enable/disable visual debugging, logging, and overlays from here.
 */

export const DebugConfig = {
  // Master debug flag - set to true to enable all debugging
  enabled: false,

  // Physics debug overlays (bodies, velocities, etc)
  physics: false,

  // Platform generation and layout debugging
  platforms: false,

  // Enemy AI and behavior debugging
  enemies: false,

  // Boss behavior and phases debugging
  boss: false,

  // Combat system debugging (hitboxes, projectiles)
  combat: false,

  // Pathfinding and reachability debugging
  pathfinder: false,

  // Console logging for various systems
  logging: {
    general: false,        // General game events
    platformGeneration: false,  // Platform creation
    enemySpawning: false,  // Enemy creation
    combat: false,         // Combat events
    analytics: false       // Analytics events
  }
}

/**
 * Check if any debug mode is enabled
 */
export function isDebugEnabled() {
  return DebugConfig.enabled ||
         DebugConfig.physics ||
         DebugConfig.platforms ||
         DebugConfig.enemies ||
         DebugConfig.boss ||
         DebugConfig.combat ||
         DebugConfig.pathfinder
}

/**
 * Enable all debug modes (useful for development)
 */
export function enableAllDebug() {
  DebugConfig.enabled = true
  DebugConfig.physics = true
  DebugConfig.platforms = true
  DebugConfig.enemies = true
  DebugConfig.boss = true
  DebugConfig.combat = true
  DebugConfig.pathfinder = true
  Object.keys(DebugConfig.logging).forEach(key => {
    DebugConfig.logging[key] = true
  })
}

/**
 * Disable all debug modes
 */
export function disableAllDebug() {
  DebugConfig.enabled = false
  DebugConfig.physics = false
  DebugConfig.platforms = false
  DebugConfig.enemies = false
  DebugConfig.boss = false
  DebugConfig.combat = false
  DebugConfig.pathfinder = false
  Object.keys(DebugConfig.logging).forEach(key => {
    DebugConfig.logging[key] = false
  })
}
