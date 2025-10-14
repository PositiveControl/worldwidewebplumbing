/**
 * Enemy Configuration
 *
 * Central configuration for enemy behavior, rendering, and debugging.
 */

import { DebugConfig } from 'game/config/debug_config'

export const EnemyConfig = {
  // Debug mode - controlled by central debug config
  get debugMode() {
    return DebugConfig.enemies
  },

  // Default enemy properties
  defaults: {
    speed: 50,
    health: 100,
    damage: 10,
    patrolRange: 150
  },

  // Rendering settings
  rendering: {
    fontSize: '14px',
    fontFamily: 'Courier New, monospace',
    backgroundColor: '#000000',
    depth: 5
  },

  // Physics settings
  physics: {
    collideWorldBounds: true,
    bounce: 0,
    bodyWidth: 25,
    bodyHeight: 35,
    bodyOffsetX: 5,
    bodyOffsetY: 3
  }
}
