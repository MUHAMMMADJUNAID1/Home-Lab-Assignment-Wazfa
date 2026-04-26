const fs = require('fs')
const path = require('path')

function readTemplate() {
  const p = path.resolve(__dirname, '../docs/pr-template.md')
  return fs.readFileSync(p, 'utf8')
}

function fill(template) {
  const replace = (k, v) => template.replace(new RegExp(`<${k}>`, 'g'), v)
  // Basic defaults; can be overridden via env vars if needed
  let body = template
  body = body
    .replace(/<BRANCH>/g, process.env.PRC_BRANCH || 'feature/time-off-microservice')
    .replace(/<CHANGES>/g, 'Implemented Time-Off Microservice skeleton: balance, time-off, sync, hcm, common, metrics; added tests, CI, mock HCM, and observability docs.')
  body = body
    .replace(/<TESTS>/g, 'Unit, integration, and end-to-end tests included; coverage thresholds enforced in CI.')
  body = body
    .replace(/<VERIFY>/g, 'Run npm ci; npm test -- --detectOpenHandles; npm run pack-submit to generate the submission zip.')
  return body
}

const tpl = readTemplate()
console.log(fill(tpl))
