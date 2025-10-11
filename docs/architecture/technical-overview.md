# Pipeline Plumber - Technical Architecture

## Architecture Overview

This document outlines the technical architecture for Pipeline Plumber, an interactive resume game built with Rails 8 and a browser-based game engine.

### Confirmed Decisions ✓
- **Game Engine**: Phaser 3
- **Deployment**: Self-hosted infrastructure
- **Analytics**: Full tracking (unique visitors, locations, repeat visits, completions, time spent, save points via cookies)
- **Design Priority**: Mobile-first with desktop scaling
- **Art Style**: DIY ASCII/pixel art for MVP

---

## System Architecture

### High-Level Architecture
```
┌─────────────────────────────────────────────────┐
│           Browser (Game Client)                  │
│  ┌──────────────────────────────────────────┐  │
│  │   Game Engine (Phaser/PixiJS/Canvas)     │  │
│  │   - Rendering                             │  │
│  │   - Game Logic                            │  │
│  │   - Player Input                          │  │
│  │   - Asset Loading                         │  │
│  └──────────────────┬───────────────────────┘  │
│                     │ JSON API                  │
└─────────────────────┼───────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────┐
│           Rails 8 Backend                        │
│  ┌──────────────────────────────────────────┐  │
│  │   Controllers (API)                       │  │
│  │   - Game Config                           │  │
│  │   - Resume Data                           │  │
│  │   - Level Data                            │  │
│  │   - Analytics (optional)                  │  │
│  └──────────────────┬───────────────────────┘  │
│  ┌──────────────────▼───────────────────────┐  │
│  │   Models                                  │  │
│  │   - Career Milestones                     │  │
│  │   - Skills/Technologies                   │  │
│  │   - Projects                              │  │
│  │   - Game Levels                           │  │
│  └──────────────────┬───────────────────────┘  │
│  ┌──────────────────▼───────────────────────┐  │
│  │   Database (SQLite/PostgreSQL)           │  │
│  └──────────────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
```

---

## Technology Stack

### Backend: Rails 8
**Selected**: Ruby 3.4.7 + Rails 8.0

**Rationale**:
- Modern Rails with built-in features (Solid Queue, Solid Cache, Solid Cable)
- Fast development iteration
- Easy content management
- Strong asset pipeline
- API-first capabilities

**Key Features Used**:
- ActiveRecord for data modeling
- API-only controllers for game data
- Asset pipeline for game assets
- Action Cable for potential multiplayer/analytics (future)

### Frontend Game Engine
**Options to Evaluate**:

#### Option 1: Phaser 3 (Recommended)
**Pros**:
- Industry-standard for 2D browser games
- Excellent physics engine
- Rich plugin ecosystem
- Great documentation and community
- Built-in sprite/tilemap support
- Asset loader included
- Mobile-friendly

**Cons**:
- Slightly larger bundle size
- Learning curve for advanced features

#### Option 2: PixiJS
**Pros**:
- Extremely fast WebGL renderer
- Lightweight
- Great for custom game logic
- Excellent sprite performance

**Cons**:
- Lower-level (need to build more game logic yourself)
- No built-in physics
- Steeper learning curve

#### Option 3: Custom HTML5 Canvas
**Pros**:
- Complete control
- Minimal dependencies
- Demonstrates low-level capability

**Cons**:
- Significant development time
- Need to implement physics, collision, etc.
- Harder to maintain

**Selected**: **Phaser 3** ✓
- Balances developer productivity with performance
- Well-suited for side-scroller mechanics
- Demonstrates ability to use modern game frameworks
- Faster time to working prototype
- Excellent mobile support with touch controls

### Asset Management
- **Art Style**: ASCII art and/or simple pixel art (DIY for MVP)
- **Sprites**: PNG sprite sheets or text-based ASCII sprites
- **Audio**: Web Audio API (OGG/MP3 fallbacks)
- **Fonts**: Monospace fonts for ASCII, bitmap fonts for pixel art
- **Tilemaps**: JSON-based or ASCII text maps

### Build & Deployment
- **Asset Bundling**: Import maps (Rails 8 default) or esbuild
- **CSS**: Tailwind CSS for non-game UI (mobile-first approach)
- **Hosting**: Self-hosted infrastructure
- **CDN**: Optional for asset delivery
- **Mobile Optimization**: Touch controls, responsive canvas, optimized assets

---

## Data Architecture

### Core Models

#### 1. Career Milestone
Represents jobs, major achievements, career stages
```ruby
# career_milestones
- id
- title (string)              # "Senior Developer at Company X"
- company (string)
- start_date (date)
- end_date (date)
- description (text)
- level_order (integer)       # Order in game progression
- zone_type (string)          # "frontend", "backend", "cloud", etc.
- timestamps
```

#### 2. Skill/Technology
Technologies, languages, tools collected in-game
```ruby
# skills
- id
- name (string)               # "Ruby", "JavaScript", "Docker"
- category (string)           # "language", "framework", "tool"
- proficiency (integer)       # 1-5 skill level
- icon_name (string)          # Reference to sprite/image
- unlock_level (integer)      # Which level unlocks this
- description (text)
- timestamps
```

