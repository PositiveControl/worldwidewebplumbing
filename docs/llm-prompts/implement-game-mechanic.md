# LLM Prompt: Implement Game Mechanic

## Purpose
Use this template when you need to add a new gameplay feature or mechanic to Pipeline Plumber.

---

## Prompt Template

```markdown
# Task: Implement New Game Mechanic

## Project Context
- **Project**: Pipeline Plumber (Rails 8 + Phaser 3)
- **Game Style**: Side-scroller, ASCII art, mobile-first
- **Documentation**:
  - Game concept: `docs/game-concept.md`
  - Assets: `docs/assets/asset-design-guide.md`
  - Technical: `docs/architecture/technical-overview.md`

## Mechanic Specifications

### Mechanic Name
[What's this mechanic called?]

Example: "Pipe Puzzle System"

### Description
[What does this mechanic do? How does it work?]

Example:
"Players must rotate pipe segments to create a continuous path from
start to end. When solved correctly, pipes connect and unlock the exit."

### Inspiration/Reference
[Similar mechanics in other games, if applicable]

Example: "Similar to Pipe Dream/Pipe Mania classic puzzle game"

## Gameplay Details

### Player Interaction
[How does the player interact with this mechanic?]

- **Input Method**:
  - [ ] Keyboard (specify keys)
  - [ ] Touch/tap
  - [ ] Swipe
  - [ ] Hold/drag
  - Other: ____________

- **Interaction Flow**:
  1. [Player does X]
  2. [Game responds with Y]
  3. [Result: Z happens]

Example:
1. Player taps on pipe segment
2. Pipe rotates 90 degrees clockwise
3. When all pipes connected, flow animation plays and exit opens

### Visual Feedback
[What does the player see?]

- **ASCII Art Representation**: [How is this rendered?]
- **Animation**: [What moves/changes?]
- **Success State**: [How is completion shown?]
- **Failure State**: [What happens if player fails?]

### Audio Feedback (optional)
- **Sound Effects**: [What sounds play?]
  - On interaction: [e.g., "click" sound]
  - On success: [e.g., "flow" sound, success jingle]
  - On failure: [e.g., "error" buzz]

### Rules & Constraints
[What are the rules governing this mechanic?]

Example:
- Pipe segments cannot be moved, only rotated
- Must connect all segments in under 60 seconds
- Some segments are pre-locked and cannot rotate
- Minimum 5 pipe segments per puzzle

## Technical Requirements

### Data Storage
[Does this need database models/records?]

- [ ] Yes, create new model: [Model name]
- [ ] Yes, add fields to existing model: [Which model, which fields]
- [ ] No, pure game logic (no persistence)

**If Yes, Data Schema**:
```ruby
# Example
PipePuzzle
  - level_id (references Level)
  - config (jsonb)
    {
      segments: [{x, y, type, rotation, locked}],
      time_limit: 60,
      difficulty: 3
    }
