# Pipeline Plumber 🎮

**An Interactive Resume Game by Mark Evans**

Fix bugs, connect systems, one pipe at a time.

---

## 🎯 What is This?

Pipeline Plumber is an interactive resume/portfolio presented as a **Nintendo-style side-scrolling browser game**. Navigate through career milestones while fixing bugs and collecting skills to unlock professional achievements.

Built with **Rails 8** and **Phaser 3** using **zero npm dependencies** (importmaps only!).

---

## ✨ Features

- 🎮 **Playable Game Resume** - Navigate career history through gameplay
- 🎲 **Procedural Levels** - Dynamic platform generation, infinite replayability
- 📱 **Mobile-First Design** - Touch controls, responsive canvas
- 🎨 **ASCII Art Graphics** - Unique retro text-based visuals
- 🎵 **Sound Effects** - Synthesized audio via Web Audio API
- 📊 **Full Analytics** - Track visitors, sessions, completions
- 🚀 **API-Driven** - All content loaded dynamically from Rails
- 💎 **Pure Rails 8** - No npm, no build step, importmaps only
- 😏 **Recruiter Shortcut** - Skip to the end (with appropriate shame!)

---

## 🚀 Quick Start

### Prerequisites
- Ruby 3.4.7 (via mise)
- SQLite 3

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd worldwidewebplumbing

# Install dependencies
bundle install

# Setup database
rails db:create db:migrate db:seed

# Start server
bin/rails server
```

### Play the Game

Open **http://localhost:3000** in your browser!

---

## 🎮 How to Play

### Controls

**Keyboard:**
- Arrow keys or WASD to move
- Space to jump

**Touch (Mobile):**
- Tap anywhere to jump

### Game Flow

1. **Menu Screen** - Start game or take the recruiter shortcut
2. **Level 1-5** - Navigate career progression from junior to lead developer
3. **Collectibles** - Find skills and technologies (Ruby, JavaScript, Docker, etc.)
4. **Boss Battles** - Showcase major projects at level completion
5. **Resume Unlock** - Full career data revealed through gameplay

---

## 📚 Documentation

### Essential Docs
- **[QUICKSTART.md](docs/QUICKSTART.md)** - Get started quickly
- **[PROJECT_SUMMARY.md](docs/PROJECT_SUMMARY.md)** - Complete project overview
- **[DEVELOPER_GUIDE.md](docs/DEVELOPER_GUIDE.md)** - Development workflows
- **[SESSION_LOG.md](docs/SESSION_LOG.md)** - Build session history
- **[LEVEL_GENERATION.md](docs/LEVEL_GENERATION.md)** - Procedural generation system
- **[DEBUGGING_SEEDS.md](docs/DEBUGGING_SEEDS.md)** - Seed system & debugging
- **[TESTING_GUIDE.md](docs/TESTING_GUIDE.md)** - Level validation testing

### Game Design
- **[game-concept.md](docs/game-concept.md)** - Full game design document
- **[asset-design-guide.md](docs/assets/asset-design-guide.md)** - ASCII art guide

### Technical
- **[technical-overview.md](docs/architecture/technical-overview.md)** - System architecture
- **[analytics-specification.md](docs/architecture/analytics-specification.md)** - Analytics details

### Assets (Ready to Use!)
- `docs/assets/ascii-player.json` - Player animations
- `docs/assets/ascii-enemies.json` - 5 enemy types
- `docs/assets/ascii-collectibles.json` - 10+ collectibles
- `docs/assets/ascii-tiles.json` - Level tiles
- `docs/assets/ascii-ui.json` - UI elements

---

## 🏗️ Tech Stack

### Backend
- **Rails 8.0.3** - Web framework
- **Ruby 3.4.7** - Language
- **SQLite** - Database (dev), PostgreSQL ready for prod
- **Puma** - Web server

### Frontend
- **Phaser 3.80.1** - Game engine (via CDN importmap)
- **Stimulus** - JavaScript framework
- **Importmaps** - ES6 modules (no npm!)
- **Tailwind CSS** - Styling (non-game UI)

### Features
- **Hotwire** - Turbo + Stimulus
- **Solid Queue** - Background jobs
- **Solid Cache** - Caching
- **Propshaft** - Asset pipeline

---

## 📊 Current Status

### ✅ Complete
- Database models (8) with full associations
- API endpoints (11) for game, resume, analytics
- Phaser 3 integration via importmaps
- 3 game scenes (Boot, Menu, Level)
- Player & enemy animations (walk, jump, idle)
- Sound effects system (6 synthesized sounds)
- **Seeded procedural level generation** (reproducible layouts)
- **Variable platform sizes** (5-11 characters)
- **Overlap detection** (prevents platform clustering)
- **Guaranteed reachability** (all platforms within jump reach)
- Dynamic collectible placement (3 strategies)
- **Level validation testing framework**
- **Seed replay system** ('R' key to replay seeds)
- Player controls (keyboard + touch)
- Mobile-responsive design
- Health/damage system with visual feedback
- Level completion & progression (1→5)
- Tighter collision hitboxes
- Sample career data (5 levels)
- Comprehensive documentation

### 🚧 Next Steps
1. Analytics integration (track events)
2. Unique layouts for levels 2-5
3. Boss battle system (Level 5)
4. Build boss battles
5. Polish and testing

---

## 🎯 Project Goals

### Primary
- ✅ Entertain technically-savvy visitors
- ✅ Demonstrate full-stack capability
- ✅ Create memorable portfolio piece
- ✅ Showcase personality and humor

### Technical
- ✅ No npm dependencies (importmaps only)
- ✅ Mobile-first responsive design
- ✅ Full analytics tracking
- ✅ API-driven architecture
- ✅ Self-hosting ready

---

## 📁 Project Structure

```
worldwidewebplumbing/
├── app/
│   ├── controllers/api/      # API endpoints
│   ├── models/               # Database models
│   ├── javascript/
│   │   ├── controllers/      # Stimulus controllers
│   │   └── game/             # Phaser game code
│   └── views/pages/          # Game view
│
├── config/
│   ├── importmap.rb          # Phaser CDN import
│   └── routes.rb             # API + game routes
│
├── db/
│   ├── migrate/              # Database migrations
│   └── seeds.rb              # Sample resume data
│
└── docs/                     # Comprehensive documentation
    ├── architecture/
    ├── assets/
    └── llm-prompts/
