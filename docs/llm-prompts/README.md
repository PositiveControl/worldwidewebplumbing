# LLM Prompt Templates for Pipeline Plumber

## Overview

This directory contains reusable prompt templates for AI assistants to help with common development tasks on Pipeline Plumber. These templates provide context and structure for efficient assistance.

## How to Use These Prompts

1. **Copy the relevant template** from the files in this directory
2. **Fill in the bracketed placeholders** with your specific details
3. **Paste into your AI assistant** (Claude, ChatGPT, etc.)
4. **Follow the assistant's guidance** to complete the task

## Available Templates

### Game Development
- `create-new-level.md` - Add a new game level with enemies and collectibles
- `create-new-enemy.md` - Design and implement a new enemy type
- `create-new-collectible.md` - Add a new skill/technology collectible
- `implement-game-mechanic.md` - Add new gameplay features

### Backend Development
- `create-api-endpoint.md` - Build new REST API endpoints
- `create-model.md` - Add new database models and migrations
- `add-analytics-event.md` - Implement new analytics tracking

### Frontend Development
- `create-phaser-scene.md` - Build new Phaser game scenes
- `implement-ui-component.md` - Create UI elements and menus
- `optimize-mobile-ui.md` - Mobile-first responsive design

### Testing & QA
- `write-model-tests.md` - RSpec model test suites
- `write-request-tests.md` - API endpoint testing
- `debug-game-issue.md` - Troubleshoot gameplay bugs

### Operations
- `optimize-performance.md` - Performance tuning guidance
- `setup-deployment.md` - Deployment configuration
- `database-migration.md` - Database schema changes

## General Usage Pattern

Most prompts follow this structure:

```markdown
# Task: [What you want to accomplish]

## Context
- Project: Pipeline Plumber (Rails 8 + Phaser 3 game)
- Current state: [What exists now]
- Goal: [What you want to achieve]

## Specific Requirements
- [Requirement 1]
- [Requirement 2]
- [Requirement 3]

## Reference Documentation
- Game Concept: docs/game-concept.md
- Architecture: docs/architecture/technical-overview.md
- Developer Guide: docs/DEVELOPER_GUIDE.md

## Task
Please help me [specific action].
```

## Tips for Effective Prompts

1. **Be Specific**: Include exact file paths, model names, or feature descriptions
2. **Provide Context**: Link to relevant documentation or existing code
3. **State Constraints**: Mention mobile-first design, ASCII art style, etc.
4. **Reference Existing Patterns**: Point to similar implementations
5. **Specify Testing Needs**: Ask for tests alongside implementation

## Examples

### Quick Task
```
Using the template from docs/llm-prompts/create-new-collectible.md,
help me add a "PostgreSQL" collectible to Level 3.
```

### Complex Feature
```
I need to implement a new game mechanic for pipe puzzles.
Starting from docs/llm-prompts/implement-game-mechanic.md,
let's build a sliding pipe puzzle that players must solve.
```

### Debugging
```
Following docs/llm-prompts/debug-game-issue.md,
help me fix collision detection on mobile devices.
```

---

*Last Updated: 2025-10-10*
