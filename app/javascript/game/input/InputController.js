import * as Phaser from "phaser"

/**
 * InputController
 *
 * Manages all input handling for the level.
 *
 * Responsibilities:
 * - Initialize keyboard controls (arrows, WASD, space)
 * - Handle special keys (R for seed replay)
 * - Setup touch/mobile controls
 * - Provide input state interface for movement
 */

export class InputController {
  constructor(scene, config = {}) {
    this.scene = scene

    // Configuration
    this.config = {
      enableTouch: config.enableTouch !== false,
      enableSeedReplay: config.enableSeedReplay !== false,
      jumpPower: config.jumpPower || -400
    }

    // Input references
    this.cursors = null
    this.wasd = null
    this.spaceBar = null
    this.rKey = null

    // Callbacks
    this.onSeedReplayCallback = null
    this.onTouchJumpCallback = null
  }

  /**
   * Setup all input controls
   */
  setup() {
    console.log("🎮 InputController: Setting up controls")

    this.#setupKeyboard()

    if (this.config.enableSeedReplay) {
      this.#setupSeedReplay()
    }

    if (this.config.enableTouch) {
      this.#setupTouch()
    }

    console.log("✓ Controls setup")
  }

  /**
   * Setup keyboard controls
   * @private
   */
  #setupKeyboard() {
    // Arrow keys
    this.cursors = this.scene.input.keyboard.createCursorKeys()

    // WASD keys
    this.wasd = {
      up: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      left: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      down: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S)
    }

    // Space bar for jump
    this.spaceBar = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
  }

  /**
   * Setup seed replay functionality (R key)
   * @private
   */
  #setupSeedReplay() {
    this.rKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R)

    this.rKey.on('down', () => {
      if (this.onSeedReplayCallback) {
        this.onSeedReplayCallback()
      } else {
        // Default behavior: prompt for seed
        const currentSeed = this.scene.levelSeed
        const seedInput = prompt(`Enter seed to replay (current: ${currentSeed}):`)

        if (seedInput !== null && seedInput.trim() !== '') {
          const newSeed = parseInt(seedInput.trim())

          if (!isNaN(newSeed)) {
            console.log(`🔄 Restarting level with seed: ${newSeed}`)
            this.scene.scene.restart({ levelId: this.scene.levelId, seed: newSeed })
          } else {
            console.warn('Invalid seed - must be a number')
          }
        }
      }
    })
  }

  /**
   * Setup touch/mobile controls
   * @private
   */
  #setupTouch() {
    this.scene.input.on("pointerdown", (pointer) => {
      if (this.onTouchJumpCallback) {
        this.onTouchJumpCallback(pointer)
      }
    })
  }

  /**
   * Get current movement direction state
   * @returns {Object} { left, right, jump }
   */
  getMovementInput() {
    if (!this.cursors) return { left: false, right: false, jump: false }

    return {
      left: this.cursors.left.isDown || this.wasd.left.isDown,
      right: this.cursors.right.isDown || this.wasd.right.isDown,
      jump: this.cursors.up.isDown || this.wasd.up.isDown || this.spaceBar.isDown
    }
  }

  /**
   * Register callback for seed replay
   * @param {Function} callback - Called when R key is pressed
   */
  onSeedReplay(callback) {
    this.onSeedReplayCallback = callback
  }

  /**
   * Register callback for touch jump
   * @param {Function} callback - Called when screen is touched
   */
  onTouchJump(callback) {
    this.onTouchJumpCallback = callback
  }

  /**
   * Check if controls are initialized
   */
  isReady() {
    return this.cursors !== null
  }

  /**
   * Cleanup input handlers
   */
  destroy() {
    if (this.rKey) {
      this.rKey.off('down')
    }

    if (this.config.enableTouch) {
      this.scene.input.off("pointerdown")
    }
  }
}
