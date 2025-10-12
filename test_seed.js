// Test seed generation using the actual SeededRandom class
import { SeededRandom } from './app/javascript/game/utils/SeededRandom.js'

// Simulate level generation with seed 501959
const seed = 501959
const rng = new SeededRandom(seed)

// Screen dimensions (typical)
const width = 800
const height = 600
const groundY = height - 50

console.log(`=== SEED ${seed} LEVEL GENERATION ===\n`)

// 1. Platform generation
const platformCount = rng.nextInt(2, 8)
console.log(`Platform count: ${platformCount}\n`)

const platformPositions = []
const spacing = (width - 200) / (platformCount + 1)

for (let i = 0; i < platformCount; i++) {
  const x = 100 + spacing * (i + 1)
  const y = height - (100 + rng.nextFloat(0, 150))
  platformPositions.push({ x, y })
  console.log(`Platform ${i + 1}: x=${x.toFixed(2)}, y=${y.toFixed(2)} (${(height - y).toFixed(2)} above ground)`)
}

// 2. Collectible generation
const collectibles = ["Ruby", "JavaScript", "Git"]
console.log(`\nCollectibles:\n`)

collectibles.forEach((name, index) => {
  let x, y
  const placementType = rng.next()

  if (placementType < 0.3 || platformPositions.length === 0) {
    x = 100 + rng.nextFloat(0, width - 200)
    y = groundY - 60 - rng.nextFloat(0, 40)
    console.log(`${name}: GROUND at x=${x.toFixed(2)}, y=${y.toFixed(2)}`)
  } else if (placementType < 0.7) {
    const platform = rng.choice(platformPositions)
    const aboveOrBelow = rng.nextBoolean() ? -1 : 1
    const verticalOffset = 40 + rng.nextFloat(0, 40)
    const horizontalOffset = rng.nextFloat(-50, 50)

    x = platform.x + horizontalOffset
    y = platform.y + (aboveOrBelow * verticalOffset)
    console.log(`${name}: ${aboveOrBelow > 0 ? 'BELOW' : 'ABOVE'} platform at x=${x.toFixed(2)}, y=${y.toFixed(2)}`)
    console.log(`  (Platform at x=${platform.x.toFixed(2)}, y=${platform.y.toFixed(2)})`)
  } else {
    if (platformPositions.length >= 2) {
      const idx1 = rng.nextInt(0, platformPositions.length)
      let idx2 = rng.nextInt(0, platformPositions.length)
      while (idx2 === idx1 && platformPositions.length > 1) {
        idx2 = rng.nextInt(0, platformPositions.length)
      }

      const platform1 = platformPositions[idx1]
      const platform2 = platformPositions[idx2]

      x = (platform1.x + platform2.x) / 2 + rng.nextFloat(-25, 25)
      y = (platform1.y + platform2.y) / 2 + rng.nextFloat(-30, 30)
      console.log(`${name}: BETWEEN platforms at x=${x.toFixed(2)}, y=${y.toFixed(2)}`)
      console.log(`  (Between platform ${idx1 + 1} and ${idx2 + 1})`)
    } else {
      x = 100 + rng.nextFloat(0, width - 200)
      y = groundY - 60 - rng.nextFloat(0, 40)
      console.log(`${name}: GROUND (fallback) at x=${x.toFixed(2)}, y=${y.toFixed(2)}`)
    }
  }

  // Bounds check
  const clampedX = Math.max(50, Math.min(width - 50, x))
  const clampedY = Math.max(50, Math.min(groundY - 30, y))

  if (clampedX !== x || clampedY !== y) {
    console.log(`  ⚠️  CLAMPED: x=${clampedX.toFixed(2)}, y=${clampedY.toFixed(2)}`)
  }
})

console.log(`\n=== ANALYSIS ===`)
console.log(`Ground level: y=${groundY}`)
console.log(`Player jump height: ~100 units`)
console.log(`Player spawn: x=100, y=${height - 150}`)
