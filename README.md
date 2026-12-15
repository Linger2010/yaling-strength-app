# Yaling Strength App

Public read-only mobile training viewer. Anyone with the production URL can view the displayed workout plans, history, progress, and personal recovery/health notes. The training and app repositories remain private; no GitHub login is required for viewers. The server-side read-only GitHub token must never be exposed to the browser. Public URLs can be forwarded or discovered; noindex is not access control.

## Deploy
Import the app repository into Vercel with framework Other, no build command, output directory public. Configure GITHUB_DATA_TOKEN as a server-only production environment variable using a fine-grained token restricted to read-only Contents of yaling-strength-training. Redeploy and verify the production page and GET /api/data work without cookies. OAuth variables are not required for the public viewer; legacy OAuth endpoints are unused. Do not enable client exposure of secrets. If Vercel deployment protection is enabled, the project owner must adjust it separately.

## Updates
App polls while Workout visible every 15 seconds, refreshes on focus, and checks the training repository branch SHA first. Reads the same commit for all data files. Data-only commits do not trigger builds. If data unavailable, the screen marks the last loaded snapshot as stale. Historical ranges remain literal; no guessed numeric progress chart. App code changes trigger Vercel deployment when integration is enabled. Temporary workout checkboxes are local to the current page session and do not edit records.

## Development
Node 22+, npm test for model/auth unit tests, Vercel CLI for local integration. Public data endpoint is GET-only and exposes only the configured training files, not credentials or arbitrary repository paths. No public editing endpoint is provided.
