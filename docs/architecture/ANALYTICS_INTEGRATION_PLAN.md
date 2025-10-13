# Analytics Integration Plan

**Date**: 2025-10-12
**Status**: 🚧 In Progress

## Overview

Integrate frontend analytics tracking with existing backend infrastructure to capture player behavior, engagement metrics, and game completion data.

---

## Backend Status: ✅ Complete

### Existing Infrastructure

**Models:**
- `Visitor` - Unique players with cookie-based identification
- `GameSession` - Individual play sessions
- `AnalyticsEvent` - Granular event tracking

**API Endpoints:**
- `POST /api/analytics/sessions` - Create new session
- `GET /api/analytics/sessions/:id` - Retrieve session
- `PATCH /api/analytics/sessions/:id` - Update session
- `POST /api/analytics/events` - Batch create events
- `POST /api/analytics/event` - Single event creation

**Features:**
- Cookie-based visitor tracking (2-year expiry)
- Location data extraction (IP hash for privacy)
- Batch event support for performance
- Duration calculation on session end

---

## Frontend Implementation

### Phase 1: AnalyticsManager Core

**File**: `app/javascript/game/managers/AnalyticsManager.js`

**Responsibilities:**
- Initialize game session on startup
- Queue events for batch sending
- Flush events every 5 seconds
- Immediately flush critical events
- Handle session end gracefully

**Key Methods:**
```javascript
constructor(scene)
async initialize()                    // Create session
trackEvent(type, levelId, metadata)   // Queue event
flush()                               // Send queued events
isCriticalEvent(type)                 // Check if immediate flush needed
destroy()                             // Cleanup and final flush
```

**Event Queue Strategy:**
- Buffer events in memory array
- Batch send every 5 seconds via interval
- Immediate flush for: `player_death`, `level_completed`, `game_completed`
- Re-queue failed events on network error
- Final flush on scene destroy

**Session Management:**
- Create session in BootScene
- Store `sessionId` in Phaser registry
- All managers access via `this.scene.registry.get('sessionId')`
- Update session stats on level completion

### Phase 2: Integration Points

**BootScene Integration:**
```javascript
async create() {
  this.analyticsManager = new AnalyticsManager(this)
  await this.analyticsManager.initialize()

  const sessionId = this.registry.get('sessionId')
  this.analyticsManager.trackEvent('game_started', null, {
    timestamp: Date.now()
  })

  // Continue to MenuScene
}
```

**LevelScene Integration:**
```javascript
init(data) {
  this.levelId = data.levelId || 1
  this.levelStartTime = Date.now()
  this.levelDeaths = 0
}

async create() {
  // Get analytics from registry
  const sessionId = this.registry.get('sessionId')
  this.analyticsManager = this.registry.get('analyticsManager')

  // Track level start
  if (this.analyticsManager) {
    this.analyticsManager.trackEvent('level_started', this.levelId, {
      seed: this.levelSeed,
      timestamp: this.levelStartTime
    })
  }

  // Rest of initialization...
}
```

**CollectibleManager Integration:**
```javascript
#handleCollection(player, collectible) {
  const name = collectible.getData('name')

  // Existing collection logic...

  // Track analytics
  if (this.analyticsManager) {
    this.analyticsManager.trackEvent('collectible_found', this.levelId, {
      collectible_name: name,
      collected_count: this._collectedCount,
      total_count: this._totalCount
    })
  }
}
```

**PlayerController Integration:**
```javascript
die() {
  console.log('💀 PlayerController: Player died!')
  this.isAlive = false

  // Track death analytics
  if (this.analyticsManager) {
    this.analyticsManager.trackEvent('player_death', this.levelId, {
      health: this.health,
      position_x: this.sprite.x,
      position_y: this.sprite.y
    })
  }

  // Rest of death logic...
}
```

**LevelFlowManager Integration:**
```javascript
handleExitDoor(player, door, collectedCount, totalCount) {
  if (this.isComplete) return

  this.isComplete = true

  // Calculate level stats
  const levelTime = (Date.now() - this.scene.levelStartTime) / 1000

  // Track level completion
  if (this.scene.analyticsManager) {
    this.scene.analyticsManager.trackEvent('level_completed', this.scene.levelId, {
      time_seconds: Math.floor(levelTime),
      collectibles_found: collectedCount,
      total_collectibles: totalCount,
      deaths: this.scene.levelDeaths || 0
    })
  }

  // Rest of completion logic...
}

showGameComplete() {
  // Track game completion
  if (this.scene.analyticsManager) {
    this.scene.analyticsManager.trackEvent('game_completed', null, {
      final_level: this.scene.levelId,
      total_time: Date.now() - this.scene.registry.get('gameStartTime')
    })
  }

  this.uiManager.showGameComplete()
}
```

### Phase 3: Session State Updates