```

---

## 🔧 Development

### Common Commands

```bash
# Database
rails db:reset              # Clear and reseed
rails db:migrate           # Run migrations
rails console              # Open console

# Server
bin/rails server           # Start server
pkill -9 puma             # Kill server

# Routes
rails routes | grep api    # View API routes
```

### Testing API

```bash
# Get levels
curl http://localhost:3000/api/game/levels | jq

# Get skills
curl http://localhost:3000/api/resume/skills | jq

# Get career experience
curl http://localhost:3000/api/resume/experience | jq
```

### Testing Level Generation

```bash
# Test a specific seed
node test/run_validator.js 501959

# Test multiple seeds
for seed in 123456 999999 0 42; do
  node test/run_validator.js $seed
done

# Test random seed
node test/run_validator.js $RANDOM
```

See [TESTING_GUIDE.md](docs/TESTING_GUIDE.md) for full testing documentation.

---

## 📝 Customizing Resume Data

To add your own resume content:

1. **Update `db/seeds.rb`** with your career data
2. **Run `rails db:reset`** to reload
3. **Update About section** in `app/controllers/api/resume_controller.rb`

See [DEVELOPER_GUIDE.md](docs/DEVELOPER_GUIDE.md) for detailed instructions.

---

## 🎨 ASCII Art Assets

All ASCII art is pre-designed and ready to use in `docs/assets/`:

- **Player**: 3 animation states (walk, jump, idle)
- **Enemies**: 5 types (bugs, memory leaks, tech debt, fires, broken builds)
- **Collectibles**: 10+ skills (Ruby, JS, Docker, Git, React, etc.)
- **Tiles**: Pipes, platforms, ladders, checkpoints
- **UI**: Health, menus, dialogs, shame message

---

## 📈 Analytics

The game tracks:
- Unique visitors (cookie-based)
- Game sessions (start/end times)
- Level completions
- Collectibles found
- Deaths/restarts
- Recruiter shortcut usage (shame count!)
- Geographic location (IP-based, privacy-safe)

Access data via Rails console:
```ruby
Visitor.count
GameSession.completed.count
AnalyticsEvent.by_type('shortcut_used').count
```

---

## 🚀 Deployment

Ready for self-hosting! See deployment guides in:
- [DEVELOPER_GUIDE.md](docs/DEVELOPER_GUIDE.md#deployment)
- [technical-overview.md](docs/architecture/technical-overview.md#deployment-architecture)

Includes:
- Docker configuration
- Systemd service setup
- Nginx configuration
- Environment variable templates

---

## 🤝 Contributing

This is a personal portfolio project, but suggestions are welcome!

### Adding Features

Use the LLM prompt templates in `docs/llm-prompts/`:
- `create-new-level.md` - Add game levels
- `implement-game-mechanic.md` - Add gameplay features
- `add-resume-content.md` - Update resume data
- `debug-game-issue.md` - Troubleshoot problems

---

## 📄 License

This project is open source for learning purposes. Feel free to use as inspiration for your own interactive resume!

---

## 🙏 Credits

**Developer**: Mark Evans

**Built With**:
- Rails 8 by Rails Core Team
- Phaser 3 by Photon Storm
- ASCII art designs (original)

---

## 📞 Contact

- **Game**: http://localhost:3000 (when running locally)
- **API Docs**: See `docs/architecture/`
- **Resume Data**: Loaded via `/api/resume/*` endpoints

---

**Status**: ✅ MVP+ Complete - Tested & Validated

**Play Now**: Start the server and visit http://localhost:3000

---

*Last Updated: 2025-10-12*
*Version: 1.1.0 (Seeded Generation + Testing Framework)*
