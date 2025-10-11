# Clear existing data (for development)
puts "Clearing existing data..."
AnalyticsEvent.destroy_all
GameSession.destroy_all
Visitor.destroy_all
Level.destroy_all
Project.destroy_all
Skill.destroy_all
CareerMilestone.destroy_all
GameConfig.destroy_all

puts "Creating game configuration..."
GameConfig.set("player_config", {
  speed: 200,
  jump_velocity: -400,
  gravity: 800,
  max_health: 3
}, category: "gameplay")

GameConfig.set("ui_config", {
  font_size_mobile: 12,
  font_size_tablet: 16,
  font_size_desktop: 20
}, category: "ui")

puts "Creating skills/technologies..."
skills = [
  { name: "Ruby", category: "language", proficiency: 5, icon_name: "ruby", unlock_level: 1, description: "Primary backend language" },
  { name: "JavaScript", category: "language", proficiency: 5, icon_name: "javascript", unlock_level: 1, description: "Frontend and Node.js development" },
  { name: "Rails", category: "framework", proficiency: 5, icon_name: "rails", unlock_level: 2, description: "Web application framework" },
  { name: "React", category: "framework", proficiency: 4, icon_name: "react", unlock_level: 3, description: "Frontend UI library" },
  { name: "Docker", category: "tool", proficiency: 4, icon_name: "docker", unlock_level: 4, description: "Containerization platform" },
  { name: "Git", category: "tool", proficiency: 5, icon_name: "git", unlock_level: 1, description: "Version control" },
  { name: "PostgreSQL", category: "infrastructure", proficiency: 4, icon_name: "database", unlock_level: 3, description: "Relational database" },
  { name: "Redis", category: "infrastructure", proficiency: 3, icon_name: "database", unlock_level: 4, description: "In-memory data store" },
  { name: "AWS", category: "infrastructure", proficiency: 4, icon_name: "cloud", unlock_level: 5, description: "Cloud infrastructure" },
  { name: "Testing", category: "practice", proficiency: 4, icon_name: "test", unlock_level: 2, description: "TDD/BDD practices" }
]

created_skills = {}
skills.each do |skill_data|
  skill = Skill.create!(skill_data)
  created_skills[skill.name] = skill
  puts "  ✓ #{skill.name}"
end

puts "\nCreating career milestones and levels..."

# Milestone 1: Junior Developer
milestone1 = CareerMilestone.create!(
  title: "Junior Developer",
  company: "StartupCo",
  start_date: Date.new(2019, 6, 1),
  end_date: Date.new(2020, 12, 31),
  description: "Started career building web applications with Ruby on Rails. Learned fundamentals of MVC architecture, RESTful APIs, and test-driven development.",
  level_order: 1,
  zone_type: "frontend"
)

Level.create!(
  title: "Frontend Sewers - Level 1",
  order: 1,
  zone: "frontend",
  description: "Your first day as a developer. Navigate basic HTML/CSS challenges and collect your first skills.",
  difficulty: 1,
  career_milestone: milestone1,
  config: {
    enemies: ["bug_merge_conflict", "bug_merge_conflict"],
    collectibles: ["Ruby", "JavaScript", "Git"],
    spawn_point: { x: 50, y: 500 },
    tilemap: "level_1_tutorial"
  }
)

puts "  ✓ Level 1: Frontend Sewers"

# Milestone 2: Mid-Level Developer
milestone2 = CareerMilestone.create!(
  title: "Mid-Level Developer",
  company: "TechCorp",
  start_date: Date.new(2021, 1, 1),
  end_date: Date.new(2022, 6, 30),
  description: "Grew into mid-level role, leading small features and mentoring juniors. Built complex user interfaces and optimized application performance.",
  level_order: 2,
  zone_type: "fullstack"
)

Level.create!(
  title: "Backend Boilers - Level 2",
  order: 2,
  zone: "backend",
  description: "Dive into server-side logic. Build APIs and manage databases while avoiding tech debt.",
  difficulty: 2,
  career_milestone: milestone2,
  config: {
    enemies: ["tech_debt", "broken_build", "bug_merge_conflict"],
    collectibles: ["Rails", "Testing", "PostgreSQL"],
    spawn_point: { x: 50, y: 500 },
    checkpoint: { x: 600, y: 400 }
  }
)

puts "  ✓ Level 2: Backend Boilers"

Level.create!(
  title: "Frontend Frameworks - Level 3",
  order: 3,
  zone: "frontend",
  description: "Master modern frontend frameworks. Build reactive UIs while managing state complexity.",
  difficulty: 3,
  career_milestone: milestone2,
  config: {
    enemies: ["memory_leak", "memory_leak", "tech_debt"],
    collectibles: ["React"],
    spawn_point: { x: 50, y: 500 },
    boss_battle: false
  }
)

puts "  ✓ Level 3: Frontend Frameworks"

# Milestone 3: Senior Developer
milestone3 = CareerMilestone.create!(
  title: "Senior Full-Stack Developer",
  company: "BigTech Inc",
  start_date: Date.new(2022, 7, 1),
  end_date: Date.new(2024, 3, 31),
  description: "Led development of microservices architecture. Mentored team of 5 developers. Reduced infrastructure costs by 40% through optimization.",
  level_order: 3,
  zone_type: "cloud"
)

Level.create!(
  title: "Cloud Pipelines - Level 4",
  order: 4,
  zone: "cloud",
  description: "Navigate cloud infrastructure. Deploy containers and manage distributed systems.",
  difficulty: 4,
  career_milestone: milestone3,
  config: {
    enemies: ["production_fire", "memory_leak", "broken_build"],
    collectibles: ["Docker", "Redis", "AWS"],
    spawn_point: { x: 50, y: 500 },
    checkpoint: { x: 800, y: 300 }
  }
)

