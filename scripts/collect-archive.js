// Lightweight archive collector for Phase 28
// Creates a tarball of the repo for archival purposes
const fs = require('fs');
const path = require('path');
const tar = require('tar');

async function main() {
  const output = path.resolve(process.cwd(), 'archive-phase28.tar.gz');
  await tar.c({ gzip: true, file: output, cwd: process.cwd() }, [ '.' , '!node_modules/**', '!coverage/**' ]);
  console.log('Archive created at', output);
}
main().catch(err => { console.error(err); process.exit(1); });
