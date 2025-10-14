/**
 * SequentialPlatformPlacer Tests
 *
 * Test scenarios for sequential platform placement algorithm.
 * These tests validate all success and failure conditions.
 */

import { SequentialPlatformPlacer } from 'game/utils/SequentialPlatformPlacer'
import { SeededRandom } from 'game/utils/SeededRandom'

// Mock scene
const createMockScene = () => ({
  cameras: {
    main: {
      width: 800,
      height: 600
    }
  }
})

// Test suite
export const runTests = () => {
  console.log('🧪 Running SequentialPlatformPlacer Tests...\n')

  let passed = 0
  let failed = 0

  // Helper: Run test
  const test = (name, fn) => {
    try {
      fn()
      console.log(`✅ ${name}`)
      passed++
    } catch (error) {
      console.error(`❌ ${name}`)
      console.error(`   ${error.message}`)
      failed++
    }
  }

  // Helper: Assert
  const assert = (condition, message) => {
    if (!condition) throw new Error(message)
  }

  // ============================================================================
  // INITIALIZATION TESTS
  // ============================================================================

  test('Should initialize with ground', () => {
    const scene = createMockScene()
    const rng = new SeededRandom(12345)
    const placer = new SequentialPlatformPlacer(scene, rng)

    const ground = { x: 400, y: 550, width: 800, left: 0, right: 800, top: 545, bottom: 555 }
    placer.initialize(ground)

    assert(placer.ground !== null, 'Ground should be set')
    assert(placer.platforms.length === 0, 'Platforms should be empty initially')
  })

  test('Should fail without ground initialization', () => {
    const scene = createMockScene()
    const rng = new SeededRandom(12345)
    const placer = new SequentialPlatformPlacer(scene, rng)

    const platforms = placer.generatePlatforms(5)

    assert(platforms.length === 0, 'Should return empty array without ground')
  })

  // ============================================================================
  // FIRST PLATFORM TESTS
  // ============================================================================

  test('First platform should be within jump reach of ground', () => {
    const scene = createMockScene()
    const rng = new SeededRandom(12345)
    const placer = new SequentialPlatformPlacer(scene, rng, { debugMode: false })

    const ground = { x: 400, y: 550, width: 800, left: 0, right: 800, top: 545, bottom: 555 }
    placer.initialize(ground)

    const platforms = placer.generatePlatforms(1)

    assert(platforms.length === 1, 'Should generate first platform')

    const distance = Math.hypot(platforms[0].x - ground.x, platforms[0].y - ground.y)
    assert(distance <= 100, `First platform should be within 100px of ground (was ${distance.toFixed(1)}px)`)
  })

  test('First platform should be above ground', () => {
    const scene = createMockScene()
    const rng = new SeededRandom(12345)
    const placer = new SequentialPlatformPlacer(scene, rng)

    const ground = { x: 400, y: 550, width: 800, left: 0, right: 800, top: 545, bottom: 555 }
    placer.initialize(ground)

    const platforms = placer.generatePlatforms(1)

    assert(platforms[0].y < ground.y, 'First platform should be above ground')
  })

  test('First platform should have random X across screen width', () => {
    const scene = createMockScene()
    const placer1 = new SequentialPlatformPlacer(scene, new SeededRandom(1))
    const placer2 = new SequentialPlatformPlacer(scene, new SeededRandom(2))
    const placer3 = new SequentialPlatformPlacer(scene, new SeededRandom(3))

    const ground = { x: 400, y: 550, width: 800, left: 0, right: 800, top: 545, bottom: 555 }

    placer1.initialize(ground)
    placer2.initialize(ground)
    placer3.initialize(ground)

    const p1 = placer1.generatePlatforms(1)[0]
    const p2 = placer2.generatePlatforms(1)[0]
    const p3 = placer3.generatePlatforms(1)[0]

    assert(p1.x !== p2.x || p2.x !== p3.x, 'Different seeds should produce different X positions')
  })

  // ============================================================================
  // SEQUENTIAL PLACEMENT TESTS
  // ============================================================================

  test('Second platform should be placed relative to first', () => {
    const scene = createMockScene()
    const rng = new SeededRandom(12345)
    const placer = new SequentialPlatformPlacer(scene, rng)

    const ground = { x: 400, y: 550, width: 800, left: 0, right: 800, top: 545, bottom: 555 }
    placer.initialize(ground)

    const platforms = placer.generatePlatforms(2)

    assert(platforms.length === 2, 'Should generate 2 platforms')

    const distance = Math.hypot(platforms[1].x - platforms[0].x, platforms[1].y - platforms[0].y)
    assert(distance <= 100, `Second platform should be within 100px of first (was ${distance.toFixed(1)}px)`)
  })

  test('Platforms should spread horizontally', () => {
    const scene = createMockScene()
    const rng = new SeededRandom(54321)
    const placer = new SequentialPlatformPlacer(scene, rng)

    const ground = { x: 400, y: 550, width: 800, left: 0, right: 800, top: 545, bottom: 555 }
    placer.initialize(ground)

    const platforms = placer.generatePlatforms(5)

    // Check that platforms have varied X positions (not stacked vertically)
    const xPositions = platforms.map(p => p.x)
    const xRange = Math.max(...xPositions) - Math.min(...xPositions)

    assert(xRange > 200, `Platforms should spread horizontally (range was ${xRange.toFixed(0)}px)`)
  })

  test('Platform distances should favor longer jumps (80-95px)', () => {
    const scene = createMockScene()
    const rng = new SeededRandom(99999)
    const placer = new SequentialPlatformPlacer(scene, rng)

    const ground = { x: 400, y: 550, width: 800, left: 0, right: 800, top: 545, bottom: 555 }
    placer.initialize(ground)

    const platforms = placer.generatePlatforms(5)

    // Check distances between consecutive platforms
    for (let i = 1; i < platforms.length; i++) {
      const distance = Math.hypot(
        platforms[i].x - platforms[i - 1].x,
        platforms[i].y - platforms[i - 1].y
      )
      assert(distance >= 60, `Distance should be at least 60px (was ${distance.toFixed(1)}px)`)
      assert(distance <= 100, `Distance should be at most 100px (was ${distance.toFixed(1)}px)`)
    }
  })

  test('Majority of platforms should be placed higher than previous', () => {
    const scene = createMockScene()
    const rng = new SeededRandom(77777)
    const placer = new SequentialPlatformPlacer(scene, rng)

    const ground = { x: 400, y: 550, width: 800, left: 0, right: 800, top: 545, bottom: 555 }
    placer.initialize(ground)

    const platforms = placer.generatePlatforms(10)

    let higherCount = 0
    for (let i = 1; i < platforms.length; i++) {
      if (platforms[i].y < platforms[i - 1].y) {
        higherCount++
      }
    }

    const percentage = higherCount / (platforms.length - 1)
    assert(percentage >= 0.5, `At least 50% should be higher (was ${(percentage * 100).toFixed(0)}%)`)
  })

  // ============================================================================
  // COLLISION AVOIDANCE TESTS
  // ============================================================================

  test('Platforms should not overlap', () => {
    const scene = createMockScene()
    const rng = new SeededRandom(11111)
    const placer = new SequentialPlatformPlacer(scene, rng)

    const ground = { x: 400, y: 550, width: 800, left: 0, right: 800, top: 545, bottom: 555 }
    placer.initialize(ground)

    const platforms = placer.generatePlatforms(10)

    // Check all pairs for overlap
    for (let i = 0; i < platforms.length; i++) {
      for (let j = i + 1; j < platforms.length; j++) {
        const p1 = platforms[i]
        const p2 = platforms[j]

        const horizontalOverlap = p1.right > p2.left && p1.left < p2.right
        const verticalOverlap = p1.bottom > p2.top && p1.top < p2.bottom

        assert(!(horizontalOverlap && verticalOverlap), `Platform ${i} and ${j} should not overlap`)
      }
    }
  })

  test('Platforms should maintain minimum spacing', () => {
    const scene = createMockScene()
    const rng = new SeededRandom(22222)
    const placer = new SequentialPlatformPlacer(scene, rng, { minPlatformSpacing: 40 })

    const ground = { x: 400, y: 550, width: 800, left: 0, right: 800, top: 545, bottom: 555 }
    placer.initialize(ground)

    const platforms = placer.generatePlatforms(8)

    // Check all pairs for minimum spacing
    for (let i = 0; i < platforms.length; i++) {
      for (let j = i + 1; j < platforms.length; j++) {
        const distance = Math.hypot(
          platforms[i].x - platforms[j].x,
          platforms[i].y - platforms[j].y
        )

        assert(distance >= 40, `Platforms ${i} and ${j} should be at least 40px apart (was ${distance.toFixed(1)}px)`)
      }
    }
  })

  // ============================================================================
  // BOUNDS TESTS
  // ============================================================================

  test('All platforms should be within screen bounds', () => {
    const scene = createMockScene()
    const rng = new SeededRandom(33333)
    const placer = new SequentialPlatformPlacer(scene, rng)

    const ground = { x: 400, y: 550, width: 800, left: 0, right: 800, top: 545, bottom: 555 }
    placer.initialize(ground)

    const platforms = placer.generatePlatforms(10)

    platforms.forEach((p, i) => {
      assert(p.x >= 50, `Platform ${i} should be at least 50px from left edge`)
      assert(p.x <= 750, `Platform ${i} should be at least 50px from right edge`)
      assert(p.y >= 100, `Platform ${i} should be at least 100px from top`)
      assert(p.y <= 520, `Platform ${i} should be at least 30px above ground`)
    })
  })

  // ============================================================================
  // EDGE CASES
  // ============================================================================

  test('Should handle generating 0 platforms', () => {
    const scene = createMockScene()
    const rng = new SeededRandom(44444)
    const placer = new SequentialPlatformPlacer(scene, rng)

    const ground = { x: 400, y: 550, width: 800, left: 0, right: 800, top: 545, bottom: 555 }
    placer.initialize(ground)

    const platforms = placer.generatePlatforms(0)

    assert(platforms.length === 0, 'Should return empty array for 0 count')
  })

  test('Should handle generating many platforms', () => {
    const scene = createMockScene()
    const rng = new SeededRandom(55555)
    const placer = new SequentialPlatformPlacer(scene, rng)

    const ground = { x: 400, y: 550, width: 800, left: 0, right: 800, top: 545, bottom: 555 }
    placer.initialize(ground)

    const platforms = placer.generatePlatforms(20)

    // May not generate all 20 (due to constraints), but should generate some
    assert(platforms.length >= 5, `Should generate at least 5 platforms (got ${platforms.length})`)
  })

  // ============================================================================
  // SUMMARY
  // ============================================================================

  console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed`)

  if (failed === 0) {
    console.log('✅ All tests passed!')
  } else {
    console.log('❌ Some tests failed')
  }

  return { passed, failed }
}

// Export for use in browser console or test runner
if (typeof window !== 'undefined') {
  window.runSequentialPlacerTests = runTests
}
