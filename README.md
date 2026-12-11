# Rugby Fixtures public status

Separate public status page, version 1.0.2. Reuses the existing public projection and outage guidance. No main application data/source is included.

Only docs/ is published. No analytics, remote scripts, cookies, browser storage or application API calls. GitHub handles hosting/request metadata.

## Current state

Monitoring is paused. The workflow is manual-only: no schedule, email sending or monitor activation. Two restricted read-only provider keys and source identifiers are encrypted GitHub Actions secrets, never public code. The workflow runs only from main, uses pinned official actions, reads four fixed provider endpoints, and uploads only docs/. Raw responses are neither logged nor saved. Public repository collaborators can change workflows; only trusted maintainers should receive write access.

## Build and checks

Use Node 22 or later. No package installation is needed. npm test covers projections, stale data, paused checks, failures and credential separation. npm run build uses optional ignored private/status-input.json; node scripts/collect.mjs reads provider secrets from the environment. Missing/failed readings become unknown. Sources older than 15 minutes become unknown; email availability requires an unpaused receipt check and actual ping within 25 hours. Receipt checkedAt means provider verification time, not email arrival time.

STATUS_SOURCE_CONFIG contains numeric website/database/calendars monitor identifiers and receiptSlug. BETTERSTACK_READ_TOKEN is a team-limited read-only Incidents token. HEALTHCHECKS_READ_TOKEN is a project-limited read-only key. Never add raw responses, provider URLs/IDs, mailbox addresses, credentials or application data to this repository. There are no third-party npm dependencies.

## Activation gates

Live read-only acceptance passed on 11 December 2026: all four source checks were paused and the public page remained unknown. Provider account/contract review and owner activation approval remain required. A provider badge saying up is insufficient: paused checks must stay unknown. No ongoing polling schedule is enabled. If publishing stops, the client turns readings older than 15 minutes grey. Incident advice accepts fixed reviewed wording only. Automatic collection does not create incident narratives.

Hosting is free public GitHub Pages at its default github.io address, with no custom DNS or paid runner. Manual runs use four provider API reads, no Brevo emails and no direct database/fixture traffic. Any later schedule must be separately budgeted and approved. A status-site publisher failure cannot itself deliver an alert; the independent provider alerts remain the fallback after activation.
