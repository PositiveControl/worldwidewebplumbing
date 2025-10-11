# LLM Prompt: Create New Game Level

## Purpose
Use this template when you need to add a new level to Pipeline Plumber.

---

## Prompt Template

```markdown
# Task: Create New Game Level

## Project Context
- **Project**: Pipeline Plumber - Interactive Resume Game
- **Tech Stack**: Rails 8 + Phaser 3, ASCII art, mobile-first
- **Documentation**:
  - Game concept: `docs/game-concept.md`
  - Architecture: `docs/architecture/technical-overview.md`
  - Assets: `docs/assets/`

## Level Specifications

### Basic Information
- **Level Number**: [e.g., 5]
- **Level Title**: [e.g., "Cloud Pipelines - AWS Deployment"]
- **Zone Type**: [frontend/backend/cloud/data/security]
- **Difficulty**: [1-5]
- **Career Milestone**: [Associated job/achievement, e.g., "Senior Dev at TechCorp"]

### Gameplay Elements

**Enemies to Include**:
- [e.g., production_fire (2 instances)]
- [e.g., memory_leak (3 instances)]
- [e.g., broken_build (1 instance)]

**Collectibles to Include**:
- [e.g., docker]
- [e.g., kubernetes]
- [e.g., aws]

**Special Features**:
- [ ] Boss battle at end
- [ ] Pipe puzzle challenge
- [ ] Hidden easter egg
- [ ] Checkpoint midway
- [Other: ____________]

### Level Layout

**Level Size**: [e.g., 1000x600 pixels]

**Key Areas**:
1. Start point: [X: ___, Y: ___]
2. Checkpoint: [Optional, X: ___, Y: ___]
3. Boss arena: [Optional, X: ___, Y: ___]
4. Exit point: [X: ___, Y: ___]

**Platform Layout**:
```
[Optional: Provide ASCII art sketch of level layout]
```

### Narrative Context

**Story Beat**:
[What happens in this level? What career moment does it represent?]

Example:
"This level represents the migration to AWS cloud infrastructure at TechCorp.
Player must navigate through deployment pipelines while avoiding production fires."

**Resume Content to Unlock**:
- Experience: [What job/achievement]
- Skills: [Which technologies revealed]
- Project: [Optional boss battle showcases which project]

## Tasks

Please help me:

1. **Create Database Records**
   - Generate migration if new models needed
   - Create CareerMilestone record (if new)
   - Create Level record with full config JSON
   - Create/link Skill records for collectibles
   - Create Project record (if boss battle)

2. **Create Level Assets**
   - Define level layout in ASCII format (or JSON)
   - Specify enemy spawn points
   - Specify collectible locations
   - Design any custom ASCII art needed

3. **Update Seed File**
   - Add level data to `db/seeds.rb`
   - Maintain proper level ordering

4. **Create Phaser Scene** (if custom mechanics needed)
   - Extend base LevelScene
   - Implement custom level logic
   - Add to scene list in game config

5. **Write Tests**
   - Model tests for new records
   - Request test for API endpoint returning level data

## Constraints

- **Mobile-first**: Ensure level is playable on 320px width
- **ASCII art**: All graphics must be text-based
- **Performance**: Keep enemy count reasonable (<10 per screen)
- **Difficulty curve**: Match difficulty rating to level number
- **Theme consistency**: Match zone type (cloud = AWS/deployment theme)

## Deliverables

1. Migration file (if needed)
2. Seed file entries
3. Phaser scene file (if custom)
4. ASCII art for any new assets
5. Test files
6. Documentation update (level progression chart)

## Reference Examples

See existing levels:
- Level 1: "Frontend Sewers" in seeds
- Level 2: "Backend Boilers" for boss battle example
- ASCII level layouts: `docs/assets/asset-design-guide.md`

---

Ready to start? Please implement the level based on specifications above.
```

---

## Example Usage

```markdown
# Task: Create New Game Level

## Level Specifications

### Basic Information
- **Level Number**: 3
- **Level Title**: "Database Reservoirs - Query Optimization"
- **Zone Type**: data
- **Difficulty**: 3
- **Career Milestone**: "Mid-Level Developer at DataCorp"

### Gameplay Elements

**Enemies to Include**:
- memory_leak (2 instances)
- tech_debt (3 instances)

**Collectibles to Include**:
- postgresql
- redis
- sql

**Special Features**:
- [x] Checkpoint midway
- [ ] Boss battle at end

### Level Layout
- **Level Size**: 1200x600 pixels
- **Start point**: X: 50, Y: 500
- **Checkpoint**: X: 600, Y: 400
- **Exit point**: X: 1150, Y: 500

### Narrative Context

**Story Beat**:
At DataCorp, I optimized slow database queries and implemented caching strategies.
This level represents navigating through database architecture while avoiding
memory leaks and technical debt from legacy queries.

**Resume Content to Unlock**:
- Experience: Mid-Level Developer at DataCorp (2018-2020)
- Skills: PostgreSQL, Redis, SQL Optimization
- No boss battle

## Tasks
[Continue with standard tasks from template...]
```

---

*Template Version: 1.0*
