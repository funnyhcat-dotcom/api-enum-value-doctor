# Demo

Run the high-quality example:

```bash
node bin/api-enum-value-doctor.js examples/good.md --min-score 90
```

Run the intentionally incomplete example:

```bash
node bin/api-enum-value-doctor.js examples/bad.md --min-score 90 --expect-fail
```

Get machine-readable output:

```bash
node bin/api-enum-value-doctor.js examples/good.md --json
```
