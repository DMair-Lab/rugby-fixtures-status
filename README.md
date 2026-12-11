# Rugby Fixtures public status

Separate public status page, version 1.0.0. Reuses the existing Rugby Fixtures public projection and outage guidance. Main application data and source are not included.

Only docs/ is published by GitHub Pages. It contains five page/data assets plus .nojekyll. No analytics, third-party scripts, cookies, browser storage or live application API calls. GitHub itself handles hosting/request metadata.

## Current state

Monitoring is paused. All services intentionally display **Status not confirmed**. No background workflow, scheduled job, Brevo sending or credentials are configured in this repository. This is a safe public outage-information page, not a claim that automatic status collection is connected.

## Build and checks

Use Node 24. No packages are installed. Run npm test and npm run build. The build optionally reads ignored private/status-input.json and writes only the explicit public projection. Missing input yields unknown; paused, stale or invalid states cannot establish availability. Browser reads are same-origin and use relative paths for project Pages hosting.

Before publishing, review git diff and git ls-files. Never add private/, .env files, raw provider responses, monitor IDs/URLs, mailbox addresses, tokens or application data. Do not copy the main repository into this one.

## Remaining activation gates

Read-only provider collection with genuine check timestamps; private database contribution to Website; recent email receipt; missing/stale/provider-error and missed-publisher tests; provider/account/retention review; and owner activation approval. A public badge saying up is insufficient: it can report up for paused checks. Scheduling is deliberately absent until these pass.

The client turns readings older than 15 minutes grey. Incident advice uses fixed reviewed wording. No false check time is generated when publishing or loading a page.

Hosting: GitHub Pages, public repository, default github.io address. No custom DNS, paid plan, scheduled collector or third-party credential integration is enabled. GitHub Pages uses its standard publishing build when the branch changes. GitHub Pages limits and privacy still apply.
