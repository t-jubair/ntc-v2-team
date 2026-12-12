# Hosting (from 12 Dec 2026)

Vercel paused every project on the account (402 DEPLOYMENT_DISABLED: usage limit on the free plan). The NTC v2 demo now also runs on Cloudflare (Talha's existing account, free static hosting, no bandwidth cap):

**https://ntc-v2.me-talhajubair.workers.dev**

- Files: everything in `web/` except `web/supabase`. Security headers come from `web/_headers` (same as `vercel.json`).
- Cloudflare drops `.html` from addresses (`/admin.html` -> `/admin`); links and the service worker handle both.
- Deploy: copy `web/` to a folder, point a `wrangler.jsonc` (`"assets": {"directory": "<folder>"}`, name `ntc-v2`) at it, run `wrangler deploy`.
- Auto-deploy on every GitHub push is not set up yet: it needs Cloudflare dashboard -> Workers & Pages -> ntc-v2 -> Settings -> Builds -> connect GitHub (Talha's login).
- Supabase Auth: Site URL = this address, and it is in Redirect URLs (set 12 Dec 2026; Vercel URLs kept in the list).
