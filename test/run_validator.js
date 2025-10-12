// Test runner for level validation
// Run with: node test/run_validator.js [seed]

import { LevelValidator } from './level_validator.js'

// Get seed from command line or use problematic seed 501959
const seed = process.argv[2] ? parseInt(process.argv[2]) : 501959

console.log('\n' + '='.repeat(70))
console.log('RUNNING LEVEL VALIDATION TEST')
console.log('='.repeat(70))

const validator = new LevelValidator(seed)
const results = validator.printReport()

// Exit with error code if validation failed
process.exit(results.passed ? 0 : 1)
