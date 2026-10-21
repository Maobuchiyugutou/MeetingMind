# Security policy

## Supported versions

MeetingMind is developed on the `main` branch. Security fixes are applied there.
If you use a fork or a deployment, keep it in sync with upstream.

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

Instead, use GitHub's private vulnerability reporting:

1. Open the repository on GitHub.
2. Go to **Security → Report a vulnerability**.
3. Describe the issue, its impact, and the steps to reproduce it.

If private reporting is unavailable, contact the maintainer listed on the
repository profile. Include enough detail to reproduce the issue, but do not
include real credentials, tokens, or personal data.

## What to expect

- We aim to acknowledge reports within a few days.
- We will confirm the issue, assess severity, and agree on a disclosure timeline.
- We will credit reporters who want to be credited.

## Security model

- API keys and OAuth tokens live on the backend and are never sent to the browser.
- Microsoft tokens are stored in the local SQLite database.
- MeetingMind does not collect telemetry.
- Cloud providers receive only the text or audio required for a request.
- `.env` files and database files are ignored by Git.

## Handling secrets

If you accidentally commit a secret:

1. Revoke or rotate it immediately with the provider.
2. Remove it from the repository history.
3. Open a private report if the exposure could affect others.

Never include real API keys, access tokens, tenant IDs, or personal data in bug
reports, screenshots, or pull requests.
