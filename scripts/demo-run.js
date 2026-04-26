const fetch = require('node-fetch');

async function main() {
  try {
    // Check health
    const healthRes = await fetch('http://localhost:3000/health');
    const health = await healthRes.json();
    console.log('Health:', health);

    // Check metrics header if available
    const metricsRes = await fetch('http://localhost:3000/metrics');
    try {
      const metrics = await metricsRes.json();
      console.log('Metrics snapshot:', metrics);
    } catch (e) {
      console.log('Metrics endpoint responded (non-JSON or not ready). Status:', metricsRes.status);
    }

    // Create a minimal time-off request to exercise the flow
    const payload = {
      employeeId: 'demo',
      locationId: 'loc',
      startDate: '2026-05-01',
      endDate: '2026-05-01',
      days: 1,
    };
    const createRes = await fetch('http://localhost:3000/time-off-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const created = await createRes.json();
    console.log('Created time-off request:', created);

    if (created?.id) {
      const statusRes = await fetch(`http://localhost:3000/time-off-requests/${created.id}`);
      console.log('Status:', await statusRes.text());
    }
  } catch (err) {
    console.error('Demo run error:', err);
  }
}

main();
