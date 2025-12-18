# Contentful Custom App Framework Test

A Next.js-based Contentful custom app demonstrating multiple App Framework features including external references (CER), app actions, event subscriptions, and lifecycle management.

## Features

- **Multiple App Locations**: Config Screen, Entry Sidebar, Entry Field, Entry Editor, Dialog, Page, and Home
- **External References (CER)**: Function-based resource provider for external reference fields with search, lookup, and GraphQL integration
- **App Actions**: API endpoint for executing app actions with signed request verification
- **Event Subscriptions**: Infrastructure for subscribing to Contentful events (Entry, Asset, ContentType)
- **Lifecycle Management**: Complete tooling for app definition, installation, key management, and teardown

## Prerequisites

- Node.js 18+
- npm 9+
- Contentful organization with admin access
- CMA (Content Management API) token with app management scope

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```bash
CONTENTFUL_ORG_ID=your-org-id
CONTENTFUL_SPACE_ID=your-space-id
CONTENTFUL_ENV_ID=master
CONTENTFUL_ACCESS_TOKEN=your-cma-token
CONTENTFUL_APP_DEF_ID=your-app-def-id  # Populated after first setup
CONTENTFUL_SIGNING_SECRET=your-signing-secret  # For request verification (optional)
```

### 3. Create and Install the App

```bash
npm run create-app-definition
npm run install-app
```

Or use the combined setup:

```bash
npm run setup
```

This will:
- Create the app definition in your organization
- Install it to your space/environment
- Save the `CONTENTFUL_APP_DEF_ID` to `.env`

### 4. Set Up External References

Create the resource provider and resource type:

```bash
npm run create-resource-entities
```

### 5. Start Development

```bash
npm run dev
```

Open your Contentful space → Apps → Your app should appear in configured locations.

## App Locations

This app implements components for all available Contentful app locations:

| Location | Component | File | Purpose |
|----------|-----------|------|---------|
| Config Screen | `ConfigScreen` | `components/locations/ConfigScreen.tsx` | App configuration UI |
| Entry Sidebar | `Sidebar` | `components/locations/Sidebar.tsx` | Sidebar widget on entries (includes Action & External References UI) |
| Entry Field | `Field` | `components/locations/Field.tsx` | Custom field editor |
| Entry Editor | `EntryEditor` | `components/locations/EntryEditor.tsx` | Full entry editor replacement |
| Dialog | `Dialog` | `components/locations/Dialog.tsx` | Modal dialogs |
| Page | `Page` | `components/locations/Page.tsx` | Standalone app page |
| Home | `Home` | `components/locations/Home.tsx` | Home screen widget |

## External References (CER)

The app includes a Contentful-hosted function that provides external reference capabilities.

### Function Implementation

The function (`functions/externalReferences.ts`) handles:

- **Search** (`resources.search`): Search external items by query string
- **Lookup** (`resources.lookup`): Fetch saved references by URN
- **GraphQL Mapping** (`graphql.resourcetype.mapping`): Maps resource types to GraphQL schema
- **GraphQL Query** (`graphql.query`): Resolves GraphQL queries for external data

### Setup

1. The function is declared in `contentful-app-manifest.json`:
```json
{
  "functions": [{
    "id": "externalReferences",
    "name": "External References",
    "path": "functions/externalReferences.js",
    "entryFile": "functions/externalReferences.ts"
  }]
}
```

2. Create resource provider and type:
```bash
npm run create-resource-entities
```

3. Update `Sidebar.tsx` with your field ID (currently `customExternalReference`)

### Current Implementation

The function uses mock data. Replace the `MOCK_ITEMS` array in `functions/externalReferences.ts` with your external API integration.

## API Endpoints

### `/api/actions`

Handles app action calls with signed request verification.

- **Method**: POST
- **Verification**: Uses `CONTENTFUL_SIGNING_SECRET` to verify request signatures
- **Body**: `{ userInput: string }`
- **Response**: `{ ok: true, message: string, newTitle: string }`

Example usage from Sidebar component:
```typescript
const response = await sdk.cma.appActionCall.createWithResponse(
  { appDefinitionId, appActionId, environmentId, spaceId },
  { parameters: { userInput } }
);
```

### `/api/external-items`

Simple search endpoint for external items (used by Sidebar component).

- **Method**: GET
- **Query**: `?q=search-query`
- **Response**: `{ items: Array<{ id, name, description }> }`

Currently uses mock data - replace with your external API.

## App Actions & Events

The app includes infrastructure for managing app actions and event subscriptions via declarative configs.

### App Actions

See `md files/ACTIONS.md` for detailed documentation.

- Define actions in `config/actions.config.json`
- Apply: `npm run actions:apply`
- Destroy: `npm run actions:destroy`

### Event Subscriptions

See `md files/EVENTS.md` for detailed documentation.

- Define subscriptions in `config/events.config.json`
- Apply: `npm run events:apply` (if script exists)
- Destroy: `npm run events:destroy` (if script exists)

## Available Scripts

