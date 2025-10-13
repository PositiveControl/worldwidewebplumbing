/**
 * AnalyticsManager
 *
 * Manages analytics event tracking and session management.
 *
 * Responsibilities:
 * - Initialize game session with backend
 * - Queue and batch analytics events
 * - Flush events periodically (5s interval)
 * - Immediately flush critical events
 * - Handle session end and cleanup
 */

export class AnalyticsManager {
  constructor(scene) {
    this.scene = scene

    // State
    this.sessionId = null
    this.visitorUuid = null
    this.eventQueue = []
    this.flushTimer = null
    this.isInitialized = false

    // Configuration
    this.config = {
      flushInterval: 5000, // Batch events every 5 seconds
      maxBatchSize: 50,    // Max events per batch
      maxRetries: 3,       // Max retry attempts for failed requests
      criticalEvents: [
        'player_death',
        'level_completed',
        'game_completed'
      ]
    }
  }

  /**
   * Initialize analytics session
   * Creates session with backend and starts event flushing
   */
  async initialize() {
    try {
      console.log('📊 AnalyticsManager: Initializing session...')

      // Get visitor UUID from cookie (if exists)
      this.visitorUuid = this.#getVisitorCookie()
      console.log('🍪 Client-side cookie value:', this.visitorUuid || 'NOT FOUND')
      console.log('🍪 All cookies:', document.cookie)

      // Create game session
      // Rails will read the cookie from headers automatically via cookies[:pipeline_plumber_visitor]
      // We also send visitor_uuid in body as backup
      const response = await fetch('/api/analytics/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin', // Important: Include cookies in request
        body: JSON.stringify({
          visitor_uuid: this.visitorUuid,
          device_info: this.#getDeviceInfo(),
          referrer: document.referrer || null,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        })
      })

      if (!response.ok) {
        throw new Error(`Session creation failed: ${response.status}`)
      }

      const data = await response.json()
      console.log('📊 Analytics API response:', data)

      this.sessionId = data.session_id
      this.visitorUuid = data.visitor_uuid
      this.saveData = data.previous_save_data || null

      // Store in registry for other managers to access
      this.scene.registry.set('sessionId', this.sessionId)
      this.scene.registry.set('analyticsManager', this)

      console.log(`✓ Analytics session created: ${this.sessionId}`)
      console.log(`  Visitor: ${this.visitorUuid} (${data.returning_visitor ? 'returning' : 'new'})`)
      console.log(`  Previous save data:`, this.saveData)

      // Check for saved game
      if (this.saveData && this.saveData.level) {
        console.log(`  💾 Save data found: Level ${this.saveData.level}, Total collectibles: ${this.saveData.total_collectibles || 0}`)
        this.scene.registry.set('saveData', this.saveData)

        // Initialize session total collectibles from save data
        this.scene.registry.set('sessionTotalCollectibles', this.saveData.total_collectibles || 0)

        // Initialize collected item types from save data
        this.scene.registry.set('collectedItemTypes', this.saveData.collected_items || [])
      } else {
        console.log(`  ℹ️ No save data available (fresh start)`)
        // Initialize session total collectibles to 0 for new game
        this.scene.registry.set('sessionTotalCollectibles', 0)
        // Initialize empty collected items array
        this.scene.registry.set('collectedItemTypes', [])
      }

      this.isInitialized = true

      // Start periodic flushing
      this.#startFlushing()

    } catch (error) {
      console.error('❌ Analytics initialization failed:', error)
      // Continue without analytics - don't break the game
      this.isInitialized = false
    }
  }

  /**
   * Track an analytics event
   * @param {string} eventType - Type of event (e.g., 'collectible_found')
   * @param {number|null} levelId - Level ID if applicable
   * @param {Object} metadata - Event-specific data
   */
  trackEvent(eventType, levelId = null, metadata = {}) {
    if (!this.isInitialized) {
      console.warn('Analytics not initialized, skipping event:', eventType)
      return
    }

    const event = {
      session_id: this.sessionId,
      event_type: eventType,
      level_id: levelId,
      occurred_at: new Date().toISOString(),
      metadata: metadata
    }

    this.eventQueue.push(event)
    console.log(`📊 Queued event: ${eventType} (queue size: ${this.eventQueue.length})`)

    // Flush immediately for critical events
    if (this.#isCriticalEvent(eventType)) {
      console.log(`  ⚡ Critical event - flushing immediately`)
      this.flush()
    }
  }

  /**
   * Flush queued events to backend
   * @param {boolean} force - Force flush even if queue is empty
   */
  async flush(force = false) {
    if (this.eventQueue.length === 0 && !force) return
    if (!this.isInitialized) return

    // Limit batch size
    const batch = this.eventQueue.splice(0, this.config.maxBatchSize)
    if (batch.length === 0) return

    console.log(`📤 Flushing ${batch.length} events...`)

    try {
      const response = await fetch('/api/analytics/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ events: batch })
      })

      if (!response.ok) {
        throw new Error(`Event batch failed: ${response.status}`)
      }

      const result = await response.json()
      console.log(`✓ Analytics events sent: ${result.created_count}`)

    } catch (error) {
      console.error('❌ Analytics flush failed:', error)
      // Re-queue events for retry (prepend to queue)
      this.eventQueue.unshift(...batch)
    }
  }

  /**
   * Update session stats (called on level completion)
   * @param {Object} stats - Session statistics to update
   */
  async updateSession(stats = {}) {
    if (!this.isInitialized || !this.sessionId) return

    try {
      const response = await fetch(`/api/analytics/sessions/${this.sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(stats)
      })

      if (!response.ok) {
        throw new Error(`Session update failed: ${response.status}`)
      }

      console.log('✓ Session stats updated:', stats)

    } catch (error) {
      console.error('❌ Session update failed:', error)
    }
  }

  /**
   * Save game progress
   * @param {Object} gameState - Current game state to save
   */
  async saveGame(gameState = {}) {
    if (!this.isInitialized || !this.sessionId) {
      console.warn('⚠️ Cannot save game: analytics not initialized')
      return
    }

    const saveData = {
      level: gameState.currentLevel || 1,
      seed: gameState.levelSeed,
      collectibles: gameState.collectiblesCollected || 0,
      total_collectibles: gameState.totalCollectibles || 0,
      collected_items: gameState.collectedItems || [],
      timestamp: Date.now()
    }

    console.log(`💾 Saving game progress to session ${this.sessionId}:`, saveData)

    try {
      const response = await fetch(`/api/analytics/sessions/${this.sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          session_data: saveData
        })
      })

      if (!response.ok) {
        throw new Error(`Save game failed: ${response.status}`)
      }

      this.saveData = saveData
      console.log('✓ Game progress saved successfully')

    } catch (error) {
      console.error('❌ Save game failed:', error)
    }
  }

  /**
   * Get saved game data
   * @returns {Object|null} Saved game state or null
   */
  getSaveData() {
    return this.saveData
  }

  /**
   * Check if save data exists
   * @returns {boolean}
   */
  hasSaveData() {
    return this.saveData !== null && this.saveData.level !== undefined
  }

  /**
   * End the session (called on game completion or exit)
   * @param {boolean} completed - Whether the game was completed
   */
  async endSession(completed = false) {
    if (!this.isInitialized || !this.sessionId) return

    // Flush any remaining events
    await this.flush(true)

    try {
      await this.updateSession({
        ended_at: new Date().toISOString(),
        completed: completed
      })

      console.log('✓ Analytics session ended')

    } catch (error) {
      console.error('❌ Failed to end session:', error)
    }
  }

  /**
   * Cleanup - stop flushing and flush remaining events
   */
  destroy() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer)
      this.flushTimer = null
    }

    // Final flush
    this.flush(true)

    console.log('📊 AnalyticsManager destroyed')
  }

  /**
   * Check if analytics is ready
   */
  isReady() {
    return this.isInitialized && this.sessionId !== null
  }

  // ============================================================================
  // PRIVATE METHODS
  // ============================================================================

  /**
   * Get visitor UUID from cookie
   * @private
   */
  #getVisitorCookie() {
    const match = document.cookie.match(/pipeline_plumber_visitor=([^;]+)/)
    return match ? match[1] : null
  }

  /**
   * Get device information
   * @private
   */
  #getDeviceInfo() {
    return {
      type: this.#getDeviceType(),
      user_agent: navigator.userAgent,
      screen_size: `${window.innerWidth}x${window.innerHeight}`,
      touch_enabled: 'ontouchstart' in window
    }
  }

  /**
   * Detect device type
   * @private
   */
  #getDeviceType() {
    const ua = navigator.userAgent
    if (/mobile/i.test(ua)) return 'mobile'
    if (/tablet|ipad/i.test(ua)) return 'tablet'
    return 'desktop'
  }

  /**
   * Check if event type is critical (requires immediate flush)
   * @private
   */
  #isCriticalEvent(eventType) {
    return this.config.criticalEvents.includes(eventType)
  }

  /**
   * Start periodic event flushing
   * @private
   */
  #startFlushing() {
    this.flushTimer = setInterval(() => {
      this.flush()
    }, this.config.flushInterval)

    console.log(`✓ Analytics flushing started (interval: ${this.config.flushInterval}ms)`)
  }
}