puts "  ✓ Level 4: Cloud Pipelines"

# Milestone 4: Current Role (Lead Developer)
milestone4 = CareerMilestone.create!(
  title: "Lead Full-Stack Developer",
  company: "InnovateLabs",
  start_date: Date.new(2024, 4, 1),
  end_date: nil, # Current job
  description: "Currently leading development of SaaS platform serving 500+ companies. Architecting scalable solutions with 99.9% uptime. Growing engineering team and establishing best practices.",
  level_order: 4,
  zone_type: "fullstack"
)

Level.create!(
  title: "Scale Challenge - Final Level",
  order: 5,
  zone: "fullstack",
  description: "The ultimate challenge! Build systems that scale while maintaining quality. Face the final boss: The Monolith.",
  difficulty: 5,
  career_milestone: milestone4,
  config: {
    enemies: ["production_fire", "production_fire", "tech_debt", "memory_leak", "broken_build"],
    collectibles: [],
    spawn_point: { x: 50, y: 500 },
    boss_battle: true,
    boss: {
      name: "The Monolith",
      type: "legacy_system",
      health: 100,
      attacks: ["technical_debt_wave", "tight_coupling", "no_tests"]
    }
  }
)

puts "  ✓ Level 5: Scale Challenge (Boss Battle)"

puts "\nCreating projects..."

Project.create!(
  title: "E-Commerce Platform Redesign",
  description: "Complete rebuild of legacy e-commerce system. Implemented modern tech stack with React frontend and Rails API backend. Increased conversion rate by 35% and reduced page load time by 60%.",
  technologies: "Rails, React, PostgreSQL, Redis, AWS",
  url: "https://example-ecommerce.com",
  start_date: Date.new(2021, 3, 1),
  end_date: Date.new(2021, 11, 30),
  boss_battle: false,
  level_id: Level.find_by(order: 2).id
)

Project.create!(
  title: "Real-Time Collaboration Tool",
  description: "Built WebSocket-based collaboration platform supporting 10K concurrent users. Implemented operational transformation for conflict-free editing. Used by 50+ enterprise clients.",
  technologies: "Rails, React, Action Cable, Redis, Docker",
  url: "https://example-collab.com",
  start_date: Date.new(2022, 6, 1),
  end_date: Date.new(2023, 2, 28),
  boss_battle: true,
  level_id: Level.find_by(order: 3).id
)

Project.create!(
  title: "Microservices Migration",
  description: "Led migration from monolithic app to microservices architecture. Reduced deployment time from 2 hours to 10 minutes. Implemented CI/CD pipeline with 95% test coverage.",
  technologies: "Rails, Docker, Kubernetes, AWS ECS, Terraform, GitHub Actions",
  url: nil,
  start_date: Date.new(2023, 1, 1),
  end_date: Date.new(2023, 10, 31),
  boss_battle: true,
  level_id: Level.find_by(order: 4).id
)

Project.create!(
  title: "Pipeline Plumber (This Game!)",
  description: "Interactive resume game built with Rails 8 and Phaser 3. Showcases career journey through gameplay. Features ASCII art graphics, mobile-first design, and comprehensive analytics.",
  technologies: "Rails 8, Phaser 3, SQLite, ASCII Art, JavaScript",
  url: "https://yourdomain.com",
  start_date: Date.new(2025, 1, 1),
  end_date: nil,
  boss_battle: true,
  level_id: Level.find_by(order: 5).id
)

puts "  ✓ Created 4 projects"

puts "\nCreating sample analytics data..."
# Create a sample visitor and game session for testing
visitor = Visitor.create!(
  visitor_uuid: SecureRandom.uuid,
  first_visit: 1.day.ago,
  last_visit: 1.hour.ago,
  visit_count: 3,
  location_data: { country: "USA", city: "San Francisco" },
  user_agent: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)",
  initial_device_type: "mobile"
)

session = visitor.game_sessions.create!(
  started_at: 30.minutes.ago,
  ended_at: nil,
  levels_completed: 2,
  collectibles_found: 5,
  deaths: 3,
  device_type: "mobile",
  session_data: {
    current_level: 3,
    inventory: ["Ruby", "JavaScript", "Git", "Rails", "Testing"]
  }
)

AnalyticsEvent.create!([
  {
    game_session: session,
    level: Level.first,
    event_type: "level_started",
    occurred_at: 30.minutes.ago,
    metadata: {}
  },
  {
    game_session: session,
    level: Level.first,
    event_type: "collectible_found",
    occurred_at: 28.minutes.ago,
    metadata: { collectible_name: "Ruby" }
  },
  {
    game_session: session,
    level: Level.first,
    event_type: "level_completed",
    occurred_at: 25.minutes.ago,
    metadata: { time_seconds: 300, collectibles_found: 3, deaths: 1 }
  }
])

puts "  ✓ Created sample visitor with active session"

puts "\n" + "="*50
puts "🎮 SEED DATA CREATED SUCCESSFULLY!"
puts "="*50
puts "\nDatabase Statistics:"
puts "  Levels: #{Level.count}"
puts "  Career Milestones: #{CareerMilestone.count}"
puts "  Skills: #{Skill.count}"
puts "  Projects: #{Project.count}"
puts "  Visitors: #{Visitor.count}"
puts "  Game Sessions: #{GameSession.count}"
puts "  Analytics Events: #{AnalyticsEvent.count}"
puts "\n✨ Ready to start the game!"
