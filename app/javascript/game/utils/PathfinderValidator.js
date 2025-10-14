/**
 * PathfinderValidator
 *
 * Validates platform layouts by checking actual reachability using jump mechanics.
 * Uses BFS pathfinding to verify all platforms are accessible from ground.
 *
 * Responsibilities:
 * - Verify platform reachability from ground
 * - Check if positions are accessible (for enemies/collectibles)
 * - Provide debugging information about unreachable areas
 * - Validate jump paths considering physics
 */

export class PathfinderValidator {
  constructor(config = {}) {
    this.config = {
      jumpReach: config.jumpReach || 100,
      jumpHeight: config.jumpHeight || 100, // Max vertical jump
      jumpDistance: config.jumpDistance || 80, // Max horizontal jump
      playerWidth: config.playerWidth || 30,
      playerHeight: config.playerHeight || 40,
      debugMode: config.debugMode || false
    }

    // State
    this.platforms = []
    this.ground = null
    this.reachabilityGraph = new Map() // surface_id -> [reachable_surface_ids]
  }

  /**
   * Initialize validator with ground and platforms
   * @param {Object} ground - Ground surface definition
   * @param {Array} platforms - Array of platform objects
   */
  initialize(ground, platforms) {
    this.ground = {
      id: 'ground',
      type: 'ground',
      ...ground
    }

    this.platforms = platforms.map(p => ({
      ...p,
      id: p.id !== undefined ? `platform_${p.id}` : `platform_${Math.random()}`
    }))

    if (this.config.debugMode) {
      console.log(`🔍 PathfinderValidator: Initialized with ground + ${this.platforms.length} platforms`)
    }

    // Build reachability graph
    this.buildReachabilityGraph()
  }

  /**
   * Build graph of which surfaces can reach which other surfaces
   * @private
   */
  buildReachabilityGraph() {
    const allSurfaces = [this.ground, ...this.platforms]

    // For each surface, find all surfaces reachable from it
    allSurfaces.forEach(fromSurface => {
      const reachable = []

      allSurfaces.forEach(toSurface => {
        if (fromSurface.id === toSurface.id) return

        if (this.canJumpBetween(fromSurface, toSurface)) {
          reachable.push(toSurface.id)
        }
      })

      this.reachabilityGraph.set(fromSurface.id, reachable)

      if (this.config.debugMode && reachable.length > 0) {
        console.log(`  ${fromSurface.id} can reach: ${reachable.join(', ')}`)
      }
    })
  }

  /**
   * Check if player can jump from one surface to another
   * @param {Object} from - Source surface
   * @param {Object} to - Target surface
   * @returns {boolean}
   */
  canJumpBetween(from, to) {
    // Calculate distance
    const horizontalDist = Math.abs(to.x - from.x)
    const verticalDist = to.y - from.y // Positive = target below, negative = target above

    // Check if within jump reach (circular)
    const totalDist = Math.hypot(horizontalDist, Math.abs(verticalDist))
    if (totalDist > this.config.jumpReach) {
      return false
    }

    // Can't jump too high
    if (verticalDist < 0 && Math.abs(verticalDist) > this.config.jumpHeight) {
      return false
    }

    // Can't jump too far horizontally (even if within circular reach)
    if (horizontalDist > this.config.jumpDistance) {
      return false
    }

    // Check if target platform is too narrow to land on
    if (to.type === 'platform') {
      const platformWidth = to.width || 50
      if (platformWidth < this.config.playerWidth) {
        return false // Platform too narrow
      }
    }

    return true
  }

  /**
   * Validate that all platforms are reachable from ground using BFS
   * @returns {Object} { valid, reachablePlatforms, unreachablePlatforms, report }
   */
  validateLayout() {
    const visited = new Set()
    const queue = ['ground']
    const reachableFrom = new Map() // platform_id -> source_id

    visited.add('ground')
    reachableFrom.set('ground', null)

    // BFS from ground
    while (queue.length > 0) {
      const currentId = queue.shift()
      const neighbors = this.reachabilityGraph.get(currentId) || []

      neighbors.forEach(neighborId => {
        if (!visited.has(neighborId)) {
          visited.add(neighborId)
          queue.push(neighborId)
          reachableFrom.set(neighborId, currentId)
        }
      })
    }

    // Check which platforms are reachable
    const reachablePlatforms = []
    const unreachablePlatforms = []

    this.platforms.forEach(platform => {
      if (visited.has(platform.id)) {
        reachablePlatforms.push(platform)
      } else {
        unreachablePlatforms.push(platform)
      }
    })

    const valid = unreachablePlatforms.length === 0

    // Generate report
    const report = this.generateReport(visited, reachableFrom, unreachablePlatforms)

    if (this.config.debugMode) {
      console.log('🔍 Layout Validation:')
      console.log(`  Total platforms: ${this.platforms.length}`)
      console.log(`  Reachable: ${reachablePlatforms.length}`)
      console.log(`  Unreachable: ${unreachablePlatforms.length}`)

      if (!valid) {
        console.warn('⚠️ VALIDATION FAILED: Some platforms are unreachable')
        unreachablePlatforms.forEach(p => {
          console.warn(`  - ${p.id} at (${p.x.toFixed(0)}, ${p.y.toFixed(0)})`)
        })
      }
    }

    return {
      valid,
      reachablePlatforms,
      unreachablePlatforms,
      report,
      reachableFrom
    }
  }

