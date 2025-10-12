// Seeded random number generator for reproducible level generation
// Uses Mulberry32 algorithm - fast and simple PRNG
export class SeededRandom {
  constructor(seed) {
    this.seed = seed
    this.state = seed
  }

  // Generate next random number (0 to 1)
  next() {
    let t = this.state += 0x6D2B79F5
    t = Math.imul(t ^ t >>> 15, t | 1)
    t ^= t + Math.imul(t ^ t >>> 7, t | 61)
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }

  // Random integer between min (inclusive) and max (exclusive)
  nextInt(min, max) {
    return Math.floor(this.next() * (max - min)) + min
  }

  // Random float between min and max
  nextFloat(min, max) {
    return this.next() * (max - min) + min
  }

  // Random boolean
  nextBoolean() {
    return this.next() > 0.5
  }

  // Pick random element from array
  choice(array) {
    return array[this.nextInt(0, array.length)]
  }

  // Reset to original seed
  reset() {
    this.state = this.seed
  }
}
