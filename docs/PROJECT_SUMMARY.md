# Pipeline Plumber - Project Summary

**Last Updated**: 2025-10-10

---

## Project Overview

**Pipeline Plumber** is an interactive resume/portfolio presented as a Nintendo-style side-scrolling browser game. The game uses "plumbing" as a metaphor for web development, where players navigate through career milestones while fixing bugs and connecting systems.

### Core Concept
- **Format**: Side-scrolling platformer game
- **Theme**: Internet/web plumbing (systems, pipes, infrastructure)
- **Goal**: Entertain technically-savvy visitors while showcasing professional experience
- **Unique Feature**: Recruiter "shortcut" (with built-in shame mechanism 😄)

### Technology Stack
- **Backend**: Rails 8 with Ruby 3.4.7
- **Frontend**: Phaser 3 game engine
- **Art Style**: ASCII art (DIY for MVP, potential pixel art upgrade)
- **Design**: Mobile-first with desktop scaling
- **Analytics**: Full visitor tracking (cookies, sessions, events)
- **Deployment**: Self-hosted infrastructure

---

## Current Status

### ✅ Completed: Planning & Documentation Phase

All foundational planning and documentation is complete. The project is ready to begin implementation.

#### Documentation Created

1. **Game Design**
   - `docs/game-concept.md` - Complete game concept and mechanics
   - `docs/assets/asset-design-guide.md` - Art style guide and specifications

2. **Technical Architecture**
   - `docs/architecture/technical-overview.md` - System architecture and tech stack
   - `docs/architecture/analytics-specification.md` - Analytics implementation details

3. **Assets (Ready to Use)**
   - `docs/assets/ascii-player.json` - Player sprites and animations
   - `docs/assets/ascii-enemies.json` - 5 enemy types
   - `docs/assets/ascii-collectibles.json` - 10+ skill/tech collectibles
   - `docs/assets/ascii-tiles.json` - Level tiles and platforms
   - `docs/assets/ascii-ui.json` - UI elements and dialogs

4. **Developer Resources**
   - `docs/DEVELOPER_GUIDE.md` - Comprehensive development guide
   - `docs/llm-prompts/` - Reusable AI assistant prompt templates

---

## Key Design Decisions

### Game Mechanics
- **Levels = Career milestones** (jobs, projects, skill acquisitions)
- **Collectibles = Technologies** (Ruby, JavaScript, Docker, etc.)
- **Enemies = Dev challenges** (bugs, merge conflicts, production fires)
- **Boss battles = Major projects** (portfolio showcases)
- **Recruiter shortcut** with shame messages for those who skip gameplay

### Technical Decisions
- **Phaser 3** confirmed as game engine (excellent mobile support)
- **ASCII art** for MVP (unique aesthetic, fast iteration)
- **Mobile-first** design (works on 320px width minimum)
- **Full analytics** tracking (visitors, locations, sessions, events)
- **Self-hosting** ready (Docker, systemd configurations provided)

### Tone & Style
- **Humorous and playful** - relatable dev humor
- **Technically accurate** - showcases real skills and experience
- **Achievement-focused** - highlights career accomplishments
- **Accessible** - optional difficulty modes, skip features

---

## Data Architecture

### Core Models

```ruby
# Resume Content
CareerMilestone  # Jobs and experience
Skill            # Technologies and tools
Project          # Portfolio pieces
Level            # Game levels
GameConfig       # Configuration settings

# Analytics
Visitor          # Unique visitors (cookie-based)
GameSession      # Individual play sessions
AnalyticsEvent   # Granular event tracking
```

### API Endpoints

```
# Game Data
GET  /api/game/config
GET  /api/game/levels
GET  /api/game/levels/:id

# Resume Data
GET  /api/resume/about
GET  /api/resume/experience
GET  /api/resume/skills
GET  /api/resume/projects

# Analytics
POST /api/analytics/sessions
POST /api/analytics/events
GET  /api/analytics/session/:id
```

---

## Asset Library

### Ready-to-Use ASCII Art

**Player**: 3 animation states (idle, walk, jump, crouch, death)

**Enemies** (5 types):
- Bug (Merge Conflict)
- Memory Leak (Dripping)
- Tech Debt (Rusty)
- Production Fire
- Broken Build

**Collectibles** (10+ items):
- Programming languages: Ruby, JavaScript
- Frameworks: Rails, React
- Tools: Docker, Git
- Infrastructure: Cloud/AWS, Database
- Practices: Testing, APIs

**Tiles & Environment**:
- Pipes (horizontal, vertical, corners, junctions)
- Platforms (ground, floating, ladders)
- Interactive elements (checkpoints, exits)
- Decorations (servers, terminals, cables)

**UI Elements**:
- Health indicators
- Menu buttons
- Inventory slots
- Progress bars
- Dialog boxes
- Recruiter shame message ✨

---

## Development Roadmap

### Phase 1: MVP Foundation (Estimated: 2-3 weeks)

#### Week 1: Backend Setup
- [ ] Set up Rails 8 with Ruby 3.4.7
- [ ] Create database models and migrations
- [ ] Implement API endpoints
- [ ] Seed database with sample resume data
- [ ] Set up analytics tracking

#### Week 2: Game Foundation
- [ ] Set up Phaser 3 integration
- [ ] Implement ASCII sprite rendering
- [ ] Create player entity with controls (mobile + desktop)
- [ ] Build first level (Frontend Sewers)
- [ ] Implement basic collision detection

