# Pipeline Plumber - Quick Start Guide

## 🎮 Game is Ready to Play!

The Rails backend and Phaser frontend are fully integrated and running.

### Access the Game

**Server is running at:** http://localhost:3000

Navigate to this URL in your browser to play!

---

## What's Been Built

### ✅ Backend (Rails 8 API)
- **8 Database Models** with full associations
- **11 API Endpoints** for game data, resume content, and analytics
- **5 Game Levels** with sample career data
- **10 Skills/Technologies** as collectibles
- **4 Portfolio Projects** (including boss battles)
- **Analytics System** tracking visitors, sessions, and events

### ✅ Frontend (Phaser 3 + Stimulus)
- **Phaser 3** loaded via importmaps (no npm!)
- **Stimulus Controller** managing game lifecycle
- **3 Game Scenes**:
  - **BootScene**: Loads configuration from API
  - **MenuScene**: Start menu with recruiter shortcut + shame message
  - **LevelScene**: Playable level with ASCII graphics
- **Player Controls**: Keyboard (WASD/Arrows/Space) + Touch
- **Mobile-First Design**: Responsive canvas, touch controls
- **ASCII Art Graphics**: Text-based sprites

---

## Current Game Features

### Menu Screen
- ASCII art logo
- Start Game button
- Recruiter shortcut (with shame message!)
- Touch and keyboard support

### Level 1 (Playable Now)
- ASCII player character with physics
- Ground platform
- Movement controls (left/right)
- Jump mechanics
- Health/Lives display
- Collectibles counter
- Level data loaded from Rails API

### Controls
- **Keyboard**: Arrow keys or WASD to move, Space to jump
- **Touch**: Tap screen to jump

---

## Architecture Highlights

### No NPM Required! ✨
- Phaser 3 loaded via **importmaps** from CDN
- All game modules use ES6 imports
- Stimulus manages Phaser lifecycle
- Pure Rails 8 stack

### API-Driven Game
- Levels loaded dynamically from `/api/game/levels/:id`
- Resume data served via `/api/resume/*` endpoints
- Analytics tracked to `/api/analytics/*`
- Game config from `/api/game/config`

### Mobile-First
- Responsive canvas sizing
- Touch controls optimized
- Works in portrait and landscape
- ASCII art readable on small screens

---

## File Structure

```
app/
├── controllers/
│   ├── api/
│   │   ├── game_controller.rb        # Game data API
│   │   ├── resume_controller.rb      # Resume API
│   │   └── analytics_controller.rb   # Analytics API
│   └── pages_controller.rb           # Game view
│
├── models/
│   ├── career_milestone.rb
│   ├── level.rb
│   ├── skill.rb
│   ├── project.rb
│   ├── visitor.rb
│   ├── game_session.rb
│   └── analytics_event.rb
│
├── javascript/
│   ├── controllers/
│   │   └── game_controller.js        # Stimulus controller
│   └── game/
│       ├── config/
│       │   └── game_config.js
│       └── scenes/
│           ├── BootScene.js
│           ├── MenuScene.js
│           └── LevelScene.js
│
└── views/
    └── pages/
        └── game.html.erb             # Game page

docs/
├── game-concept.md                   # Complete game design
├── architecture/
│   ├── technical-overview.md        # System architecture
│   └── analytics-specification.md   # Analytics details
├── assets/
│   ├── asset-design-guide.md        # ASCII art guide
│   └── ascii-*.json                  # Ready-to-use ASCII assets
└── DEVELOPER_GUIDE.md                # Development guide
```

---

## Next Steps for Development

### Immediate Enhancements
1. **Add More Collectibles** to Level 1
   - Load from `level.config.collectibles`
   - Display ASCII art from `docs/assets/ascii-collectibles.json`
   - Track when collected

2. **Add Enemies**
   - Spawn from `level.config.enemies`
   - Use ASCII art from `docs/assets/ascii-enemies.json`
   - Simple AI movement

3. **Build Level 2-5**
   - Data already in database
   - Create level progression system
   - Load next level on completion

4. **Implement Boss Battles**
   - Level 5 has boss config in database
   - Create BossScene or boss mechanic
   - Display project details on victory

### Polish & Features
- Save game state to session
- Level complete screen
- Death/restart mechanic
- Collectible pickup animations
- Sound effects (via Web Audio API)
- Pause menu
- Resume view after completion

---

## Development Commands

### Database
```bash
# Reset database and reseed
rails db:reset

# Add new migration
rails generate migration AddFieldToModel field:type

# Run migrations
rails db:migrate
```

### Server
```bash
# Start server
bin/rails server

# Or use bin/dev for auto-reloading
bin/dev

# Kill server on port 3000
pkill -9 puma
```

### Console
```bash
# Open Rails console
rails console

# Check data
> Level.count
> Skill.all.pluck(:name)
> CareerMilestone.ordered
```

### Routes
```bash
# View all routes
rails routes

# View API routes
rails routes | grep api
```

---

## Testing the Game

### 1. Test Game Load
Open http://localhost:3000 in your browser

**Expected**: Menu screen with ASCII logo and Start button

### 2. Test API Endpoints
```bash
# Get levels
curl http://localhost:3000/api/game/levels | jq

# Get level 1 details
curl http://localhost:3000/api/game/levels/1 | jq

# Get skills
curl http://localhost:3000/api/resume/skills | jq

# Get career experience
curl http://localhost:3000/api/resume/experience | jq
```

### 3. Test Gameplay
- Click "Start Game"
- Use arrow keys or WASD to move
- Press Space to jump
- Player should stay on ground platform

### 4. Test Recruiter Shortcut
- Click "[skip to end]" on menu
- Should show shame message
- Click to view resume API response

---

## Customizing Your Resume

### Current Developer
**Mark Evans** - The game has been personalized with this name.

### To Update Resume Data

Edit `db/seeds.rb` to update with your actual resume data:

1. **Update Skills** (lines 27-38) - Technologies you know
2. **Update Career Milestones** (lines 50+) - Your job history
3. **Update Levels** (linked to milestones) - Match levels to jobs
4. **Update Projects** (lines 186+) - Your portfolio pieces
5. **Update About Info** in `app/controllers/api/resume_controller.rb` - Bio, contact

Then run:
```bash
rails db:reset
```

The game view already shows "Mark Evans" in the footer.

---

## Troubleshooting

### Server Won't Start
```bash
# Kill existing server
pkill -9 puma
rm tmp/pids/server.pid

# Restart
bin/rails server
```

### Game Doesn't Load
- Check browser console for errors
- Verify server is running: `ps aux | grep puma`
- Check `/api/game/config` returns JSON

### Phaser Import Error
- Importmaps should auto-load Phaser from CDN
- Check `config/importmap.rb` has Phaser pinned
- Try: `bin/importmap audit`

---

## Resources

- **Documentation**: See `docs/` folder
- **LLM Prompts**: Use templates in `docs/llm-prompts/`
- **API Docs**: `docs/architecture/technical-overview.md`
- **Phaser Docs**: https://photonstorm.github.io/phaser3-docs/

---

**Status**: ✅ MVP Foundation Complete!

**Play Now**: http://localhost:3000

---

*Last Updated: 2025-10-10*
