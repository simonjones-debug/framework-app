# Contentful Custom App

A Next.js-based Contentful app with full lifecycle management.

---

## Prerequisites

- Node.js 18+
- npm 9+
- Contentful organization with admin access
- CMA (Content Management API) token

---

## Quick Start

### 1. Clone and Install

```bash
git clone <repo-url>
cd <project>
npm install
```

### 2. Configure Environment

```bash
cp env.example .env
```

Edit `.env` with your Contentful credentials:

| Variable | Required | Description |
|----------|----------|-------------|
| `CONTENTFUL_ORG_ID` | Yes | Organization ID (Settings → Organization settings) |
| `CONTENTFUL_SPACE_ID` | Yes | Space ID (Settings → General settings) |
| `CONTENTFUL_ENV_ID` | Yes | Environment ID (usually `master`) |
| `CONTENTFUL_ACCESS_TOKEN` | Yes | CMA token with app management scope |
| `APP_ID` | After setup | Populated after first `npm run setup` |
| `SIGNING_SECRET` | Backend only | For request verification |

### 3. Create and Install the App

```bash
npm run setup
```

This will:
- Create the app definition in your organization
- Install it to your space/environment
- Save the `APP_ID` to `.env`

### 4. Start Development

```bash
npm run dev
```

Open your Contentful space → Apps → Your app should appear in configured locations.

---

## App Locations

This app is configured for the following locations:

| Location | File | Purpose |
|----------|------|---------|
| Config Screen | `components/locations/ConfigScreen.tsx` | App configuration UI |
| Entry Sidebar | `components/locations/Sidebar.tsx` | Sidebar widget on entries |
| Entry Field | `components/locations/Field.tsx` | Custom field editor |
| Entry Editor | `components/locations/EntryEditor.tsx` | Full entry editor replacement |
| Dialog | `components/locations/Dialog.tsx` | Modal dialogs |
| Page | `components/locations/Page.tsx` | Standalone app page |
| Home | `components/locations/Home.tsx` | Home screen widget |

Edit these files to customize your app's behavior at each location.

---

## Lifecycle Management

### Setup a New Environment

For each environment (master, staging, production), run setup with the appropriate env file:

```bash
# Master (default)
npm run setup

# Other environments
npx dotenv -e .env.staging -- npm run setup
npx dotenv -e .env.production -- npm run setup
```

> **Note:** App Definition is created once per organization. Installation is per space/environment.

### Update the App Definition

After changing app name, locations, or frontend URL:

```bash
npm run update-app-definition
```

### Remove from an Environment

```bash
npm run delete-installation
```

### Full Teardown

Remove everything (installation, keys, app definition):

```bash
npm run teardown
```

> **Warning:** This deletes the app definition from your org. All installations across all spaces will stop working.

---

## Backend Authentication

If your app has a backend that calls the Contentful API:

### Generate App Keys

```bash
npm run create-app-key
```

Keys are saved to `keys/` directory. Use the private key to sign JWT tokens for API access.

### Rotate Keys

```bash
npm run rotate-key
```

This creates a new key. Update your backend with the new key, then delete the old one.

### Delete All Keys

```bash
npm run delete-keys

# Or delete a specific key
npm run delete-keys -- --key-id=abc123
```

---

## Request Verification

If your backend receives requests from the app frontend, verify they're authentic using signing secrets.

### Initial Setup

```bash
npm run create-signing-secret
```

This generates a secret and saves it to `SIGNING_SECRET` in `.env`. Add this to your backend's environment.

### Verify Requests (Backend Code)

```typescript
import { verifyRequest } from '@contentful/node-apps-toolkit';

const isValid = verifyRequest(
  process.env.SIGNING_SECRET,
  {
    method: req.method,
    path: req.path,
    headers: req.headers,
    body: req.body,
  },
  300 // TTL in seconds
);

if (!isValid) {
  return res.status(403).json({ error: 'Invalid signature' });
}
```

