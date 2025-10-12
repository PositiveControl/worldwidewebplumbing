# Post-Mortem: Enemy Type Mismatch Bug

**Date**: 2025-10-12
**Severity**: CRITICAL (P0)
**Status**: RESOLVED
**Duration**: ~10 minutes (discovery to fix)

---

## Summary

During Phase 1 refactoring testing, enemies failed to appear in-game due to a type mismatch between database enemy names (snake_case) and EnemyManager enemy art keys (Title Case).

---

## Impact

**User Impact:**
- ✅ **Caught in testing** before production
- No users affected
- Game playable but no enemies present
- Multiple console errors logged

**System Impact:**
- All enemy types failed to load (5 levels affected)
- Silent failures (console warnings only)
- Level 4 progression broken (couldn't test beyond level 3)

---

## Timeline

| Time | Event |
|------|-------|
| 15:19 | Phase 1 refactoring deployed to test server |
| 15:20 | CollectibleManager property conflict discovered & fixed |
| 15:25 | User begins browser testing |
| 15:26 | User reports: "enemies are not present" |
| 15:26 | Error discovered: "Unknown enemy type: production_fire" |
| 15:27 | Root cause identified: Type name mismatch |
| 15:28 | Fix applied & tested |
| 15:29 | Fix committed with post-mortem |

---

## Root Cause

### The Bug

**Database Schema** (`db/seeds.rb`):
```ruby
enemies: ["bug_merge_conflict", "memory_leak", "tech_debt",
          "production_fire", "broken_build"]
```

**EnemyManager** (incorrect after extraction):
```javascript
this.enemyArt = {
  "Bug": {...},              // ❌ Should be "bug_merge_conflict"
  "Memory Leak": {...},      // ❌ Should be "memory_leak"
  "Tech Debt": {...},        // ❌ Should be "tech_debt"
  "Fire": {...},             // ❌ Should be "production_fire"
  "Broken Build": {...}      // ❌ Should be "broken_build"
}
```

**Original LevelScene** (correct):
```javascript
const enemyArt = {
  "bug_merge_conflict": {...},  // ✅ Matches database
  "memory_leak": {...},         // ✅ Matches database
  "tech_debt": {...},           // ✅ Matches database
  "broken_build": {...}         // ✅ Matches database
}
```

### Why It Happened

1. **During extraction**: Moved enemy art from LevelScene to EnemyManager
2. **Naming change**: Renamed keys from snake_case to "prettier" Title Case
3. **Missing validation**: Didn't verify enemy types matched database
4. **No type checking**: JavaScript doesn't enforce string literal types
5. **Silent failure**: Console warnings instead of errors

### Contributing Factors

- **Refactoring velocity**: Moving fast without verifying data contracts
- **No integration tests**: No automated test checking DB → Manager mapping
- **Convention inconsistency**: Database uses snake_case, but I arbitrarily changed it
- **Lack of constants**: Enemy types not defined in single source of truth

---

## Detection

**How Discovered:**
- Manual browser testing after Phase 1 deployment
- User reported: "The enemies are not present"
- Console showed repeated warnings: `Unknown enemy type: production_fire`

**Detection Time:** ~6 minutes after deployment to test server

**Why Not Caught Earlier:**
- ✅ Unit tests passed (mocked data)
- ✅ Level validator passed (doesn't test enemies)
- ❌ No integration test with real database
- ❌ No visual regression test

---

## Resolution

### Immediate Fix

Changed EnemyManager enemy art keys to match database:

```javascript
// BEFORE (broken)
this.enemyArt = {
  "Bug": {...},
  "Memory Leak": {...}
}

// AFTER (fixed)
this.enemyArt = {
  "bug_merge_conflict": {...},  // Matches database
  "memory_leak": {...}            // Matches database
}
```

**Files Changed:**
- `app/javascript/game/managers/EnemyManager.js`

**Testing:**
- Manual browser test: ✅ Enemies appear
- All 5 enemy types load correctly
- Console: No errors

---

## Prevention Measures

### Immediate Actions

1. ✅ **Added comment** to EnemyManager: "keys must match database enemy types"
2. ✅ **Created post-mortem** documenting incident
3. ⬜ **Add regression test** validating enemy type mapping
4. ⬜ **Add integration test** with real database data

### Short-Term (< 1 week)

1. **Create shared constants file**
   ```javascript
   // game/config/EnemyTypes.js
   export const ENEMY_TYPES = {
     BUG_MERGE_CONFLICT: 'bug_merge_conflict',
     MEMORY_LEAK: 'memory_leak',
     TECH_DEBT: 'tech_debt',
     PRODUCTION_FIRE: 'production_fire',
     BROKEN_BUILD: 'broken_build'
   }
   ```

2. **Add validation in EnemyManager.create()**
   ```javascript
   const unknownTypes = enemyTypes.filter(t => !this.enemyArt[t])
   if (unknownTypes.length > 0) {
     throw new Error(`Unknown enemy types: ${unknownTypes.join(', ')}`)
   }
   ```

3. **Integration test suite**
   ```javascript
   // test/integration/enemy_loading.test.js
   // - Fetch real level data from API
   // - Verify all enemy types have art definitions
   // - Verify all art definitions match possible DB values
   ```

4. **TypeScript migration** (future)
   - Define `EnemyType` as string literal union
   - Enforce at compile time

### Long-Term (< 1 month)

1. **Establish data contracts**
   - Document all DB → Frontend mappings
   - Version schemas
   - Add migration guides

2. **Automated visual regression testing**
   - Screenshot tests for each enemy type
   - Playwright/Puppeteer integration

3. **Pre-commit validation**
   - Lint rule: Check enemy type consistency
   - Git hook: Run integration tests

4. **Monitoring & Alerting**
   - Track "Unknown enemy type" warnings
   - Alert on any occurrence in production

---

## Lessons Learned

### What Went Well

✅ **Fast detection**: Caught in testing, not production
✅ **Clear error messages**: Console warnings identified exact issue
✅ **Quick fix**: Simple rename, < 2 minutes to fix
✅ **User reporting**: Clear bug description with error logs

### What Went Wrong

❌ **Data contract violation**: Changed data format without verification
❌ **No integration tests**: Unit tests didn't catch mapping issue
❌ **Silent failures**: Should throw errors, not warnings
❌ **Inconsistent conventions**: Mixed snake_case and Title Case

### Action Items

| Priority | Action | Owner | Status |
|----------|--------|-------|--------|
| P0 | Fix enemy type names | Claude | ✅ DONE |
| P0 | Create post-mortem | Claude | ✅ DONE |
| P1 | Add enemy type regression test | Claude | ⬜ TODO |
| P1 | Add integration test suite | Claude | ⬜ TODO |
| P2 | Create shared constants file | Future | ⬜ TODO |
| P2 | Add validation in create() | Future | ⬜ TODO |
| P3 | Visual regression tests | Future | ⬜ TODO |

---

## Related Issues

- **CollectibleManager property conflict** - Also found in Phase 1 testing
- **Platform generation bugs** - Found in seed 501959, already fixed

---

## Commit History

```
b58894f fix(collectible-manager): Fix property getter conflict
c26024e refactor(levelscene): Extract Phase 1 - Generators & Managers
[next]  fix(enemy-manager): Fix enemy type name mismatch with database
[next]  test(enemy-manager): Add regression test for type mapping
```

---

## References

- **Bug Report**: User message 2025-10-12 15:26
- **Database Schema**: `db/seeds.rb` lines 68, 96, 113, 141, 169
- **Fixed File**: `app/javascript/game/managers/EnemyManager.js` lines 23-50
- **Refactoring Plan**: `docs/architecture/LEVELSCENE_REFACTOR_PLAN.md`

---

## Retrospective Questions

**Q: Why didn't unit tests catch this?**
A: Unit tests used mocked data with the new (incorrect) names. Need integration tests with real DB.

**Q: Should we throw errors instead of warnings?**
A: YES. Silent failures are dangerous. Change to throw Error() in next iteration.

**Q: Could TypeScript have prevented this?**
A: YES. String literal union types would enforce valid enemy types at compile time.

**Q: Was the refactoring worth this risk?**
A: YES. Bug was caught in testing and fixed in minutes. Long-term benefits outweigh short-term issues.

---

*Last Updated: 2025-10-12*
*Incident Resolved: 15:29 PST*
