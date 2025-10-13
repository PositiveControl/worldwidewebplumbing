# Pipeline Plumber - TODO List

## ✅ Completed Tasks

- [x] Design skill-based combat system (skills to defeat enemies)
- [x] Review and approve skill combat design document
- [x] Implement SkillInventoryManager (Phase 1)
- [x] Implement CombatManager with boomerang projectiles (Phase 2)
- [x] Enhance EnemyManager with health/weaknesses (Phase 3)
- [x] Update UIManager for skill inventory display (Phase 4)
- [x] Update level templates with enemy/boss definitions (Phase 5)
- [x] Test and iterate skill combat system
- [x] Test collectible placement fix on seed 258044

## 🎯 Next Up - Boss Battles & Level Completion

- [ ] Implement boss battles (spawn after enemies defeated)
- [ ] Create boss-specific mechanics (multiple phases, special attacks)
- [ ] Design and implement victory screen and level progression

## 📝 Additional Level Templates

- [ ] Create level template for Level 4 (Cloud Pipelines - Docker, Redis, AWS)
- [ ] Create level template for Level 5 (Scale Challenge - Final Boss)
- [ ] Define boss definitions for levels 4-5

## 🎨 Polish & Visual Feedback

- [ ] Add sound effects (skill cast, enemy hit, death, level complete)
- [ ] Add particle effects for skill impacts and enemy deaths
- [ ] Implement screen shake on significant events
- [ ] Improve health bar animations and polish
- [ ] Polish skill inventory UI (highlighting, cooldowns)

## 📱 Mobile Experience

- [ ] Add on-screen skill buttons for mobile (0-9 virtual buttons)
- [ ] Implement touch controls for skill casting
- [ ] Make UI responsive for different screen sizes
- [ ] Optimize mobile combat controls

## ⚖️ Game Balance & Content

- [ ] Add more enemy types to existing levels
- [ ] Balance enemy health/damage values across all levels
- [ ] Test and adjust difficulty curve
- [ ] Add more skills/collectibles variety

## 📊 Analytics & Progression

- [ ] Track combat analytics (accuracy, damage, skills used)
- [ ] Add death analytics (which enemy killed player)
- [ ] Track level completion and skill usage patterns

## 🔧 Quality of Life

- [ ] Add skill descriptions/tooltips on hover
- [ ] Create tutorial hints for combat system
- [ ] Add pause menu with combat controls reference
- [ ] Implement retry level without reloading

---

## 🎮 Current Combat System Status

**Fully Implemented:**
- ✅ 10-skill inventory with key bindings (1-9, 0)
- ✅ Boomerang projectiles that return to player
- ✅ Immunity-based strategic combat (only weaknesses deal damage)
- ✅ Health bars and visual feedback
- ✅ 3 levels with themed enemies and weaknesses
- ✅ Dynamic skill UI on left side of screen

**Damage System:**
- Weakness skill: 2x damage (yellow "-2!" text)
- Any other skill: 0 damage (grey "Unaffected" text)

**Example Combat:**
- Level 1 "Collapsed Container" → Only damaged by "overflow: hidden"
- Level 2 "500 Error" → Only damaged by "POST /login"
- Level 2 "404 Error" → Only damaged by "GET /users"
- Level 3 "Infinite Loop" → Only damaged by "useEffect"
- Level 3 "Stale Closure" → Only damaged by "useState"

---

*Last updated: 2025-10-13*
