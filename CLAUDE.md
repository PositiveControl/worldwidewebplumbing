# Claude Code Guidelines for Pipeline Plumber

## Project Overview

**Pipeline Plumber** is an Interactive Resume Game - a creative portfolio project built as a playable Nintendo-style side-scrolling browser game. It showcases full-stack development capabilities through an entertaining and technically sophisticated game experience.

### Tech Stack
- **Backend**: Rails 8, Ruby 3.4.7, SQLite (dev) / PostgreSQL (prod)
- **Frontend**: Phaser 3.80.1 (via CDN importmap), Stimulus, Tailwind CSS
- **Build System**: Rails native (Propshaft, Importmaps - **NO npm!**)
- **Deployment**: Docker + Kamal

### Key Philosophy
- **Zero npm dependencies** - Uses importmaps exclusively for ES6 modules
- **API-driven architecture** - All game content loaded dynamically from Rails
- **Mobile-first design** - Responsive with touch controls
- **Manager-based composition** - Clear separation of concerns via manager pattern

---

## Codebase Structure

### High-Level Directory Layout

```
worldwidewebplumbing/
├── app/
│   ├── javascript/game/          # Phaser game code (34 files, 321KB)
│   │   ├── config/               # Game configuration
│   │   ├── scenes/               # Phaser scenes (Boot, Menu, Level)
│   │   ├── managers/             # Core game systems (4015 LOC)
│   │   ├── entities/             # Game objects (Player, etc.)
│   │   ├── utils/                # Utilities (Sound, RNG, Validation)
│   │   ├── ui/                   # UI managers
│   │   └── input/                # Input handling
│   ├── controllers/api/          # Rails API endpoints
│   ├── models/                   # Database models (10 models)
│   ├── services/                 # Business logic (Template loaders)
│   └── views/                    # HTML templates (Slim)
├── config/
│   ├── importmap.rb              # ES6 module aliases (59 pins)
│   ├── routes.rb                 # API & page routing
│   └── level_templates/          # Level YAML definitions
├── db/
│   ├── migrate/                  # Database migrations
│   └── seeds.rb                  # Sample resume data
└── docs/                         # Comprehensive documentation
```

### Core Game Systems (JavaScript)

#### Scenes (Phaser)
- **BootScene** (`app/javascript/game/scenes/BootScene.js`): Loads config, initializes analytics
- **MenuScene** (`app/javascript/game/scenes/MenuScene.js`): Main menu, level selection
- **LevelScene** (`app/javascript/game/scenes/LevelScene.js`): Main gameplay orchestrator

#### Managers (Composition Pattern)
All managers live in `app/javascript/game/managers/`:

| Manager | Purpose | Key Methods |
|---------|---------|-------------|
| `PlayerController.js` | Player state, animation, movement | `updateMovement()`, `takeDamage()` |
| `EnemyManager.js` | Enemy spawning, AI, collision | `spawnEnemy()`, `handleDamage()` |
| `CombatManager.js` | Projectiles, damage system | `fireProjectile()`, `updateProjectiles()` |
| `SkillInventoryManager.js` | 10-slot skill inventory | `addSkill()`, `getSkillAtSlot()` |
| `CollectibleManager.js` | Item pickup, tracking | `createCollectible()`, `handlePickup()` |
| `BossManager.js` | Boss encounters | `spawnBoss()`, `updateBoss()` |
| `LevelFlowManager.js` | Level progression, exits | `checkLevelCompletion()` |
| `UIManager.js` | UI rendering, messages | `showMessage()`, `updateHealth()` |
| `WorldLayoutManager.js` | Level rendering | `renderPlatforms()` |
| `AnalyticsManager.js` | Event tracking | `trackEvent()`, `flushEvents()` |

#### Key Utilities
- **SoundManager** (`utils/SoundManager.js`): Web Audio API synthesized sounds
- **SeededRandom** (`utils/SeededRandom.js`): Reproducible RNG for level generation
- **PlatformGenerator** (`generators/PlatformGenerator.js`): Procedural platform layout
- **PathfinderValidator** (`utils/PathfinderValidator.js`): Validates reachable platforms

### Backend Systems (Ruby)

#### API Controllers (`app/controllers/api/`)
- **GameController**: Level data, game config
- **ResumeController**: Career history, skills, projects
- **AnalyticsController**: Session tracking, event recording

#### Models (`app/models/`)
- **Level**: Level definitions with JSON config
- **GameSession**: Player session tracking
- **Visitor**: Cookie-based unique visitor tracking
- **AnalyticsEvent**: Event tracking
- **CareerMilestone**: Work history
- **Skill**: Collectible skills
- **Project**: Portfolio projects

