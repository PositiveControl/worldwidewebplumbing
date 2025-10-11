# Pipeline Plumber - Analytics & Tracking Specification

## Overview

Comprehensive analytics system to track player behavior, engagement, and game completion metrics. Privacy-focused with cookie-based visitor identification.

---

## Analytics Goals

### Primary Metrics
1. **Unique Visitors**: How many people discover the site
2. **Geographic Distribution**: Where visitors are from
3. **Repeat Visitors**: Return rate and engagement
4. **Completion Rate**: Percentage who finish the game
5. **Time Investment**: Average time spent playing
6. **Engagement Patterns**: Which levels/content resonate
7. **Recruiter Shortcuts**: How many take the shortcut (and shame them!)

### Secondary Metrics
- Collectibles found per session
- Deaths/restarts per level
- Level-specific difficulty (time to complete, failure rate)
- Drop-off points (where players quit)
- Device types (mobile vs desktop)
- Browser compatibility issues

---

## Data Models (Detailed)

### Visitor Model
**Purpose**: Track unique individuals across sessions

```ruby
class Visitor < ApplicationRecord
  has_many :game_sessions, dependent: :destroy
  has_many :analytics_events, through: :game_sessions

  validates :visitor_uuid, presence: true, uniqueness: true

  # Scopes
  scope :unique_today, -> { where('first_visit >= ?', Time.current.beginning_of_day) }
  scope :returning, -> { where('visit_count > 1') }
  scope :from_location, ->(country) { where("location_data->>'country' = ?", country) }
end

# Schema
create_table :visitors do |t|
  t.string :visitor_uuid, null: false, index: { unique: true }
  t.datetime :first_visit, null: false
  t.datetime :last_visit, null: false
  t.integer :visit_count, default: 1
  t.jsonb :location_data, default: {}
    # {
    #   country: "US",
    #   country_code: "USA",
    #   region: "California",
    #   city: "San Francisco",
    #   timezone: "America/Los_Angeles",
    #   ip_hash: "sha256_hash_of_ip" # Privacy: store hash, not actual IP
    # }
  t.text :user_agent
  t.string :referrer
  t.string :initial_device_type # "mobile", "tablet", "desktop"

  t.timestamps
end
```

### GameSession Model
**Purpose**: Track individual play sessions

```ruby
class GameSession < ApplicationRecord
  belongs_to :visitor
  has_many :analytics_events, dependent: :destroy

  # Automatically calculate duration on end
  before_save :calculate_duration, if: :ended_at_changed?

  # Scopes
  scope :completed, -> { where(completed: true) }
  scope :active, -> { where(ended_at: nil) }
  scope :with_shortcut, -> { where(shortcut_used: true) }

  private

  def calculate_duration
    self.duration_seconds = (ended_at - started_at).to_i if ended_at && started_at
  end
end

# Schema
create_table :game_sessions do |t|
  t.references :visitor, null: false, foreign_key: true, index: true
  t.datetime :started_at, null: false
  t.datetime :ended_at
  t.integer :duration_seconds, default: 0
  t.boolean :completed, default: false
  t.integer :levels_completed, default: 0
  t.integer :collectibles_found, default: 0
  t.integer :deaths, default: 0
  t.boolean :shortcut_used, default: false
  t.string :device_type # "mobile", "tablet", "desktop"
  t.jsonb :session_data, default: {}
    # {
    #   current_level_id: 1,
    #   inventory: ["ruby", "javascript", "docker"],
    #   save_points: [1, 3, 5],
    #   highest_level_reached: 5,
    #   achievements: ["found_easter_egg_1"]
    # }

  t.timestamps
end
```

### AnalyticsEvent Model
**Purpose**: Granular event tracking