### Sign Requests (Frontend Code)

```typescript
const signedHeaders = await sdk.cma.appSignedRequest.create(
  { appDefinitionId: sdk.ids.app },
  {
    method: 'POST',
    path: '/api/my-endpoint',
    body: JSON.stringify(payload),
  }
);

await fetch('https://my-backend.com/api/my-endpoint', {
  method: 'POST',
  headers: signedHeaders,
  body: JSON.stringify(payload),
});
```

### Rotate Signing Secret

See the rotation runbook — this requires coordination between Contentful and your backend:

1. Generate new secret: `npm run create-signing-secret -- --output=SIGNING_SECRET_NEW`
2. Deploy backend accepting both secrets
3. Push to Contentful: `npm run update-signing-secret`
4. Verify new secret works
5. Deploy backend with only new secret

---

## Multi-Environment Workflow

### Recommended Setup

Create separate env files for each target:

```
.env.master      # Development
.env.staging     # Staging
.env.production  # Production
```

### Deploy to Each Environment

```bash
# Install to staging
npx dotenv -e .env.staging -- npm run install-app

# Install to production
npx dotenv -e .env.production -- npm run install-app
```

### Environment-Specific Configuration

Each environment can have different:
- `CONTENTFUL_SPACE_ID` / `CONTENTFUL_ENV_ID`
- `SIGNING_SECRET` (recommended for isolation)
- Backend URLs

The `APP_ID` should be the **same** across all environments (one app definition per org).

---

## Available Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Build for production |
| `npm run test` | Run tests in watch mode |
| `npm run test:ci` | Run tests once (CI) |
| `npm run setup` | Create app definition + install to environment |
| `npm run teardown` | Uninstall + delete keys + delete app definition |
| `npm run create-app-definition` | Create app definition only |
| `npm run update-app-definition` | Update app name, URL, locations |
| `npm run install-app` | Install app to space/environment |
| `npm run delete-installation` | Remove app from space/environment |
| `npm run delete-app-definition` | Delete app definition from org |
| `npm run create-app-key` | Generate keypair for backend auth |
| `npm run rotate-key` | Create new key (manual delete of old) |
| `npm run delete-keys` | Delete all keys |
| `npm run create-signing-secret` | Generate signing secret |
| `npm run update-signing-secret` | Push new signing secret to Contentful |

---

## Troubleshooting

### "App definition already exists"

The app was already created. Check your `.env` for `APP_ID` — if it's set, the setup will skip creation.

### "Installation not found"

The app isn't installed to this space/environment. Run `npm run install-app`.

### "Invalid signature" on backend

- Check `SIGNING_SECRET` matches between Contentful and your backend
- Ensure request body isn't modified between signing and verification
- Check timestamp isn't stale (default TTL is 300 seconds)

### App not appearing in Contentful

1. Verify installation: Check Apps → Manage Apps in your space
2. Check locations: The app must be configured for the location you're viewing
3. Check frontend URL: Must be accessible from your browser (localhost for dev)

### "Unauthorized" when running scripts

Your CMA token needs these scopes:
- `content_management_manage`
- App management permissions for your org

---

## Project Structure

```
├── components/
│   └── locations/       # App location components
├── pages/
│   ├── _app.tsx         # Next.js app wrapper
│   └── index.tsx        # Main entry point (routes to locations)
├── __tests__/           # Jest tests
├── keys/                # Generated app keys (gitignored)
├── .env                 # Environment config (gitignored)
├── AGENTS.md            # Lifecycle tooling spec
└── README.md            # This file
```

---

## Resources

- [Contentful App Framework Docs](https://www.contentful.com/developers/docs/extensibility/app-framework/)
- [App SDK Reference](https://www.contentful.com/developers/docs/extensibility/app-framework/sdk/)
- [@contentful/node-apps-toolkit](https://github.com/contentful/node-apps-toolkit)