#### Services (`app/services/`)
- **LevelTemplateLoader**: Loads YAML templates from `config/level_templates/`
- **LevelTemplateManager**: Generates level configs

---

## Architecture Patterns

### Manager-Based Composition

The game uses a **composition pattern** where `LevelScene` coordinates multiple specialized managers:

```javascript
// LevelScene initializes and coordinates all managers
export class LevelScene extends Phaser.Scene {
  create() {
    // Initialize managers with dependency injection
    this.soundManager = new SoundManager(this)
    this.playerController = new PlayerController(this, this.soundManager)
    this.combatManager = new CombatManager(
      this,
      this.player,
      this.skillInventoryManager,
      this.soundManager
    )
    this.enemyManager = new EnemyManager(this, this.soundManager)
    // ... more managers
  }

  update(time, delta) {
    // Coordinate manager updates
    this.playerController.update(time, delta)
    this.combatManager.update(time, delta)
    this.enemyManager.update(time, delta)
  }
}
```

### Dependency Injection

**All managers receive dependencies via constructor** - never use global state or singletons:

```javascript
// CORRECT: Pass dependencies explicitly
class CombatManager {
  constructor(scene, player, skillInventory, soundManager, enemyManager) {
    this.scene = scene
    this.player = player
    this.skillInventory = skillInventory
    this.soundManager = soundManager
    this.enemyManager = enemyManager
  }
}

// INCORRECT: Don't access global state
class CombatManager {
  constructor() {
    this.player = window.gameState.player  // ❌ NO!
  }
}
```

### State Management

Two patterns for state:

1. **Phaser Registry** (shared global state):
```javascript
// Set shared state
this.scene.registry.set('sessionId', sessionId)
this.scene.registry.set('currentLevel', 1)

// Get shared state
const sessionId = this.scene.registry.get('sessionId')
```

2. **Manager Properties** (local state):
```javascript
// Each manager owns its state
this.playerController.health = 3
this.enemyManager.activeEnemies = []
```

### Event-Driven Analytics

Track all important events:

```javascript
this.analyticsManager.trackEvent('level_completed', {
  level: this.currentLevel,
  time: elapsedTime,
  collectibles: collectibleCount,
  deaths: deathCount
})
```

---

## Import System & Module Management

### Importmap Configuration

**CRITICAL**: This project uses Rails importmaps, **NOT npm**. All modules must be explicitly pinned in `config/importmap.rb`:

```ruby
# Phaser from CDN
pin "phaser", to: "https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.esm.js"

# Game modules - each explicitly pinned
pin "game/config/game_config", to: "game/config/game_config.js"
pin "game/scenes/LevelScene", to: "game/scenes/LevelScene.js"
pin "game/managers/PlayerController", to: "game/managers/PlayerController.js"
# ... 59+ more pins
```

### Creating New Modules

When creating a new JavaScript file:

1. **Create the file** in `app/javascript/game/`
2. **Export the class/function**:
```javascript
export class MyNewManager {
  constructor(scene) {
    this.scene = scene
  }
}
```
3. **Add to importmap** in `config/importmap.rb`:
```ruby
pin "game/managers/MyNewManager", to: "game/managers/MyNewManager.js"
```
4. **Import where needed**:
```javascript
import { MyNewManager } from "game/managers/MyNewManager"
```

### Import Best Practices

```javascript
// CORRECT: Use ES6 imports with importmap aliases
import * as Phaser from "phaser"
import { LevelScene } from "game/scenes/LevelScene"
import { SoundManager } from "game/utils/SoundManager"

// INCORRECT: Don't use relative paths (they work but bypass importmap)
import { SoundManager } from "../utils/SoundManager"  // ❌ NO!

// INCORRECT: Don't use require
const Phaser = require("phaser")  // ❌ NO!
```

---

## Code Style Guidelines

### File Naming Conventions

| File Type | Convention | Example |
|-----------|------------|---------|
| JavaScript classes | PascalCase | `PlayerController.js` |
| Ruby files | snake_case | `level_template_loader.rb` |
| Config files | snake_case or CONSTANT | `game_config.js`, `DEBUG_CONFIG.js` |
| Variables/methods | camelCase | `flushInterval`, `trackEvent()` |

### Class Structure

