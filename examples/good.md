# Enum values

Enum fields use lowercase snake_case string enum values. Exact spelling matters: enum values are case-sensitive and must be sent in canonical lowercase.

## Payment status enum

| Value | Meaning | Terminal | Notes |
|---|---|---|---|
| `pending` | Payment was created but not completed. | no | Default when omitted during create. |
| `requires_action` | Customer action is required. | no | Client should redirect or collect confirmation. |
| `succeeded` | Payment completed successfully. | yes | No further transitions. |
| `failed` | Payment failed permanently. | yes | Contains failure reason. |
| `canceled` | Payment was canceled before completion. | yes | Use `canceled`, not `cancelled`. |
| `unknown` | Client fallback for future values. | no | SDKs may expose unknown/unrecognized value wrappers. |

## Defaults and transitions

If `status` is omitted, the server chooses `pending`. Allowed state transitions are `pending -> requires_action`, `pending -> succeeded`, `pending -> failed`, and `requires_action -> succeeded|failed|canceled`. Terminal states are `succeeded`, `failed`, and `canceled`.

## Unknown and future values

Clients must handle unknown future enum values. Generated SDKs should not crash on unrecognized enum strings. Use a default branch and preserve the raw string for logging. Adding a new enum value is backward compatible only for clients that follow this rule.

## Deprecated values

The legacy enum value `cancelled` is deprecated and replaced by `canceled`. It will sunset on 2027-01-01. During migration, the API accepts `cancelled` on writes but returns canonical `canceled` in responses.

## OpenAPI and SDK generation

OpenAPI and JSON Schema definitions list every current enum value. TypeScript generated clients expose `PaymentStatus` as a string enum plus an unknown fallback type.

```json
{
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": ["pending", "requires_action", "succeeded", "failed", "canceled", "unknown"]
    }
  }
}
```

## Examples

```bash
curl -X PATCH 'https://api.example.com/v1/payments/pay_123' \
  -H 'Content-Type: application/json' \
  --data '{"status":"canceled"}'
```

Filtering supports single values and arrays: `?status=succeeded` or `?status[]=pending&status[]=requires_action`. Sorting by status is lexicographic unless a lifecycle order is explicitly requested.

## Validation errors

```json
{
  "error": {
    "code": "invalid_enum",
    "message": "status must be one of the allowed values",
    "details": [
      { "field": "status", "reason": "unsupported value", "allowed": ["pending", "requires_action", "succeeded", "failed", "canceled"] },
      { "field": "status", "reason": "wrong case; use lowercase snake_case" },
      { "field": "status", "reason": "deprecated value; use canceled" }
    ]
  }
}
```

Invalid enum values return `422`.

## Compatibility

Adding a new enum value can break exhaustive switches in SDKs. Renaming or removing enum values is a breaking change and requires migration, deprecation notice, and versioned docs.
