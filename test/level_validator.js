// Level Generation Validator
// Tests level seeds for playability and accessibility
import { SeededRandom } from '../app/javascript/game/utils/SeededRandom.js'

const GAME_CONFIG = {
  width: 800,
  height: 600,
  groundY: 550,
  playerSpawn: { x: 100, y: 450 },
  playerJumpHeight: 100,
  playerWidth: 30,
  playerHeight: 45,
  platformHeight: 20,
  // Platforms now have variable width (5-11 characters, 50-110 units)
  minPlatformWidth: 50,
  maxPlatformWidth: 110
}

class LevelValidator {
  constructor(seed) {
    this.seed = seed
    this.rng = new SeededRandom(seed)
    this.platforms = []
    this.collectibles = []
    this.errors = []
    this.warnings = []
  }

  generateLevel() {
    const { width, height, groundY } = GAME_CONFIG

    // Generate platforms with variable sizes
    const platformCount = this.rng.nextInt(2, 8)
    const spacing = (width - 200) / (platformCount + 1)

    // Match the game's logic: platforms are reachable from ground
    const maxJumpReach = groundY - 100 // y=450
    const minPlatformY = maxJumpReach // y=450 (exactly at jump reach)
    const maxPlatformY = groundY - 30 // y=520

    const minHorizontalSpacing = 60
    const minVerticalSpacing = 40

    for (let i = 0; i < platformCount; i++) {
      // Variable platform size: 5-11 characters
      const platformLength = this.rng.nextInt(5, 12)
      const platformWidth = platformLength * 10

      let x, y, attempts = 0
      let validPosition = false

      // Try to find a valid position (max 10 attempts)
      while (!validPosition && attempts < 10) {
        const baseX = 100 + spacing * (i + 1)
        x = baseX + this.rng.nextFloat(-20, 20)
        y = minPlatformY + this.rng.nextFloat(0, maxPlatformY - minPlatformY)

        // Check for overlaps with existing platforms
        validPosition = true
        for (const existing of this.platforms) {
          // Bounding box overlap detection
          const xOverlap = Math.abs(x - existing.x) < (platformWidth / 2 + existing.width / 2)
          const yOverlap = Math.abs(y - existing.y) < (GAME_CONFIG.platformHeight + GAME_CONFIG.platformHeight)

          if (xOverlap && yOverlap) {
            validPosition = false
            break
          }

          // Spacing check (prevent clustering)
          const xDist = Math.abs(x - existing.x)
          const yDist = Math.abs(y - existing.y)

          if (xDist < minHorizontalSpacing && yDist < minVerticalSpacing) {
            validPosition = false
            break
          }
        }

        attempts++
      }

      this.platforms.push({
        id: i + 1,
        x,
        y,
        width: platformWidth,
        height: GAME_CONFIG.platformHeight
      })
    }

    // Generate collectibles
    const collectibleNames = ["Ruby", "JavaScript", "Git"]
    collectibleNames.forEach((name, index) => {
      const placement = this.generateCollectiblePosition()
      this.collectibles.push({ name, ...placement })
    })
  }

  generateCollectiblePosition() {
    const { width, groundY } = GAME_CONFIG
    let x, y, type

    const placementType = this.rng.next()

    if (placementType < 0.3 || this.platforms.length === 0) {
      x = 100 + this.rng.nextFloat(0, width - 200)
      y = groundY - 60 - this.rng.nextFloat(0, 40)
      type = 'GROUND'
    } else if (placementType < 0.7) {
      const platform = this.rng.choice(this.platforms)
      const aboveOrBelow = this.rng.nextBoolean() ? -1 : 1
      const verticalOffset = 40 + this.rng.nextFloat(0, 40)
      const horizontalOffset = this.rng.nextFloat(-50, 50)
      x = platform.x + horizontalOffset
      y = platform.y + (aboveOrBelow * verticalOffset)
      type = aboveOrBelow > 0 ? 'BELOW_PLATFORM' : 'ABOVE_PLATFORM'
    } else {
      if (this.platforms.length >= 2) {
        const idx1 = this.rng.nextInt(0, this.platforms.length)
        let idx2 = this.rng.nextInt(0, this.platforms.length)
        while (idx2 === idx1 && this.platforms.length > 1) {
          idx2 = this.rng.nextInt(0, this.platforms.length)
        }
        const platform1 = this.platforms[idx1]
        const platform2 = this.platforms[idx2]
        x = (platform1.x + platform2.x) / 2 + this.rng.nextFloat(-25, 25)
        y = (platform1.y + platform2.y) / 2 + this.rng.nextFloat(-30, 30)
        type = 'BETWEEN_PLATFORMS'
      } else {
        x = 100 + this.rng.nextFloat(0, width - 200)
        y = groundY - 60 - this.rng.nextFloat(0, 40)
        type = 'GROUND'
      }
    }

    x = Math.max(50, Math.min(width - 50, x))
    y = Math.max(50, Math.min(groundY - 30, y))

    return { x, y, type }
  }