```javascript
export class ExampleManager {
  constructor(scene, dependency1, dependency2, config = {}) {
    // 1. Store scene reference
    this.scene = scene

    // 2. Store dependencies
    this.dependency1 = dependency1
    this.dependency2 = dependency2

    // 3. Merge config with defaults
    this.config = {
      defaultValue: 100,
      ...config
    }

    // 4. Initialize state
    this.isActive = false
    this.items = []

    // 5. Call initialization
    this.initialize()
  }

  initialize() {
    // Setup logic here
  }

  update(time, delta) {
    // Update loop logic
  }

  cleanup() {
    // Cleanup logic
  }
}
```

### Logging Conventions

Use consistent logging for debugging:

```javascript
// Use DEBUG_CONFIG to control logging
import DEBUG_CONFIG from "game/config/debug_config"

if (DEBUG_CONFIG.logging.combat) {
  console.log('[CombatManager] Projectile fired:', projectileData)
}

if (DEBUG_CONFIG.logging.enemies) {
  console.log('[EnemyManager] Enemy spawned:', enemy.type)
}
```

### Error Handling

Always validate critical operations:

```javascript
// CORRECT: Validate before operations
fireProjectile(skillSlot) {
  const skill = this.skillInventory.getSkillAtSlot(skillSlot)

  if (!skill) {
    console.warn(`[CombatManager] No skill in slot ${skillSlot}`)
    return null
  }

  if (!this.player || !this.player.active) {
    console.error('[CombatManager] Player not active')
    return null
  }

  // Proceed with projectile creation
  return this.createProjectile(skill)
}
```

---

## Development Workflows

### Starting Development

```bash
# Install dependencies
bundle install

# Setup database
rails db:create
rails db:migrate
rails db:seed

# Start server
bin/rails server

# Navigate to http://localhost:3000
```

### Making Changes to Game Code

1. **Edit JavaScript files** in `app/javascript/game/`
2. **Refresh browser** - changes load immediately (no build step!)
3. **Check console** for errors
4. **Test in-game** behavior

### Adding New API Endpoints

1. **Define route** in `config/routes.rb`:
```ruby
namespace :api do
  namespace :game do
    get 'new_endpoint', to: 'game#new_endpoint'
  end
end
```

2. **Add controller method** in `app/controllers/api/game_controller.rb`:
```ruby
def new_endpoint
  data = { message: 'Hello' }
  render json: data
end
```

3. **Consume in JavaScript**:
```javascript
async loadData() {
  const response = await fetch('/api/game/new_endpoint')
  const data = await response.json()
  console.log(data)
}
```

### Database Changes

```bash
# Generate migration
rails generate migration AddFieldToModel field:type

# Edit migration in db/migrate/
# Run migration
rails db:migrate

# Test with Rails console
rails console
```

### Level Template Updates

Level templates are in `config/level_templates/`:

```yaml
# config/level_templates/level_1.yml
level_number: 1
title: "Entry Level Position"
platforms:
  count: 15
  min_gap: 100
  max_gap: 300
enemies:
  - type: "bug"
    count: 3
    weaknesses: ["javascript"]
collectibles:
  - type: "skill"
    name: "Ruby"
    position: [200, 300]
```

Changes to templates require:
1. Edit YAML file
2. Restart server or call `LevelTemplateLoader.load_template(1)` in console
3. Reload level in game

---

## Testing Requirements

### General Testing Philosophy
- **Test everything along the way** - Don't implement multiple features without testing each one
- Test in the browser after each significant code change
- Verify behavior matches design specifications
- Check for edge cases and error conditions

### Testing Workflow for New Features

1. **After implementing a component/manager**:
   - Verify it compiles without errors (check browser console)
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

### Browser Testing Tools
- **Chrome DevTools Console**: Check for JavaScript errors
- **Network Tab**: Verify API calls load correctly
- **Phaser Debug Mode**: Enable in `DEBUG_CONFIG` for visual debugging
- **Performance Tab**: Check frame rate doesn't drop

### Level Generation Validation

Test procedural generation:

```bash
# Test specific seed
node test/run_validator.js 501959

# Test random seed
node test/run_validator.js $RANDOM
```

### Performance Testing
- Check frame rate doesn't drop with multiple projectiles
- Verify no memory leaks (projectiles properly destroyed)
- Ensure game remains responsive during combat
- Monitor console for repeated warnings

### Testing Checklist for New Managers

When creating a new manager, verify:

- [ ] Constructor accepts all dependencies via parameters
- [ ] `initialize()` method sets up state correctly
- [ ] `update(time, delta)` method updates state each frame
- [ ] `cleanup()` method removes Phaser objects and listeners
- [ ] Debug logging uses `DEBUG_CONFIG` flags
- [ ] Error handling validates inputs
- [ ] No memory leaks (objects destroyed properly)
- [ ] Integrates with existing managers without conflicts

---

