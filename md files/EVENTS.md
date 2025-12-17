# Event Subscriptions

Manage App Event subscriptions via declarative config.

## Dependencies

```
contentful-management
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `CONTENTFUL_MANAGEMENT_TOKEN` | CMA access token |
| `CONTENTFUL_ORG_ID` | Organization ID |
| `CONTENTFUL_APP_DEF_ID` | App Definition ID |
| `EVENTS_TARGET_URL` | Your endpoint URL (if using `target.type: "url"`) |

## File Structure

```
config/
└── events.config.json

scripts/
├── events-apply.ts
└── events-destroy.ts
```

---

## Config Schema

`config/events.config.json`

```json
{
  "subscription": {
    "target": {
      "type": "url",
      "url": "${EVENTS_TARGET_URL}"
    },
    "topics": [],
    "functions": {
      "filter": null,
      "transformation": null
    }
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `target.type` | `"url"` \| `"function"` | External URL or Contentful-hosted function |
| `target.url` | `string` | HTTPS endpoint (supports `${ENV_VAR}` interpolation) |
| `target.functionId` | `string` | Function ID (if type is `"function"`) |
| `topics` | `string[]` | Events to subscribe to |
| `functions.filter` | `string` \| `null` | Function ID for filtering |
| `functions.transformation` | `string` \| `null` | Function ID for transformation |

### Topics

```
Entry.create, Entry.save, Entry.auto_save, Entry.publish,
Entry.unpublish, Entry.archive, Entry.unarchive, Entry.delete

Asset.create, Asset.save, Asset.auto_save, Asset.publish,
Asset.unpublish, Asset.archive, Asset.unarchive, Asset.delete

ContentType.create, ContentType.save, ContentType.publish,
ContentType.unpublish, ContentType.delete
```

---

## Scripts

### `events-apply.ts`

1. Read `config/events.config.json`
2. Resolve `${ENV_VAR}` placeholders
3. Build payload:
   - `topics` from config
   - `targetUrl` (if type is `url`) or `handler` link (if type is `function`)
   - `filter` link (if specified)
   - `transformation` link (if specified)
4. Call `appDefinition.upsertAppEventSubscription(payload)`

### `events-destroy.ts`

1. Call `appDefinition.deleteAppEventSubscription()`

---

## CMA SDK Methods

```typescript
// Get app definition
const org = await client.getOrganization(orgId);
const appDef = await org.getAppDefinition(appDefId);

// Upsert subscription
await appDef.upsertAppEventSubscription({
  topics: string[],
  targetUrl?: string,
  handler?: { sys: { id: string, linkType: 'Function' } },
  filter?: { sys: { id: string, linkType: 'Function' } },
  transformation?: { sys: { id: string, linkType: 'Function' } },
});

// Delete subscription
await appDef.deleteAppEventSubscription();
```

---

## package.json

```json
{
  "scripts": {
    "events:apply": "ts-node scripts/events-apply.ts",
    "events:destroy": "ts-node scripts/events-destroy.ts"
  }
}
```
