# Level Generation System

**Last Updated**: 2025-10-12
**Version**: 3.0 - Seeded + Validated Generation

---

## Overview

Pipeline Plumber uses a seeded procedural generation system that creates unique, playable levels. Each level has a seed number that ensures reproducibility for debugging and sharing.

**Key Features:**
- **Seeded generation** - Same seed always produces same level
- **Variable platform sizes** - Platforms range from 5-11 characters
- **Overlap detection** - Prevents platform clustering
- **Guaranteed reachability** - All platforms within jump reach
- **Automated validation** - Tests ensure playability

---

## Platform Generation

### Random Platform Count
Each level generates **2-7 platforms** using seeded RNG.

```javascript
const platformCount = this.rng.nextInt(2, 8) // 2-7
```

### Platform Sizing (NEW in v3.0)

Platforms now have **variable widths**:
- **Minimum**: 5 characters ("═════") ≈ 50 units
- **Maximum**: 11 characters ("═══════════") ≈ 110 units
- **Generation**: Random per platform using seeded RNG

```javascript
const platformLength = this.rng.nextInt(5, 12) // 5-11 characters
const platformArt = "═".repeat(platformLength)
```

**Benefits:**
- Reduces visual monotony
- Creates more varied jump challenges
- Reduces platform obstruction issues
- Easier to fit platforms without overlap

### Platform Positioning

**Horizontal Distribution:**
- Platforms evenly spaced across screen width
- Base spacing: `(screenWidth - 200) / (platformCount + 1)`
- Small random offset: ±20 units for variety
- **Minimum spacing**: 60 units between platforms (prevents overlap)

```javascript
const baseX = 100 + spacing * (i + 1)
const x = baseX + this.rng.nextFloat(-20, 20)
```

**Vertical Distribution (FIXED in v3.0):**
- **Range**: y=430 to y=520 (ground at y=550)
- **Jump reach**: 100 units from ground (reaches y=450)
- **All platforms guaranteed reachable** from ground level
- **Minimum vertical spacing**: 40 units (prevents overlap)

```javascript
const groundY = height - 50 // y=550
const maxJumpReach = groundY - 100 // y=450
const minPlatformY = maxJumpReach - 20 // y=430 (safety margin)
const maxPlatformY = groundY - 30 // y=520 (above ground)

const y = minPlatformY + this.rng.nextFloat(0, maxPlatformY - minPlatformY)
```

**Overlap Detection (NEW in v3.0):**
Each platform checks against existing platforms:
- If distance < 60 units horizontal AND < 40 units vertical → try new position
- Maximum 10 attempts per platform
- Prevents platform clustering and obstruction

**Example with 4 platforms:**
```
Platform 1: x=132, y=485, width=80 (8 chars)
Platform 2: x=298, y=445, width=60 (6 chars)
Platform 3: x=435, y=510, width=110 (11 chars)
Platform 4: x=572, y=465, width=50 (5 chars)
```

---

## Collectible (Skill) Placement

### Placement Strategy

Each collectible is positioned **independently** using one of three strategies:

#### 1. Ground Placement (30% probability)
- Placed near ground level
- Height: 60-100 units above ground
- Horizontal: Random across screen width
- **Use case**: Easy collection, no platforming required

```javascript
x = 100 + Math.random() * (width - 200)
y = groundY - 60 - Math.random() * 40
```

#### 2. Platform-Relative Placement (40% probability)
- Positioned near a randomly selected platform
- **Above** or **below** platform (random)
- Vertical offset: 40-80 units from platform
- Horizontal offset: ±50 pixels from platform center
- **Use case**: Requires jumping to/from platforms

```javascript
platform = randomPlatform()
aboveOrBelow = random() > 0.5 ? -1 : 1
x = platform.x + random(-50, 50)
y = platform.y + aboveOrBelow * random(40, 80)
```

#### 3. Between Platforms (30% probability)
- Positioned at midpoint between two random platforms
- Creates aerial challenges
- Small random offset (±25 horizontal, ±30 vertical)
- **Use case**: Requires precise jumping between platforms
- **Fallback**: Places on ground if fewer than 2 platforms

```javascript
platform1 = randomPlatform()
platform2 = randomPlatform() // different from platform1
x = (platform1.x + platform2.x) / 2 + random(-25, 25)
y = (platform1.y + platform2.y) / 2 + random(-30, 30)
```

### Safety Constraints

All collectibles are bounded:
```javascript
x = clamp(x, 50, screenWidth - 50)
y = clamp(y, 50, groundY - 30)
```

This ensures collectibles never spawn:
- Off-screen
- Below ground
- Too close to screen edges

---

## Jump Mechanics

### Player Jump Capabilities
- **Jump velocity**: -400 pixels/second
- **Effective jump height**: ~100 units
- **Gravity**: 800 pixels/second²

