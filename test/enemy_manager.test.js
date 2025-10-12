/**
 * Regression Tests for EnemyManager
 *
 * Tests to prevent known bugs from reoccurring
 */

import { EnemyManager } from '../app/javascript/game/managers/EnemyManager.js'

// Database enemy types (from db/seeds.rb)
const DATABASE_ENEMY_TYPES = [
  'bug_merge_conflict',
  'memory_leak',
  'tech_debt',
  'production_fire',
  'broken_build'
]

// Mock objects
const mockScene = {
  cameras: { main: { width: 800, height: 600 } },
  physics: {
    add: {
      group: () => ({ add: () => {} }),
      existing: () => {},
      collider: () => {}
    }
  },
  add: {
    text: () => ({
      setOrigin: () => ({ setDepth: () => ({}) }),
      body: {
        setCollideWorldBounds: () => {},
        setBounce: () => {},
        setSize: () => {},
        setOffset: () => {},
        setVelocityX: () => {}
      },
      setData: () => {}
    })
  }
}

const mockGround = {}
const mockPlatforms = {}
const mockSoundManager = { playDamage: () => {} }

console.log('Running EnemyManager regression tests...\n')

// Test 1: All database enemy types have art definitions (Bug found 2025-10-12)
console.log('Test 1: All database enemy types must have art definitions')
try {
  const manager = new EnemyManager(
    mockScene,
    mockGround,
    mockPlatforms,
    mockSoundManager
  )

  const missingTypes = []

  for (const enemyType of DATABASE_ENEMY_TYPES) {
    if (!manager.enemyArt[enemyType]) {
      missingTypes.push(enemyType)
    }
  }

  if (missingTypes.length > 0) {
    throw new Error(`Missing art definitions for enemy types: ${missingTypes.join(', ')}`)
  }

  console.log('  ✅ PASSED: All database enemy types have art definitions\n')
} catch (error) {
  console.log(`  ❌ FAILED: ${error.message}\n`)
  process.exit(1)
}

// Test 2: Art definitions have required properties
console.log('Test 2: Enemy art definitions must have required properties')
try {
  const manager = new EnemyManager(
    mockScene,
    mockGround,
    mockPlatforms,
    mockSoundManager
  )

  const requiredProps = ['frames', 'color', 'speed']
  const invalidTypes = []

  for (const [type, art] of Object.entries(manager.enemyArt)) {
    for (const prop of requiredProps) {
      if (!(prop in art)) {
        invalidTypes.push(`${type} missing ${prop}`)
      }
    }

    // Validate frames is array
    if (!Array.isArray(art.frames) || art.frames.length === 0) {
      invalidTypes.push(`${type} has invalid frames`)
    }

    // Validate speed is number
    if (typeof art.speed !== 'number') {
      invalidTypes.push(`${type} has invalid speed`)
    }
  }

  if (invalidTypes.length > 0) {
    throw new Error(`Invalid art definitions: ${invalidTypes.join(', ')}`)
  }

  console.log('  ✅ PASSED: All art definitions have required properties\n')
} catch (error) {
  console.log(`  ❌ FAILED: ${error.message}\n`)
  process.exit(1)
}

// Test 3: Create with unknown enemy type warns (should not crash)
console.log('Test 3: Unknown enemy types should warn, not crash')
try {
  const manager = new EnemyManager(
    mockScene,
    mockGround,
    mockPlatforms,
    mockSoundManager
  )

  // Capture console warnings
  const originalWarn = console.warn
  const warnings = []
  console.warn = (...args) => warnings.push(args.join(' '))

  manager.create(['unknown_enemy_type'])

  console.warn = originalWarn

  if (warnings.length === 0) {
    throw new Error('Expected warning for unknown enemy type')
  }

  if (!warnings[0].includes('Unknown enemy type')) {
    throw new Error(`Expected warning message, got: ${warnings[0]}`)
  }

  console.log('  ✅ PASSED: Unknown enemy types produce warnings\n')
} catch (error) {
  console.log(`  ❌ FAILED: ${error.message}\n`)
  process.exit(1)
}

// Test 4: All enemy types match snake_case convention
console.log('Test 4: Enemy types must use snake_case (not Title Case)')
try {
  const manager = new EnemyManager(
    mockScene,
    mockGround,
    mockPlatforms,
    mockSoundManager
  )

  const invalidNames = []

  for (const type of Object.keys(manager.enemyArt)) {
    // Check if contains uppercase or spaces (should be snake_case)
    if (/[A-Z ]/.test(type)) {
      invalidNames.push(type)
    }

    // Check if uses underscores correctly
    if (!/^[a-z_]+$/.test(type)) {
      invalidNames.push(type)
    }
  }

  if (invalidNames.length > 0) {
    throw new Error(`Enemy types must be snake_case: ${invalidNames.join(', ')}`)
  }

  console.log('  ✅ PASSED: All enemy types use snake_case convention\n')
} catch (error) {
  console.log(`  ❌ FAILED: ${error.message}\n`)
  process.exit(1)
}

console.log('✅ All regression tests passed!')
console.log('=' .repeat(60))
