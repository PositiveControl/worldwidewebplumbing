# Pipeline Plumber - Development Roadmap

**Last Updated**: 2025-10-12
**Current Status**: Level 1 collectibles working ✅

---

## ✅ Completed

- [x] Database models (8) with full associations
- [x] API endpoints (11) for game, resume, analytics
- [x] Phaser 3 integration via importmaps
- [x] 3 game scenes (Boot, Menu, Level)
- [x] Player controls (keyboard + touch)
- [x] Mobile-responsive design
- [x] Level 1 collectibles with collision detection
- [x] UI counter updates when collecting items
- [x] Sample career data (5 levels)
- [x] Comprehensive documentation

---

## ✅ Immediate (Complete Core Gameplay - DONE!)

### 1. Add enemies to Level 1 ✅
- [x] Use the 2 "bug_merge_conflict" enemies from config
- [x] Simple left-right patrol AI
- [x] Collision with player (damage/death)
- [x] ASCII art already designed in `docs/assets/ascii-enemies.json`

### 2. Implement level completion ✅
- [x] Exit door/portal when all collectibles gathered
- [x] Transition to next level or completion screen
- [x] Level progression system (1 → 2 → 3 → 4 → 5)

### 3. Death/respawn system ✅
- [x] Use the 3 hearts in UI
- [x] Respawn at spawn point
- [x] Basic respawn working

---

## 📈 Short-term (Polish Level 1 - 2-3 hours)

### 4. Analytics integration
- [ ] Track collectibles picked up via API
- [ ] Track deaths
- [ ] Track level completion
- [ ] Send events to `/api/analytics/event`

### 5. Visual improvements
- [ ] Add floating/bobbing animation to collectibles
- [ ] Player walk animation (swap between ASCII frames)
- [ ] Particle effects on collection
- [ ] Screen shake on damage

### 6. Build Level 2
- [ ] Already configured in DB with different collectibles (Rails, Testing, PostgreSQL)
- [ ] Different enemies (tech_debt, broken_build)
- [ ] More complex layout with platforms

---

## 🎮 Medium-term (Full Game - 4-6 hours)

### 7. Complete all 5 levels
- [ ] Level 3: Frontend Frameworks (React collectible, memory_leak enemies)
- [ ] Level 4: DevOps Pipeline (Docker, CI/CD collectibles)
- [ ] Level 5: Boss battle with final project showcase
- [ ] Progressive difficulty
- [ ] Unique mechanics per level

### 8. Save system
- [ ] LocalStorage or cookies for progress
- [ ] Resume from last level
- [ ] Track high scores/best times
- [ ] Death count tracking

### 9. Resume unlock screen
- [ ] Show after game completion
- [ ] Display full career data from API
- [ ] Links to portfolio/contact
- [ ] Social share functionality

---

## ✨ Nice-to-have (Polish - 2-4 hours)

### 10. Sound effects (Web Audio API)
- [ ] Jump sound
- [ ] Collect sound (different per item type)
- [ ] Death/damage sound
- [ ] Enemy sound
- [ ] Background music (chiptune style)
- [ ] Mute toggle in settings

### 11. Mobile optimization
- [ ] Virtual joystick for better touch controls
- [ ] Better button placement
- [ ] Swipe gestures
- [ ] Device orientation handling

### 12. Easter eggs & secrets
- [ ] Hidden collectibles
- [ ] Shortcut paths (with consequences)
- [ ] Achievement system
- [ ] Developer commentary mode
- [ ] Konami code easter egg

### 13. Performance & Polish
- [ ] Loading screens between levels
- [ ] Better error handling
- [ ] Analytics dashboard view
- [ ] Leaderboard system
- [ ] Social sharing

---

## 📊 Success Metrics

### Must Have (MVP+)
- All 5 levels playable
- Analytics tracking working
- Mobile-responsive
- Resume data displayed at end

### Should Have
- Sound effects
- Save/resume game
- Polish animations

### Could Have
- Achievements
- Leaderboard
- Easter eggs

---

## Technical Debt

- [ ] Extract ASCII art to JSON config files (currently hardcoded in scenes)
- [ ] Create reusable Enemy class
- [ ] Create reusable Collectible class
- [ ] Add automated tests for game logic
- [ ] Performance monitoring for mobile

---

## Deployment Checklist

- [ ] Switch to PostgreSQL for production
- [ ] Set up environment variables
- [ ] Configure domain/hosting
- [ ] Set up SSL certificate
- [ ] Analytics privacy policy
- [ ] SEO optimization (meta tags, og:image)
- [ ] Performance testing on real mobile devices

---

**Next Up**: Analytics integration & visual polish ✨