**Update session on level completion:**
```javascript
// In LevelFlowManager after level complete
loadNextLevel() {
  const sessionId = this.scene.registry.get('sessionId')

  if (sessionId && this.scene.analyticsManager) {
    // Update session stats
    fetch(`/api/analytics/sessions/${sessionId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        levels_completed: this.scene.levelId,
        collectibles_found: this.scene.collectibleManager?.collectedCount || 0,
        deaths: this.scene.levelDeaths || 0
      })
    })
  }

  // Continue to next level...
}
```

**End session on game complete:**
```javascript
// In BootScene shutdown or game complete
async endSession() {
  const sessionId = this.registry.get('sessionId')

  if (sessionId) {
    await fetch(`/api/analytics/sessions/${sessionId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ended_at: new Date().toISOString(),
        completed: true
      })
    })
  }
}
```

---

## Event Types & Metadata

### Tracked Events

| Event Type | Where | Metadata |
|------------|-------|----------|
| `game_started` | BootScene | `{ timestamp }` |
| `level_started` | LevelScene.create() | `{ seed, timestamp }` |
| `collectible_found` | CollectibleManager | `{ collectible_name, collected_count, total_count }` |
| `player_death` | PlayerController.die() | `{ health, position_x, position_y }` |
| `level_completed` | LevelFlowManager | `{ time_seconds, collectibles_found, deaths }` |
| `game_completed` | LevelFlowManager | `{ final_level, total_time }` |

### Future Events (Not in scope)

- `level_restart` - When player restarts level with R key
- `pause_opened` - If pause menu added
- `shortcut_used` - If recruiter shortcut implemented
- `easter_egg_found` - If easter eggs added

---

## Implementation Steps

### Step 1: Create AnalyticsManager ✅
- [ ] Create `app/javascript/game/managers/AnalyticsManager.js`
- [ ] Implement session initialization
- [ ] Implement event queuing and batching
- [ ] Implement flush logic (timed + critical)
- [ ] Add error handling and retry logic

### Step 2: Integrate with BootScene ✅
- [ ] Import AnalyticsManager
- [ ] Initialize session in BootScene.create()
- [ ] Store sessionId and analyticsManager in registry
- [ ] Track `game_started` event

### Step 3: Integrate with Game Managers ✅
- [ ] LevelScene - track `level_started`
- [ ] CollectibleManager - track `collectible_found`
- [ ] PlayerController - track `player_death`
- [ ] LevelFlowManager - track `level_completed`, `game_completed`

### Step 4: Add importmap entry ✅
- [ ] Update `config/importmap.rb` with AnalyticsManager pin

### Step 5: Testing ✅
- [ ] Manual testing: Verify events appear in Rails console
- [ ] Test batch sending (check network tab)
- [ ] Test session updates
- [ ] Verify cookie persistence across page reloads

---

## Success Criteria

✅ AnalyticsManager successfully creates session on game start
✅ Events are batched and sent every 5 seconds
✅ Critical events (deaths, completions) flush immediately
✅ All 6 event types tracked correctly
✅ Session stats updated on level completion
✅ No performance impact on game (async, batched)
✅ Analytics work across page reloads (cookie-based)

---

## Testing Strategy

### Manual Testing Checklist

1. **Session Creation**
   - [ ] Start game, verify session created in Rails console
   - [ ] Check visitor cookie set in browser
   - [ ] Verify `game_started` event recorded

2. **Level Events**
   - [ ] Start level, verify `level_started` event
   - [ ] Complete level, verify `level_completed` with stats

3. **Collectibles**
   - [ ] Collect item, verify `collectible_found` event
   - [ ] Check metadata includes collectible name

4. **Deaths**
   - [ ] Die to enemy, verify `player_death` event
   - [ ] Check death count increments

5. **Game Completion**
   - [ ] Complete all levels, verify `game_completed` event
   - [ ] Verify session marked as complete

6. **Batching**
   - [ ] Open network tab
   - [ ] Perform multiple actions quickly
   - [ ] Verify events sent in batch (not individually)

### Rails Console Queries

```ruby
# Check recent sessions
GameSession.recent.limit(5)

# Check events for a session
session = GameSession.last
session.analytics_events.order(:occurred_at)

# Count events by type
AnalyticsEvent.group(:event_type).count

# Today's stats
AnalyticsEvent.today.count
Visitor.unique_today.count
```

---

## Performance Considerations

**Batch Size**: Max 50 events per batch (prevent large payloads)
**Flush Interval**: 5 seconds (balance between latency and requests)
**Async Requests**: Use `fetch()` with no-await for non-critical events
**Error Handling**: Re-queue failed events, max 3 retry attempts
**Memory Management**: Clear event queue after successful flush

---

## Privacy & Compliance

**Already Implemented (Backend):**
- ✅ Cookie-based visitor tracking (no login required)
- ✅ IP address hashed (SHA-256), not stored raw
- ✅ No PII collected
- ✅ 2-year cookie expiry

**Frontend Considerations:**
- Don't track before session initialized
- Respect browser Do Not Track (future enhancement)
- Clear analytics on cookie rejection (future enhancement)

---

## Future Enhancements

### Phase 4: Advanced Tracking (Not in current scope)
- Heatmap data (player position on death)
- Level replay seeds (track interesting seeds)
- Time-to-complete distribution
- Drop-off point analysis

### Phase 5: Analytics Dashboard (Future)
- Admin view at `/admin/analytics`
- Real-time visitor count
- Completion funnel visualization
- Popular collectibles/problematic levels

---

## References

- **Analytics Spec**: `docs/architecture/analytics-specification.md`
- **Backend Models**: `app/models/visitor.rb`, `app/models/game_session.rb`, `app/models/analytics_event.rb`
- **API Controller**: `app/controllers/api/analytics_controller.rb`
- **Roadmap**: `docs/ROADMAP.md` - Section 4: Analytics integration

---

*Created: 2025-10-12*
*Status: 🚧 In Progress - Phase 1*