### Development

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run test` | Run tests in watch mode |
| `npm run test:ci` | Run tests once (CI mode) |
| `npm run lint` | Run ESLint |

### App Lifecycle

| Script | Purpose |
|--------|---------|
| `npm run setup` | Full setup: create app def → install to env |
| `npm run create-app-definition` | Create app definition only |
| `npm run update-app-definition` | Update app name, URL, locations |
| `npm run install-app` | Install app to space/environment |
| `npm run delete-installation` | Remove app from space/environment |
| `npm run delete-app-definition` | Delete app definition from org |
| `npm run teardown` | Full teardown: uninstall → delete keys → delete def |

### Functions & Resources

| Script | Purpose |
|--------|---------|
| `npm run create-resource-entities` | Create resource provider and resource type for external references |

### Actions & Events

| Script | Purpose |
|--------|---------|
| `npm run actions:apply` | Apply app actions from config |
| `npm run actions:destroy` | Remove app actions |

See `md files/LIFECYCLE.md` for detailed lifecycle management documentation.

## Project Structure

```
├── components/
│   └── locations/          # App location components
│       ├── ConfigScreen.tsx
│       ├── Sidebar.tsx     # Includes Action & External References UI
│       ├── Field.tsx
│       ├── EntryEditor.tsx
│       ├── Dialog.tsx
│       ├── Page.tsx
│       └── Home.tsx
├── pages/
│   ├── _app.tsx            # Next.js app wrapper (SDKProvider)
│   ├── index.tsx           # Main entry point (routes to locations)
│   └── api/
│       ├── actions.ts      # App action handler with signature verification
│       └── external-items.ts  # External items search endpoint
├── functions/
│   └── externalReferences.ts  # CER function (search, lookup, GraphQL)
├── scripts/
│   └── create-resource-entities.ts  # Creates resource provider/type
├── __tests__/              # Jest tests for components
├── md files/               # Detailed documentation
│   ├── README.md          # Extended setup guide
│   ├── LIFECYCLE.md       # Lifecycle management
│   ├── ACTIONS.md         # App actions documentation
│   └── EVENTS.md          # Event subscriptions documentation
├── contentful-app-manifest.json  # Function declarations
├── package.json
├── next.config.js
├── tsconfig.json
└── README.md              # This file
```

## Architecture

### Routing

The app uses Next.js with location-based routing. `pages/index.tsx` detects the current Contentful location via `sdk.location.is()` and renders the appropriate component.

### SDK Integration

All components use `@contentful/react-apps-toolkit`'s `useSDK()` hook to access the Contentful SDK. The app is wrapped in `SDKProvider` in `pages/_app.tsx`.

### Styling

Uses Contentful's Forma 36 design system (`@contentful/f36-components`) for consistent UI.

## Development

### Adding a New Location Component

1. Create component in `components/locations/`
2. Add to `ComponentLocationSettings` in `pages/index.tsx`
3. Import the location constant from `@contentful/app-sdk`

### Modifying External References

1. Update `functions/externalReferences.ts` with your API integration
2. Deploy the function to Contentful
3. Update the resource type mapping in `scripts/create-resource-entities.ts` if needed

### Testing

Tests use Jest and React Testing Library. Mock SDK implementations are in `__tests__/mocks/`.

```bash
npm run test        # Watch mode
npm run test:ci     # CI mode
```

## Troubleshooting

### App not appearing in Contentful

1. Verify installation: Check Apps → Manage Apps in your space
2. Check locations: The app must be configured for the location you're viewing
3. Check frontend URL: Must be accessible from your browser (localhost for dev with tunneling)

### "Invalid signature" on backend

- Check `CONTENTFUL_SIGNING_SECRET` matches between Contentful and your backend
- Ensure request body isn't modified between signing and verification
- Check timestamp isn't stale (default TTL is 300 seconds)

### "App definition already exists"

The app was already created. Check your `.env` for `CONTENTFUL_APP_DEF_ID` - if it's set, setup scripts will skip creation.

### External References not working

1. Ensure the function is deployed to Contentful
2. Run `npm run create-resource-entities` to create resource provider/type
3. Create a reference field in your content type using the resource type ID: `{appDefId}:Item`
4. Update `FIELD_ID` in `Sidebar.tsx` to match your field ID

## Resources

- [Contentful App Framework Docs](https://www.contentful.com/developers/docs/extensibility/app-framework/)
- [App SDK Reference](https://www.contentful.com/developers/docs/extensibility/app-framework/sdk/)
- [External References (CER)](https://www.contentful.com/developers/docs/extensibility/app-framework/external-references/)
- [App Actions](https://www.contentful.com/developers/docs/extensibility/app-framework/app-actions/)
- [Event Subscriptions](https://www.contentful.com/developers/docs/extensibility/app-framework/event-subscriptions/)
- [Forma 36 Design System](https://f36.contentful.com/)
- [@contentful/node-apps-toolkit](https://github.com/contentful/node-apps-toolkit)
- [@contentful/react-apps-toolkit](https://www.contentful.com/developers/docs/extensibility/app-framework/react-apps-toolkit/)

## Additional Documentation

- `md files/README.md` - Extended setup and configuration guide
- `md files/LIFECYCLE.md` - Detailed lifecycle management and scripts
- `md files/ACTIONS.md` - App actions configuration and usage
- `md files/EVENTS.md` - Event subscriptions setup
