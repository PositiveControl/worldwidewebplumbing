# Algorithm Switching: Service vs Factory Pattern

## Two Approaches

I've created two approaches for switching between platform placement algorithms. Both are clean and maintainable, but have different trade-offs.

---

## Option 1: Service Pattern (Recommended)

**File**: `app/javascript/game/services/PlatformPlacementService.js`

### How it works:
```javascript
// In WorldLayoutManager constructor
this.placementService = new PlatformPlacementService(scene, rng, config)

// In generatePlatforms()
this.platforms = this.placementService.generatePlatforms(
  count,
  groundSurface,
  (count) => this.#generateConnectivity(count) // Fallback for connectivity
)
```

### Pros:
- ✅ **Single responsibility**: Service handles all algorithm selection logic
- ✅ **No refactoring needed**: Works with existing connectivity code in WorldLayoutManager
- ✅ **Lazy loading**: Only initializes placers that are used
- ✅ **Easy to extend**: Add new algorithms by adding cases to switch statement

### Cons:
- ❌ **Callback dependency**: Connectivity algorithm still lives in WorldLayoutManager
- ❌ **Mixed responsibilities**: WorldLayoutManager still contains generation code

### Code Example:
```javascript
// WorldLayoutManager.js
import { PlatformPlacementService } from "game/services/PlatformPlacementService"

export class WorldLayoutManager {
  constructor(scene, rng, config = {}) {
    // ... existing code ...

    this.placementService = new PlatformPlacementService(scene, rng, {
      width: this.config.width,
      height: this.config.height,
      groundY: this.config.groundY,
      jumpReach: this.config.jumpReach,
      minPlatformSpacing: this.config.minPlatformSpacing,
      debugMode: this.config.debugMode
    })
  }

  generatePlatforms(platformCount) {
    const groundSurface = {
      x: this.config.width / 2,
      y: this.config.groundY,
      width: this.config.width,
      left: 0,
      right: this.config.width,
      top: this.config.groundY - 5,
      bottom: this.config.groundY + 5
    }

    this.platforms = this.placementService.generatePlatforms(
      platformCount,
      groundSurface,
      (count) => this.#generateConnectivity(count)
    )

    // Add to reachable surfaces
    this.platforms.forEach(platform => {
      this.#addReachableSurface(platform)
    })

    // Validate
    this.validateWithPathfinder()

    return this.platforms
  }

  // Keep existing connectivity method as fallback
  #generateConnectivity(platformCount) {
    const platforms = []
    for (let i = 0; i < platformCount; i++) {
      const platform = this.#generateConnectedPlatform(i)
      if (platform) {
        platforms.push(platform)
      }
    }
    return platforms
  }
}
```

---

## Option 2: Factory Pattern (Cleaner Long-term)

**File**: `app/javascript/game/factories/PlatformPlacerFactory.js`

### How it works:
```javascript
// In WorldLayoutManager constructor
this.placer = PlatformPlacerFactory.createPlacer(scene, rng, config)

// In generatePlatforms()
this.placer.initialize(groundSurface)
this.platforms = this.placer.generatePlatforms(count)
```

### Pros:
- ✅ **Complete separation**: WorldLayoutManager doesn't contain any generation logic
- ✅ **Standardized interface**: All placers implement same interface
- ✅ **Testable**: Each placer can be tested independently
- ✅ **True plugin architecture**: Easy to add new algorithms as separate files

### Cons:
- ❌ **Requires refactoring**: Need to extract connectivity algorithm to separate ConnectivityPlacer class
- ❌ **More files**: Each algorithm becomes its own file
- ❌ **Migration effort**: Need to move existing connectivity code

### Code Example:
```javascript
// WorldLayoutManager.js
import { PlatformPlacerFactory } from "game/factories/PlatformPlacerFactory"

export class WorldLayoutManager {
  constructor(scene, rng, config = {}) {
    // ... existing code ...

    this.placer = PlatformPlacerFactory.createPlacer(scene, rng, {
      width: this.config.width,
      height: this.config.height,
      groundY: this.config.groundY,
      jumpReach: this.config.jumpReach,
      minPlatformSpacing: this.config.minPlatformSpacing,
      debugMode: this.config.debugMode
    })
  }

  generatePlatforms(platformCount) {
    const groundSurface = {
      x: this.config.width / 2,
      y: this.config.groundY,
      width: this.config.width,
      left: 0,
      right: this.config.width,
      top: this.config.groundY - 5,
      bottom: this.config.groundY + 5
    }

    // Initialize placer
    this.placer.initialize(groundSurface)

    // Generate platforms
    this.platforms = this.placer.generatePlatforms(platformCount)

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

This requires creating `app/javascript/game/placers/ConnectivityPlacer.js` that extracts all the connectivity logic from WorldLayoutManager.

---

## Recommendation

**Use Option 1 (Service Pattern) for now** because:

1. **Quick to implement** - Works with existing code
2. **No breaking changes** - Doesn't require refactoring
3. **Easy to switch** - Change one line in config file
4. **Can migrate to Factory later** - If we want cleaner separation

**Migrate to Option 2 (Factory Pattern) later** when:

1. We want to add more algorithms (3+)
2. We want to test placers in isolation
3. We want to open-source placers as plugins
4. We have time to refactor connectivity code

---

## Configuration

Both approaches use the same config file:

```javascript
// app/javascript/game/config/platform_config.js
export const PlatformConfig = {
  PLACEMENT_ALGORITHM: 'sequential', // Change to 'connectivity' to switch
  // ... rest of config ...
}
```

**To switch algorithms**: Change `PLACEMENT_ALGORITHM` value and refresh!

---

## Next Steps

1. Choose approach (Service or Factory)
2. I'll implement the integration
3. Test with problematic seeds
4. Compare results between algorithms