  /**
   * Check if a specific position is reachable
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @returns {boolean}
   */
  isPositionReachable(x, y) {
    const validation = this.validateLayout()

    // Check if position is on ground
    if (this.isOnSurface({ x, y }, this.ground)) {
      return true
    }

    // Check if position is on any reachable platform
    for (const platform of validation.reachablePlatforms) {
      if (this.isOnSurface({ x, y }, platform)) {
        return true
      }
    }

    // Check if position is within jump reach of any reachable surface
    const reachableSurfaces = [this.ground, ...validation.reachablePlatforms]
    for (const surface of reachableSurfaces) {
      const dist = Math.hypot(x - surface.x, y - surface.y)
      if (dist <= this.config.jumpReach) {
        return true
      }
    }

    return false
  }

  /**
   * Check if position is on a surface
   * @private
   */
  isOnSurface(pos, surface) {
    const onX = pos.x >= surface.left && pos.x <= surface.right
    const onY = Math.abs(pos.y - surface.y) < 30 // Within 30px of surface
    return onX && onY
  }

  /**
   * Find path from ground to a specific platform
   * @param {string} targetPlatformId - Target platform ID
   * @returns {Array} - Array of surface IDs in path, or null if unreachable
   */
  findPath(targetPlatformId) {
    const validation = this.validateLayout()

    if (!validation.reachableFrom.has(targetPlatformId)) {
      return null // Unreachable
    }

    // Reconstruct path
    const path = []
    let currentId = targetPlatformId

    while (currentId !== null) {
      path.unshift(currentId)
      currentId = validation.reachableFrom.get(currentId)
    }

    return path
  }

  /**
   * Generate detailed validation report
   * @private
   */
  generateReport(visited, reachableFrom, unreachablePlatforms) {
    const report = {
      totalPlatforms: this.platforms.length,
      reachableCount: this.platforms.length - unreachablePlatforms.length,
      unreachableCount: unreachablePlatforms.length,
      valid: unreachablePlatforms.length === 0,
      unreachablePlatforms: unreachablePlatforms.map(p => ({
        id: p.id,
        position: { x: p.x, y: p.y },
        nearestReachable: this.findNearestReachable(p, visited)
      })),
      reachabilityGraph: this.summarizeGraph()
    }

    return report
  }

  /**
   * Find nearest reachable surface to an unreachable platform
   * @private
   */
  findNearestReachable(platform, visited) {
    let minDist = Infinity
    let nearest = null

    const reachableSurfaces = [this.ground, ...this.platforms.filter(p => visited.has(p.id))]

    reachableSurfaces.forEach(surface => {
      const dist = Math.hypot(platform.x - surface.x, platform.y - surface.y)
      if (dist < minDist) {
        minDist = dist
        nearest = {
          id: surface.id,
          distance: dist,
          position: { x: surface.x, y: surface.y }
        }
      }
    })

    return nearest
  }

  /**
   * Summarize reachability graph
   * @private
   */
  summarizeGraph() {
    const summary = {}

    this.reachabilityGraph.forEach((neighbors, surfaceId) => {
      summary[surfaceId] = {
        canReach: neighbors.length,
        neighbors: neighbors
      }
    })

    return summary
  }

  /**
   * Get debug visualization data
   * @returns {Object} Data for drawing debug overlay
   */
  getDebugData() {
    const validation = this.validateLayout()

    return {
      ground: this.ground,
      reachablePlatforms: validation.reachablePlatforms,
      unreachablePlatforms: validation.unreachablePlatforms,
      reachabilityGraph: this.reachabilityGraph,
      report: validation.report
    }
  }

  /**
   * Get configuration
   */
  getConfig() {
    return { ...this.config }
  }
}