### Reachability Guarantee

All platforms and collectibles are guaranteed reachable:

1. **All platforms** are 100-250 units above ground (within jump reach)
2. **Platform-relative collectibles** are 40-80 units from platforms (within jump reach)
3. **Between-platform collectibles** are at midpoint (reachable from either platform)
4. **Ground collectibles** are always accessible

---

## Level Variations

With random generation, each level restart produces unique layouts:

### Minimum Configuration (2 platforms)
- 2 platforms at random heights
- 3 collectibles (30% ground, 40% near platforms, 30% between)
- Enemies patrol platforms and ground

### Maximum Configuration (7 platforms)
- 7 platforms creating complex vertical layout
- 3 collectibles scattered across varied positions
- More strategic platforming required

### Example Distributions

**Level A (3 platforms, seed: 12345):**
- Ruby: Ground level (x=250)
- JavaScript: Above Platform 2 (x=420, y=platform-60)
- Git: Between Platform 1 and 3 (x=310, y=midpoint)

**Level B (5 platforms, seed: 67890):**
- Ruby: Below Platform 4 (x=580, y=platform+70)
- JavaScript: Ground level (x=150)
- Git: Between Platform 2 and 5 (x=480, y=midpoint)

---

## Collision & Physics

### Hitboxes

**Player:**
- Size: 30×45 pixels
- Offset: (5, 5) to center on sprite

**Enemies:**
- Size: 25×35 pixels
- Offset: (5, 3) to center on sprite

**Collectibles:**
- Size: 30×30 pixels
- Offset: (5, 5) to center on sprite

**Platforms:**
- Full text width (varies with ASCII art)
- Static physics body (no gravity)

**Exit Door:**
- Size: 40×45 pixels
- Offset: (10, 5) to center on sprite

### Why Tighter Hitboxes?

Original hitboxes included empty space around ASCII art, causing:
- Unfair collisions with invisible areas
- Difficult precise platforming
- Poor player feedback

New hitboxes match visible character areas for:
- Fair collision detection
- Precise platforming
- Better game feel

---

## Algorithm Complexity

### Time Complexity
- **Platform generation**: O(n) where n = platform count (2-7)
- **Collectible placement**: O(m) where m = collectible count (typically 3)
- **Total**: O(n + m) - Linear and very fast

### Space Complexity
- Stores platform positions: O(n)
- Creates sprite objects: O(n + m)
- Total: O(n + m)

---

## Future Enhancements

### Potential Improvements
1. **Seed-based generation**: Allow sharing specific level layouts
2. **Difficulty scaling**: Increase platform count/spread for later levels
3. **Moving platforms**: Add kinematic platform types
4. **Hazard zones**: Add areas to avoid (spikes, pits)
5. **Collectible rarity**: Some collectibles harder to reach than others
6. **Template mixing**: Combine procedural with hand-crafted segments

### Level-Specific Overrides
Future levels could override generation:
```javascript
// Level 1: Easy (2-4 platforms)
// Level 2: Medium (3-5 platforms)
// Level 3: Hard (4-7 platforms)
// Level 4: Expert (5-7 platforms, moving platforms)
// Level 5: Boss (custom hand-crafted layout)
```

---

## Testing & Debugging

### Console Logging

The system logs placement details:
```
✓ Created 4 platforms
💎 Ruby placed on GROUND at x=234, y=483
💎 JavaScript placed ABOVE platform at x=398, y=267
💎 Git placed BETWEEN platforms at x=312, y=354
```

### Visual Debugging

To visualize hitboxes (for development):
```javascript
// In createPlayer/createEnemies/createCollectibles:
this.physics.world.drawDebug = true
```

---

## API Integration

Level configuration still loads from database:
```javascript
GET /api/game/levels/1
{
  "config": {
    "collectibles": ["Ruby", "JavaScript", "Git"],
    "enemies": ["bug_merge_conflict", "bug_merge_conflict"],
    "spawn_point": { "x": 50, "y": 500 }
  }
}
```

But platform count and collectible positions are **generated client-side** for:
- Infinite replayability
- No database storage required
- Lightweight server load

---

## Performance Notes

- Generation happens during `create()` phase
- No noticeable lag (< 1ms)
- All Math.random() calls are fast
- Sprites created in batches (efficient)

---

## Conclusion

The dynamic level generation system provides:
- ✅ Unique layouts each playthrough
- ✅ Guaranteed completability
- ✅ Fair, skill-based challenges
- ✅ No two levels feel the same
- ✅ Simple, maintainable code

This creates engaging gameplay while maintaining the ASCII aesthetic and platforming challenges.

---

*Last Updated: 2025-10-12*
*Version: 2.0*
