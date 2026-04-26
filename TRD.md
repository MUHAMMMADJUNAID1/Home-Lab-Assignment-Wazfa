Time-Off Microservice — Technical Requirements Document (TRD)

Overview
- ReadyOn requires a Time-Off Microservice to manage time-off requests for employees across multiple locations while keeping per-employee-per-location balances in sync with an external Human Capital Management (HCM) system, which remains the source of truth.
- Balances can change outside ReadyOn (e.g., work anniversaries, year-start resets). The system must handle dual-writes to HCM and local shadow state, and be resilient to HCM unreliability.

Scope
- Build a backend that exposes REST (or GraphQL) endpoints to manage time-off requests, balance lookups, and synchronization with HCM in real-time and batch modes.
- Provide a defensive HCM adapter with retries and timeouts, idempotency, and a reconciliation pipeline.
- Include a mock HCM server to simulate realistic HCM behavior (including silent errors) for robust testing.

Key Problems and Core Challenges
- Dual-write consistency: local shadow balance vs HCM balance must be reconciled.
- Out-of-band balance changes: HCM may update balances (anniversary/year resets) independently.
- HCM unreliability: error signals may be unreliable; the system must defensively validate input before HCM calls.
- Race conditions: concurrent time-off requests for the same employee/location require correct handling to avoid over-commitment.
- UX impact: users may see stale balances; provide strategies for visibility and eventual consistency.

Proposed Architecture (high level)
- Client -> Time-Off Service -> SQLite shadow store (balances + request log)
- HCM Adapter: real-time API wrapper with defensive calls, timeouts, retries, and idempotency keys
- Batch sync endpoint: HCM pushes full corpus to ReadyOn
- Reconciliation job: diffs local shadow balances vs HCM data and emits reconciliation events
- Data model is designed for optimistic locking, auditing, and recoverability

Data Model (high level)
- employees(id, name, ...)
- locations(id, name, ...)
- leave_balances(id, employee_id, location_id, balance, reserved, version, last_synced_at)
- time_off_requests(id, employee_id, location_id, start_date, end_date, days, status, hcm_ref_id, created_at, updated_at)
- sync_log(id, type[batch|realtime], triggered_at, result)

API Design (surface area)
- GET   /balances/:employeeId/:locationId          → { balance, reserved, version, last_synced_at, stale }
- POST  /time-off-requests                          → create (triggers HCM validation)
- GET   /time-off-requests/:id                       → status
- PATCH /time-off-requests/:id/approve               → approve request
- PATCH /time-off-requests/:id/cancel                → cancel request
- POST  /sync/batch                                  → HCM pushes full corpus
- POST  /sync/realtime                               → HCM pushes a single update
- GET   /health                                      → liveness + HCM connectivity

Alternatives Considered (brief)
- Always call HCM vs rely on local cache vs shadow balance with batch reconciliation. The chosen approach emphasizes defensive validation, offline resilience, and eventual consistency with reconciliation.

Failure Modes & Mitigations
- HCM call timeout: mark as PENDING_HCM and retry via reconciliation job
- Invalid or inconsistent HCM responses: perform local defensive validation before HCM call
- Batch sync during an active request: use transactional isolation and reconciliation flags
- HCM silent errors (config toggle in mock): ensure defensive paths are exercised by tests

Non-Functional Requirements
- Idempotent HCM calls via idempotency keys
- Observability (logs, metrics, traces)
- No raw SQL exposure; use repository/ORM pattern
- Deployable with a mock HCM server for CI or local dev

Data Migration & Rollback
- Small incremental migrations; plan for reconciliation-based rollback if divergences occur

Delivery & Evaluation
- TRD quality, test coverage rigor, realism of mock HCM, and a working skeleton repo with CI hooks
 - Observability: Introduce lightweight telemetry with a metrics endpoint and counters for reconciliation events (completed, reconciled, failed). See /metrics for a live snapshot. Add Phase 5A–5C tests to push coverage and expose metrics in CI dashboards.
 - Phase 8: Add a Metrics/Health integration test and patch CI to surface health metrics in dashboards.
 - CI Gate: GitHub Actions CI added; tests run on push/PR, with coverage as a visibility signal

- Observability
  - Introduce lightweight telemetry with a metrics endpoint and counters for reconciliation events (completed, reconciled, failed).
  - Phase 5B: add tests for metrics and integrate with CI to surface coverage and status.
- Provide a ready-to-patch repo skeleton (NestJS + SQLite) plus the TRD, mock HCM, and Jest test skeletons.
- Provide a ready-to-patch repo skeleton (NestJS + SQLite) plus the TRD, mock HCM, and Jest test skeletons.

CI & Quality Gates
- A GitHub Actions workflow has been added to automate tests and generate coverage.
- The workflow runs on push and pull requests against main/master and uses Node.js 18.x.
- Phase 7A–7B: deliver a comprehensive Observability section and a hand-off doc for interview review.
- Phase 8: final delivery artifacts include a hand-off patch and a coverage badge in the README.
- It installs dependencies with npm ci and runs npm test. If coverage is produced by the tests, it will be published as a workflow artifact named 'coverage'.
- This CI setup enforces a basic quality gate: tests must pass for PRs to be merged; coverage artifacts provide visibility into test coverage.
- In future iterations, we can extend CI with linting, type checking, and dashboards for test coverage trends.