  // Test 1: Platform reachability from ground
  testPlatformReachabilityFromGround() {
    const { playerSpawn, playerJumpHeight, groundY } = GAME_CONFIG
    const maxReachFromGround = groundY - playerJumpHeight

    let reachableCount = 0
    this.platforms.forEach(platform => {
      if (platform.y >= maxReachFromGround) {
        reachableCount++
      } else {
        this.errors.push({
          type: 'UNREACHABLE_PLATFORM',
          message: `Platform ${platform.id} at y=${platform.y.toFixed(2)} is unreachable from ground (max reach: y=${maxReachFromGround})`,
          platform: platform.id
        })
      }
    })

    if (reachableCount === 0) {
      this.errors.push({
        type: 'NO_REACHABLE_PLATFORMS',
        message: 'No platforms are reachable from ground level!'
      })
    }

    return reachableCount > 0
  }

  // Test 2: Platform reachability chain (can reach all platforms from spawn)
  testPlatformReachabilityChain() {
    const { playerSpawn, playerJumpHeight, groundY } = GAME_CONFIG

    // Build reachability graph
    const reachable = new Set()

    // Check which platforms are reachable from ground
    this.platforms.forEach(platform => {
      const maxReachFromGround = groundY - playerJumpHeight
      if (platform.y >= maxReachFromGround) {
        reachable.add(platform.id)
      }
    })

    // Check which platforms are reachable from other platforms
    let changed = true
    while (changed) {
      changed = false
      this.platforms.forEach(target => {
        if (reachable.has(target.id)) return

        this.platforms.forEach(source => {
          if (!reachable.has(source.id)) return

          const maxReachFromSource = source.y - playerJumpHeight
          const horizontalDistance = Math.abs(target.x - source.x)

          // Can reach if within jump height and horizontal distance is reasonable
          if (target.y >= maxReachFromSource && horizontalDistance < 200) {
            reachable.add(target.id)
            changed = true
          }
        })
      })
    }

    const unreachable = this.platforms.filter(p => !reachable.has(p.id))
    unreachable.forEach(platform => {
      this.errors.push({
        type: 'UNREACHABLE_PLATFORM_CHAIN',
        message: `Platform ${platform.id} cannot be reached from any other platform`,
        platform: platform.id
      })
    })

    return unreachable.length === 0
  }

  // Test 3: Platform overlap/obstruction
  testPlatformOverlap() {
    for (let i = 0; i < this.platforms.length; i++) {
      for (let j = i + 1; j < this.platforms.length; j++) {
        const p1 = this.platforms[i]
        const p2 = this.platforms[j]

        // Check if platforms overlap
        const xOverlap = Math.abs(p1.x - p2.x) < (p1.width / 2 + p2.width / 2)
        const yOverlap = Math.abs(p1.y - p2.y) < (p1.height + p2.height)

        if (xOverlap && yOverlap) {
          this.errors.push({
            type: 'PLATFORM_OVERLAP',
            message: `Platform ${p1.id} overlaps with Platform ${p2.id}`,
            platforms: [p1.id, p2.id]
          })
        }

        // Check if one platform obstructs jumping to another
        // If p2 is above p1, and p1 is between player and p2, it might obstruct
        if (p2.y < p1.y && p1.x > 100 && p1.x < p2.x) {
          const jumpArc = this.calculateJumpArc(p1, p2)
          if (jumpArc.obstructed) {
            this.warnings.push({
              type: 'PLATFORM_OBSTRUCTION',
              message: `Platform ${p1.id} may obstruct jumping from ground/platform to Platform ${p2.id}`,
              platforms: [p1.id, p2.id]
            })
          }
        }
      }
    }

    return this.errors.filter(e => e.type === 'PLATFORM_OVERLAP').length === 0
  }

