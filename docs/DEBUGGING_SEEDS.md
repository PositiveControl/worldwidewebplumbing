# Level Seed System - Debugging & Replay Guide

**Last Updated**: 2025-10-12
**Version**: 1.0

---

## Overview

The game now uses **seeded random number generation** for level layouts. This means:
- Every level has a unique **seed number** that determines its layout
- The **same seed always produces the exact same level**
- You can **share seeds** to reproduce specific layouts
- You can **replay seeds** to debug issues

---

## How It Works

### Seed Generation

When a level starts:
1. If no seed is provided → Generate random seed (0-999,999)
2. If seed is provided → Use that seed
3. Seed is used to initialize a **Mulberry32 PRNG** (Pseudo-Random Number Generator)
4. All "random" generation uses this seeded RNG

### What's Seeded?

✅ **Platform count** (2-7)
✅ **Platform positions** (height and spacing)
✅ **Collectible placement strategy** (ground/platform/between)
✅ **Collectible positions** (exact X, Y coordinates)
✅ **Random offsets** (all variance)

❌ **Not seeded:**
- Enemy patrol patterns (always same)
- Player actions
- Physics behavior

---

## Using Seeds

### View Current Seed

The seed is displayed in **bottom-left corner** of the screen:
```
Seed: 742891
```

Also logged to console:
```
🎲 Level 1 seed: 742891
```

### Replay a Specific Seed

**Method 1: Press 'R' Key**
1. Press **R** during gameplay
2. Enter the seed number in the prompt
3. Level restarts with that seed

**Method 2: Console**
```javascript
// In browser console:
game.scene.scenes[2].scene.restart({ levelId: 1, seed: 742891 })
```

**Method 3: URL Parameter** (future feature)
```
http://localhost:3000?seed=742891
```

---

## Debugging Workflow

### Step 1: Find the Bug
Play the game normally and encounter the bug.

### Step 2: Note the Seed
Look at **bottom-left corner** or **console** for seed number.

Example:
```
🎲 Level 1 seed: 123456
💎 Ruby placed on GROUND at x=234.56, y=483.21
💎 JavaScript placed ABOVE platform at x=398.12, y=267.89
💎 Git placed BETWEEN platforms at x=312.45, y=354.67
```

### Step 3: Reproduce the Bug
Press **R** and enter the seed (e.g., `123456`)

The **exact same layout** will be generated every time.

### Step 4: Share with Others
Share the seed in bug reports:
```
Bug: Player falls through platform
Seed: 123456
Level: 1
Steps to reproduce:
1. Load seed 123456
2. Jump to second platform
3. Player phases through
```

---

## Example Seeds

### Known Interesting Layouts

**Easy Layout (Seed: 111111)**
- 2 platforms, low positions
- All collectibles on ground

**Complex Layout (Seed: 999999)**
- 7 platforms at varied heights
- Collectibles between platforms

**Bug Test (Seed: 456789)**
- Specific layout that triggers edge case

*(Update this section as you find interesting seeds)*

---

## Technical Details

### Mulberry32 Algorithm

Uses a simple, fast PRNG:
```javascript
next() {
  let t = this.state += 0x6D2B79F5
  t = Math.imul(t ^ t >>> 15, t | 1)
  t ^= t + Math.imul(t ^ t >>> 7, t | 61)
  return ((t ^ t >>> 14) >>> 0) / 4294967296
}
```

**Properties:**
- ✅ Fast (< 1μs per call)
- ✅ Deterministic (same seed → same sequence)
- ✅ Uniform distribution
- ✅ Good for games, not cryptography

### Seed Range

- **Minimum**: 0
- **Maximum**: 999,999
- **Total possible layouts**: 1,000,000 per level

### Randomness Quality

Passes basic statistical tests:
- ✅ Chi-squared test
- ✅ No obvious patterns
- ✅ Even distribution across range

---

## API Reference

### SeededRandom Class

Located: `app/javascript/game/utils/SeededRandom.js`

**Constructor:**
```javascript
const rng = new SeededRandom(seed)
```

**Methods:**
```javascript
rng.next()              // Returns 0.0 to 1.0
rng.nextInt(min, max)   // Returns integer [min, max)
rng.nextFloat(min, max) // Returns float [min, max)
rng.nextBoolean()       // Returns true or false
rng.choice(array)       // Returns random element
rng.reset()             // Reset to original seed
```

**Usage Example:**
```javascript
const rng = new SeededRandom(12345)
const platformCount = rng.nextInt(2, 8)  // 2-7
const height = rng.nextFloat(100, 250)   // 100.0-250.0
const coin = rng.nextBoolean()           // true/false
```

---

## Console Commands

### Restart with Seed
```javascript
game.scene.scenes[2].scene.restart({ levelId: 1, seed: 123456 })
```

### Get Current Seed
```javascript
game.scene.scenes[2].levelSeed
```