## Common Patterns & Anti-Patterns

### ✅ DO: Use Manager Pattern

```javascript
// CORRECT: Create specialized managers
class HealthManager {
  constructor(scene, player, uiManager) {
    this.scene = scene
    this.player = player
    this.uiManager = uiManager
  }

  takeDamage(amount) {
    this.player.health -= amount
    this.uiManager.updateHealthDisplay(this.player.health)
  }
}
```

### ❌ DON'T: Put Everything in LevelScene

```javascript
// INCORRECT: Don't bloat LevelScene
class LevelScene {
  create() {
    // ❌ NO! Extract to HealthManager
    this.player.on('damage', () => {
      this.health -= 1
      this.healthText.setText(`HP: ${this.health}`)
      if (this.health <= 0) {
        this.gameOver()
      }
    })
  }
}
```

### ✅ DO: Use Configuration Objects

```javascript
// CORRECT: Centralize configuration
import PLATFORM_CONFIG from "game/config/platform_config"

const gap = PLATFORM_CONFIG.minGap +
            Math.random() * (PLATFORM_CONFIG.maxGap - PLATFORM_CONFIG.minGap)
```

### ❌ DON'T: Hardcode Magic Numbers

```javascript
// INCORRECT: Magic numbers scattered everywhere
const gap = 100 + Math.random() * 200  // ❌ What do these numbers mean?
```

### ✅ DO: Clean Up Phaser Objects

```javascript
// CORRECT: Destroy objects in cleanup
cleanup() {
  this.projectiles.forEach(p => p.destroy())
  this.projectiles = []

  if (this.projectileGroup) {
    this.projectileGroup.clear(true, true)
  }
}
```

### ❌ DON'T: Leave Objects Active

```javascript
// INCORRECT: Memory leak!
cleanup() {
  this.projectiles = []  // ❌ Phaser objects still in memory!
}
```

### ✅ DO: Validate API Responses

```javascript
// CORRECT: Check for errors
async loadLevel(levelNumber) {
  try {
    const response = await fetch(`/api/game/levels/${levelNumber}`)

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()

    if (!data.config) {
      throw new Error('Invalid level data')
    }

    return data
  } catch (error) {
    console.error('[LevelScene] Failed to load level:', error)
    this.showErrorScreen()
  }
}
```

### ✅ DO: Use Seeded Random for Reproducibility

```javascript
// CORRECT: Levels generate consistently with same seed
import { SeededRandom } from "game/utils/SeededRandom"

const rng = new SeededRandom(levelNumber)
const platformX = rng.next() * 800
```

---

## API Reference

### Game Content Endpoints

```javascript
// Get game configuration
GET /api/game/config
// Returns: { maxLevels, playerConfig, gameRules }

// Get all levels (brief)
GET /api/game/levels
// Returns: [{ id, title, difficulty, unlocked }, ...]

// Get single level with full config
GET /api/game/levels/:id
// Returns: { id, title, config: { platforms, enemies, collectibles } }
```

### Resume Data Endpoints

```javascript
// Get developer info
GET /api/resume/about
// Returns: { name, title, bio, contact }

// Get career history
GET /api/resume/experience
// Returns: [{ company, role, startDate, endDate, achievements }, ...]

// Get skills
GET /api/resume/skills
// Returns: [{ name, category, level }, ...]

// Get portfolio projects
GET /api/resume/projects
// Returns: [{ name, description, technologies, url }, ...]
```

### Analytics Endpoints

```javascript
// Create new session
POST /api/analytics/sessions
// Body: { visitorId }
// Returns: { id, sessionId, startedAt }

// Update session
PATCH /api/analytics/sessions/:id
// Body: { completedLevel, stats }

// Track single event
POST /api/analytics/event
// Body: { sessionId, eventType, eventData }

// Batch track events
POST /api/analytics/events
// Body: { events: [{ sessionId, eventType, eventData }, ...] }

// Get saved games
GET /api/analytics/saves
// Returns: [{ sessionId, level, progress, savedAt }, ...]
```

---

## Database Schema Overview

### Key Models

**Visitor** (Unique player tracking)
- `id`, `cookie_token`, `first_seen_at`, `last_seen_at`

**GameSession** (Player sessions)
- `id`, `visitor_id`, `started_at`, `ended_at`, `completed`
- `current_level`, `max_level_reached`, `total_collectibles`

**AnalyticsEvent** (Event tracking)
- `id`, `game_session_id`, `event_type`, `event_data` (JSON)
- `created_at`

**Level** (Level definitions)
- `id`, `level_number`, `title`, `difficulty`
- `config` (JSON with platforms, enemies, collectibles)