```

### Phaser Components Needed
[What Phaser classes/systems are involved?]

- [ ] New scene
- [ ] New entity class
- [ ] Physics system
- [ ] Input handling
- [ ] Animation system
- [ ] Particle effects
- Other: ____________

### Integration Points
[How does this fit into existing game?]

- **Trigger**: [When/where does this mechanic activate?]
  Example: "Triggered when player reaches pipe puzzle area in level"

- **Completion**: [What happens when mechanic is completed?]
  Example: "Exit door opens, collectible is revealed"

- **Failure**: [What if player fails? Can they retry?]
  Example: "Timer runs out, puzzle resets, player can try again"

### Mobile Considerations
[How does this work on touch devices?]

- Touch targets large enough (min 44x44px)
- Swipe gestures intuitive
- Works in portrait and landscape
- Visual feedback clear on small screens

## Implementation Tasks

Please help me:

1. **Design ASCII Art Assets**
   - Create pipe segment designs
   - Design connected vs disconnected states
   - Create flow animation frames

2. **Create Data Models** (if needed)
   - Generate migration
   - Create model with validations
   - Add to seeds for testing

3. **Implement Game Logic**
   - Create Phaser entity class
   - Implement rotation logic
   - Implement connection detection
   - Implement win condition check

4. **Add Player Input Handling**
   - Mouse/touch input for desktop/mobile
   - Keyboard shortcuts (optional)
   - Visual feedback on hover/tap

5. **Create Animations**
   - Rotation animation
   - Flow animation on success
   - Any particle effects

6. **Add Audio** (optional)
   - Sound effect on interaction
   - Sound effect on success/failure

7. **Integrate with Levels**
   - Add puzzle configuration to Level model
   - Load puzzle data from API
   - Trigger puzzle at correct point in level

8. **Implement Analytics**
   - Track puzzle attempts
   - Track completion time
   - Track failure rate

9. **Write Tests**
   - Model tests (if new model)
   - Game logic unit tests (pure functions)
   - Integration test in Cypress (optional)

10. **Documentation**
    - Update game concept doc
    - Add to developer guide
    - Comment code thoroughly

## Design Constraints

- **Mobile-first**: Must work on 320px width screen
- **ASCII art**: All graphics text-based
- **Performance**: No frame rate drops (maintain 60fps)
- **Accessibility**: Clear visual indicators, no time pressure for accessibility mode
- **Theme**: Fits "plumbing/pipes/tech" theme

## Success Criteria

The mechanic is complete when:
- [ ] Works smoothly on mobile and desktop
- [ ] ASCII art is clear and readable
- [ ] Integration with existing game is seamless
- [ ] Analytics tracking is in place
- [ ] Tests are written and passing
- [ ] Documentation is updated
- [ ] Code is reviewed and approved

## Reference Examples

### Similar Mechanics in Game
[Are there existing similar mechanics to reference?]

### Code Patterns
[Point to existing code to follow patterns]

Example:
- See `app/javascript/game/entities/Collectible.js` for entity pattern
- See `app/javascript/game/managers/AnalyticsManager.js` for tracking pattern

## Additional Context

### Priority
- [ ] Must-have for MVP
- [ ] Nice-to-have for MVP
- [ ] Post-launch feature

### Estimated Complexity
- [ ] Simple (few hours)
- [ ] Medium (1-2 days)
- [ ] Complex (3+ days)

### Dependencies
[Does this depend on other features being completed first?]

---

Ready to implement? Please build this game mechanic based on the specifications above.
```

---

## Example Usage

```markdown
# Task: Implement New Game Mechanic

## Mechanic Specifications

### Mechanic Name
"Double Jump Power-up"

### Description
When player collects a special power-up, they gain the ability to perform
a second jump while in mid-air. This lasts until end of level or until
player dies.

### Inspiration/Reference
Classic platformer mechanic (Mario, Celeste, etc.)

## Gameplay Details

### Player Interaction

- **Input Method**:
  - [x] Keyboard (Space or Up arrow)
  - [x] Touch/tap (tap anywhere on screen)

- **Interaction Flow**:
  1. Player collects "Double Jump" power-up (looks like spring icon: /^\)
  2. Player jumps normally (first jump)
  3. While in air, player presses jump again
  4. Player performs second jump with slight upward boost

### Visual Feedback

- **ASCII Art**: Spring icon /^\ for power-up collectible
- **Animation**: Small "boost" particle effect (ASCII stars: * * *) on second jump
- **HUD Indicator**: Power-up icon appears in top-left showing it's active
- **Success State**: Power-up icon glows when active

### Audio Feedback
- **On collect**: "Boing" sound
- **On double jump**: Higher-pitched jump sound

### Rules & Constraints
- Can only double jump once per aerial sequence
- Must touch ground to reset double jump ability
- Power-up persists through deaths (doesn't need to be re-collected)
- Only available in levels 3 and above

## Technical Requirements

### Data Storage
- [x] Yes, add fields to existing model: Skill model, GameSession model

**Fields Needed**:
```ruby
# Add to Skill model seeds:
Skill.create!(
  name: "Double Jump",
  category: "powerup",
  icon_name: "double_jump",
  unlock_level: 3
)

# Add to GameSession:
- powerups (jsonb array) - tracks active powerups
```

### Phaser Components Needed
- [x] New entity class: DoubleJumpPowerup
- [x] Physics system (for jump boost)
- [x] Input handling (detect second jump press)
- [ ] Animation system (particle effect)

### Integration Points

- **Trigger**: Appears as collectible in levels 3+
- **Completion**: Once collected, remains active for rest of level
- **Failure**: Power-up lost if player restarts level

### Mobile Considerations
- Touch anywhere on screen to jump (already works for first jump)
- Visual indicator in HUD is large enough to see (min 32px)
- Works in portrait orientation

## Tasks
Please implement this double jump mechanic with all requirements above.

[Continue with standard implementation tasks...]
```

---

*Template Version: 1.0*
