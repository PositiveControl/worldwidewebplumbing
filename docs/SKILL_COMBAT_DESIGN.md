# Skill-Based Combat System Design

## Overview

Transform the game from a pure platformer into a skill-based combat game where:
- Collected skills become weapons/tools to defeat enemies
- Enemies have weaknesses/resistances to specific programming skills
- Level bosses require cumulative knowledge (multiple skills)
- Educational tie-in: Real-world tech stack combinations mirror game mechanics

## Goals

1. **Educational Value**: Teach players how different technologies work together
2. **Progressive Difficulty**: Early enemies need single skills, bosses need combinations
3. **Strategic Gameplay**: Players must choose which skills to use when
4. **Replayability**: Different skill combinations create different strategies

---

## Core Mechanics

### 1. Skill Collection (Already Implemented ✓)
- Players collect skills by accepting interaction modals
- Skills are stored in player inventory
- Current skills: Ruby, JavaScript, Git, Rails, Testing, PostgreSQL, React

### 2. Enemy Weaknesses System (New)

Each enemy type has:
- **Weakness**: Takes 2x damage from specific skill(s)
- **Resistance**: Takes 0.5x damage from specific skill(s)
- **Neutral**: Takes 1x damage from other skills
- **Health**: HP that depletes when hit with skills

**Example Enemy Definitions:**
```javascript
{
  type: "frontend_bug",
  name: "CSS Layout Bug",
  weakness: ["JavaScript", "React"],
  resistance: ["PostgreSQL", "Rails"],
  health: 2,
  damage: 1
}

{
  type: "backend_bug",
  name: "API Endpoint Error",
  weakness: ["Rails", "Ruby"],
  resistance: ["React", "JavaScript"],
  health: 3,
  damage: 1
}
```

### 3. Skill Usage Mechanics (New)

**✅ APPROVED: Quick-Cast Number Keys (10 max skills)**
- Press `1` for first collected skill (slot 0)
- Press `2` for second collected skill (slot 1)
- Press `3-9` for skills 3-9
- Press `0` for tenth/last collected skill (slot 9)
- Maximum 10 skills in inventory
- Instant cast (no selection step needed)

### 4. Combat Flow

```
Player has collected skills
  ↓
Player presses 1-7 (quick-cast)
  ↓
Projectile fires in facing direction
  ↓
Projectile travels outward (max range: ~3 char widths base)
  ↓
Hit detection checks collision with enemies
  ↓
If hit: Calculate damage (weakness/resistance/neutral)
  ↓
Enemy takes damage, shows feedback
  ↓
Projectile returns to player (boomerang)
  ↓
Enemy defeated → destroy + rewards
```

**Boomerang Mechanic:**
- Projectile travels outward to max range
- Automatically returns to player position
- Can hit enemies on outward AND return trip
- Visually distinct arc/path animation

### 5. Boss Mechanics (New)

**Boss Characteristics:**
- Higher HP (10-20 HP)
- Multiple phases (changes weaknesses mid-fight)
- Requires 2-3 specific skills to defeat
- **✅ APPROVED**: Spawns after all regular enemies are defeated

**Example Boss:**
```javascript
{
  type: "boss",
  name: "Legacy Codebase",
  phases: [
    {
      health: 10,
      weakness: ["Testing", "Git"],
      resistance: ["JavaScript", "React"]
    },
    {
      health: 10,
      weakness: ["Rails", "PostgreSQL"],
      resistance: ["Testing"]
    }
  ]
}
```

---

## System Design

### Component Architecture

```
┌─────────────────────────────────────┐
│         LevelScene                  │
│  - Orchestrates all systems         │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│      SkillInventoryManager          │
│  - Track collected skills           │
│  - Handle skill selection           │
│  - Validate skill availability      │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│       CombatManager                 │
│  - Handle skill usage/attacks       │
│  - Spawn projectiles                │
│  - Calculate damage                 │
│  - Manage combat state              │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│       EnemyManager (Enhanced)       │
│  - Track enemy health               │
│  - Check weaknesses/resistances     │
│  - Handle enemy death               │
│  - Spawn bosses                     │
└─────────────────────────────────────┘
```

### Data Flow

```
CollectibleManager.handleCollection()
  → SkillInventoryManager.addSkill(skillName)
  → UIManager.updateSkillInventory()

Player presses number key
  → SkillInventoryManager.selectSkill(index)
  → UIManager.highlightSelectedSkill()

Player presses attack key (F)
  → CombatManager.useSkill(selectedSkill)
  → CombatManager.spawnProjectile(skill, direction)
  → Physics collision detection
  → EnemyManager.takeDamage(enemy, skill, damage)
  → Check if enemy defeated
  → If defeated: rewards + destroy
```

