# api-enum-value-doctor

A tiny zero-dependency CLI that grades API documentation for enum values. It helps teams make allowed values, meanings, case sensitivity, defaults, unknown future values, SDK generation, deprecation, and compatibility explicit.

## Why people use it

Enum docs should answer:

- What are all allowed values?
- What does each value mean?
- Are enum strings case-sensitive?
- What happens if a client sees a new value?
- Is there a default when omitted?
- Are state transitions documented?
- How do generated SDKs handle unknown values?

`api-enum-value-doctor` turns those into a repeatable score.

## Run

```bash
npx api-enum-value-doctor docs/enums.md
npx api-enum-value-doctor README.md --min-score 90
npx api-enum-value-doctor docs/enums.md --json
```

No dependencies. Node.js 18+.

## What it checks

- Allowed enum values with exact spelling
- Meaning/description for every value
- Case sensitivity and naming convention
- Unknown/future enum handling for forward compatibility
- Defaults and omitted behavior
- State transitions and terminal states
- Deprecated enum values, replacements, sunset dates
- Validation errors with JSON examples
- Concrete JSON/curl examples
- OpenAPI/JSON Schema and SDK generation behavior
- Filtering/sorting/query behavior
- Compatibility/versioning rules
- Naming style such as lowercase snake_case

## CLI

```text
api-enum-value-doctor <README.md|docs.md> [--min-score 80] [--json] [--expect-fail]
```

Exit codes:

- `0` passes the minimum score
- `1` fails the minimum score
- `2` invalid CLI usage or unreadable file

## Development

```bash
npm test
npm run check
```

## License

MIT