#### 3. Project
Portfolio pieces revealed through gameplay
```ruby
# projects
- id
- title (string)
- description (text)
- technologies (text[])       # Array of tech used
- url (string)                # Live demo or repo
- image_url (string)
- start_date (date)
- end_date (date)
- boss_battle (boolean)       # Is this a boss encounter?
- level_id (integer)          # Associated level
- timestamps
```

#### 4. Level
Game level configuration
```ruby
# levels
- id
- title (string)              # "The Frontend Sewers - Level 1"
- order (integer)
- zone (string)               # "frontend", "backend", etc.
- description (text)
- difficulty (integer)        # 1-5
- config (jsonb)              # Level-specific game config
  {
    enemies: [],
    collectibles: [],
    puzzles: [],
    tilemap_data: {},
    spawn_point: {x, y}
  }
- career_milestone_id (integer)
- timestamps
```

#### 5. GameConfig
Global game configuration
```ruby
# game_configs
- id
- key (string)                # "player_speed", "jump_height", etc.
- value (jsonb)               # Flexible config data
- category (string)           # "player", "ui", "audio", etc.
- timestamps
```

#### 6. Visitor (Analytics)
Track unique visitors and sessions
```ruby
# visitors
- id
- visitor_uuid (string, indexed) # Unique cookie-based ID
- first_visit (datetime)
- last_visit (datetime)
- visit_count (integer)
- location_data (jsonb)         # IP-based location (country, city)
- user_agent (text)
- referrer (string)
- timestamps
```

#### 7. GameSession (Analytics)
Individual play sessions
```ruby
# game_sessions
- id
- visitor_id (integer)
- started_at (datetime)
- ended_at (datetime)
- duration_seconds (integer)
- completed (boolean)
- levels_completed (integer)
- collectibles_found (integer)
- shortcut_used (boolean)       # Did they use recruiter shortcut?
- session_data (jsonb)          # Save point data
- timestamps
```

#### 8. AnalyticsEvent
Granular event tracking
```ruby
# analytics_events
- id
- game_session_id (integer)
- event_type (string)           # "level_complete", "collectible", "death", etc.
- level_id (integer, optional)
- metadata (jsonb)              # Event-specific data
- occurred_at (datetime)
- timestamps
```

### Relationships
```
CareerMilestone
  has_many :levels
  has_many :skills (through level unlocks)
  has_many :projects

Level
  belongs_to :career_milestone
  has_many :collectibles (skills)
  has_one :project (boss battle)
  has_many :analytics_events

Project
  belongs_to :level (optional)
  has_many :technologies (skills)

Skill
  has_many :projects (through join table)

Visitor
  has_many :game_sessions

GameSession
  belongs_to :visitor
  has_many :analytics_events

AnalyticsEvent
  belongs_to :game_session
  belongs_to :level (optional)
```

---

## API Design

### REST Endpoints

#### Game Configuration
```
GET /api/game/config
  Returns: Global game settings, player config, UI settings

GET /api/game/levels
  Returns: All level metadata (without full config)

GET /api/game/levels/:id
  Returns: Complete level data including config, enemies, collectibles
```

#### Resume Data
```
GET /api/resume/about
  Returns: Bio, contact info, social links

GET /api/resume/experience
  Returns: All career milestones with descriptions

GET /api/resume/skills
  Returns: All skills categorized

GET /api/resume/projects
  Returns: All projects with details
```

#### Analytics
```
POST /api/analytics/events
  Body: { event_type, level_id, timestamp, metadata }
  Track: Level completions, collectibles found, time spent

GET /api/analytics/session
  Returns: Current session info, visitor_id (from cookie)

POST /api/analytics/session
  Body: { location_data, user_agent, referrer }
  Creates: New visitor session, returns visitor_id cookie
```

### Response Format
Standard JSON API format:
```json
{
  "data": {
    "id": 1,
    "type": "level",
    "attributes": {
      "title": "Frontend Sewers - Level 1",
      "zone": "frontend",
      ...
    },
    "relationships": {
      "career_milestone": { ... },
      "collectibles": [ ... ]
    }
  }
}
```

---

## Game Engine Integration

### Phaser 3 Structure
```
app/javascript/game/
├── main.js                  # Game initialization
├── config/
│   └── gameConfig.js        # Phaser config
├── scenes/
│   ├── BootScene.js         # Asset loading
│   ├── MenuScene.js         # Main menu
│   ├── LevelScene.js        # Main gameplay
│   ├── PauseScene.js        # Pause overlay
│   └── ResumeScene.js       # Resume display
├── entities/
│   ├── Player.js            # Player sprite & controls
│   ├── Enemy.js             # Enemy base class
│   ├── Collectible.js       # Skill/tech collectibles
│   └── Pipe.js              # Pipe puzzle elements
├── managers/
│   ├── LevelManager.js      # Level loading & progression
│   ├── InventoryManager.js  # Collected skills
│   └── ApiClient.js         # Rails API communication
└── utils/
    ├── constants.js         # Game constants
    └── helpers.js           # Utility functions
```

