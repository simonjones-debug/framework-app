# App Actions

Manage App Action definitions via declarative config.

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
| `ACTIONS_TARGET_URL` | Your endpoint URL (if using `type: "endpoint"`) |

## File Structure

```
config/
└── actions.config.json

scripts/
├── actions-apply.ts
└── actions-destroy.ts
```

---

## Config Schema

`config/actions.config.json`

```json
{
  "actions": [
    {
      "id": "translateEntry",
      "name": "Translate Entry",
      "type": "endpoint",
      "url": "${ACTIONS_TARGET_URL}",
      "category": "Custom",
      "parameters": [],
      "parametersSchema": {},
      "resultSchema": {}
    }
  ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Unique identifier (optional, auto-generated) |
| `name` | `string` | Display name in UI |
| `type` | `"endpoint"` \| `"function-invocation"` | Where action executes |
| `url` | `string` | HTTPS endpoint (if type is `endpoint`) |
| `functionId` | `string` | Function ID (if type is `function-invocation`) — transformed to Link internally |
| `category` | `string` | `Entries.v1.0`, `Notification.v1.0`, or `Custom` |
| `parameters` | `array` | Parameter definitions (required for `Custom` category) |
| `parametersSchema` | `JSONSchema4` | Input validation schema |
| `resultSchema` | `JSONSchema4` | Output validation schema |

### Categories

| Category | Purpose | UI Location |
|----------|---------|-------------|
| `Entries.v1.0` | Operates on entry IDs | Entry List (bulk) |
| `Notification.v1.0` | Sends notifications | — |
| `Custom` | Custom action | — |

---

## Scripts

### `actions-apply.ts`

1. Read `config/actions.config.json`
2. Resolve `${ENV_VAR}` placeholders
3. For each action in config:
   - If exists → delete existing
   - Create new
4. Call `org.createAppAction(appDefId, payload)` (no update API — delete+recreate)

### `actions-destroy.ts`

1. Read `config/actions.config.json`
2. For each action in config:
   - Call `org.getAppAction(appDefId, actionId)`
   - Call `appAction.delete()`

---

## CMA Reference

- [App Actions API](https://www.contentful.com/developers/docs/references/content-management-api/#/reference/app-actions)
- [App Action Categories](https://www.contentful.com/developers/docs/extensibility/app-framework/app-actions/)
- [contentful-management SDK](https://github.com/contentful/contentful-management.js)

---

## package.json

```json
{
  "scripts": {
    "actions:apply": "ts-node scripts/actions-apply.ts",
    "actions:destroy": "ts-node scripts/actions-destroy.ts"
  }
}
```

