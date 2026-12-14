# Yaling Strength App

Private mobile-first read-only training viewer. Live data from the separate private training repository; no personal training data embedded in the app bundle. Static frontend and Vercel serverless functions (Node.js). Only GitHub account ID 59341597 may sign in.

## Deploy
1. Import Linger2010/yaling-strength-app into Vercel, framework Other, no build command, output directory public. Note the production HTTPS domain.
2. In GitHub Settings > Developer settings > OAuth Apps, create an OAuth App. Homepage URL = production domain; authorization callback URL = production domain + /api/callback. Generate client secret.
3. In GitHub Settings > Developer settings > Personal access tokens > Fine-grained tokens, create a token limited to yaling-strength-training, repository Contents: Read-only (Metadata read-only automatic). Choose expiration and rotate before expiry.
4. Vercel project Settings > Environment Variables (Production): GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GITHUB_DATA_TOKEN, SESSION_SECRET (random >=32 characters, e.g. openssl rand -hex 32), APP_ORIGIN (exact HTTPS production origin, no trailing slash). Do not commit credentials or paste them into chat. Do not enable public client exposure.
5. Redeploy after configuring environment variables. Visit production URL, sign in, check history and progress. Verify signed-out /api/data returns 401 and a different GitHub user is denied. Test refresh after a training data commit. Never disable auth to troubleshoot.
6. On iOS Safari use Share > Add to Home Screen; Android Chrome use menu > Add to Home screen. Online connection required; no offline data cache. Temporary workout checkboxes are in memory and reset on page reload or plan change.

## Updates
App polls while Workout visible every 15 seconds, refreshes on focus, and checks the training repository branch SHA first. Reads the same commit for all data files. Data-only commits do not trigger app builds. If data unavailable, the screen marks the last loaded snapshot as stale. Historical ranges remain literal; no guessed numeric progress chart. App code changes trigger Vercel deployment when integration is enabled.

## Development
Node 22+, npm test for model/auth unit tests, Vercel CLI for local integration. Production OAuth requires the configured HTTPS callback. This initial version uses native browser DOM and CSS to avoid framework dependencies. It does not write training records, store persistent checkboxes, or expose a public data endpoint. Server configuration and production login must be tested after deployment.