```ruby
class AnalyticsEvent < ApplicationRecord
  belongs_to :game_session
  belongs_to :level, optional: true

  # Event types enum
  enum event_type: {
    # Progression
    game_started: 'game_started',
    level_started: 'level_started',
    level_completed: 'level_completed',
    game_completed: 'game_completed',

    # Interaction
    collectible_found: 'collectible_found',
    puzzle_solved: 'puzzle_solved',
    boss_defeated: 'boss_defeated',

    # Failures
    player_death: 'player_death',
    level_restart: 'level_restart',

    # Navigation
    pause_opened: 'pause_opened',
    resume_viewed: 'resume_viewed',
    shortcut_used: 'shortcut_used',

    # Easter eggs
    easter_egg_found: 'easter_egg_found',
    secret_area_discovered: 'secret_area_discovered'
  }

  # Scopes
  scope :for_level, ->(level_id) { where(level_id: level_id) }
  scope :today, -> { where('occurred_at >= ?', Time.current.beginning_of_day) }
end

# Schema
create_table :analytics_events do |t|
  t.references :game_session, null: false, foreign_key: true, index: true
  t.references :level, foreign_key: true, index: true
  t.string :event_type, null: false, index: true
  t.datetime :occurred_at, null: false, index: true
  t.jsonb :metadata, default: {}
    # Event-specific data:
    # collectible_found: { collectible_id: 1, collectible_name: "Ruby Gem" }
    # player_death: { cause: "enemy", enemy_type: "merge_conflict" }
    # level_completed: { time_seconds: 45, collectibles_found: 3 }

  t.timestamps
end
```

---

## Cookie Strategy

### Visitor Cookie
**Name**: `pipeline_plumber_visitor`
**Purpose**: Identify unique visitors across sessions
**Duration**: 2 years
**Contents**: UUID v4 (e.g., `550e8400-e29b-41d4-a716-446655440000`)

```javascript
// Set cookie on first visit
function setVisitorCookie() {
  const visitorId = crypto.randomUUID();
  const expires = new Date();
  expires.setFullYear(expires.getFullYear() + 2);

  document.cookie = `pipeline_plumber_visitor=${visitorId}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;

  return visitorId;
}

// Get existing visitor cookie
function getVisitorCookie() {
  const match = document.cookie.match(/pipeline_plumber_visitor=([^;]+)/);
  return match ? match[1] : null;
}
```

### Session Cookie
**Name**: `pipeline_plumber_session`
**Purpose**: Track current game session
**Duration**: Session (browser close)
**Contents**: Session ID from backend

```javascript
// Rails handles this automatically via session store
# config/initializers/session_store.rb
Rails.application.config.session_store :cookie_store,
  key: '_pipeline_plumber_session',
  same_site: :lax
