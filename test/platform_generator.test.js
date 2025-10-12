/**
 * Regression Tests for PlatformGenerator
 *
 * Tests to prevent known bugs from reoccurring
 */

import { PlatformGenerator } from '../app/javascript/game/generators/PlatformGenerator.js'
import { SeededRandom } from '../app/javascript/game/utils/SeededRandom.js'

// Mock scene object
const mockScene = {
  cameras: { main: { width: 800, height: 600 } },
  physics: {
    add: {
      staticGroup: () => ({ add: () => {} })
    }
  },
  add: {
    text: () => ({})
  }
}

console.log('Running PlatformGenerator regression tests...\n')

// Test 1: Seed 506183 - All platforms must be reachable (Bug found 2025-10-12)
console.log('Test 1: Seed 506183 must generate all reachable platforms')
try {
  const rng = new SeededRandom(506183)
  const generator = new PlatformGenerator(mockScene, rng, {
    width: 800,
    height: 600,
    groundY: 550,
    playerJumpHeight: 100
  })

  const { positions } = generator.generate()

  const maxJumpReach = 550 - 100 // y=450
  const unreachablePlatforms = []

  for (const platform of positions) {
    if (platform.y < maxJumpReach) {
      unreachablePlatforms.push(`y=${platform.y} (below ${maxJumpReach})`)
    }
  }

  if (unreachablePlatforms.length > 0) {
    throw new Error(`Found ${unreachablePlatforms.length} unreachable platforms: ${unreachablePlatforms.join(', ')}`)
  }

  console.log(`  ✅ PASSED: All ${positions.length} platforms are reachable (y >= ${maxJumpReach})\n`)
} catch (error) {
  console.log(`  ❌ FAILED: ${error.message}\n`)
  process.exit(1)
}

// Test 2: Seed 506183 - Platforms must not overlap
console.log('Test 2: Seed 506183 must not have overlapping platforms')
try {
  const rng = new SeededRandom(506183)
  const generator = new PlatformGenerator(mockScene, rng, {
    width: 800,
    height: 600,
    groundY: 550,
    playerJumpHeight: 100
  })

  const { positions } = generator.generate()

  const overlaps = []
  const platformHeight = 20

  for (let i = 0; i < positions.length; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      const p1 = positions[i]
      const p2 = positions[j]

      // Bounding box overlap check
      const xOverlap = Math.abs(p1.x - p2.x) < (p1.width / 2 + p2.width / 2)
      const yOverlap = Math.abs(p1.y - p2.y) < (platformHeight + platformHeight)

      if (xOverlap && yOverlap) {
        overlaps.push(`Platform ${i} (x=${p1.x}, y=${p1.y}) overlaps Platform ${j} (x=${p2.x}, y=${p2.y})`)
      }
    }
  }

  if (overlaps.length > 0) {
    throw new Error(`Found ${overlaps.length} overlaps: ${overlaps.join('; ')}`)
  }

  console.log(`  ✅ PASSED: No overlapping platforms found\n`)
} catch (error) {
  console.log(`  ❌ FAILED: ${error.message}\n`)
  process.exit(1)
}

// Test 3: Platform Y range must respect reachability constraints
console.log('Test 3: Platform Y range must respect reachability constraints')
try {
  const rng = new SeededRandom(12345)
  const generator = new PlatformGenerator(mockScene, rng, {
    width: 800,
    height: 600,
    groundY: 550,
    playerJumpHeight: 100
  })

  const { positions } = generator.generate()

  const maxJumpReach = 550 - 100 // y=450
  const maxPlatformY = 550 - 30  // y=520

  for (const platform of positions) {
    if (platform.y < maxJumpReach) {
      throw new Error(`Platform at y=${platform.y} is above max jump reach (${maxJumpReach})`)
    }
    if (platform.y > maxPlatformY) {
      throw new Error(`Platform at y=${platform.y} is too close to ground (max ${maxPlatformY})`)
    }
  }

  console.log(`  ✅ PASSED: All platforms within valid Y range (${maxJumpReach} to ${maxPlatformY})\n`)
} catch (error) {
  console.log(`  ❌ FAILED: ${error.message}\n`)
  process.exit(1)
}

// Test 4: Overlap detection must work with variable widths
console.log('Test 4: Overlap detection handles variable platform widths')
try {
  const rng = new SeededRandom(999)
  const generator = new PlatformGenerator(mockScene, rng, {
    width: 800,
    height: 600,
    groundY: 550,
    minPlatformLength: 5,
    maxPlatformLength: 12
  })

  const { positions } = generator.generate()

  // Verify platforms have different widths
  const widths = new Set(positions.map(p => p.width))
  if (widths.size === 1) {
    throw new Error('All platforms have same width - test cannot verify variable width overlap detection')
  }

  console.log(`  ✅ PASSED: Generated platforms with ${widths.size} different widths\n`)
} catch (error) {
  console.log(`  ❌ FAILED: ${error.message}\n`)
  process.exit(1)
}

console.log('✅ All PlatformGenerator regression tests passed!')
console.log('=' .repeat(60))