---

## Implementation Plan

### Phase 1: Skill Inventory System
**New File**: `app/javascript/game/managers/SkillInventoryManager.js`

**Features:**
- Track collected skills in array (max 10 skills)
- Handle quick-cast input (keys 0-9)
- Map key press to inventory slot (1→slot 0, 2→slot 1, ... 0→slot 9)
- Validate if player has skill in specific slot

**Methods:**
```javascript
addSkill(skillName)           // Called when collectible is collected
getSkillAtSlot(index)         // Get skill at inventory slot 0-9
hasSkill(skillName)           // Check if player has skill
getInventory()                // Get all collected skills (array)
getSkillCount()               // Return number of skills collected
```

### Phase 2: Combat Manager
**New File**: `app/javascript/game/managers/CombatManager.js`

**Features:**
- Spawn projectiles when skill quick-cast (keys 0-9)
- **✅ Boomerang mechanic**: Projectiles return to player
- **✅ Configurable range**: Base ~3 character widths (~150px)
- **✅ Unlimited usage**: No ammo/cooldown system
- Collision detection with enemies (outward & return trip)
- Calculate damage based on weakness/resistance
- Visual/audio feedback for attacks

**Methods:**
```javascript
useSkill(skillName, playerX, playerY, direction)
spawnProjectile(skill, x, y, direction, range)
updateProjectiles(delta)      // Handle boomerang motion
handleProjectileCollision(projectile, enemy)
calculateDamage(baseSkill, enemyWeakness, enemyResistance)
returnProjectileToPlayer(projectile, playerX, playerY)
```

**Boomerang Implementation:**
- Projectile state: `outward` → `returning` → `destroy`
- Track distance traveled from spawn point
- When distance > maxRange, switch to `returning` state
- Tween/move toward player position
- Destroy when reaches player

### Phase 3: Enhanced Enemy System
**Enhance**: `app/javascript/game/managers/EnemyManager.js`

**New Features:**
- Health tracking per enemy
- Weakness/resistance checking
- Damage calculation
- Death animations
- Boss spawning logic

**New Methods:**
```javascript
takeDamage(enemy, skillUsed, baseDamage)
checkWeakness(enemy, skillUsed)
checkResistance(enemy, skillUsed)
handleEnemyDeath(enemy)
spawnBoss(bossDefinition)
```

### Phase 4: UI Updates
**Enhance**: `app/javascript/game/ui/UIManager.js`

**New Features:**
- Skill inventory display (bottom of screen)
- Selected skill highlight
- Enemy health bars
- Boss phase indicators

**New Methods:**
```javascript
createSkillInventoryUI(skills)
updateSelectedSkill(index)
createEnemyHealthBar(enemy)
updateEnemyHealth(enemy, currentHP, maxHP)
```

### Phase 5: Level Template Updates
**Enhance**: Level JSON templates in Rails backend

**New Fields:**
```json
{
  "enemies": {
    "definitions": [
      {
        "type": "frontend_bug",
        "name": "CSS Layout Bug",
        "weakness": ["JavaScript", "React"],
        "resistance": ["PostgreSQL"],
        "health": 2,
        "damage": 1,
        "speed": 50
      }
    ]
  },
  "boss": {
    "name": "Legacy Codebase",
    "phases": [...]
  }
}
```

---

## Technical Considerations

### 1. Projectile System (Boomerang)
- Use Phaser physics group for projectiles
- **Base range**: ~150px (approximately 3 character widths)
- **Configurable per skill**: Can be adjusted in skill definitions
- **Boomerang behavior**:
  - Travel outward in facing direction
  - Reach max range, then return to player
  - Can hit enemies on both outward and return trips
  - Auto-destroy when reaching player position
- Each skill has unique projectile appearance/color
- **Unlimited usage**: No ammo or cooldown restrictions

### 2. Damage Calculation
```javascript
calculateDamage(skill, enemy) {
  let baseDamage = 1

  if (enemy.weakness.includes(skill)) {
    return baseDamage * 2  // 2x damage
  }

  if (enemy.resistance.includes(skill)) {
    return baseDamage * 0.5  // 0.5x damage
  }

  return baseDamage  // 1x damage
}
```

### 3. Boss Phase Transitions
- When boss HP drops to 0 in phase 1, transition to phase 2
- Reset HP to phase 2 max HP
- Change weaknesses/resistances
- Visual indication (color change, animation)
- Optional: Boss invulnerable during transition