```

### Save Point Cookie
**Name**: `pipeline_plumber_save`
**Purpose**: Resume game progress
**Duration**: 30 days
**Contents**: JSON with game state

```javascript
function saveGameState(gameState) {
  const expires = new Date();
  expires.setDate(expires.getDate() + 30);

  const stateJson = JSON.stringify({
    level: gameState.currentLevel,
    collectibles: gameState.inventory,
    timestamp: Date.now()
  });

  document.cookie = `pipeline_plumber_save=${encodeURIComponent(stateJson)}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
}
```

---

## API Endpoints (Detailed)

### Initialize Session
**Endpoint**: `POST /api/analytics/sessions`
**Purpose**: Start a new game session, create or update visitor

**Request**:
```json
{
  "visitor_uuid": "550e8400-e29b-41d4-a716-446655440000", // From cookie, or null for new
  "device_info": {
    "type": "mobile",
    "user_agent": "Mozilla/5.0...",
    "screen_size": "390x844",
    "touch_enabled": true
  },
  "referrer": "https://linkedin.com/...",
  "timezone": "America/Los_Angeles"
}
```

**Response**:
```json
{
  "session_id": 123,
  "visitor_uuid": "550e8400-e29b-41d4-a716-446655440000",
  "returning_visitor": true,
  "previous_save_data": {
    "level": 3,
    "collectibles": ["ruby", "javascript"],
    "timestamp": 1696789234567
  }
}
```

### Track Event
**Endpoint**: `POST /api/analytics/events`
**Purpose**: Log gameplay events

**Request**:
```json
{
  "session_id": 123,
  "event_type": "level_completed",
  "level_id": 1,
  "occurred_at": "2025-10-10T14:30:00Z",
  "metadata": {
    "time_seconds": 45,
    "collectibles_found": 3,
    "deaths": 0
  }
}
```

**Response**:
```json
{
  "success": true,
  "event_id": 456
}
```

### End Session
**Endpoint**: `PATCH /api/analytics/sessions/:id`
**Purpose**: Mark session as ended, save final stats

**Request**:
```json
{
  "ended_at": "2025-10-10T15:00:00Z",
  "completed": true,
  "final_stats": {
    "levels_completed": 10,
    "collectibles_found": 25,
    "deaths": 3,
    "shortcut_used": false
  },
  "save_data": {
    "level": 10,
    "collectibles": ["ruby", "javascript", "docker", "..."],
    "achievements": ["speedrun", "perfectionist"]
  }
}
```

**Response**:
```json
{
  "success": true,
  "session": {
    "id": 123,
    "duration_seconds": 1800,
    "completed": true
  }
}
```

### Retrieve Session
**Endpoint**: `GET /api/analytics/sessions/:id`
**Purpose**: Get current session data

**Response**:
```json
{
  "session": {
    "id": 123,
    "started_at": "2025-10-10T14:30:00Z",
    "levels_completed": 5,
    "collectibles_found": 12,
    "save_data": { ... }
  }
}
```

---

## Privacy & Compliance

### Data Collection Policy
- **No PII**: Never store names, emails, or direct identifiers
- **IP Privacy**: Hash IP addresses (SHA-256), don't store raw IPs
- **Cookie Consent**: Display notice on first visit (required for EU/GDPR)
- **Opt-Out**: Provide clear opt-out mechanism
- **Data Retention**: Auto-delete sessions older than 2 years

### Cookie Notice Implementation
```html
<!-- Display on first visit if no consent cookie -->
<div id="cookie-notice" class="cookie-banner">
  <p>
    This site uses cookies to save your game progress and improve the experience.
    No personal data is collected.
  </p>
  <button id="accept-cookies">Accept</button>
  <button id="reject-cookies">Decline (no save feature)</button>
  <a href="/privacy">Privacy Policy</a>
</div>
```

### Opt-Out Implementation
```javascript
// Set do-not-track cookie
function optOutOfAnalytics() {
  const expires = new Date();
  expires.setFullYear(expires.getFullYear() + 10);

  document.cookie = `pipeline_plumber_dnt=1; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;

  // Clear existing tracking cookies
  document.cookie = 'pipeline_plumber_visitor=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  document.cookie = 'pipeline_plumber_session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
}

// Check opt-out status before tracking
function canTrack() {
  return !document.cookie.includes('pipeline_plumber_dnt=1');
}
```

---

## Location Detection

### IP-Based Geolocation
Use a geolocation service (self-hosted or third-party)

**Option 1: GeoIP2 Database (Recommended)**
```ruby
# Gemfile
gem 'maxmind-geoip2'

# app/services/location_service.rb
class LocationService
  def self.lookup(ip_address)
    return {} if ip_address.blank?

    # Hash IP for storage
    ip_hash = Digest::SHA256.hexdigest(ip_address)

    # Lookup location
    reader = MaxMind::GeoIP2::Reader.new('/path/to/GeoLite2-City.mmdb')
    result = reader.city(ip_address)

    {
      country: result.country.name,
      country_code: result.country.iso_code,
      region: result.subdivisions.first&.name,
      city: result.city.name,
      timezone: result.location.time_zone,
      ip_hash: ip_hash
    }
  rescue => e
    Rails.logger.error("Location lookup failed: #{e.message}")
    { ip_hash: ip_hash }
  end
