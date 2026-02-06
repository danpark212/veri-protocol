# VERI

**SSL for Legal AI. Open verification protocol.**

VERI verifies AI-generated legal documents and issues a Trust Certificate — a structured, auditable report of what passed, what failed, and why.

```
AI generates → VERI verifies → Trust Certificate issued
     │                │                    │
  NDA draft     8 checks run        Score: 72/100
                                    Grade: B
                                    Issues: 3
```

## Quick Start

```bash
git clone https://github.com/danpark487/veri-protocol.git
cd veri-protocol
npm install
npx tsx examples/legal-demo.ts
```

Output:

```
══════════════════════════════════════════════════════
  AI TRUST PROTOCOL — Legal Verification Result
══════════════════════════════════════════════════════

  Score:  0/100
  Grade:  F
  Checks: 8 run

  PASSED:
    [PASS] completeness
    [PASS] consistency

  FAILED:
    [FAIL] legal_clause_completeness
    [FAIL] legal_party_consistency
    [FAIL] legal_date_consistency
    [FAIL] legal_nda_provisions
    [FAIL] legal_terminology

══════════════════════════════════════════════════════
  ISSUES (15)
══════════════════════════════════════════════════════

  [CRITICAL] Missing essential clause: "governing law"
  [CRITICAL] Party name inconsistency: "TechVentures Inc."
             vs "TechVentures Corporation"
  [CRITICAL] End date (December 31, 2025) is before
             start date (March 15, 2026)
  [WARNING]  Missing NDA provision: "confidentiality period"
  [INFO]     Ambiguous term: "reasonable efforts"
  ...
```

## Trust Certificate

Every verification returns a structured `TrustCertificate`:

```json
{
  "score": 65,
  "grade": "B",
  "issues": [
    {
      "severity": "critical",
      "type": "missing_clause",
      "description": "Missing essential clause: \"governing law\"",
      "suggestion": "Add a governing law clause to ensure contract completeness."
    }
  ],
  "checks_passed": ["completeness", "consistency", "legal_date_consistency"],
  "checks_failed": ["legal_clause_completeness", "legal_terminology"],
  "metadata": {
    "timestamp": "2026-02-06T03:20:31.398Z",
    "rule_version": "0.1.0",
    "content_hash": "4fa609c450afcdcb",
    "checks_run": 8
  }
}
```

## Architecture

```
┌─────────────────────────────────────────────────┐
│                   MCP Server                     │
│  verify_output · get_verification_rules          │
│  add_custom_rule                                 │
├─────────────────────────────────────────────────┤
│               Verification Engine                │
│                                                  │
│  ┌───────────┐ ┌───────────┐ ┌───────────────┐  │
│  │completeness│ │consistency│ │source_attrib. │  │
│  └───────────┘ └───────────┘ └───────────────┘  │
│  ┌───────────┐ ┌───────────┐ ┌───────────────┐  │
│  │  clause   │ │  party    │ │    date       │  │
│  │completeness│ │consistency│ │ consistency   │  │
│  └───────────┘ └───────────┘ └───────────────┘  │
│  ┌───────────┐ ┌───────────┐                     │
│  │   NDA     │ │  legal    │                     │
│  │provisions │ │terminology│                     │
│  └───────────┘ └───────────┘                     │
├─────────────────────────────────────────────────┤
│             YAML Rule Engine                     │
│  default.yaml · legal.yaml · custom rules        │
└─────────────────────────────────────────────────┘
```

The engine is **transport-agnostic**. MCP is the first connector. REST API and SDK connectors are planned.

## MCP Installation

```bash
mcp install veri-protocol
```

Or add to your MCP config manually:

```json
{
  "mcpServers": {
    "veri": {
      "command": "npx",
      "args": ["tsx", "/path/to/ai-trust-protocol/src/server.ts"]
    }
  }
}
```

### MCP Tools

| Tool | Description |
|------|-------------|
| `verify_output` | Verify content, return Trust Certificate |
| `get_verification_rules` | List available rules, filter by domain |
| `add_custom_rule` | Add rules at runtime |

```
verify_output({
  content: "<your AI-generated contract>",
  context: "legal",
  rules: ["legal_clause_completeness", "legal_nda_provisions"]  // optional filter
})
```

## Custom Rules

Rules are YAML. Hot-reloadable. No restart needed.

### Add a rule to `rules/legal.yaml`:

```yaml
- id: my-custom-check
  name: Custom Indemnity Cap
  description: Ensure indemnification has a monetary cap.
  check: legal_clause_completeness
  severity: critical
  enabled: true
  domain: [legal]
  config:
    required_clauses:
      - indemnification cap
```

### Add at runtime via MCP:

```
add_custom_rule({
  id: "nda-non-compete",
  name: "Non-Compete Scope Check",
  description: "Flag non-compete clauses hidden in NDAs",
  check: "legal_terminology",
  severity: "warning",
  domain: ["legal"]
})
```

### Rule schema:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | yes | Unique identifier |
| `name` | string | yes | Human-readable name |
| `description` | string | yes | What the rule checks |
| `check` | string | yes | Check function to run |
| `severity` | `critical` \| `warning` \| `info` | yes | Issue severity |
| `enabled` | boolean | yes | Active state |
| `domain` | string[] | no | Restrict to domains |
| `config` | object | no | Check-specific params |

## Available Checks

### Universal
- **completeness** — Content length, structure, headings
- **consistency** — Contradictory numerical claims
- **source_attribution** — Source citations present

### Legal Domain
- **legal_clause_completeness** — Essential clauses (governing law, termination, liability, dispute resolution, confidentiality, indemnification)
- **legal_party_consistency** — Party name consistency across document
- **legal_date_consistency** — Date logic (end date after start date)
- **legal_nda_provisions** — NDA provisions (confidentiality period, scope, exceptions, return/destruction)
- **legal_terminology** — Jurisdiction, governing law, ambiguous terms

## Development

```bash
npm test            # run tests (53 passing)
npm run test:watch  # watch mode
npm run typecheck   # tsc --noEmit
npm run build       # compile to dist/
```

## Roadmap

- [x] **Phase 1** — MCP server, verification engine, legal domain checks
- [ ] **Phase 2** — Multi-model verification, YAML rule engine extensions, REST API
- [ ] **Phase 3** — Open source, protocol spec v0.1, community domain modules
- [ ] **Phase 4** — Enterprise pilot, Trust Certificate standardization

## Contributing

VERI is building toward an open verification protocol. Domain modules are the main contribution path.

**To add a new domain:**

1. Create `src/rules/your-domain.yaml` with rules
2. Create `src/engine/checks/your-domain.ts` with check functions
3. Register checks in `src/engine/verify.ts`
4. Add tests in `tests/engine/checks/your-domain.test.ts`
5. Submit a PR

Planned domains: **Finance** (SOX, MiFID), **Medical** (FDA guidelines), **Enterprise** (SOC2, ISO 27001).

## License

MIT