**Skill** (Collectible skills)
- `id`, `name`, `category`, `description`, `icon`

**CareerMilestone** (Work history)
- `id`, `company`, `role`, `start_date`, `end_date`
- `description`, `achievements` (JSON array)

**Project** (Portfolio projects)
- `id`, `name`, `description`, `technologies` (JSON array)
- `url`, `image_url`

---

## Commit Strategy

### Commit Guidelines
- **Commit after each working phase** - Don't accumulate too many changes
- **Include what was tested** in commit message
- **Don't commit broken/untested code** - Always verify it works first
- **Use descriptive messages** - Explain the "why" not just the "what"

### Commit Message Format

```bash
# Good commit messages
git commit -m "Add projectile collision detection to CombatManager

- Implemented overlap detection between projectiles and enemies
- Added damage calculation with weakness/resistance multipliers
- Tested with multiple enemy types
- Verified projectiles destroy on impact"

# Bad commit messages
git commit -m "Fixed stuff"           # ❌ Too vague
git commit -m "Updated CombatManager" # ❌ Doesn't explain what changed
```

### Testing Before Committing

Before each commit:
1. ✅ No JavaScript errors in console
2. ✅ Feature works as expected in browser
3. ✅ No regressions in existing features
4. ✅ Debug logging shows correct behavior
5. ✅ Code follows project style guidelines

---

## Debugging Tips

### Common Issues

**Issue**: Changes not appearing in browser
- **Solution**: Hard refresh (Ctrl+Shift+R / Cmd+Shift+R)
- **Solution**: Check importmap.rb has correct pin
- **Solution**: Restart Rails server

**Issue**: Import errors in console
- **Solution**: Verify pin exists in `config/importmap.rb`
- **Solution**: Check export statement in source file
- **Solution**: Verify file path matches importmap alias

**Issue**: Game freezes or crashes
- **Solution**: Check console for errors
- **Solution**: Verify cleanup() methods destroy Phaser objects
- **Solution**: Enable DEBUG_CONFIG logging for relevant systems

**Issue**: API endpoint returns 404
- **Solution**: Check route exists in `config/routes.rb`
- **Solution**: Verify controller method name matches route
- **Solution**: Run `rails routes | grep api` to list all API routes

### Debug Configuration

Enable detailed logging in `app/javascript/game/config/debug_config.js`:

```javascript
const DEBUG_CONFIG = {
  logging: {
    combat: true,      // Log combat events
    enemies: true,     // Log enemy behavior
    collectibles: true, // Log item pickups
    physics: true,     // Log collision detection
    analytics: true    // Log event tracking
  },
  visual: {
    showBounds: true,     // Show collision boxes
    showGrid: true,       // Show level grid
    showDebugText: true   // Show debug info on screen
  }
}
```

---

## Key Conventions Summary

### For AI Assistants Working on This Project

1. **NO npm** - Use importmaps exclusively, pin all modules in `config/importmap.rb`
2. **Manager pattern** - Create specialized managers, don't bloat LevelScene
3. **Dependency injection** - Pass dependencies via constructor, never use globals
4. **Test incrementally** - Test after each significant change, not at the end
5. **Use configuration objects** - Centralize values in `game/config/`
6. **Clean up Phaser objects** - Always destroy sprites/groups in cleanup()
7. **Validate API responses** - Check for errors, handle edge cases
8. **Log with DEBUG_CONFIG** - Use consistent logging prefixes
9. **Seed random generation** - Use SeededRandom for reproducible levels
10. **Commit working code** - Test before committing, write descriptive messages

### Quick Reference

| Task | Command/Location |
|------|------------------|
| Start server | `bin/rails server` |
| Rails console | `rails console` |
| View routes | `rails routes \| grep api` |
| Run migration | `rails db:migrate` |
| Seed database | `rails db:seed` |
| Game entry point | `app/javascript/controllers/game_controller.js` |
| Add JS module | Edit `config/importmap.rb` |
| Level templates | `config/level_templates/*.yml` |
| Debug config | `app/javascript/game/config/debug_config.js` |

---

## Additional Resources

- **Project Documentation**: See `docs/` directory for detailed specifications
- **Architecture Overview**: `docs/architecture/technical-overview.md`
- **Level Generation**: `docs/LEVEL_GENERATION.md`
- **Developer Guide**: `docs/DEVELOPER_GUIDE.md`
- **Asset Definitions**: `docs/assets/*.json`

---

**Last Updated**: 2025-11-20
**Rails Version**: 8.0.3
**Phaser Version**: 3.80.1
**Ruby Version**: 3.4.7
