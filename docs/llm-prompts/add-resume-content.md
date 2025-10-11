# LLM Prompt: Add Resume Content

## Purpose
Use this template when you need to add or update your professional resume content in the game.

---

## Prompt Template

```markdown
# Task: Add/Update Resume Content

## Project Context
- **Project**: Pipeline Plumber - Interactive Resume Game
- **Resume Flow**: Content revealed through gameplay (collectibles, boss battles)
- **Data Models**: CareerMilestone, Project, Skill
- **Documentation**: `docs/architecture/technical-overview.md`

## Content Type
[What are you adding?]
- [ ] New job/career milestone
- [ ] New project/portfolio piece
- [ ] New skill/technology
- [ ] Update existing content
- [ ] Other: ____________

---

## For New Career Milestone (Job/Experience)

### Job Details
- **Job Title**: [e.g., "Senior Full-Stack Developer"]
- **Company**: [e.g., "TechCorp Inc."]
- **Employment Period**:
  - Start: [YYYY-MM-DD]
  - End: [YYYY-MM-DD or "Present"]
- **Location**: [City, State/Country]

### Description
[2-4 sentences describing your role and responsibilities]

Example:
"Led development of microservices architecture serving 2M+ daily users.
Mentored team of 4 junior developers. Reduced API response time by 60%
through optimization and caching strategies."

### Key Achievements
- [Achievement 1]
- [Achievement 2]
- [Achievement 3]

### Technologies Used
[List all relevant technologies]
Example: Ruby, Rails, PostgreSQL, Redis, AWS, Docker, React

### Game Integration

**Level Representation**:
- **Level Number**: [Where in game progression?]
- **Level Title**: [e.g., "TechCorp Towers - Microservices Maze"]
- **Zone Type**: [frontend/backend/cloud/data/security/fullstack]
- **Difficulty**: [1-5]

**Narrative Hook**:
[What's the story/theme of this level?]

Example:
"Navigate through complex microservices architecture while connecting
distributed systems and avoiding production fires."

---

## For New Project/Portfolio Piece

### Project Details
- **Project Name**: [e.g., "E-Commerce Platform Redesign"]
- **Project Type**: [Side project/Work project/Open source]
- **Timeline**: [Start date] to [End date]
- **Your Role**: [e.g., "Lead Developer", "Solo Creator"]

### Description
[2-4 sentences describing the project]

Example:
"Redesigned and rebuilt legacy e-commerce platform from scratch using
modern tech stack. Implemented real-time inventory system, payment
processing, and admin dashboard. Increased conversion rate by 35%."

### Technical Details
- **Technologies**: [List all tech used]
- **Architecture**: [Brief architecture description]
- **Challenges Solved**: [Key technical challenges]
- **Results/Impact**: [Measurable outcomes if available]

### Links
- **Live Demo**: [URL or "N/A"]
- **GitHub Repo**: [URL or "N/A" or "Private"]
- **Case Study**: [URL if you have one]

### Game Integration

**Boss Battle?**
- [ ] Yes, make this a boss battle (major project showcase)
- [ ] No, include as collectible reveal

**If Boss Battle**:
- **Boss Design**: [What does the boss represent?]

  Example: "Giant API Gateway - represents complex integration challenge"

- **Boss Mechanics**: [How does player defeat it?]

  Example: "Player must connect all API endpoints correctly under time pressure"

- **Victory Reveal**: [What's shown after defeating boss?]

  Example: "Full project details, screenshots, link to live demo"

**If Not Boss**:
- **Associated Level**: [Which level shows this project?]
- **Reveal Trigger**: [How is it unlocked? After collectibles? Level complete?]

---

## For New Skill/Technology

### Skill Details
- **Skill Name**: [e.g., "TypeScript"]
- **Category**:
  - [ ] Programming Language
  - [ ] Framework
  - [ ] Tool
  - [ ] Practice/Methodology
  - [ ] Infrastructure
  - [ ] Other: ____________

- **Proficiency Level**: [1-5]
  - 1: Beginner/Learning
  - 2: Novice/Some experience
  - 3: Intermediate/Comfortable
  - 4: Advanced/Proficient
  - 5: Expert/Mastery

### Experience
- **Years of Experience**: [e.g., "3 years"]
- **Context**: [Where/how have you used this?]

Example: "Used extensively in 3 production projects at TechCorp and
multiple side projects. Comfortable with advanced types, generics,
and type system edge cases."

### Game Integration

**Collectible Design**:
- **ASCII Art**: [Design or describe icon]

  Example for TypeScript:
  ```
  ┌────┐
  │ TS │
  └────┘
  ```

- **Color**: [Hex color code, use brand color if possible]
- **Location**: [Which level(s) contain this collectible?]

**Unlock Value**:
[What resume section does collecting this unlock?]

Example: "Adds TypeScript to Skills list, reveals related projects"

---

## Update Existing Content

### What to Update
[Which existing record are you updating?]
- **Type**: [Career Milestone/Project/Skill]
- **Current Name/Title**: [Existing name]

### Changes Needed
[What needs to change?]

**Update Fields**:
- **Field 1**: Old value → New value
- **Field 2**: Old value → New value

Example:
- **Title**: "Developer" → "Senior Developer"
- **End Date**: 2024-06-01 → 2024-12-31
- **Description**: [Old description] → [New description]

### Reason for Update
[Why are you updating this?]

---

## Implementation Tasks

Please help me:

1. **Create/Update Database Records**
   - Generate migration (if schema changes needed)
   - Add to `db/seeds.rb` or use Rails console commands
   - Validate data format

2. **Create ASCII Art** (if new collectible/visual element)
   - Design icon/sprite
   - Add to `docs/assets/ascii-collectibles.json`
   - Choose appropriate color

3. **Integrate with Game Level** (if applicable)
   - Add to level configuration
   - Set collectible spawn point
   - Link to career milestone

4. **Update API Response** (if needed)
   - Ensure new data appears in API endpoints
   - Test: `GET /api/resume/experience`, `/skills`, `/projects`

5. **Test Resume Display**
   - Verify content appears when unlocked in game
   - Check formatting and layout
   - Test on mobile and desktop

6. **Update Documentation**
   - Add to seeds file
   - Update any relevant docs

## Additional Notes

### Privacy & Sensitivity
- [ ] This content is public-safe
- [ ] Anonymize company/client names
- [ ] Redact sensitive details

### Tone & Style
- [ ] Professional but personable
- [ ] Humor welcome (fits game theme)
- [ ] Factual and accurate
- [ ] Achievement-focused

### Priority
- [ ] Critical for MVP (core resume content)
- [ ] Nice to have
- [ ] Can add later

---

Ready to add this content? Please implement based on specifications above.
```

