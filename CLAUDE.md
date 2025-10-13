# Claude Code Guidelines for This Project

## Testing Requirements

### General Testing Philosophy
- **Test everything along the way** - Don't implement multiple features without testing each one
- Test in the browser after each significant code change
- Verify behavior matches design specifications
- Check for edge cases and error conditions

### Testing Workflow for New Features

1. **After implementing a component/manager**:
   - Verify it compiles without errors
   - Check browser console for JavaScript errors
   - Test basic functionality in-game
   - Verify logging output shows expected behavior

2. **Integration testing**:
   - Test how new components interact with existing systems
   - Verify state management works correctly
   - Check that UI updates reflect backend changes
   - Ensure no regressions in existing features

3. **Manual testing checklist**:
   - Does it work as designed?
   - Are there visual glitches?
   - Do keyboard controls work correctly?
   - Are console logs clear and helpful?
   - Does it handle edge cases (empty inventory, max capacity, etc.)?

### Specific Testing for Skill Combat System

#### Phase 1: SkillInventoryManager
- [ ] Add skill to inventory - verify it's stored
- [ ] Get skill at slot - verify correct skill returned
- [ ] Try getting skill from empty slot - verify null/undefined
- [ ] Fill inventory to max (10 skills) - verify it stops at 10
- [ ] Check hasSkill() with existing and non-existing skills
- [ ] Verify getInventory() returns correct array

#### Phase 2: CombatManager
- [ ] Press 0-9 keys - verify projectiles spawn
- [ ] Projectile travels outward in correct direction
- [ ] Projectile reaches max range and returns (boomerang)
- [ ] Projectile destroys when reaching player
- [ ] Projectile can hit multiple enemies
- [ ] Pressing key without skill in that slot - verify no crash

#### Phase 3: Enhanced EnemyManager
- [ ] Enemy takes damage when hit by projectile
- [ ] Enemy health bar updates correctly
- [ ] Enemy with weakness takes 2x damage
- [ ] Enemy with resistance takes 0.5x damage
- [ ] Enemy dies when health reaches 0
- [ ] Boss spawns after all regular enemies defeated
- [ ] Boss phase transitions work correctly

#### Phase 4: UI Updates
- [ ] Skill inventory displays at bottom of screen
- [ ] Currently available skills show correct icons
- [ ] Empty slots appear different from filled slots
- [ ] Enemy health bars appear above enemies
- [ ] Health bars update in real-time

#### Phase 5: Level Templates
- [ ] Level loads enemy definitions from JSON
- [ ] Enemy weaknesses/resistances applied correctly
- [ ] Boss definition loads and spawns properly

### Browser Testing
- Use Chrome DevTools Console for error checking
- Check Network tab for API calls (level data loading)
- Use Phaser debug mode if needed
- Test on different screen sizes if applicable

### Performance Testing
- Check frame rate doesn't drop with multiple projectiles
- Verify no memory leaks (projectiles properly destroyed)
- Ensure game remains responsive during combat

## Commit Strategy
- Commit after each working phase
- Include what was tested in commit message
- Don't commit broken/untested code