#### Week 3: Core Gameplay
- [ ] Add enemies with AI behavior
- [ ] Implement collectible system
- [ ] Create inventory/progress tracking
- [ ] Build 2-3 more levels
- [ ] Add level progression system

### Phase 2: Polish & Features (Estimated: 1-2 weeks)

#### Week 4: Enhancement
- [ ] Implement boss battles
- [ ] Add animations and effects
- [ ] Create all planned levels (8-10 total)
- [ ] Implement recruiter shortcut
- [ ] Add audio (music and SFX)

#### Week 5: Testing & Optimization
- [ ] Mobile testing and optimization
- [ ] Cross-browser compatibility
- [ ] Performance optimization
- [ ] Analytics dashboard (admin view)
- [ ] Bug fixes and polish

### Phase 3: Launch (Estimated: 1 week)

#### Week 6: Deployment
- [ ] Production environment setup
- [ ] Self-hosting configuration
- [ ] SSL/security hardening
- [ ] Analytics verification
- [ ] Soft launch and monitoring

---

## LLM Assistant Prompts

Reusable prompt templates available in `docs/llm-prompts/`:

1. **create-new-level.md** - Add game levels
2. **create-api-endpoint.md** - Build API endpoints
3. **debug-game-issue.md** - Troubleshoot bugs
4. **implement-game-mechanic.md** - Add gameplay features
5. **add-resume-content.md** - Update resume data

Each template includes:
- Context and project structure
- Detailed specifications format
- Task breakdown
- Code examples and patterns
- Testing requirements

---

## Next Steps

### Immediate Actions

1. **Install Ruby & Rails**
   ```bash
   rvm install ruby-3.4.7
   rvm use 3.4.7
   gem install rails
   bundle install
   ```

2. **Set up Database**
   ```bash
   rails db:create
   rails db:migrate
   ```

3. **Create Initial Models**
   ```bash
   # Generate migrations for core models
   rails g model CareerMilestone title:string company:string ...
   rails g model Level title:string order:integer ...
   # etc.
   ```

4. **Set up Phaser 3**
   ```bash
   npm install phaser
   # Create game directory structure
   mkdir -p app/javascript/game/{scenes,entities,managers,utils}
   ```

5. **Implement First Level**
   - Use ASCII assets from `docs/assets/`
   - Follow patterns in Developer Guide
   - Start with simple mechanics

### Development Approach

**Recommended: Iterative Build**
1. Get basic player movement working first
2. Add one enemy type, test thoroughly
3. Add one collectible, test
4. Build complete first level
5. Add second level
6. Continue iterating

**Key Principle**: Make it work, then make it good, then make it fast.

---

## Resources & References

### Documentation
- [Game Concept](docs/game-concept.md)
- [Technical Overview](docs/architecture/technical-overview.md)
- [Developer Guide](docs/DEVELOPER_GUIDE.md)
- [Asset Guide](docs/assets/asset-design-guide.md)

### External Resources
- [Rails Guides](https://guides.rubyonrails.org/)
- [Phaser 3 Docs](https://photonstorm.github.io/phaser3-docs/)
- [Phaser 3 Examples](https://phaser.io/examples)

### Community
- GitHub Issues for bug tracking
- Pull Requests for contributions

---

## Success Criteria

The project is successful when:

### Technical
- [ ] Works smoothly on mobile (iOS Safari, Chrome)
- [ ] Works on desktop (all major browsers)
- [ ] Loads in under 3 seconds
- [ ] Maintains 60 FPS gameplay
- [ ] Analytics tracking functional
- [ ] Responsive on all screen sizes

### Content
- [ ] Full resume content accessible through gameplay
- [ ] 8-10 complete levels
- [ ] All major career milestones represented
- [ ] Portfolio projects showcased
- [ ] Skills/technologies collectible

### User Experience
- [ ] Controls intuitive on mobile and desktop
- [ ] Visual feedback clear (ASCII readable)
- [ ] Gameplay engaging (10-15 minute completion time)
- [ ] Recruiter shortcut works (with appropriate shame 😄)
- [ ] Resume data easy to access after gameplay

### Professional
- [ ] Demonstrates full-stack capability
- [ ] Shows creative problem-solving
- [ ] Provides conversation starter
- [ ] Memorable and unique
- [ ] Reflects personality and humor

---

## Notes & Considerations

### Potential Challenges
1. **ASCII art readability on mobile** - Solution: test extensively, adjust sizing
2. **Touch controls vs keyboard** - Solution: design controls-first for touch
3. **Performance on older devices** - Solution: optimize, reduce particle effects
4. **Content updates** - Solution: seed file + admin interface

### Future Enhancements (Post-MVP)
- Pixel art "HD mode" toggle
- Multiplayer leaderboard (speedrun times)
- Achievement system with badges
- Social sharing features
- Level editor for easy updates
- "Debug mode" showcasing implementation
- Downloadable "save file" with resume PDF

### Flexibility
- ASCII art can be upgraded to pixel art later
- Additional levels easy to add
- Analytics can be expanded
- Game mechanics modular and extensible

---

## Contact & Contribution

### For Developer
- All documentation is in `docs/`
- Use LLM prompt templates for assistance
- Follow Developer Guide for conventions
- Test on mobile frequently

### For AI Assistants
- Read `docs/PROJECT_SUMMARY.md` (this file) for overview
- Use prompt templates in `docs/llm-prompts/`
- Reference architecture docs for technical details
- Follow code conventions in Developer Guide

---

**Status**: 📋 Planning Complete - Ready for Implementation

**Next**: Install dependencies and begin Phase 1 development

---

*Project started: 2025-10-10*
*Documentation version: 1.0*
