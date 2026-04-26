const { exec } = require('child_process');

function run(cmd) {
  return new Promise((resolve, reject) => {
    exec(cmd, (err, stdout, stderr) => {
      if (err) { reject(err); return; }
      resolve(stdout || stderr);
    });
  });
}

async function main() {
  try {
    console.log('Running npm audit...');
    const audit = await run('npm audit --json');
    try {
      const parsed = JSON.parse(audit);
      console.log('Audit JSON parsed:');
      console.log(JSON.stringify(parsed, null, 2));
    } catch (_) {
      console.log('Audit output not JSON or could not parse. Skipping detailed audit.');
    }
  } catch (err) {
    console.error('Audit failed or not configured:', err);
  }
  console.log('Would also run license checks and secrets scan in a full Phase 41 run.');
}
main();
