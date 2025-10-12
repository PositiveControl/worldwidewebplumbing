/**
 * Regression Tests for CollectibleManager
 *
 * Tests to prevent known bugs from reoccurring
 */

import { CollectibleManager } from '../app/javascript/game/managers/CollectibleManager.js'

// Mock scene object
const createMockSprite = () => {
  const sprite = {
    setOrigin: () => sprite,
    setDepth: () => sprite,
    setData: () => sprite,
    body: {
      setAllowGravity: () => {},
      setImmovable: () => {},
      setVelocity: () => {},
      setSize: () => {},
      setOffset: () => {}
    }
  }
  return sprite
}

const mockScene = {
  cameras: { main: { width: 800, height: 600 } },
  physics: {
    add: {
      group: () => ({ add: () => {} }),
      overlap: () => {},
      existing: (sprite) => {
        sprite.body = {
          setAllowGravity: () => {},
          setImmovable: () => {},
          setVelocity: () => {},
          setSize: () => {},
          setOffset: () => {}
        }
      }
    }
  },
  add: {
    text: () => createMockSprite()
  },
  tweens: {
    add: () => {}
  }
}

// Mock RNG
class MockRNG {
  next() { return 0.5 }
  nextInt(min, max) { return min }
  nextFloat(min, max) { return (min + max) / 2 }
  nextBoolean() { return true }
  choice(arr) { return arr[0] }
}

// Mock sound manager
const mockSoundManager = {
  playCollect: () => {}
}

const mockPlatformPositions = [
  { x: 200, y: 450, width: 100 },
  { x: 400, y: 480, width: 80 }
]

console.log('Running CollectibleManager regression tests...\n')

// Test 1: Property getter conflict (Bug found 2025-10-12)
console.log('Test 1: Constructor should not conflict with getters')
try {
  const manager = new CollectibleManager(
    mockScene,
    mockPlatformPositions,
    new MockRNG(),
    mockSoundManager
  )

  // These should be accessible via getters
  if (typeof manager.collectedCount !== 'number') {
    throw new Error('collectedCount getter not working')
  }

  if (typeof manager.totalCount !== 'number') {
    throw new Error('totalCount getter not working')
  }

  // Initial values should be 0
  if (manager.collectedCount !== 0) {
    throw new Error(`Expected collectedCount=0, got ${manager.collectedCount}`)
  }

  if (manager.totalCount !== 0) {
    throw new Error(`Expected totalCount=0, got ${manager.totalCount}`)
  }

  console.log('  ✅ PASSED: No property conflicts, getters work correctly\n')
} catch (error) {
  console.log(`  ❌ FAILED: ${error.message}\n`)
  process.exit(1)
}

// Test 2: Create collectibles updates totalCount
console.log('Test 2: Creating collectibles should update totalCount')
try {
  const manager = new CollectibleManager(
    mockScene,
    mockPlatformPositions,
    new MockRNG(),
    mockSoundManager
  )

  manager.create(['Ruby', 'JavaScript', 'Git'])

  if (manager.totalCount !== 3) {
    throw new Error(`Expected totalCount=3, got ${manager.totalCount}`)
  }

  if (manager.collectedCount !== 0) {
    throw new Error(`Expected collectedCount=0, got ${manager.collectedCount}`)
  }

  console.log('  ✅ PASSED: totalCount updated correctly\n')
} catch (error) {
  console.log(`  ❌ FAILED: ${error.message}\n`)
  process.exit(1)
}

// Test 3: isComplete getter works
console.log('Test 3: isComplete getter should work correctly')
try {
  const manager = new CollectibleManager(
    mockScene,
    mockPlatformPositions,
    new MockRNG(),
    mockSoundManager
  )

  manager.create(['Ruby'])

  if (manager.isComplete) {
    throw new Error('isComplete should be false before collection')
  }

  // Simulate collection (directly increment for test)
  manager._collectedCount = 1

  if (!manager.isComplete) {
    throw new Error('isComplete should be true after collecting all')
  }

  console.log('  ✅ PASSED: isComplete getter works correctly\n')
} catch (error) {
  console.log(`  ❌ FAILED: ${error.message}\n`)
  process.exit(1)
}

console.log('✅ All regression tests passed!')
console.log('=' .repeat(60))
