# Sequential Platform Placer Integration Guide

## Overview

The `SequentialPlatformPlacer` is a drop-in replacement for the current platform generation algorithm in `WorldLayoutManager`. It uses sequential placement where each platform is placed relative to the **previous** platform, creating horizontal progression across the scene.

## Algorithm Summary

**First Platform:**
- Random X coordinate within screen bounds (150-650px)
- Y coordinate within jump range of ground (40-100px above ground)
- Unobstructed path from ground

**Subsequent Platforms:**
- Placed relative to **previous** platform (not random source)
- **50% chance** left, 50% chance right (horizontal)
- **Distance**: 80-95px (favors longer jumps)
- **70% chance** higher, 30% chance same level/lower
- **Y offset**: 20-60px upward, or -10 to +10px for same level

This creates a natural horizontal progression instead of random branching.

## Testing

### Run Tests

Tests are exposed to the browser console for manual verification:

```javascript
// In browser console after page load
window.runSequentialPlacerTests()
```

### Test Scenarios Covered

1. **Initialization**: Ground setup, empty state
2. **First Platform**: Jump reach, random X, above ground
3. **Sequential Placement**: Relative positioning, horizontal spread
4. **Distance Requirements**: 60-100px between platforms
5. **Vertical Bias**: 70% upward placement
6. **Collision Avoidance**: No overlaps, minimum spacing
7. **Bounds Checking**: All platforms within screen
8. **Edge Cases**: 0 platforms, many platforms

## Integration

### Option 1: Replace WorldLayoutManager's Algorithm

Edit `WorldLayoutManager.js`:

```javascript
import { SequentialPlatformPlacer } from "game/utils/SequentialPlatformPlacer"

export class WorldLayoutManager {
  constructor(scene, rng, config = {}) {
    // ... existing code ...

    // Add sequential placer
    this.sequentialPlacer = new SequentialPlatformPlacer(scene, rng, {
      width: config.width,
      height: config.height,
      groundY: config.groundY,
      jumpReach: config.jumpReach,
      debugMode: config.debugMode
    })
  }

  generatePlatforms(platformCount) {
    console.log(`🏗️ WorldLayoutManager: Using sequential placement`)

    // Initialize sequential placer with ground
    const groundSurface = {
      x: this.config.width / 2,
      y: this.config.groundY,
      width: this.config.width,
      left: 0,
      right: this.config.width,
      top: this.config.groundY - 5,
      bottom: this.config.groundY + 5
    }

    this.sequentialPlacer.initialize(groundSurface)

    // Generate platforms sequentially
    this.platforms = this.sequentialPlacer.generatePlatforms(platformCount)

    // Add to reachable surfaces
    this.platforms.forEach(platform => {
      this.#addReachableSurface(platform)
    })

    // Validate
    this.validateWithPathfinder()

    return this.platforms
  }
}
```

### Option 2: Use Standalone in PlatformGenerator

Edit `PlatformGenerator.js`:

```javascript
import { SequentialPlatformPlacer } from "game/utils/SequentialPlatformPlacer"

export class PlatformGenerator {
  generate(templateConfig = null, layoutManager = null) {
    const platformGroup = this.scene.physics.add.staticGroup()
    const positions = []

    let platformCount = templateConfig?.count || this.rng.nextInt(2, 8)

    // Use sequential placer instead of layout manager
    const placer = new SequentialPlatformPlacer(this.scene, this.rng, {
      width: this.config.width,
      height: this.config.height,
      groundY: this.config.groundY,
      debugMode: false
    })

    const groundSurface = {
      x: this.config.width / 2,
      y: this.config.groundY,
      width: this.config.width,
      left: 0,
      right: this.config.width,
      top: this.config.groundY - 5,
      bottom: this.config.groundY + 5
    }

    placer.initialize(groundSurface)
    const platforms = placer.generatePlatforms(platformCount)

    // Create Phaser sprites
    platforms.forEach(platform => {
      const sprite = this.#createPlatformSprite(platform)
      platformGroup.add(sprite)
      positions.push({ x: platform.x, y: platform.y, width: platform.width })
    })

    return { platformGroup, positions }
  }
}
```

### Option 3: Feature Flag Toggle

For A/B testing or gradual rollout:

```javascript
// In LevelScene.js or config
const USE_SEQUENTIAL_PLACEMENT = true

// In WorldLayoutManager.js
generatePlatforms(platformCount) {
  if (USE_SEQUENTIAL_PLACEMENT) {
    return this.#generateSequential(platformCount)
  } else {
    return this.#generateConnectivity(platformCount)
  }
}
```

## Configuration Options

```javascript
{
  width: 800,              // Screen width
  height: 600,             // Screen height
  groundY: 550,            // Ground Y position
  jumpReach: 100,          // Max jump distance (circular)
  minJumpDist: 80,         // Minimum distance between platforms
  maxJumpDist: 95,         // Maximum distance (favor longer jumps)
  verticalUpProbability: 0.7,  // 70% chance to go up
  verticalUpRange: [20, 60],   // How much higher (px)
  verticalSameRange: [-10, 10], // Same level variation
  minPlatformSpacing: 40,  // Minimum spacing between any platforms
  playerHeight: 40,        // For clearance checks
  debugMode: false         // Enable debug logging
}
```

## Expected Results

### Before (Current System):
```
Platform 0: (390, 470)
Platform 1: (395, 420)  ← Stacked vertically
Platform 2: (388, 365)  ← Stacked vertically
Platform 3: (392, 315)  ← Stacked vertically
```
**Issue**: All platforms cluster around X=390 (vertical column)

### After (Sequential System):
```
Platform 0: (250, 480)
Platform 1: (335, 450)  ← Right of previous, slightly up
Platform 2: (425, 405)  ← Right of previous, higher
Platform 3: (520, 370)  ← Right of previous, higher
Platform 4: (435, 340)  ← Left of previous, higher
```
**Result**: Horizontal spread across screen, natural platformer layout

## Debugging

Enable debug mode to see placement decisions:

```javascript
const placer = new SequentialPlatformPlacer(scene, rng, { debugMode: true })
```

Console output:
```
🎯 Sequential placement: Generating 5 platforms
  ✓ Platform 0: (250, 480)
  ✓ Platform 1: (335, 450)
  ✗ Platform 2 attempt rejected: Too far
  ✗ Platform 2 attempt rejected: Overlaps platform 1
  ✓ Platform 2: (425, 405)
✓ Generated 5/5 platforms (sequential)
```

## Comparison with PathfinderValidator

The sequential placer still works with the PathfinderValidator:

```javascript
// After generating platforms
const validation = pathfinderValidator.validateLayout()
console.log(validation.report)
```

All platforms generated by sequential placer should pass validation since they're placed within jump reach sequentially.

## Next Steps

1. **Run tests**: `window.runSequentialPlacerTests()` in browser console
2. **Choose integration option** (1, 2, or 3 above)
3. **Test with problem seeds** (760485, 777262, etc.)
4. **Compare layouts** using debug mode
5. **Validate with pathfinder** to confirm reachability
