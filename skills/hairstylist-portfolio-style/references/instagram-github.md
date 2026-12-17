# Instagram auto-sync, GitHub and hosting

Contents: how it works · files in the repository · setup steps for the person · token refresh · troubleshooting

## How it works

A website can't safely hold an Instagram token, and a preview in a chat can't run on a schedule. So GitHub does the work:

1. Every 6 hours, a GitHub Action runs `scripts/instagram-sync.mjs`.
2. The script asks Instagram for the 12 newest posts, downloads each image into `public/instagram/` (Instagram's own image links expire after a while, so the site must use copies), and rewrites `public/data/instagram.json`.
3. If anything changed, the Action commits it. The host (Vercel or Netlify) sees the new commit and redeploys the site with the new posts.
4. Once a week, a second job refreshes the Instagram token (tokens last 60 days) and saves the new one back into the repository's secrets.

Only posts get synced. They show as normal rectangular photos; the cut-out looks with particles are prepared by hand and live in `public/looks/` with `public/data/looks.json`.

## Files in the repository

Copy these from this skill's `assets/` folder:

| From | To |
|---|---|
| `assets/instagram-sync.mjs` | `scripts/instagram-sync.mjs` |
| `assets/instagram-sync.yml` | `.github/workflows/instagram-sync.yml` |

The site reads `/data/instagram.json` at runtime, shaped like `[{ id, caption, mediaType, imageUrl, permalink, timestamp }]`, where `imageUrl` is a local path such as `/instagram/1789.jpg`. Ship a placeholder file with 12 entries so the grid works before the first sync.

Host on **Vercel or Netlify**, connected to the repository. They redeploy on every commit, including the Action's. (GitHub Pages deploy workflows are not started by commits that another workflow makes with the built-in token, so new posts would not appear without extra setup.)

## Setup steps for the person (plain words)

Walk them through these one at a time, and wait for each to be done:

1. **Instagram account type.** In the Instagram app: Settings → Account type and tools → switch to a Professional account (Creator or Business). It's free. The API only works for these accounts.
2. **Create a Meta app.** At developers.facebook.com, create an app, add the "Instagram" product, choose "API setup with Instagram login", and add his Instagram account as a tester or connect it there. Generate an access token for the account with the `instagram_business_basic` permission. Meta's screens change often; if theirs looks different, read what's on the screen with them rather than insisting on these exact labels.
3. **Make it long-lived.** Meta's token screen usually gives a long-lived token (60 days) directly. If it gives a short-lived one, exchange it using Meta's instructions on that page.
4. **Add the token to GitHub.** In the repository: Settings → Secrets and variables → Actions → New repository secret. Name `IG_ACCESS_TOKEN`, value the token. Never paste the token into chat, code or any file.
5. **Let the Action save refreshed tokens.** Create a fine-grained personal access token on GitHub (Settings → Developer settings → Fine-grained tokens) for this repository only, with permission "Secrets: Read and write". Save it as a second repository secret named `SECRETS_PAT`.
6. **Run it once.** Repository → Actions → "Instagram sync" → Run workflow (leave "Also refresh the Instagram token" unticked the first day: a token has to be 24 hours old before it can be refreshed). When it finishes, `public/data/instagram.json` should list his latest posts and the site should redeploy.

## Token refresh

Instagram long-lived tokens last 60 days and can be refreshed once they are at least 24 hours old, as long as they haven't expired. The weekly job calls `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=…`, masks the new token in the logs, and saves it with `gh secret set IG_ACCESS_TOKEN`. If the job is ever off for more than 60 days, the token expires and step 2–4 have to be done again.

## Troubleshooting

- **The sync fails with an auth error (code 190):** the token expired or was revoked. Make a new one (steps 2–4).
- **The refresh job fails on `gh secret set`:** `SECRETS_PAT` is missing, expired or lacks "Secrets: Read and write" on this repository.
- **The Action commits but the site doesn't change:** the host isn't connected to the repository, or the site caches `instagram.json`. Fetch it with `cache: 'no-store'` or a version query string.
- **Videos show black:** the script uses `thumbnail_url` for videos; check the field is in the request.
