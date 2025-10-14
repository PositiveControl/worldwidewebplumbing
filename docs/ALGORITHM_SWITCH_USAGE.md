# Platform Algorithm Switching - Usage Guide

## ✅ Integration Complete!

The Service Pattern has been integrated into WorldLayoutManager. You can now switch between platform placement algorithms with a single config change.

## How to Switch Algorithms

### 1. Edit the Configuration File

**File**: `app/javascript/game/config/platform_config.js`

```javascript
export const PlatformConfig = {
  // Change this value to switch algorithms:
  PLACEMENT_ALGORITHM: 'sequential', // or 'connectivity'

  // ... rest of config ...
}
```

### 2. Refresh the Game

That's it! Just refresh your browser.

## Available Algorithms

### Sequential (Default)
```javascript
PLACEMENT_ALGORITHM: 'sequential'
```

**Behavior:**
- First platform: Random X position, within jump range of ground
- Each subsequent platform: Placed relative to **previous** platform
- **50% left, 50% right** (horizontal spread)
- **Distance**: 80-95px (favors longer jumps)
- **70% upward, 30% same level**

**Best for:**
- Traditional platformer feel
- Horizontal progression
- Clear player path across screen

### Connectivity (Legacy)
```javascript
PLACEMENT_ALGORITHM: 'connectivity'
```

**Behavior:**
- Each platform placed relative to **any reachable surface**
- Random branching creates exploratory layouts
- 85% horizontal, 15% vertical bias
- Platforms may cluster in areas

**Best for:**
- More organic, exploratory levels
- Non-linear progression
- Puzzle-like layouts

## Console Output

When the game loads, you'll see:

```
🎯 PlatformPlacementService: Active algorithm = SEQUENTIAL
🏗️ WorldLayoutManager: Generating 6 platforms
🎯 Sequential placement: Generating 6 platforms
  ✓ Platform 0: (250, 480)
  ✓ Platform 1: (335, 450)
  ✓ Platform 2: (425, 405)
✓ Generated 6/6 platforms (sequential)
🔍 Pathfinder Validation:
  Total platforms: 6
  Reachable: 6
  Unreachable: 0
```

## Testing

### Run Tests for Sequential Algorithm

In browser console:
```javascript
window.runSequentialPlacerTests()
```

Expected output:
```
🧪 Running SequentialPlatformPlacer Tests...
✅ Should initialize with ground
✅ First platform should be within jump reach of ground
✅ Platforms should spread horizontally
... (21 tests total)
📊 Test Results: 21 passed, 0 failed
✅ All tests passed!
```

### Compare Algorithms with Same Seed

1. Load level with seed (e.g., `?seed=760485`)
2. Note platform positions
3. Change `PLACEMENT_ALGORITHM` in config
4. Refresh and compare layout

### Debug Visualization

Enable debug mode in `LevelScene.js`:
```javascript
this.worldLayoutManager = new WorldLayoutManager(this, this.rng, {
  width,
  height,
  groundY,
  debugMode: true  // Shows visual overlay
})
```

You'll see:
- Green platforms = Reachable
- Red platforms = Unreachable (shouldn't happen with sequential!)
- Circles = Jump reach radius
- Legend with counts

## Troubleshooting

### No Platforms Generated

Check console for:
```
⚠️ Could not generate platform N (no valid position)
```

**Solution**: Algorithm couldn't find valid positions. Try:
- Reducing platform count
- Adjusting jump reach in config
- Checking for constraint conflicts

### All Platforms in Center

This was the original bug! Sequential algorithm fixes this by:
- Random X spawn from ground
- Horizontal left/right placement
- Should now see platforms across full screen width

### Platforms Unreachable

Check pathfinder validation output:
```
⚠️ LAYOUT HAS UNREACHABLE PLATFORMS
```

If this happens with sequential algorithm, it's a bug - please report!

## Architecture

```
WorldLayoutManager
    ↓ delegates to
PlatformPlacementService
    ↓ routes to
SequentialPlatformPlacer (active)
    or
#generateConnectivity (fallback)
```

The service pattern means:
- WorldLayoutManager doesn't know which algorithm is active
- Easy to add new algorithms later
- Clean separation of concerns
- Testable in isolation

## Configuration Options

### Sequential Settings
```javascript
sequential: {
  minJumpDist: 80,              // Minimum jump distance
  maxJumpDist: 95,              // Maximum (favor longer)
  verticalUpProbability: 0.7,   // 70% chance go up
  verticalUpRange: [20, 60],    // How much higher (px)
  verticalSameRange: [-10, 10]  // Same level variation
}
```

### Connectivity Settings
```javascript
connectivity: {
  horizontalBias: 0.85,     // 85% horizontal placement
  verticalClimbChance: 0.15,// 15% vertical climb
  minYGap: 60               // Min vertical gap between platforms
}
```

## Next Steps

1. ✅ **Test with problematic seeds** (760485, 777262, etc.)
2. ✅ **Compare layouts** between algorithms
3. ✅ **Tune parameters** if needed
4. ✅ **Choose default** algorithm for production

## Future: Adding New Algorithms

To add a new algorithm:

1. Create placer class implementing interface:
   ```javascript
   class MyPlacer {
     initialize(ground) { }
     generatePlatforms(count) { }
     getPlatforms() { }
   }
   ```

2. Add to `PlatformPlacementService.js`:
   ```javascript
   case 'myalgorithm':
     return this.#generateMyAlgorithm(count, ground)
   ```

3. Add config in `platform_config.js`:
   ```javascript
   myalgorithm: {
     // ... settings ...
   }
   ```

4. Use it:
   ```javascript
   PLACEMENT_ALGORITHM: 'myalgorithm'
   ```

That's it! The service pattern makes it easy to extend.
