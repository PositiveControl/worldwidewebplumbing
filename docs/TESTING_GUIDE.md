# Level Generation Testing Guide

**Version**: 1.1
**Last Updated**: 2025-10-12

---

## Overview

This guide explains how to test procedurally generated levels for playability and accessibility issues.

---

## Testing Tools

### Level Validator

**Location**: `test/level_validator.js`

A comprehensive testing framework that validates level seeds for playability issues.

**Features:**
- Tests platform reachability from ground
- Verifies complete platform accessibility chains
- Detects overlapping or obstructing platforms
- Validates collectible reachability
- Checks platform spacing

---

## Running Tests

### Basic Usage

Test a specific seed:
```bash
node test/run_validator.js [seed]
```

**Example:**
```bash
node test/run_validator.js 501959
```

### Test Multiple Seeds

```bash
# Test a range of seeds
for seed in 123456 999999 0 42 314159; do
  node test/run_validator.js $seed
done
```

### Exit Codes

- **0** - All tests passed, level is playable
- **1** - Tests failed, level has critical issues

---

## Understanding Test Output

### Sample Output

```
============================================================
LEVEL VALIDATION REPORT - Seed: 501959
============================================================
Platforms: 6
Collectibles: 3
Status: ✅ PASSED
============================================================

Test Results:
  ✅ groundReachability
  ✅ chainReachability
  ✅ platformOverlap
  ✅ collectibleReachability
  ✅ platformSpacing

⚠️  Warnings (1):
  1. [TIGHT_PLATFORM_SPACING] Platforms 4 and 5 are very close (79.73 units)

✅ All tests passed! Level is playable.
============================================================
```

### Test Categories

#### 1. Ground Reachability
**Purpose**: Ensures at least one platform is reachable from ground level
**Failure**: No platforms within 100-unit jump reach from ground
**Fix**: Adjust platform Y range to ensure coverage

#### 2. Chain Reachability
**Purpose**: Verifies all platforms can be reached from spawn
**Failure**: Some platforms unreachable via any jump sequence
**Fix**: Review platform spacing and height distribution

#### 3. Platform Overlap
**Purpose**: Detects overlapping or obstructing platforms
**Failure**: Platforms overlap or block jump arcs
**Fix**: Increase minimum spacing or add overlap detection

#### 4. Collectible Reachability
**Purpose**: Ensures all collectibles can be obtained
**Failure**: Collectible placed beyond reach of all platforms
**Fix**: Adjust collectible placement logic

#### 5. Platform Spacing
**Purpose**: Warns about uncomfortably tight spacing
**Warning**: Platforms too close (< 80 units)
**Note**: This is a warning, not a failure

---

## Writing Tests

### Creating a New Test

Add a new test method to `LevelValidator` class:

```javascript
testNewFeature() {
  // Your test logic here

  if (testFails) {
    this.errors.push({
      type: 'NEW_ERROR_TYPE',
      message: 'Description of the error',
      // Additional context
    })
  }

  return testPasses
}
```

### Running Custom Tests

Edit `validate()` method to include your test:

```javascript
validate() {
  this.generateLevel()

  const results = {
    tests: {
      // ... existing tests
      newFeature: this.testNewFeature()
    }
  }
}
```

---

## Regression Testing

### Bug Seed Database

Document problematic seeds for regression testing:

**Format:**
```markdown
### Seed: [NUMBER]
**Version**: [Game version when bug found]
**Status**: [OPEN/FIXED]
**Issues**:
- Description of bug 1
- Description of bug 2
**Fix**: [Description or PR link]
```

**Example:**
```markdown
### Seed: 501959
**Version**: 1.0
**Status**: FIXED in 1.1
**Issues**:
- 5 out of 6 platforms unreachable from ground
- Platform 3 obstructs jumping to Platform 4
**Fix**: Updated platform height range to y=430-520 (PR #42)
```

### Adding Regression Tests

1. Find problematic seed
2. Document in DEBUGGING_SEEDS.md
3. Add test case to validator
4. Fix generation algorithm
5. Verify seed now passes
6. Keep seed in regression suite

---

## Best Practices

### For Developers

✅ **DO:**
- Run validator on random seeds after algorithm changes
- Test edge cases (seeds: 0, 1, 999999)
- Document all algorithm changes with version numbers
- Keep regression test seeds in documentation
- Test at least 10-20 random seeds before deploying

❌ **DON'T:**
- Change generation algorithm without updating validator
- Deploy without testing multiple seeds
- Remove bug seeds from documentation
- Skip regression testing after fixes

### For Testers

✅ **DO:**
- Note seed number when reporting bugs
- Include full validator output in bug reports
- Test both random and specific seeds
- Verify fixes with original bug seed

❌ **DON'T:**
- Report bugs without seed number
- Assume one passing seed means all work
- Skip validator when manually testing

---

## Configuration

### Game Constants

Located in `test/level_validator.js`:

```javascript
const GAME_CONFIG = {
  width: 800,
  height: 600,
  groundY: 550,
  playerSpawn: { x: 100, y: 450 },
  playerJumpHeight: 100,
  playerWidth: 30,
  playerHeight: 45,
  platformHeight: 20,
  minPlatformWidth: 50,
  maxPlatformWidth: 110
}
```

**Important**: Keep these in sync with `LevelScene.js` game logic!

### Updating Constants

When game mechanics change:

1. Update `GAME_CONFIG` in validator
2. Update generation logic in `generateLevel()`
3. Run validator on known-good seeds
4. Document changes in DEBUGGING_SEEDS.md

---

## Continuous Integration

### Automated Testing

Add to CI pipeline:

```yaml
# .github/workflows/test.yml
- name: Test Level Generation
  run: |
    # Test known-good seeds
    node test/run_validator.js 501959 || exit 1
    node test/run_validator.js 123456 || exit 1

    # Test edge cases
    node test/run_validator.js 0 || exit 1
    node test/run_validator.js 999999 || exit 1

    # Test random seeds
    for i in {1..10}; do
      seed=$RANDOM
      node test/run_validator.js $seed || exit 1
    done
```

---

## Troubleshooting

### "All platforms unreachable"
**Cause**: Platform Y range outside jump reach
**Fix**: Ensure minPlatformY >= (groundY - jumpHeight)

### "Platforms overlap constantly"
**Cause**: Too many platforms for screen width
**Fix**: Reduce max platform count or increase spacing

### "Collectibles always unreachable"
**Cause**: Placement logic uses wrong platform positions
**Fix**: Verify collectible placement uses reachable platforms

### "Validator doesn't match game"
**Cause**: GAME_CONFIG out of sync with LevelScene.js
**Fix**: Update validator constants to match game

---

## Future Enhancements

- [ ] Visual level renderer (show platform layout)
- [ ] Batch seed testing (test 1000s of seeds)
- [ ] Difficulty rating algorithm
- [ ] Performance profiling per seed
- [ ] Integration tests with actual Phaser game
- [ ] Automated bug seed discovery

---

## Resources

- **Main Documentation**: `docs/DEBUGGING_SEEDS.md`
- **Generation Algorithm**: `docs/LEVEL_GENERATION.md`
- **Validator Code**: `test/level_validator.js`
- **Test Runner**: `test/run_validator.js`
- **Game Code**: `app/javascript/game/scenes/LevelScene.js`

---

*Last Updated: 2025-10-12*
*Version: 1.1*