end
```

**Option 2: ipapi.co API (Free tier: 30k/month)**
```ruby
class LocationService
  def self.lookup(ip_address)
    ip_hash = Digest::SHA256.hexdigest(ip_address)

    response = HTTParty.get("https://ipapi.co/#{ip_address}/json/")
    data = JSON.parse(response.body)

    {
      country: data['country_name'],
      country_code: data['country_code'],
      region: data['region'],
      city: data['city'],
      timezone: data['timezone'],
      ip_hash: ip_hash
    }
  end
end
```

---

## Analytics Dashboard (Future)

### Admin Dashboard Views
```ruby
# app/controllers/admin/analytics_controller.rb
class Admin::AnalyticsController < ApplicationController
  # Protect with authentication
  before_action :authenticate_admin!

  def index
    @stats = {
      total_visitors: Visitor.count,
      unique_today: Visitor.unique_today.count,
      total_sessions: GameSession.count,
      completed_games: GameSession.completed.count,
      completion_rate: calculate_completion_rate,
      avg_duration: GameSession.average(:duration_seconds),
      shortcut_users: GameSession.with_shortcut.count,

      # Geographic breakdown
      top_countries: visitor_countries_breakdown,

      # Level difficulty (avg time, failure rate)
      level_stats: level_difficulty_stats,

      # Popular collectibles
      collectible_stats: collectible_frequency,

      # Drop-off analysis
      drop_off_points: calculate_drop_off_points
    }
  end

  private

  def calculate_completion_rate
    total = GameSession.count
    return 0 if total.zero?

    (GameSession.completed.count.to_f / total * 100).round(2)
  end

  def visitor_countries_breakdown
    Visitor.group("location_data->>'country'")
           .count
           .sort_by { |_, count| -count }
           .first(10)
  end

  def level_difficulty_stats
    # Calculate avg time and deaths per level
    AnalyticsEvent.where(event_type: 'level_completed')
                  .group(:level_id)
                  .pluck(
                    :level_id,
                    Arel.sql("AVG((metadata->>'time_seconds')::int)"),
                    Arel.sql("AVG((metadata->>'deaths')::int)")
                  )
  end

  def calculate_drop_off_points
    # Find levels where players quit without completing
    # (levels started but not completed)
    started = AnalyticsEvent.where(event_type: 'level_started')
                           .group(:level_id)
                           .count

    completed = AnalyticsEvent.where(event_type: 'level_completed')
                             .group(:level_id)
                             .count

    started.map do |level_id, start_count|
      complete_count = completed[level_id] || 0
      drop_off_rate = ((start_count - complete_count).to_f / start_count * 100).round(2)

      [level_id, { started: start_count, completed: complete_count, drop_off_rate: drop_off_rate }]
    end.to_h
  end
end
```

### Dashboard UI
Simple admin view showing key metrics:
- Real-time visitor count
- Completion funnel visualization
- Geographic heatmap
- Level difficulty chart
- Recruiter shame leaderboard (most shortcuts taken by region 😄)

---

## Event Tracking Implementation

### Frontend Event Manager
```javascript
// app/javascript/game/managers/AnalyticsManager.js
export class AnalyticsManager {
  constructor(sessionId) {
    this.sessionId = sessionId;
    this.eventQueue = [];
    this.flushInterval = 5000; // Batch events every 5 seconds

    this.startFlushing();
  }

  trackEvent(eventType, levelId = null, metadata = {}) {
    if (!window.canTrack || !window.canTrack()) {
      return; // Respect opt-out
    }

    const event = {
      session_id: this.sessionId,
      event_type: eventType,
      level_id: levelId,
      occurred_at: new Date().toISOString(),
      metadata: metadata
    };

    this.eventQueue.push(event);

    // Flush immediately for critical events
    if (this.isCriticalEvent(eventType)) {
      this.flush();
    }
  }

  isCriticalEvent(eventType) {
    return ['game_started', 'game_completed', 'shortcut_used'].includes(eventType);
  }