### 4. Collision Detection
```javascript
// In CombatManager
this.scene.physics.add.overlap(
  this.projectilesGroup,
  enemyManager.enemiesGroup,
  (projectile, enemy) => {
    this.handleProjectileCollision(projectile, enemy)
  }
)
```

### 5. Input Handling
**New Keys:**
- `0-9`: Quick-cast skill from inventory
  - `1` → first collected skill (slot 0)
  - `2` → second collected skill (slot 1)
  - `3-9` → skills 3-9 (slots 2-8)
  - `0` → tenth collected skill (slot 9)

**Key Mapping Logic:**
```javascript
// Convert key press to inventory slot
const keyToSlot = (key) => {
  if (key === '0') return 9  // 0 key = slot 9
  return parseInt(key) - 1   // 1 key = slot 0, 2 key = slot 1, etc.
}
```

**Conflicts to Avoid:**
- Don't use Space (reserved for modals/interactions)
- Don't use Arrow/WASD (movement)
- Don't use ESC (modal dismiss)

---

## Educational Tie-Ins

### Skill Combinations That Make Sense

**Frontend Bugs:**
- Weak to: JavaScript, React (frontend tools)
- Resistant to: PostgreSQL, Rails (backend tools)

**Backend Bugs:**
- Weak to: Ruby, Rails, PostgreSQL (backend tools)
- Resistant to: React, JavaScript (frontend tools)

**Integration Bugs:**
- Weak to: Git, Testing (quality tools)
- Resistant to: Nothing (testing finds all bugs!)

**Legacy Code Boss:**
- Phase 1: Needs Testing + Git (understand the code)
- Phase 2: Needs Rails + PostgreSQL (refactor backend)
- Phase 3: Needs React + JavaScript (modernize frontend)

This teaches: Full-stack development requires diverse skills!

---

## Future Extensions

### After Initial Implementation

1. **Skill Cooldowns**: Prevent skill spam, encourage strategy
2. **Skill Combinations**: Use 2 skills together for bonus effects
3. **Skill Upgrades**: Collect same skill twice to power it up
4. **Enemy Drops**: Defeated enemies drop items/bonuses
5. **Boss Patterns**: Bosses have attack patterns to dodge
6. **Skill Trees**: Unlock advanced skills by combining basics
7. **Multiplayer**: Co-op combat with skill combos

---

## Success Metrics

The system is successful if:

1. ✅ Players can collect skills and see them in inventory
2. ✅ Players can select and use skills to attack enemies
3. ✅ Enemies respond to weaknesses (die faster) and resistances (take longer)
4. ✅ Bosses require multiple skills to defeat
5. ✅ Combat feels responsive and satisfying
6. ✅ Educational connection is clear (tech stack → enemy type)

---

## Design Decisions

### ✅ Approved Decisions

1. **Projectile Range**: ✅ Configurable, base ~150px (~3 character widths)
2. **Ammo System**: ✅ Unlimited uses (skills are tools, not consumables)
3. **Boss Trigger**: ✅ Spawns after all regular enemies are defeated
4. **Skill Usage**: ✅ Quick-cast with 0-9 keys, instant use
5. **Projectile Behavior**: ✅ Boomerang mechanic (returns to player)
6. **Max Skills**: ✅ 10 skill inventory slots

### Open Questions

1. **Skill Balance**: Should all skills be equally useful, or should some be more powerful?
2. **Enemy Spawn**: Should enemies spawn continuously, or fixed number per level?
3. **Skill Acquisition**: Can you use a skill immediately after collecting, or after level ends?
4. **Friendly Fire**: Can player skills hit player? (Probably no)
5. **Multi-Hit**: Can same projectile hit same enemy multiple times (outward + return)?

**Recommendations**:
- Start with equal skill power, fixed enemy count, immediate use
- Friendly fire: NO
- Multi-hit: YES (allows skilled play for bonus damage)

---

## Next Steps

1. ✅ **Review & Approve** this design document
2. ✅ **Answer core questions** with specific decisions
3. **Create implementation todos** breaking down each phase
4. **Start with Phase 1**: SkillInventoryManager
5. **Iterate based on playtesting**

---

*Document Version: 1.1*
*Last Updated: 2025-10-12*
*Status: ✅ APPROVED - READY FOR IMPLEMENTATION*

**Key Approved Features:**
- Quick-cast keys 0-9 (10 skill max)
- Boomerang projectiles (~150px base range)
- Unlimited skill usage
- Boss spawns after enemies defeated
