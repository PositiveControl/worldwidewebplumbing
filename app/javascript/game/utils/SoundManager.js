// Simple sound effects using Web Audio API
export class SoundManager {
  constructor() {
    this.audioContext = null
    this.enabled = true
    this.initAudio()
  }

  initAudio() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
    } catch (e) {
      console.warn("Web Audio API not supported", e)
      this.enabled = false
    }
  }

  // Jump sound - ascending tone
  playJump() {
    if (!this.enabled) return

    const ctx = this.audioContext
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.frequency.setValueAtTime(200, ctx.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.1)

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.1)

    oscillator.onended = () => {
      gainNode.disconnect()
      oscillator.disconnect()
    }
  }

  // Collect sound - pleasant chime
  playCollect() {
    if (!this.enabled) return

    const ctx = this.audioContext
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(523, ctx.currentTime) // C5
    oscillator.frequency.setValueAtTime(659, ctx.currentTime + 0.05) // E5
    oscillator.frequency.setValueAtTime(784, ctx.currentTime + 0.1) // G5

    gainNode.gain.setValueAtTime(0.2, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.2)

    oscillator.onended = () => {
      gainNode.disconnect()
      oscillator.disconnect()
    }
  }

  // Damage sound - harsh descending tone
  playDamage() {
    if (!this.enabled) return

    const ctx = this.audioContext
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.type = 'sawtooth'
    oscillator.frequency.setValueAtTime(300, ctx.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.15)

    gainNode.gain.setValueAtTime(0.25, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.15)

    oscillator.onended = () => {
      gainNode.disconnect()
      oscillator.disconnect()
    }
  }

  // Death sound - dramatic descending
  playDeath() {
    if (!this.enabled) return

    const ctx = this.audioContext
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.type = 'square'
    oscillator.frequency.setValueAtTime(400, ctx.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.4)

    gainNode.gain.setValueAtTime(0.2, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.4)

    // Disconnect nodes after sound finishes to prevent audio artifacts
    oscillator.onended = () => {
      gainNode.disconnect()
      oscillator.disconnect()
    }
  }

  // Level complete sound - victory jingle
  playLevelComplete() {
    if (!this.enabled) return

    const ctx = this.audioContext
    const notes = [523, 659, 784, 1047] // C5, E5, G5, C6

    notes.forEach((freq, index) => {
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator.type = 'triangle'
      oscillator.frequency.setValueAtTime(freq, ctx.currentTime)

      const startTime = ctx.currentTime + (index * 0.1)
      gainNode.gain.setValueAtTime(0.15, startTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.15)

      oscillator.start(startTime)
      oscillator.stop(startTime + 0.15)
    })
  }

  // Door open sound
  playDoorOpen() {
    if (!this.enabled) return

    const ctx = this.audioContext
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(150, ctx.currentTime)
    oscillator.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.3)

    gainNode.gain.setValueAtTime(0.15, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.3)

    oscillator.onended = () => {
      gainNode.disconnect()
      oscillator.disconnect()
    }
  }

  // Countdown beep - short beep for countdown timer
  playCountdownBeep() {
    if (!this.enabled) return

    const ctx = this.audioContext
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(440, ctx.currentTime) // A4

    gainNode.gain.setValueAtTime(0.2, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.1)

    // Disconnect nodes after sound finishes to prevent audio artifacts
    oscillator.onended = () => {
      gainNode.disconnect()
      oscillator.disconnect()
    }
  }

  // Toggle sound on/off
  toggle() {
    this.enabled = !this.enabled
    return this.enabled
  }
}