  async flush() {
    if (this.eventQueue.length === 0) return;

    const events = [...this.eventQueue];
    this.eventQueue = [];

    try {
      await fetch('/api/analytics/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events: events })
      });
    } catch (error) {
      console.error('Analytics flush failed:', error);
      // Re-queue events on failure
      this.eventQueue.unshift(...events);
    }
  }

  startFlushing() {
    this.flushTimer = setInterval(() => this.flush(), this.flushInterval);
  }

  destroy() {
    clearInterval(this.flushTimer);
    this.flush(); // Final flush before cleanup
  }
}
```

### Usage in Game
```javascript
// In Phaser scene
create() {
  this.analytics = new AnalyticsManager(this.sessionId);

  // Track level start
  this.analytics.trackEvent('level_started', this.levelId);
}

onCollectibleFound(collectible) {
  this.analytics.trackEvent('collectible_found', this.levelId, {
    collectible_id: collectible.id,
    collectible_name: collectible.name
  });
}

onLevelComplete() {
  this.analytics.trackEvent('level_completed', this.levelId, {
    time_seconds: this.levelTimer,
    collectibles_found: this.collectiblesFound,
    deaths: this.deaths
  });
}
```

---

## Performance Considerations

### Efficient Tracking
- **Batch events**: Send multiple events in single request
- **Async processing**: Use ActiveJob for heavy analytics processing
- **Database indexing**: Index commonly queried fields
- **Caching**: Cache dashboard stats (refresh every 5 minutes)

### Database Optimization
```ruby
# db/migrate/..._add_analytics_indexes.rb
class AddAnalyticsIndexes < ActiveRecord::Migration[8.0]
  def change
    # Composite indexes for common queries
    add_index :analytics_events, [:game_session_id, :event_type]
    add_index :analytics_events, [:level_id, :event_type]
    add_index :analytics_events, [:occurred_at, :event_type]

    add_index :game_sessions, [:visitor_id, :started_at]
    add_index :game_sessions, [:completed, :started_at]

    add_index :visitors, [:first_visit]
    add_index :visitors, [:visit_count]
  end
end
```

---

## Testing Strategy

### Model Tests
```ruby
# spec/models/visitor_spec.rb
RSpec.describe Visitor, type: :model do
  it { should have_many(:game_sessions) }
  it { should validate_presence_of(:visitor_uuid) }
  it { should validate_uniqueness_of(:visitor_uuid) }

  describe 'scopes' do
    it 'returns unique visitors today' do
      # Test unique_today scope
    end

    it 'returns returning visitors' do
      # Test returning scope
    end
  end
end
```

### Request Specs
```ruby
# spec/requests/analytics_spec.rb
RSpec.describe 'Analytics API', type: :request do
  describe 'POST /api/analytics/sessions' do
    it 'creates a new session for new visitor' do
      post '/api/analytics/sessions', params: {
        visitor_uuid: nil,
        device_info: { type: 'mobile' }
      }

      expect(response).to have_http_status(:created)
      expect(json_response['visitor_uuid']).to be_present
    end

    it 'updates existing visitor on return' do
      # Test returning visitor logic
    end
  end

  describe 'POST /api/analytics/events' do
    it 'tracks game events' do
      # Test event tracking
    end
  end
end
```

---

## Future Enhancements

### Advanced Analytics
- **Heatmaps**: Where players die most frequently
- **A/B Testing**: Test different game mechanics
- **Cohort Analysis**: Compare player groups over time
- **Funnel Visualization**: Step-by-step completion flow

### Social Features
- **Leaderboards**: Fastest completion times
- **Achievements**: Share accomplishments on social media
- **Compare Stats**: "You're faster than 78% of players"

### Business Intelligence
- **Recruiter Conversion**: Track which recruiters view full resume
- **Portfolio Engagement**: Which projects get most attention
- **Traffic Sources**: Which platforms drive most visitors
- **Time-of-Day Patterns**: When people play most

---

*Document Version: 1.0*
*Last Updated: 2025-10-10*
