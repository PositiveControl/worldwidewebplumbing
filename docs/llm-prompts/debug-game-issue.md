# LLM Prompt: Debug Game Issue

## Purpose
Use this template when you need help troubleshooting a bug or issue in Pipeline Plumber.

---

## Prompt Template

```markdown
# Task: Debug Game Issue

## Project Context
- **Project**: Pipeline Plumber (Rails 8 + Phaser 3)
- **Tech Stack**: ASCII art game, mobile-first, analytics tracking
- **Documentation**:
  - Developer Guide: `docs/DEVELOPER_GUIDE.md`
  - Architecture: `docs/architecture/technical-overview.md`

## Issue Description

### What's Happening (Observed Behavior)
[Describe what you're seeing that's wrong]

Example:
"Player character falls through platforms on mobile devices, but works fine on desktop."

### Expected Behavior
[What should be happening instead]

Example:
"Player should land on platforms and be able to walk across them."

### When Does It Occur
- [ ] Always
- [ ] Intermittently
- [ ] Only on mobile
- [ ] Only on desktop
- [ ] Only in production
- [ ] Only in development
- Other: [Specific conditions]

### Steps to Reproduce

1. [Step 1]
2. [Step 2]
3. [Step 3]
4. [Result: Bug occurs]

Example:
1. Open game on iPhone Safari
2. Start Level 2
3. Jump onto floating platform
4. Result: Player falls through platform

## Environment Details

### Where It Happens
- **Browser(s)**: [Chrome/Safari/Firefox/etc.]
- **Device(s)**: [Desktop/iPhone 12/Android Pixel/etc.]
- **OS**: [macOS/Windows/iOS/Android]
- **Screen Size**: [e.g., 390x844]
- **Phaser Version**: [Check package.json]

### Related Components
- **Phaser Scene**: [e.g., LevelScene]
- **Entity/Class**: [e.g., Player.js, Pipe.js]
- **Backend Endpoint**: [If API-related, e.g., /api/game/levels]
- **Database Model**: [If DB-related]

## Error Messages

### Console Errors (Browser)
```
[Paste any browser console errors here]
```

### Server Errors (Rails logs)
```
[Paste any Rails log errors here]
```

### Network Errors (API failures)
```
[Paste any failed API requests from Network tab]
```

## What I've Tried

### Debugging Steps Already Attempted
- [ ] Checked browser console for errors
- [ ] Reviewed Rails logs
- [ ] Tested on different devices/browsers
- [ ] Enabled Phaser physics debug mode
- [ ] Added console.log debugging
- [ ] Checked database records
- [ ] Verified API responses
- Other: ____________

### Findings So Far
[What have you learned from debugging attempts?]

Example:
"Physics debug view shows collision box is not aligning with ASCII text sprite."

## Code Context

### Relevant Files
- [File path 1]: [Brief description of relevance]
- [File path 2]: [Brief description of relevance]

### Suspected Problem Area
[Which code/logic might be causing this?]

Example:
"Issue likely in `app/javascript/game/entities/Player.js` collision detection,
specifically in the `setupCollisions()` method around line 45."

### Recent Changes
[Was this working before? What changed recently?]

Example:
"Started happening after adding touch controls in commit abc123."

## Tasks

Please help me:

1. **Analyze the Issue**
   - Review error messages
   - Identify root cause
   - Explain why it's happening

2. **Propose Solutions**
   - Suggest fix approach
   - Provide code examples
   - Consider edge cases

3. **Implement Fix**
   - Show exact code changes needed
   - Explain the fix
   - Address any side effects

4. **Verify Fix**
   - Suggest testing steps
   - Check for regressions
   - Test on affected devices

5. **Prevent Recurrence**
   - Add tests to catch this issue
   - Suggest refactoring if needed
   - Update documentation

## Additional Context

### Game State When Bug Occurs
- **Level**: [Level number/name]
- **Player Position**: [X, Y coordinates if known]
- **Collectibles Found**: [Number]
- **Other State**: [Any other relevant game state]

### Reproducibility
- **Frequency**: [How often? Every time? 50% of time?]
- **Pattern**: [Any pattern to when it occurs?]

### Impact
- [ ] Game-breaking (can't progress)
- [ ] Major annoyance (degrades experience)
- [ ] Minor issue (cosmetic/edge case)
- [ ] Critical for production
- [ ] Can work around it

## Reference Materials

### Related Documentation
- Phaser collision: https://photonstorm.github.io/phaser3-docs/Phaser.Physics.Arcade.World.html
- Rails debugging: `docs/DEVELOPER_GUIDE.md#troubleshooting`
- Similar issues: [Link to GitHub issue if applicable]

### Code Snippets to Review
```javascript
// Paste relevant code here
// Example: Player.js setupCollisions method
```

```ruby
# Paste relevant backend code if applicable
```

---

Please help me debug and fix this issue. Start by analyzing the root cause,
then propose and implement a solution.
```

---

## Example Usage

```markdown
# Task: Debug Game Issue

## Issue Description

### What's Happening
On mobile devices (iOS Safari), when the player jumps and lands on platforms,
the collision detection is inconsistent. Sometimes the player lands correctly,
other times they fall through the platform completely.

### Expected Behavior
Player should consistently land on platforms and stand on them.

### When Does It Occur
- [x] Only on mobile (iOS Safari specifically)
- [ ] Desktop works fine

### Steps to Reproduce
1. Open game on iPhone 12 (iOS 16)
2. Start Level 1
3. Jump onto the first floating platform (around x: 300, y: 250)
4. Result: ~50% of time, player falls through platform

## Environment Details

### Where It Happens
- **Browser**: Safari Mobile (iOS)
- **Device**: iPhone 12, iPhone SE (tested both)
- **OS**: iOS 16.5
- **Screen Size**: 390x844 (iPhone 12)
- **Phaser Version**: 3.60.0

### Related Components
- **Phaser Scene**: LevelScene
- **Entity/Class**: Player.js, platform collision in LevelScene.js

## Error Messages

### Console Errors
```
No JavaScript errors in console.
Physics debug view shows player body passing through platform body.
```

## What I've Tried

### Debugging Steps Already Attempted
- [x] Checked browser console (no errors)
- [x] Enabled Phaser physics debug mode
- [x] Added console.log to collision callbacks (they sometimes don't fire)
- [x] Tested on desktop Chrome (works perfectly)

### Findings So Far
Using physics debug view, I can see:
- Platform collision box exists and is in correct position
- Player collision box seems correct size
- On failure, player body just passes through without collision callback firing
- Seems related to timing/frame rate on mobile

## Code Context

### Relevant Files
- `app/javascript/game/entities/Player.js` - Player physics setup
- `app/javascript/game/scenes/LevelScene.js` - Collision setup, line 120-145

### Suspected Problem Area
Collision detection in LevelScene.js, specifically:
```javascript
this.physics.add.collider(this.player, this.platforms);
```

Might need more explicit collision handling for ASCII text sprites on mobile.

### Recent Changes
Issue appeared after implementing responsive canvas scaling for mobile in commit a1b2c3d.

## Tasks
Please help me debug and fix this collision detection issue on mobile.

---
```

---

*Template Version: 1.0*