### Asset Pipeline
```
app/assets/images/game/
├── sprites/
│   ├── player.png
│   ├── enemies.png
│   ├── collectibles.png
│   └── pipes.png
├── tilemaps/
│   └── level-1.json
└── ui/
    └── menu-assets.png

public/audio/
├── music/
│   └── level-theme.ogg
└── sfx/
    └── jump.ogg
```

---

## Frontend Architecture

### Non-Game UI (Rails Views)
- Landing page with "Start Game" button
- Recruiter shortcut button (with warning dialog)
- Responsive layout (mobile/desktop)
- Loading screen while assets download

### Game Canvas Integration
```html
<!-- app/views/game/index.html.erb -->
<div id="game-wrapper">
  <div id="game-canvas"></div>
  <div id="ui-overlay">
    <!-- Inventory, pause button, etc. -->
  </div>
</div>
```

### State Management
- Phaser handles game state
- Rails session for analytics (optional)
- LocalStorage for save game state
  - Current level
  - Collectibles found
  - Time played

---

## Performance Considerations

### Optimization Strategies
1. **Lazy Loading**: Load level data on-demand via API
2. **Sprite Sheets**: Reduce HTTP requests
3. **Asset Compression**: Optimize PNGs, compress audio
4. **Caching**: Rails fragment caching for API responses
5. **CDN**: Serve static assets from CDN in production

### Mobile Support (Priority)
**Mobile-First Design**:
- Touch controls optimized for gameplay
- Responsive canvas sizing (portrait and landscape)
- Virtual joystick/button overlay for controls
- Swipe gestures for menu navigation
- Tap-to-jump, swipe for movement
- Desktop scales up with keyboard controls as enhancement
- Text size optimized for mobile screens
- ASCII art works great on mobile (monospace fonts)

---

## Development Workflow

### Local Development
1. Rails server on `localhost:3000`
2. Import maps auto-reload JS changes
3. Live reload for asset updates
4. Database seeds for test content

### Testing Strategy
- **Backend**: RSpec for models, request specs for API
- **Frontend**: Jest for game logic unit tests
- **E2E**: Cypress for full gameplay testing (optional)

### Version Control
```
main branch: Production-ready code
development: Active development
feature/*: Individual features
```

---

## Deployment Architecture

### Production Setup
```
┌──────────────────────────────────────┐
│  CloudFlare CDN                       │
│  - Static assets                      │
│  - Images, sprites, audio             │
└────────────┬─────────────────────────┘
             │
┌────────────▼─────────────────────────┐
│  Hosting Platform (Render/Fly.io)    │
│  ┌────────────────────────────────┐  │
│  │ Rails App Server               │  │
│  │ - API endpoints                │  │
│  │ - Game views                   │  │
│  │ - Asset serving (backup)       │  │
│  └────────────┬───────────────────┘  │
│  ┌────────────▼───────────────────┐  │
│  │ PostgreSQL Database            │  │
│  └────────────────────────────────┘  │
└──────────────────────────────────────┘
```

### Environment Variables
```
DATABASE_URL=...
SECRET_KEY_BASE=...
RAILS_ENV=production
CDN_URL=https://cdn.example.com (optional)
```

---

## Security Considerations

### API Security
- CORS configuration for API endpoints
- Rate limiting for API requests
- No authentication required (public portfolio)
- Content Security Policy headers

### Data Privacy
- No personal user data collected
- Optional anonymous analytics
- GDPR-compliant if analytics added

---

## Future Enhancements

### Phase 1 (MVP)
- Single player gameplay
- All resume content
- Basic analytics (optional)

### Phase 2 (Post-Launch)
- Multiplayer leaderboard (speedrun times)
- Achievement system
- Social sharing (Twitter cards, OG images)
- Debug mode showcasing technical implementation

### Phase 3 (Advanced)
- Level editor for easy content updates
- A/B testing different game mechanics
- Downloadable "save file" with resume data
- API for other developers to create similar games

---

## Open Questions & Remaining Decisions

1. ✓ ~~Game Engine~~ - **Phaser 3 confirmed**
2. ✓ ~~Hosting~~ - **Self-hosted confirmed**
3. ✓ ~~Analytics~~ - **Full tracking confirmed**
4. ✓ ~~Mobile Priority~~ - **Mobile-first confirmed**
5. ✓ ~~Asset Creation~~ - **DIY ASCII/pixel art for MVP**
6. **Sound Design**: Music and SFX priority? (To be decided)
7. **Save System**: Cookie-based + backend session tracking (confirmed)
8. **ASCII vs Pixel**: Start with ASCII or simple pixel art? (To be decided)

---

## Next Steps

1. Set up Rails models and migrations
2. Seed database with sample resume data
3. Create basic API endpoints
4. Set up Phaser 3 boilerplate
5. Build first level prototype
6. Implement player controls and basic mechanics
7. Create asset pipeline and load first sprite sheet
8. Build level progression system
9. Implement collectible/inventory system
10. Polish and deploy MVP

---

*Document Version: 1.0*
*Last Updated: 2025-10-10*
