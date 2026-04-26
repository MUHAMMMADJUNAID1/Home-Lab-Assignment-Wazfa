// Phase 9: Packaging script to produce a submission zip for interview review
// Usage: node scripts/pack-submit.js
const fs = require('fs')
const path = require('path')
const archiver = require('archiver')

const output = fs.createWriteStream(path.resolve(process.cwd(), 'submission.zip'))
const archive = archiver('zip', { zlib: { level: 9 } })

output.on('close', () => {
  console.log(`submission.zip created: ${archive.pointer()} total bytes`)
})
archive.on('error', (err) => {
  throw err
})

// Exclude artifacts and sensitive/meta files
const excludes = [
  'node_modules/**',
  'coverage/**',
  'dist/**',
  '.git/**',
  '.env',
  'submission.zip'
]

archive.glob('**/*', { ignore: excludes, dot: true })
archive.pipe(output)
archive.finalize()
