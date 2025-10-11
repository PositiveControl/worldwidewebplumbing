# Pipeline Plumber - Developer Guide

## Table of Contents
1. [Getting Started](#getting-started)
2. [Project Structure](#project-structure)
3. [Development Workflow](#development-workflow)
4. [Code Conventions](#code-conventions)
5. [Database Management](#database-management)
6. [Testing](#testing)
7. [Common Tasks](#common-tasks)
8. [Troubleshooting](#troubleshooting)
9. [Deployment](#deployment)

---

## Getting Started

### Prerequisites
- Ruby 3.4.7
- Rails 8.0
- PostgreSQL (production) or SQLite (development)
- Node.js 18+ (for asset compilation)
- Git

### Initial Setup

```bash
# Clone repository
git clone <repository-url>
cd worldwidewebplumbing

# Install Ruby dependencies
bundle install

# Install JavaScript dependencies
npm install

# Setup database
rails db:create db:migrate

# Seed with sample data
rails db:seed

# Start development server
bin/dev
```

### Environment Setup

```bash
# Copy example environment file
cp .env.example .env

# Edit with your local settings
# DATABASE_URL, SECRET_KEY_BASE, etc.
```

---

## Project Structure

```
worldwidewebplumbing/
├── app/
│   ├── controllers/
│   │   ├── api/              # API endpoints for game
│   │   │   ├── game_controller.rb
│   │   │   ├── resume_controller.rb
│   │   │   └── analytics_controller.rb
│   │   └── pages_controller.rb  # Main game view
│   │
│   ├── models/
│   │   ├── career_milestone.rb
│   │   ├── skill.rb
│   │   ├── project.rb
│   │   ├── level.rb
│   │   ├── game_config.rb
│   │   ├── visitor.rb
│   │   ├── game_session.rb
│   │   └── analytics_event.rb
│   │
│   ├── javascript/
│   │   └── game/             # Phaser 3 game code
│   │       ├── main.js       # Entry point
│   │       ├── config/
│   │       │   └── gameConfig.js
│   │       ├── scenes/
│   │       │   ├── BootScene.js
│   │       │   ├── MenuScene.js
│   │       │   ├── LevelScene.js
│   │       │   ├── PauseScene.js
│   │       │   └── ResumeScene.js
│   │       ├── entities/
│   │       │   ├── Player.js
│   │       │   ├── Enemy.js
│   │       │   ├── Collectible.js
│   │       │   └── Pipe.js
│   │       ├── managers/
│   │       │   ├── LevelManager.js
│   │       │   ├── InventoryManager.js
│   │       │   ├── AnalyticsManager.js
│   │       │   └── ApiClient.js
│   │       └── utils/
│   │           ├── constants.js
│   │           └── helpers.js
│   │
│   ├── views/
│   │   ├── layouts/
│   │   │   └── application.html.erb
│   │   └── pages/
│   │       └── game.html.erb
│   │
│   └── assets/
│       ├── images/
│       │   └── game/         # Game assets
│       └── stylesheets/
│           └── application.css
│
├── config/
│   ├── routes.rb
│   ├── database.yml
│   └── initializers/
│
├── db/
│   ├── migrate/              # Database migrations
│   ├── seeds.rb              # Sample data
│   └── schema.rb
│
├── docs/                     # Documentation
│   ├── game-concept.md
│   ├── architecture/
│   │   ├── technical-overview.md
│   │   └── analytics-specification.md
│   └── assets/
│       ├── asset-design-guide.md
│       └── ascii-*.json
│
├── spec/                     # RSpec tests
│   ├── models/
│   ├── requests/
│   └── system/
│
├── public/                   # Static files
│   └── audio/
│       ├── music/
│       └── sfx/
│
└── README.md
```

---

## Development Workflow

### Starting Development Server

```bash
# Option 1: Using bin/dev (recommended - starts all services)
bin/dev

# Option 2: Manual start
rails server
# In separate terminal:
npm run build:css -- --watch
```

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/add-new-level

# Make changes, commit frequently
git add .
git commit -m "feat: add backend boilers level"

# Push to remote
git push origin feature/add-new-level

# Create pull request on GitHub
```

### Commit Message Conventions

Format: `<type>: <description>`

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Build/tooling changes

Examples:
```
feat: add player jump animation
fix: resolve collision detection bug on mobile
docs: update API endpoint documentation
refactor: extract level loading into manager class
```

---

## Code Conventions

### Ruby/Rails

```ruby
# Use descriptive method names
def calculate_completion_rate
  # Implementation
end

# Prefer guard clauses
def process_event(event)
  return unless event.valid?
  return if event.processed?

  # Process event
end

# Use ActiveRecord scopes
class GameSession < ApplicationRecord
  scope :completed, -> { where(completed: true) }
  scope :recent, -> { where('created_at > ?', 1.week.ago) }
end

# Keep controllers thin
class Api::GameController < ApplicationController
  def levels
    @levels = Level.includes(:career_milestone).ordered
    render json: @levels
  end
end
```

### JavaScript/Phaser

```javascript
// Use ES6 class syntax for Phaser scenes
export class LevelScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelScene' });
  }

  create() {
    this.setupPlayer();
    this.setupEnemies();
    this.setupCollisions();
  }

  // Use descriptive method names
  setupPlayer() {
    // Implementation
  }
}

// Use const/let, not var
const playerSpeed = 200;
let currentLevel = 1;

// Use arrow functions for callbacks
this.enemies.forEach(enemy => {
  enemy.update();
});

// Use async/await for API calls
async loadLevelData(levelId) {
  try {
    const response = await fetch(`/api/game/levels/${levelId}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Level load failed:', error);
  }
}
```

### File Naming

- **Ruby files**: `snake_case.rb`
- **JavaScript files**: `PascalCase.js` for classes, `camelCase.js` for utilities
- **Test files**: Match source file with `_spec.rb` suffix

---

## Database Management

### Creating Migrations

```bash
# Generate migration
rails generate migration CreateLevels title:string order:integer zone:string

# Generate model with migration
rails generate model Skill name:string category:string proficiency:integer

# Run migrations
rails db:migrate

# Rollback last migration
rails db:rollback

# Reset database (⚠️ destructive)
rails db:reset
```

### Seeding Data

Edit `db/seeds.rb`:

```ruby
# Create sample career milestone
milestone = CareerMilestone.create!(
  title: "Senior Developer at TechCorp",
  company: "TechCorp",
  start_date: Date.new(2020, 1, 1),
  end_date: Date.new(2023, 12, 31),
  description: "Led development of microservices architecture",
  level_order: 1,
  zone_type: "backend"
)

# Create associated level
Level.create!(
  title: "Backend Boilers - Level 1",
  order: 1,
  zone: "backend",
  difficulty: 3,
  career_milestone: milestone,
  config: {
    enemies: ['tech_debt', 'broken_build'],
    collectibles: ['ruby', 'rails', 'docker'],
    spawn_point: { x: 100, y: 300 }
  }
)
```

Run seeds:
```bash
rails db:seed
```

### Console Access

```bash
# Open Rails console
rails console

# Query data
> Level.count
> GameSession.completed.count
> Visitor.where('created_at > ?', 1.day.ago).count

# Test methods
> analytics = AnalyticsService.new
> analytics.calculate_completion_rate
```

---

## Testing

### Running Tests

```bash
# Run all tests
bundle exec rspec

# Run specific file
bundle exec rspec spec/models/visitor_spec.rb

# Run specific test
bundle exec rspec spec/models/visitor_spec.rb:10

# Run with coverage report
COVERAGE=true bundle exec rspec
```

### Writing Tests

```ruby
# spec/models/game_session_spec.rb
require 'rails_helper'

RSpec.describe GameSession, type: :model do
  describe 'associations' do
    it { should belong_to(:visitor) }
    it { should have_many(:analytics_events) }
  end

  describe 'validations' do
    it { should validate_presence_of(:started_at) }
  end

  describe '#calculate_duration' do
    it 'calculates duration when session ends' do
      session = create(:game_session,
        started_at: Time.current,
        ended_at: Time.current + 30.minutes
      )

      expect(session.duration_seconds).to eq(1800)
    end
  end

  describe 'scopes' do
    it 'returns only completed sessions' do
      completed = create(:game_session, completed: true)
      incomplete = create(:game_session, completed: false)

      expect(GameSession.completed).to include(completed)
      expect(GameSession.completed).not_to include(incomplete)
    end
  end
end
```

### Test Factories

```ruby
# spec/factories/game_sessions.rb
FactoryBot.define do
  factory :game_session do
    association :visitor
    started_at { Time.current }
    ended_at { nil }
    completed { false }
    levels_completed { 0 }
    collectibles_found { 0 }
    deaths { 0 }
    shortcut_used { false }

    trait :completed do
      ended_at { started_at + 20.minutes }
      completed { true }
      levels_completed { 10 }
    end

    trait :with_shortcut do
      shortcut_used { true }
      levels_completed { 0 }
    end
  end
end
```

---

## Common Tasks

### Adding a New Level

1. **Create level data in seeds**:
```ruby
# db/seeds.rb
milestone = CareerMilestone.find_or_create_by!(
  title: "Lead Developer at StartupX"
)

Level.create!(
  title: "Cloud Pipelines - Level 1",
  order: 5,
  zone: "cloud",
  difficulty: 4,
  career_milestone: milestone,
  config: {
    enemies: ['production_fire', 'memory_leak'],
    collectibles: ['docker', 'kubernetes', 'aws'],
    puzzles: [
      { type: 'pipe_connection', difficulty: 3 }
    ],
    tilemap_data: {
      # Level layout
    },
    spawn_point: { x: 50, y: 400 }
  }
)
```

2. **Run seeds**:
```bash
rails db:seed
```

3. **Create level scene (if custom)**:
```javascript
// app/javascript/game/scenes/CloudLevel.js
export class CloudLevel extends LevelScene {
  // Custom level logic
}
```

### Adding a New Collectible

1. **Create skill record**:
```ruby
Skill.create!(
  name: "Kubernetes",
  category: "tool",
  proficiency: 4,
  icon_name: "kubernetes",
  unlock_level: 5,
  description: "Container orchestration platform"
)
```

2. **Add ASCII art**:
Edit `docs/assets/ascii-collectibles.json`:
```json
"kubernetes": {
  "art": [
    "┌─⎈─┐",
    "│K8s│",
    "└───┘"
  ],
  "color": "#326CE5",
  "category": "tool",
  "name": "Kubernetes"
}
```

3. **Load in game**:
Game automatically loads from database via API.

### Adding Analytics Event Type

1. **Add to enum**:
```ruby
# app/models/analytics_event.rb
enum event_type: {
  # ... existing types
  secret_found: 'secret_found'
}
```

2. **Track in game**:
```javascript
// In Phaser scene
onSecretDiscovered(secret) {
  this.analytics.trackEvent('secret_found', this.levelId, {
    secret_id: secret.id,
    secret_name: secret.name
  });
}
```

### Updating Resume Data

Edit seeds or use Rails console:
```ruby
# db/seeds.rb
CareerMilestone.create!(
  title: "Senior Full-Stack Developer",
  company: "Your Company",
  start_date: Date.new(2023, 1, 1),
  end_date: nil, # Current job
  description: "Building scalable web applications...",
  level_order: 10,
  zone_type: "fullstack"
)

Project.create!(
  title: "E-Commerce Platform",
  description: "Built high-traffic e-commerce site",
  technologies: ['Rails', 'React', 'PostgreSQL', 'AWS'],
  url: "https://example.com",
  start_date: Date.new(2023, 1, 1),
  boss_battle: true
)
```

---

## Troubleshooting

### Common Issues

#### "Ruby version not installed"
```bash
# Install correct Ruby version
rvm install ruby-3.4.7
rvm use 3.4.7
```

#### "Bundle install fails"
```bash
# Update bundler
gem install bundler
bundle update --bundler
```

#### "Database connection error"
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Or for SQLite, check permissions
ls -la db/
```

#### "Assets not loading in game"
```bash
# Clear asset cache
rails tmp:clear

# Rebuild assets
npm run build
```

#### "Phaser game not rendering"
- Check browser console for errors
- Verify Phaser version in `package.json`
- Check canvas element exists in DOM
- Verify game config in `gameConfig.js`

### Debug Mode

Enable debug logging:

**Rails**:
```ruby
# config/environments/development.rb
config.log_level = :debug
```

**Phaser**:
```javascript
// app/javascript/game/config/gameConfig.js
const config = {
  type: Phaser.AUTO,
  // ... other config
  physics: {
    default: 'arcade',
    arcade: {
      debug: true // Enable physics debug view
    }
  }
};
```

### Performance Profiling

**Backend**:
```ruby
# Use Bullet gem to detect N+1 queries
# Gemfile
gem 'bullet', group: :development

# config/environments/development.rb
Bullet.enable = true
Bullet.rails_logger = true
```

**Frontend**:
```javascript
// In browser console
// Phaser has built-in debug:
this.physics.world.drawDebug = true;

// Check FPS
console.log(this.game.loop.actualFps);
```

---

## Deployment

### Preparing for Production

1. **Set environment variables**:
```bash
RAILS_ENV=production
SECRET_KEY_BASE=<generate with `rails secret`>
DATABASE_URL=postgresql://...
```

2. **Precompile assets**:
```bash
RAILS_ENV=production rails assets:precompile
```

3. **Run migrations**:
```bash
RAILS_ENV=production rails db:migrate
```

### Self-Hosting Setup

#### Using Docker

```dockerfile
# Dockerfile
FROM ruby:3.4.7

WORKDIR /app

COPY Gemfile Gemfile.lock ./
RUN bundle install

COPY package.json package-lock.json ./
RUN npm install

COPY . .

RUN RAILS_ENV=production rails assets:precompile

EXPOSE 3000
CMD ["rails", "server", "-b", "0.0.0.0"]
```

Build and run:
```bash
docker build -t pipeline-plumber .
docker run -p 3000:3000 -e DATABASE_URL=... pipeline-plumber
```

#### Using Systemd (Linux)

```ini
# /etc/systemd/system/pipeline-plumber.service
[Unit]
Description=Pipeline Plumber Game
After=network.target

[Service]
Type=simple
User=deploy
WorkingDirectory=/var/www/pipeline-plumber
Environment="RAILS_ENV=production"
Environment="SECRET_KEY_BASE=..."
ExecStart=/usr/local/bin/bundle exec puma -C config/puma.rb
Restart=always

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable pipeline-plumber
sudo systemctl start pipeline-plumber
```

#### Nginx Configuration

```nginx
# /etc/nginx/sites-available/pipeline-plumber
upstream pipeline_plumber {
  server localhost:3000;
}

server {
  listen 80;
  server_name yourdomain.com;

  root /var/www/pipeline-plumber/public;

  location / {
    try_files $uri @app;
  }

  location @app {
    proxy_pass http://pipeline_plumber;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  # Cache static assets
  location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|ogg|mp3)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
  }
}
```

### Monitoring

- **Application logs**: `tail -f log/production.log`
- **System resources**: `htop`, `free -h`, `df -h`
- **Database**: `psql` to connect and run queries
- **Analytics**: Check `/admin/analytics` dashboard

---

## Additional Resources

### Documentation
- [Rails Guides](https://guides.rubyonrails.org/)
- [Phaser 3 Documentation](https://photonstorm.github.io/phaser3-docs/)
- [Project Game Concept](docs/game-concept.md)
- [Technical Architecture](docs/architecture/technical-overview.md)

### Tools
- **pgAdmin**: PostgreSQL GUI
- **Postman**: API testing
- **Chrome DevTools**: Frontend debugging
- **RSpec**: Testing framework

### Community
- GitHub Issues: Report bugs and request features
- Pull Requests: Contribute improvements

---

*Last Updated: 2025-10-10*
