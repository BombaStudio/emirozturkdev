# emirozturkdev

Personal portfolio of Emir Öztürk. Built with **Nuxt 4**, **Vue 3**, **TypeScript**, **Tailwind CSS**, **@nuxt/content v3**, and self-hosted **Nuxt Studio** (`nuxt-studio`).

## Development Commands

```bash
pnpm install
pnpm dev
pnpm typecheck
pnpm build
pnpm preview
```

## Content Management (Nuxt Content v3 + Self-Hosted Nuxt Studio)

All content lives under `content/` with Zod-validated schemas defined in `content.config.ts`:

- `content/profile.yml` — Profile, bio, tech stack, and social links
- `content/experience/*.yml` — Work experience entries
- `content/academic/*.md` — Academic publication (*Applied Nano*, MDPI)
- `content/education/*.yml` — Education history
- `content/certificates/*.yml` — Certificates, awards, and camps
- `content/projects/*.md` — Chronological project catalog

During local development, Nuxt Studio can be opened via `/_studio` or `Cmd + .`.

## Production GitHub OAuth Setup (3 Steps)

1. **Create a GitHub OAuth App:** Go to GitHub → *Settings* → *Developer settings* → *OAuth Apps* → *New OAuth App* and set the Authorization callback URL to:
   ```
   https://emirozturkdev.vercel.app/__nuxt_studio/auth/github
   ```
2. **Add Vercel environment variables:** Configure the following variables in your Vercel project settings (see `.env.example`):
   - `STUDIO_GITHUB_CLIENT_ID`
   - `STUDIO_GITHUB_CLIENT_SECRET`
   - `STUDIO_GITHUB_MODERATORS`
3. **Redeploy:** Trigger a new deployment and sign in with GitHub at `/_studio`.

## Tests

```bash
pnpm test:filter
pnpm test:e2e
```
