# Changelog

## Review fixes (December 2026)

### Security and reliability
- Sign-in is rate limited per client **and** per account; unknown emails take as long to reject as known ones.
- Resetting a password signs that account out everywhere; expired sessions are purged on sign-in.
- Email/password length is capped; passwords are no longer trimmed when an account is created or reset.
- Without `TRUST_PROXY`, visitors used to share one `"local"` rate-limit bucket, so a few contact messages
  could block everybody. They are now bucketed by a coarse browser fingerprint. Behind a reverse proxy,
  set `TRUST_PROXY=true` (the proxy must overwrite `X-Forwarded-For`).
- Visitor identifiers are hashed with HMAC. Set `IP_HASH_SALT` to a private random value in production.
- `scripts/setup-db.ts` has its own `.env` parser (`process.loadEnvFile` needs Node 20.12+) and refuses to
  create the first administrator with the public example credentials when `SITE_URL` is `https://`
  or `NODE_ENV=production`.

### Correctness
- The article date field is read and shown in Bangladesh time (`Asia/Dhaka`) whatever the server's time zone.
  Public dates are also formatted in `Asia/Dhaka`.
- The sitemap no longer lists translations that are not published.
- CSV exports neutralise spreadsheet formulas.
- Links that open a new tab always carry `rel="noopener noreferrer"`.
- Book structured data no longer claims `InStock`.
- `stripHtml` no longer double-decodes `&amp;lt;`.

### Tooling
- GitHub Actions workflow: `npm ci`, `npm run build`, `npm run typecheck`.

## Known follow-ups (not changed here)
- `npm run lint` needs `eslint` and `eslint-config-next` in `devDependencies` (and a config file).
- Newsletter subscribers have a `token` column but no public unsubscribe page.
- Image paths accepted by the admin forms allow `..` segments; harmless for trusted editors but worth tightening.
- The rate limiter is in-process; use Redis/Upstash if you ever run more than one instance.
- PGlite and local uploads need a host with a persistent disk (not Vercel/serverless).
