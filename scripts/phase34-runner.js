const fetch = require('node-fetch')

async function main() {
  try {
    const health = await fetch('http://localhost:3000/health');
    console.log('Health:', await health.json())

    const metrics = await fetch('http://localhost:3000/metrics');
    try { console.log('Metrics:', await metrics.json()) } catch { console.log('Metrics endpoint not JSON or not ready') }

    const payload = {
      employeeId: 'interview',
      locationId: 'loc1',
      startDate: '2026-05-01',
      endDate: '2026-05-01',
      days: 1
    }
    const create = await fetch('http://localhost:3000/time-off-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    const created = await create.json();
    console.log('Created', created)
    if (created?.id) {
      const status = await fetch(`http://localhost:3000/time-off-requests/${created.id}`)
      console.log('Status', await status.json())
    }

    // Simulate HCM event (anniversary)
    const hcm = await fetch('http://localhost:3001/hcm/simulate/anniversary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employee_id: 'interview', location_id: 'loc1', days: 1 })
    })
    console.log('HCM Anniversary Response', await hcm.text())
  } catch (err) {
    console.error('Phase 34 runner error:', err)
  }
}
main()