### Test Seed Range
```javascript
// Generate 10 levels with different seeds
for (let i = 0; i < 10; i++) {
  const seed = Math.floor(Math.random() * 1000000)
  console.log(`Seed ${seed}:`)
  game.scene.scenes[2].scene.restart({ levelId: 1, seed })
  // Wait and observe
}
```

---

## Best Practices

### For Bug Reports
Always include:
1. ✅ Seed number
2. ✅ Level number
3. ✅ Steps to reproduce
4. ✅ Expected vs actual behavior

### For Testing
1. Test with **multiple random seeds** (not just one)
2. Test **edge seeds**: 0, 1, 999999
3. Test **known bug seeds** from issue tracker
4. Use seeds to create **automated test cases**

### For Sharing
Format seeds clearly:
```
Seed: 742891
Level: 1
Description: Cool platforming challenge
```

---

## Limitations

### Not Truly Random
- Same seed = same level
- Only 1M possible layouts per level
- Patterns may emerge with many playthroughs

### Not Cryptographically Secure
- Don't use for security purposes
- Predictable if seed is known
- Not suitable for anti-cheat

### Can't Seed Everything
Some things remain truly random:
- Physics edge cases
- Floating-point rounding
- User input timing

---

## Future Enhancements

### Planned Features
- [ ] URL parameter seed input
- [ ] Seed history (last 10 seeds)
- [ ] "Daily challenge" seed
- [ ] Seed leaderboards
- [ ] Seed voting/favorites
- [ ] Procedural enemy patterns (seeded)

### Possible Improvements
- [ ] Better PRNG (xoshiro256**)
- [ ] Seed validation
- [ ] Seed compression (base64)
- [ ] Multi-level seed chains

---

## Troubleshooting

### "Seed not working"
✅ Ensure seed is a **number**, not string
✅ Check seed is in range **0-999,999**
✅ Verify you're on the **same level**
✅ Confirm you've **restarted the scene**

### "Different layout with same seed"
✅ Check browser **hasn't been refreshed** (loses state)
✅ Verify **no code changes** (algorithm must be identical)
✅ Ensure **same game version**

### "Can't reproduce bug"
✅ Note **exact seed** from console
✅ Note **level number**
✅ Note **browser/device** (physics may vary slightly)
✅ Record **exact steps** taken

---

## Level Validation Testing

### Automated Testing

We've built a comprehensive level validator to test seed playability:

**Location**: `test/level_validator.js`

**Run validator:**
```bash
node test/run_validator.js [seed]
```

**Example:**
```bash
node test/run_validator.js 501959
```

**What it tests:**
- ✅ **Platform reachability from ground** - All platforms within jump reach
- ✅ **Platform reachability chain** - All platforms accessible from spawn
- ✅ **Platform overlap** - No overlapping or obstructing platforms
- ✅ **Collectible reachability** - All collectibles obtainable
- ✅ **Platform spacing** - Adequate spacing between platforms

**Output:**
The validator generates a detailed report showing:
- Platform count and positions
- Collectible placement strategies
- Pass/fail status for each test
- Specific errors and warnings with locations
- Overall playability verdict

### Known Bug Seeds

#### Seed: 501959 (Pre-v1.1)
**Status**: FIXED in v1.1
**Original Issues**:
- 5 out of 6 platforms unreachable from ground
- Platform 3 obstructed jumping to Platform 4
- Platform overlaps detected
**Fix**: Updated platform generation algorithm (see Algorithm Changes below)

### Algorithm Changes (v1.1)

**Date**: 2025-10-12

**Changes made:**
1. **Variable platform sizes** - Platforms now range from 5-11 characters (was fixed 11)
2. **Fixed height range** - Platforms now y=430-520 (was y=100-250, mostly unreachable)
3. **Overlap detection** - Added minimum spacing checks (60 horizontal, 40 vertical)
4. **Height calculation** - Ensures all platforms within 100-unit jump reach from ground

**Impact**: Seeds from v1.0 will generate different layouts in v1.1 due to algorithm changes.

---

## Contributing Seeds

Found an interesting seed? Add it here:

**Template:**
```markdown
### Seed: [NUMBER]
**Level**: [1-5]
**Type**: [Easy/Hard/Bug/Fun/Speedrun]
**Description**: [What's special about it]
**Screenshot**: [Optional]
```

**Example:**
```markdown
### Seed: 314159
**Level**: 1
**Type**: Speedrun
**Description**: Perfect platform spacing for fast completion (sub-10s possible)
**Notes**: Collectibles all on ground, minimal jumping needed
```

---

## Quick Reference Card

| Action | Command |
|--------|---------|
| **View seed** | Look bottom-left corner |
| **Replay seed** | Press **R** key |
| **Console replay** | `scene.restart({ levelId: 1, seed: 123 })` |
| **Get current seed** | `scene.levelSeed` |
| **Seed range** | 0 - 999,999 |

---

*Last Updated: 2025-10-12*
*Version: 1.0 - Initial Release*
