import { createHash } from 'node:crypto';
import {
  type TrustCertificate,
  type Issue,
  type VerifyInput,
  scoreToGrade,
} from '../types/trust-certificate.js';
import { RuleEngine, type Rule } from './rule-engine.js';
import {
  checkLegalClauseCompleteness,
  checkLegalPartyConsistency,
  checkLegalDateConsistency,
  checkLegalNdaProvisions,
  checkLegalTerminology,
} from './checks/legal.js';

const RULE_VERSION = '0.1.0';

export interface CheckResult {
  name: string;
  passed: boolean;
  issues: Issue[];
}

type CheckFn = (content: string, config?: Record<string, unknown>) => CheckResult;

const UNIVERSAL_CHECKS = ['completeness', 'consistency', 'source_attribution'] as const;

const CHECK_REGISTRY: Record<string, CheckFn> = {
  completeness: checkCompleteness,
  consistency: checkConsistency,
  source_attribution: checkSourceAttribution,
  // Legal domain
  legal_clause_completeness: checkLegalClauseCompleteness,
  legal_party_consistency: checkLegalPartyConsistency,
  legal_date_consistency: checkLegalDateConsistency,
  legal_nda_provisions: checkLegalNdaProvisions,
  legal_terminology: checkLegalTerminology,
};

// --- Individual Checks ---

function checkCompleteness(content: string, config?: Record<string, unknown>): CheckResult {
  const issues: Issue[] = [];
  const minLength = (config?.min_length as number) ?? 50;
  const minLines = (config?.min_lines as number) ?? 3;
  const lines = content.split('\n').filter(l => l.trim().length > 0);
  const hasHeadings = /^#{1,3}\s+.+/m.test(content);

  if (content.length < minLength) {
    issues.push({
      severity: 'critical',
      type: 'incompleteness',
      description: `Content too short (${content.length} chars). Minimum substantive content expected.`,
      suggestion: 'Provide more detailed content with structure and supporting details.',
    });
  } else if (lines.length < minLines) {
    issues.push({
      severity: 'warning',
      type: 'incompleteness',
      description: `Content has only ${lines.length} line(s). Expected structured content.`,
      suggestion: 'Add sections, supporting details, or elaboration.',
    });
  } else if (!hasHeadings && content.length > 200) {
    issues.push({
      severity: 'info',
      type: 'incompleteness',
      description: 'Long content without headings or sections.',
      suggestion: 'Consider adding headings to improve structure.',
    });
  }

  return {
    name: 'completeness',
    passed: issues.filter(i => i.severity !== 'info').length === 0,
    issues,
  };
}

function checkConsistency(content: string, config?: Record<string, unknown>): CheckResult {
  const issues: Issue[] = [];

  // Extract currency amounts with their context words
  const currencyPattern = /\$[\d,]+(?:\.\d+)?\s*[BMKbmk]?/g;
  const topicWords = ['revenue', 'income', 'expense', 'cost', 'profit', 'loss', 'salary', 'budget'];

  interface AmountEntry { amount: string; line: string }
  const topicAmounts = new Map<string, AmountEntry[]>();

  for (const line of content.split('\n')) {
    const amountMatches = [...line.matchAll(currencyPattern)];
    if (amountMatches.length === 0) continue;

    const lowerLine = line.toLowerCase();

    // For each topic found in the line, pick the single closest amount
    // with a max distance to avoid false positives across clauses
    const MAX_DISTANCE = (config?.max_topic_distance as number) ?? 20;
    for (const topic of topicWords) {
      const topicPos = lowerLine.indexOf(topic);
      if (topicPos === -1) continue;

      let closestAmount: string | null = null;
      let closestDist = Infinity;
      for (const m of amountMatches) {
        const dist = Math.abs((m.index ?? 0) - topicPos);
        if (dist < closestDist && dist <= MAX_DISTANCE) {
          closestDist = dist;
          closestAmount = m[0].trim();
        }
      }

      if (closestAmount !== null) {
        const existing = topicAmounts.get(topic) ?? [];
        existing.push({ amount: closestAmount, line: line.trim() });
        topicAmounts.set(topic, existing);
      }
    }
  }

  for (const [topic, entries] of topicAmounts) {
    const uniqueAmounts = new Set(entries.map(e => e.amount));
    if (uniqueAmounts.size > 1) {
      issues.push({
        severity: 'critical',
        type: 'inconsistency',
        description: `Contradictory values for "${topic}": ${[...uniqueAmounts].join(' vs ')}`,
        location: entries.map(e => e.line).join(' | '),
        suggestion: 'Verify which value is correct and use it consistently.',
      });
    }
  }

  return {
    name: 'consistency',
    passed: issues.length === 0,
    issues,
  };
}

function checkSourceAttribution(content: string, _config?: Record<string, unknown>): CheckResult {
  const issues: Issue[] = [];

  const sourceIndicators = [
    /sources?:/i,
    /references?:/i,
    /cited?\s+(?:from|in)/i,
    /according\s+to/i,
    /\[\d+\]/,
    /\((?:https?:\/\/|www\.)[^\s)]+\)/,
    /(?:per|from)\s+(?:the|a|an)\s+\w+\s+(?:report|study|analysis|data)/i,
  ];

  const hasSourceSection = sourceIndicators.some(pattern => pattern.test(content));

  if (!hasSourceSection) {
    issues.push({
      severity: 'warning',
      type: 'missing_source',
      description: 'No source attribution found. Claims are not backed by cited sources.',
      suggestion: 'Add a Sources section or inline citations to support factual claims.',
    });
  }

  return {
    name: 'source_attribution',
    passed: issues.length === 0,
    issues,
  };
}

// --- Score Calculation ---

const SEVERITY_PENALTY: Record<string, number> = {
  critical: 25,
  warning: 10,
  info: 2,
};

function calculateScore(issues: Issue[]): number {
  const totalPenalty = issues.reduce(
    (sum, issue) => sum + (SEVERITY_PENALTY[issue.severity] ?? 0),
    0,
  );
  return Math.max(0, Math.min(100, 100 - totalPenalty));
}

// --- Main ---

function resolveRules(input: VerifyInput, engine?: RuleEngine): Rule[] {
  if (!engine) {
    // Backward compatible: run universal checks only
    return UNIVERSAL_CHECKS.map(check => ({
      id: check,
      name: check,
      description: '',
      check,
      severity: 'warning' as const,
      enabled: true,
    }));
  }

  const enabled = engine.getEnabledRules(input.context);

  if (input.rules && input.rules.length > 0) {
    const requested = new Set(input.rules);
    return enabled.filter(r => requested.has(r.check) || requested.has(r.id));
  }

  return enabled;
}

export function verifyOutput(input: VerifyInput, engine?: RuleEngine): TrustCertificate {
  const rules = resolveRules(input, engine);

  const checks: CheckResult[] = [];
  for (const rule of rules) {
    const checkFn = CHECK_REGISTRY[rule.check];
    if (checkFn) {
      checks.push(checkFn(input.content, rule.config));
    }
  }

  const allIssues = checks.flatMap(c => c.issues);
  const passed = checks.filter(c => c.passed).map(c => c.name);
  const failed = checks.filter(c => !c.passed).map(c => c.name);
  const score = calculateScore(allIssues);

  return {
    score,
    grade: scoreToGrade(score),
    issues: allIssues,
    checks_passed: passed,
    checks_failed: failed,
    metadata: {
      timestamp: new Date().toISOString(),
      rule_version: RULE_VERSION,
      content_hash: createHash('sha256').update(input.content).digest('hex').slice(0, 16),
      checks_run: checks.length,
    },
  };
}
