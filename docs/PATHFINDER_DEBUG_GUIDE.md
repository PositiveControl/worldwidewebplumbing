# Pathfinder/Validator Debug Guide

## Overview

The PathfinderValidator system verifies that all platforms in a level are actually reachable by the player using BFS pathfinding and actual jump mechanics.

## Files

- **`app/javascript/game/utils/PathfinderValidator.js`** - Core pathfinding/validation logic
- **`app/javascript/game/managers/WorldLayoutManager.js`** - Integrated validator

## Enabling Debug Mode

To enable debug visualization, set `debugMode: true` in LevelScene:

```javascript
// In LevelScene.js createLevel() method
this.worldLayoutManager = new WorldLayoutManager(this, this.rng, {
  width,
  height,
  groundY,
  debugMode: true  // ← Enable debug mode
})
```

## What You'll See

When debug mode is enabled:

### Console Output
```
🏗️ WorldLayoutManager: Generating 5 platforms (connectivity-based)
✓ Generated 5/5 platforms
🔍 Pathfinder Validation:
  Total platforms: 5
  Reachable: 3
  Unreachable: 2
⚠️ LAYOUT HAS UNREACHABLE PLATFORMS
  - platform_3 at (450, 250)
    Nearest reachable: platform_1 at distance 150.2px
  - platform_4 at (600, 180)
    Nearest reachable: ground at distance 220.5px
```

### Visual Overlay

- **Green platforms (✓)** - Reachable from ground
- **Red platforms (✗)** - UNREACHABLE (shown with X)
- **Green circles** - Jump reach radius (100px) from each surface
- **Yellow boxes** - Collectible reserved spaces
- **Magenta boxes** - Enemy reserved spaces

### Legend
```
DEBUG OVERLAY:
✓ Reachable (3)
✗ Unreachable (2)
```

## How PathfinderValidator Works

1. **Build Reachability Graph**
   - For each surface (ground + platforms), determine which other surfaces are within jump reach
   - Checks: horizontal distance, vertical distance, circular radius, platform width

2. **BFS Pathfinding**
   - Start from ground
   - Visit all surfaces reachable via jump chains
   - Track which surfaces have been visited

3. **Identify Unreachable Platforms**
   - Any platform not visited is unreachable
   - Report nearest reachable surface and distance

## Jump Mechanics Validated

The validator checks realistic jump constraints:

- **Jump Reach**: 100px radius (circular reach)
- **Max Jump Height**: 100px (can't jump too high)
- **Max Jump Distance**: 80px (horizontal limit)
- **Platform Width**: Must be wider than player (30px)

## Using Validator Programmatically

```javascript
// Get validator instance
const validator = worldLayoutManager.getValidator()

// Check if specific position is reachable
const isReachable = validator.isPositionReachable(300, 250)

// Find path to specific platform
const path = validator.findPath('platform_3')
// Returns: ['ground', 'platform_0', 'platform_2', 'platform_3'] or null

// Get validation report
const validation = validator.validateLayout()
console.log(validation.report)
```

## Common Issues & Fixes

### Issue 1: Platform too far
**Symptom**: Platform at distance > 100px from any reachable surface
**Fix**: Reduce distance in `#generateConnectedPlatform` or increase `jumpReach`

### Issue 2: Platform too high
**Symptom**: Platform > 100px above nearest reachable surface
**Fix**: Modify platform generation to prefer level or descending platforms

### Issue 3: Path obstructed
**Symptom**: Platform within reach but path blocked by another platform
**Fix**: Enhance `#isPathObstructed` checking

### Issue 4: Platform too narrow
**Symptom**: Platform width < 30px (player width)
**Fix**: Ensure minimum platform length in generation

## Refining the Algorithm

Based on pathfinder results, you can:

1. **Retry failed platforms**: If validation fails, regenerate that platform
2. **Adjust generation parameters**: Modify distance, angles, height preferences
3. **Add connectivity guarantee**: Only accept platforms that validator confirms as reachable
4. **Remove unreachable platforms**: Filter out platforms that fail validation

## Example: Regenerate Until Valid

```javascript
generatePlatforms(platformCount) {
  const maxAttempts = 3

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    // Generate platforms
    this.platforms = []
    for (let i = 0; i < platformCount; i++) {
      const platform = this.#generateConnectedPlatform(i)
      if (platform) {
        this.platforms.push(platform)
        this.#addReachableSurface(platform)
      }
    }

    // Validate
    const validation = this.validateWithPathfinder()

    if (validation.valid) {
      console.log(`✅ Valid layout on attempt ${attempt + 1}`)
      return this.platforms
    } else {
      console.warn(`❌ Invalid layout on attempt ${attempt + 1}, retrying...`)
    }
  }

  console.error('⚠️ Could not generate valid layout after max attempts')
  return this.platforms
}
```

## Testing Specific Seeds

To test problematic seeds:

1. Enable debug mode
2. Set seed in URL: `http://localhost:3000/game?seed=777262`
3. Check console for validation output
4. Observe visual overlay for unreachable platforms
5. Use browser console to inspect validator:

```javascript
// In browser console
const scene = game.scene.getScene('LevelScene')
const validator = scene.worldLayoutManager.getValidator()
const report = validator.validateLayout()
console.log(report)
```

## Next Steps

With the pathfinder/validator in place, you can now:

1. Identify which seeds produce unreachable platforms
2. See exactly why platforms are unreachable (too far, too high, etc.)
3. Refine the generation algorithm based on real validation data
4. Add automatic retries or corrections when validation fails