  calculateJumpArc(from, to) {
    // Simplified jump arc calculation
    const horizontalDist = Math.abs(to.x - from.x)
    const verticalDist = Math.abs(to.y - from.y)

    // If platform is in the path and at similar or higher elevation, it obstructs
    return {
      obstructed: horizontalDist < 150 && verticalDist < 50
    }
  }

  // Test 4: Collectible reachability
  testCollectibleReachability() {
    const { playerJumpHeight, groundY } = GAME_CONFIG

    this.collectibles.forEach(collectible => {
      let reachable = false

      // Check if reachable from ground
      if (collectible.y >= groundY - playerJumpHeight - 60) {
        reachable = true
      }

      // Check if reachable from any platform
      this.platforms.forEach(platform => {
        const maxReachFromPlatform = platform.y - playerJumpHeight
        const horizontalDistance = Math.abs(collectible.x - platform.x)

        if (collectible.y >= maxReachFromPlatform && horizontalDistance < 100) {
          reachable = true
        }
      })

      if (!reachable) {
        this.errors.push({
          type: 'UNREACHABLE_COLLECTIBLE',
          message: `Collectible "${collectible.name}" at (${collectible.x.toFixed(2)}, ${collectible.y.toFixed(2)}) is unreachable`,
          collectible: collectible.name
        })
      }
    })

    return this.errors.filter(e => e.type === 'UNREACHABLE_COLLECTIBLE').length === 0
  }

  // Test 5: Minimum platform spacing
  testPlatformSpacing() {
    const MIN_SPACING = 80 // Minimum horizontal distance between platforms

    for (let i = 0; i < this.platforms.length - 1; i++) {
      const p1 = this.platforms[i]
      const p2 = this.platforms[i + 1]
      const distance = Math.abs(p2.x - p1.x)

      if (distance < MIN_SPACING) {
        this.warnings.push({
          type: 'TIGHT_PLATFORM_SPACING',
          message: `Platforms ${p1.id} and ${p2.id} are very close (${distance.toFixed(2)} units)`,
          platforms: [p1.id, p2.id]
        })
      }
    }

    return true
  }

  // Run all tests
  validate() {
    this.generateLevel()

    const results = {
      seed: this.seed,
      platforms: this.platforms.length,
      collectibles: this.collectibles.length,
      tests: {
        groundReachability: this.testPlatformReachabilityFromGround(),
        chainReachability: this.testPlatformReachabilityChain(),
        platformOverlap: this.testPlatformOverlap(),
        collectibleReachability: this.testCollectibleReachability(),
        platformSpacing: this.testPlatformSpacing()
      },
      errors: this.errors,
      warnings: this.warnings,
      passed: this.errors.length === 0
    }

    return results
  }

  // Print report
  printReport() {
    const results = this.validate()

    console.log(`\n${'='.repeat(60)}`)
    console.log(`LEVEL VALIDATION REPORT - Seed: ${this.seed}`)
    console.log('='.repeat(60))
    console.log(`Platforms: ${results.platforms}`)
    console.log(`Collectibles: ${results.collectibles}`)
    console.log(`Status: ${results.passed ? '✅ PASSED' : '❌ FAILED'}`)
    console.log('='.repeat(60))

    console.log('\nTest Results:')
    Object.entries(results.tests).forEach(([name, passed]) => {
      console.log(`  ${passed ? '✅' : '❌'} ${name}`)
    })

    if (results.errors.length > 0) {
      console.log(`\n❌ Errors (${results.errors.length}):`)
      results.errors.forEach((error, i) => {
        console.log(`  ${i + 1}. [${error.type}] ${error.message}`)
      })
    }

    if (results.warnings.length > 0) {
      console.log(`\n⚠️  Warnings (${results.warnings.length}):`)
      results.warnings.forEach((warning, i) => {
        console.log(`  ${i + 1}. [${warning.type}] ${warning.message}`)
      })
    }

    if (results.passed) {
      console.log('\n✅ All tests passed! Level is playable.')
    } else {
      console.log('\n❌ Level has critical issues and may not be completable.')
    }

    console.log('='.repeat(60) + '\n')

    return results
  }
}

export { LevelValidator, GAME_CONFIG }
