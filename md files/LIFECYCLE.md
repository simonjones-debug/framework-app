# Contentful Custom App - Lifecycle


## Quick Start

```bash
# 1. Copy env template and fill in values
cp env.example .env

# 2. Install dependencies
npm install

# 3. Run setup (creates app definition + installs to space/env)
npm run setup

# 4. Start dev server
npm run dev
```

## Teardown

```bash
npm run teardown
```

This removes the installation, deletes all keys, deletes the app definition, and cleans up local files.

---

## Available Scripts

| Script | Purpose |
|--------|---------|
| `npm run setup` | Full setup: create app def → install to env |
| `npm run teardown` | Full teardown: uninstall → delete keys → delete def |
| `npm run create-app-definition` | Create app definition only |
| `npm run update-app-definition` | Update app name, URL, locations |
| `npm run install-app` | Install app to space/environment |
| `npm run delete-installation` | Remove app from space/environment |
| `npm run delete-app-definition` | Delete app definition from org |
| `npm run create-app-key` | Generate keypair for backend auth |
| `npm run rotate-key` | Create new key (manual delete of old) |
| `npm run delete-keys` | Delete all keys (or `--key-id=X` for specific) |
| `npm run create-signing-secret` | Generate signing secret, save to `.env` |
| `npm run update-signing-secret` | Push new signing secret to Contentful |

---

## Core

| Step | Purpose | Behavior |
|------|---------|----------|
| Create App Definition | Register app with org | Create only, check for existing first |
| Update App Definition | Change name, locations, frontend URL | Update existing |
| Install App | Add app to space/environment | Upsert — idempotent |
| Delete Installation | Remove from space/environment | Delete |
| Delete App Definition | Remove from org | Delete |

## Optional (Backend / Events)

| Step | Purpose | Behavior |
|------|---------|----------|
| Create App Key | Generate keypair for auth | Create only, check if exists |
| Rotate Key | Replace old key with new | Create new, delete old |
| Delete Keys | Remove local and remote keys | Delete |
| Create Signing Secret | Generate secret for request verification | Create, save to `.env` |
| Update Signing Secret | Replace secret on Contentful | Update (overwrites) |

---

## Signing Secret Rotation (Runbook)

Unlike app keys, signing secrets require coordinated rotation between Contentful and your backend:

```bash
# 1. Generate new secret locally (saves to SIGNING_SECRET_NEW in .env)
npm run create-signing-secret -- --output=SIGNING_SECRET_NEW

# 2. Deploy backend with dual-secret support
#    Backend must accept requests signed with either secret

# 3. Push new secret to Contentful
npm run update-signing-secret

# 4. Verify new secret is active (check logs, test a request)

# 5. Deploy backend with only new secret
#    Move SIGNING_SECRET_NEW → SIGNING_SECRET, remove old value
```

### Backend Dual-Secret Pattern

```typescript
import { verifyRequest } from '@contentful/node-apps-toolkit';

const secrets = [
  process.env.SIGNING_SECRET,
  process.env.SIGNING_SECRET_NEW, // only present during rotation
].filter(Boolean);

const isValid = secrets.some(secret => 
  verifyRequest(secret, { method, path, headers, body })
);
```

## Notes

- **Multi-environment**: App Definition is org-level (created once). Install App is per space/environment — run for each target (master, staging, dev, etc.)
  - Use separate env files: `.env.master`, `.env.staging`, `.env.production`
  - Run setup per env: `npx dotenv -e .env.staging -- npm run setup`

- **Gitignore**: Always ignore `.env*` and `keys/`

- **App ID persistence**: Save APP_ID after first run and reuse — don't recreate the app definition each time

- **Key rotation**: Rotate keys periodically for security — create new key, update server, then delete old key

- **Teardown order**: Delete installation first, then app definition (installation depends on definition)

- **Signing secrets**: Add to `.env`:
  ```bash
  SIGNING_SECRET=xxx
  SIGNING_SECRET_NEW=  # Only during rotation
  ```

- **Event subscriptions**: See [EVENTS.md](./EVENTS.md)
