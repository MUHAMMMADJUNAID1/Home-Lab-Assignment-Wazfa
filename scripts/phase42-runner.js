#!/usr/bin/env node
const { exec } = require('child_process');

function run(cmd) {
  return new Promise((resolve, reject) => {
    exec(cmd, (err, stdout, stderr) => {
      if (err) { reject(err); return; }
      resolve(stdout || stderr);
    })
  });
}

async function main() {
  try {
    console.log('Running npm audit...');
    const out = await run('npm audit --json');
    console.log('Audit JSON:', out);
  } catch (err) {
    console.error('Audit failed or not configured:', err);
  }
}
main();
