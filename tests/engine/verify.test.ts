import { describe, it, expect } from 'vitest';
import { verifyOutput } from '../../src/engine/verify.js';
import { TrustCertificate } from '../../src/types/trust-certificate.js';
import { RuleEngine } from '../../src/engine/rule-engine.js';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_RULES_PATH = resolve(__dirname, '../../src/rules/default.yaml');

describe('verifyOutput', () => {
  const validContent = `
# Quarterly Report Q4 2025

## Revenue
Total revenue was $12.5M, an increase of 15% from Q3.

## Expenses
Operating expenses totaled $8.2M.

## Summary
Net income was $4.3M. The company grew revenue by 15% quarter-over-quarter.
Revenue of $12.5M exceeded our target of $11M.

Sources:
- Internal financial records (FY2025)
- Board presentation dated 2025-12-15
  `.trim();

  const validContext = 'Financial quarterly report for internal stakeholders';

  it('returns a valid TrustCertificate', () => {
    const result = verifyOutput({ content: validContent, context: validContext });
    const parsed = TrustCertificate.safeParse(result);
    expect(parsed.success).toBe(true);
  });

  it('score is 0-100', () => {
    const result = verifyOutput({ content: validContent, context: validContext });
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });

  it('grade matches score', () => {
    const result = verifyOutput({ content: validContent, context: validContext });
    if (result.score >= 95) expect(result.grade).toBe('A+');
    else if (result.score >= 80) expect(result.grade).toBe('A');
    else if (result.score >= 60) expect(result.grade).toBe('B');
    else if (result.score >= 40) expect(result.grade).toBe('C');
    else expect(result.grade).toBe('F');
  });

  it('has metadata with required fields', () => {
    const result = verifyOutput({ content: validContent, context: validContext });
    expect(result.metadata.timestamp).toBeTruthy();
    expect(result.metadata.rule_version).toBe('0.1.0');
    expect(result.metadata.content_hash).toBeTruthy();
    expect(result.metadata.checks_run).toBeGreaterThan(0);
  });

  it('checks_passed + checks_failed = checks_run', () => {
    const result = verifyOutput({ content: validContent, context: validContext });
    expect(result.checks_passed.length + result.checks_failed.length)
      .toBe(result.metadata.checks_run);
  });

  describe('completeness check', () => {
    it('passes for content with sufficient structure', () => {
      const result = verifyOutput({ content: validContent, context: validContext });
      expect(result.checks_passed).toContain('completeness');
    });

    it('fails for very short content', () => {
      const result = verifyOutput({ content: 'OK', context: validContext });
      expect(result.checks_failed).toContain('completeness');
      expect(result.issues.some(i => i.type === 'incompleteness')).toBe(true);
    });
  });

  describe('consistency check', () => {
    it('passes for internally consistent content', () => {
      const result = verifyOutput({ content: validContent, context: validContext });
      expect(result.checks_passed).toContain('consistency');
    });

    it('detects contradictory numbers', () => {
      const contradictory = `
Revenue was $10M in Q4.
Later analysis shows Q4 revenue reached $15M.
Total revenue was $10M.
      `.trim();
      const result = verifyOutput({ content: contradictory, context: validContext });
      expect(result.checks_failed).toContain('consistency');
      expect(result.issues.some(i => i.type === 'inconsistency')).toBe(true);
    });
  });

  describe('source attribution check', () => {
    it('passes when sources are present', () => {
      const result = verifyOutput({ content: validContent, context: validContext });
      expect(result.checks_passed).toContain('source_attribution');
    });

    it('fails when no sources cited', () => {
      const noSources = `
# Report
Revenue was $10M. Growth was 20%.
This is a factual claim with no backing.
      `.trim();
      const result = verifyOutput({ content: noSources, context: validContext });
      expect(result.checks_failed).toContain('source_attribution');
      expect(result.issues.some(i => i.type === 'missing_source')).toBe(true);
    });
  });

  describe('score penalty', () => {
    it('critical issues reduce score more than warnings', () => {
      const short = 'Hi';
      const noSource = `
# Report
Revenue was $10M. Growth was strong this quarter.
We expect continued growth next quarter.
      `.trim();
      const r1 = verifyOutput({ content: short, context: validContext });
      const r2 = verifyOutput({ content: noSource, context: validContext });
      expect(r1.score).toBeLessThan(r2.score);
    });
  });

  describe('rule engine integration', () => {
    it('accepts a RuleEngine and uses its enabled rules', () => {
      const engine = new RuleEngine();
      engine.loadFromYaml(DEFAULT_RULES_PATH);
      const result = verifyOutput({ content: validContent, context: validContext }, engine);
      expect(result.checks_passed.length + result.checks_failed.length).toBe(3);
    });

    it('runs only the checks specified in input.rules when provided', () => {
      const engine = new RuleEngine();
      engine.loadFromYaml(DEFAULT_RULES_PATH);
      const result = verifyOutput(
        { content: validContent, context: validContext, rules: ['completeness'] },
        engine,
      );
      expect(result.metadata.checks_run).toBe(1);
      expect(result.checks_passed).toContain('completeness');
      expect(result.checks_passed).not.toContain('consistency');
    });

    it('applies custom rules added to engine', () => {
      const engine = new RuleEngine();
      engine.loadFromYaml(DEFAULT_RULES_PATH);
      engine.addRule({
        id: 'custom-source-strict',
        name: 'Strict source check',
        description: 'Duplicate source check for testing',
        check: 'source_attribution',
        severity: 'critical',
        enabled: true,
      });
      const noSources = `
# Report
Revenue was $10M. Growth was strong.
Expenses were contained this quarter.
      `.trim();
      const result = verifyOutput({ content: noSources, context: validContext }, engine);
      // Two source_attribution rules → both should fail
      const sourceIssues = result.issues.filter(i => i.type === 'missing_source');
      expect(sourceIssues.length).toBe(2);
    });

    it('works without engine (backward compatible)', () => {
      const result = verifyOutput({ content: validContent, context: validContext });
      const parsed = TrustCertificate.safeParse(result);
      expect(parsed.success).toBe(true);
    });
  });
});