---

## Example Usage

```markdown
# Task: Add/Update Resume Content

## Content Type
- [x] New job/career milestone

## For New Career Milestone

### Job Details
- **Job Title**: "Lead Full-Stack Developer"
- **Company**: "StartupCo"
- **Employment Period**:
  - Start: 2023-01-15
  - End: Present
- **Location**: "San Francisco, CA (Remote)"

### Description
"Leading development of SaaS platform for project management used by
500+ companies. Architected microservices infrastructure on AWS with
99.9% uptime. Grew engineering team from 3 to 12 developers."

### Key Achievements
- Reduced infrastructure costs by 40% through AWS optimization
- Implemented real-time collaboration features serving 10K concurrent users
- Open-sourced internal tooling library (5K+ GitHub stars)

### Technologies Used
Ruby, Rails, React, TypeScript, PostgreSQL, Redis, AWS (EC2, RDS, S3, Lambda),
Docker, Kubernetes, Terraform, GitHub Actions

### Game Integration

**Level Representation**:
- **Level Number**: 8
- **Level Title**: "StartupCo Summit - Scale Challenge"
- **Zone Type**: fullstack
- **Difficulty**: 5

**Narrative Hook**:
"The final challenge! Navigate a complex cloud infrastructure while
scaling systems to handle exponential growth. Must optimize resources
and maintain uptime under pressure."

## Tasks
Please implement this career milestone with:
1. Database record in seeds
2. Level 8 configuration
3. Boss battle showcasing the open-source library project
4. Collectibles: React, TypeScript, Kubernetes, Terraform

[Continue with standard tasks...]
```

---

*Template Version: 1.0*
