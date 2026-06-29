const CHECKS = [
  { id: 'allowed-values', points: 12, message: 'Lists allowed enum values.', test: t => /(enum|allowed values|possible values|valid values)/i.test(t) && /(`[^`]+`|\|.*\|)/.test(t) },
  { id: 'meaning', points: 10, message: 'Explains each enum meaning.', test: t => /(meaning|description|when used|represents|state|status)/i.test(t) && /(pending|active|failed|canceled|cancelled|unknown)/i.test(t) },
  { id: 'case-sensitivity', points: 8, message: 'Documents case sensitivity.', test: t => /(case-sensitive|case insensitive|lowercase|uppercase|canonical case|snake_case|kebab-case)/i.test(t) },
  { id: 'unknown-values', points: 10, message: 'Explains unknown/future enum handling.', test: t => /(unknown|future value|unrecognized|fallback|forward compatible|default branch|exhaustive)/i.test(t) },
  { id: 'defaults', points: 7, message: 'Documents defaults/omitted behavior.', test: t => /(default|omitted|missing|if not provided|fallback value)/i.test(t) },
  { id: 'transitions', points: 8, message: 'Explains state transitions if applicable.', test: t => /(transition|state machine|from .* to|terminal|lifecycle|status flow)/i.test(t) },
  { id: 'deprecation', points: 8, message: 'Covers deprecated enum values.', test: t => /(deprecated|deprecation|sunset|removed|legacy|replacement)/i.test(t) },
  { id: 'validation-errors', points: 9, message: 'Shows validation errors.', test: t => /(400|422|invalid enum|invalid status|unsupported value|error|validation)/i.test(t) && /```json/i.test(t) },
  { id: 'examples', points: 8, message: 'Includes concrete examples.', test: t => /(curl|```json|```bash|POST\s+\/|PATCH\s+\/)/i.test(t) && /(status|type|enum|state)/i.test(t) },
  { id: 'openapi-sdk', points: 8, message: 'Mentions OpenAPI/SDK generation.', test: t => /(OpenAPI|JSON Schema|SDK|generated client|client library|TypeScript|enum)/i.test(t) },
  { id: 'sorting-filtering', points: 5, message: 'Mentions filtering/sorting behavior.', test: t => /(filter|sort|query|status=|type=|multi-select|array)/i.test(t) },
  { id: 'compatibility', points: 5, message: 'Mentions compatibility/versioning.', test: t => /(version|backward compatible|breaking|migration|additive|new enum value)/i.test(t) },
  { id: 'naming', points: 2, message: 'Documents naming convention.', test: t => /(snake_case|kebab-case|lowercase|string enum|naming)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditEnumValueDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}

function buildWarnings(text) {
  const warnings = [];
  if (/(enum|status|type|state)/i.test(text) && !/(allowed values|possible values|valid values|table)/i.test(text)) warnings.push('Enum docs should list every allowed value in a table or schema.');
  if (/(OpenAPI|SDK|generated)/i.test(text) && !/(unknown|future value|forward compatible|unrecognized)/i.test(text)) warnings.push('SDK enum docs should explain unknown/future value handling.');
  if (/(deprecated|legacy|removed)/i.test(text) && !/(replacement|sunset|migration|deprecation)/i.test(text)) warnings.push('Deprecated enum values need replacement and migration guidance.');
  if (/(default|omitted)/i.test(text) && !/(missing|if not provided|fallback|server chooses)/i.test(text)) warnings.push('Default enum docs should explain missing/omitted behavior clearly.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'allowed-values': 'List every allowed enum value in a table or schema with exact spelling.',
    meaning: 'Explain what each enum value means and when it is returned or accepted.',
    'case-sensitivity': 'Document case sensitivity, canonical case, and naming style such as snake_case lowercase strings.',
    'unknown-values': 'Explain unknown/future enum value handling for forward compatibility and generated clients.',
    defaults: 'Document default values and behavior when enum fields are omitted or missing.',
    transitions: 'Explain allowed state transitions, terminal states, and lifecycle rules for status enums.',
    deprecation: 'Document deprecated enum values, replacements, sunset dates, and migration guidance.',
    'validation-errors': 'Show 400/422 JSON errors for invalid, unsupported, deprecated, or wrong-case enum values.',
    examples: 'Add JSON/curl examples using valid and invalid enum values.',
    'openapi-sdk': 'Keep OpenAPI/JSON Schema enum definitions aligned and explain SDK/generated client behavior.',
    'sorting-filtering': 'Document filtering, sorting, query parameters, arrays, and multi-select enum behavior.',
    compatibility: 'Explain compatibility rules for adding, renaming, removing, or changing enum values.',
    naming: 'Document enum naming convention: lowercase, snake_case, kebab-case, or other exact style.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-enum-value-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
