import type { Issue } from '../../types/trust-certificate.js';

interface CheckResult {
  name: string;
  passed: boolean;
  issues: Issue[];
}

// --- Contract Review: Essential Clause Completeness ---

const DEFAULT_REQUIRED_CLAUSES = [
  'governing law',
  'termination',
  'limitation of liability',
  'dispute resolution',
  'confidentiality',
  'indemnification',
];

const CLAUSE_PATTERNS: Record<string, RegExp[]> = {
  'governing law': [/govern(?:ed|ing)\s+(?:by\s+)?(?:the\s+)?law/i, /choice\s+of\s+law/i, /applicable\s+law/i],
  'termination': [/terminat(?:e|ion|ed)/i],
  'limitation of liability': [/limit(?:ation)?\s+of\s+liabilit/i, /aggregate\s+liabilit/i, /shall\s+not\s+(?:be\s+)?(?:liable|exceed)/i],
  'dispute resolution': [/dispute\s+resolution/i, /arbitration/i, /mediat(?:e|ion)/i, /jurisdiction\s+of\s+(?:the\s+)?courts/i],
  'confidentiality': [/confidential/i, /non-disclosure/i, /proprietary\s+information/i],
  'indemnification': [/indemnif/i, /hold\s+harmless/i],
};

export function checkLegalClauseCompleteness(
  content: string,
  config?: Record<string, unknown>,
): CheckResult {
  const required = (config?.required_clauses as string[]) ?? DEFAULT_REQUIRED_CLAUSES;
  const issues: Issue[] = [];
  const lower = content.toLowerCase();

  for (const clause of required) {
    const patterns = CLAUSE_PATTERNS[clause] ?? [new RegExp(clause.replace(/\s+/g, '\\s+'), 'i')];
    const found = patterns.some(p => p.test(content));

    if (!found) {
      issues.push({
        severity: 'critical',
        type: 'missing_clause',
        description: `Missing essential clause: "${clause}"`,
        suggestion: `Add a ${clause} clause to ensure contract completeness.`,
      });
    }
  }

  return { name: 'legal_clause_completeness', passed: issues.length === 0, issues };
}

// --- Contract Review: Party Name Consistency ---

export function checkLegalPartyConsistency(
  content: string,
  _config?: Record<string, unknown>,
): CheckResult {
  const issues: Issue[] = [];

  // Extract defined party names: "Acme Corporation ("Company")"
  const partyDefPattern = /([A-Z][\w\s&.,]+?)\s*\(\s*"([^"]+)"\s*\)/g;
  const parties = new Map<string, string>(); // shortName → fullName

  for (const match of content.matchAll(partyDefPattern)) {
    const fullName = match[1].trim();
    const shortName = match[2].trim();
    parties.set(shortName, fullName);
  }

  if (parties.size === 0) return { name: 'legal_party_consistency', passed: true, issues };

  // Check if the full names appear with variations elsewhere
  for (const [shortName, fullName] of parties) {
    // Create variations to look for (common typos/abbreviations)
    const words = fullName.split(/\s+/);
    if (words.length < 2) continue;

    // e.g. "Acme Corporation" → look for "Acme Corp" or "Acme Ltd" etc.
    const baseName = words[0];
    const suffixes = ['Corp', 'Corporation', 'Inc', 'LLC', 'Ltd', 'Limited', 'Co', 'Company'];
    const originalSuffix = words[words.length - 1];

    for (const suffix of suffixes) {
      if (suffix.toLowerCase() === originalSuffix.toLowerCase()) continue;

      const variation = `${baseName} ${suffix}`;
      // Check if this variation appears but NOT as part of the original defined name
      const variationRegex = new RegExp(`\\b${escapeRegex(variation)}\\b`, 'i');
      if (variationRegex.test(content)) {
        issues.push({
          severity: 'critical',
          type: 'party_mismatch',
          description: `Party name inconsistency: "${fullName}" is also referred to as "${variation}"`,
          location: `Defined as "${shortName}" = "${fullName}"`,
          suggestion: `Use the defined name "${fullName}" or short form "${shortName}" consistently.`,
        });
      }
    }
  }

  return { name: 'legal_party_consistency', passed: issues.length === 0, issues };
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// --- Contract Review: Date Consistency ---

const DATE_PATTERNS = [
  // "January 15, 2026" or "February 1, 2026"
  /(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4}/gi,
  // "2026-01-15"
  /\d{4}-\d{2}-\d{2}/g,
  // "01/15/2026"
  /\d{2}\/\d{2}\/\d{4}/g,
];

function splitIntoParagraphs(content: string): string[] {
  return content.split(/\n\s*\n/).map(p => p.replace(/\n/g, ' ').trim()).filter(Boolean);
}

function extractDates(content: string): { text: string; date: Date; paragraph: string }[] {
  const results: { text: string; date: Date; paragraph: string }[] = [];
  const paragraphs = splitIntoParagraphs(content);

  for (const paragraph of paragraphs) {
    for (const pattern of DATE_PATTERNS) {
      pattern.lastIndex = 0;
      for (const match of paragraph.matchAll(pattern)) {
        const parsed = new Date(match[0]);
        if (!isNaN(parsed.getTime())) {
          results.push({ text: match[0], date: parsed, paragraph });
        }
      }
    }
  }

  return results;
}

export function checkLegalDateConsistency(
  content: string,
  _config?: Record<string, unknown>,
): CheckResult {
  const issues: Issue[] = [];
  const dates = extractDates(content);

  if (dates.length < 2) return { name: 'legal_date_consistency', passed: true, issues };

  // Check for logical ordering: look for "commence/effective" date vs "terminate/expire" date
  const startIndicators = /commence|effective|start|begin/i;
  const endIndicators = /terminat|expir|end|conclud/i;

  const startDates = dates.filter(d => startIndicators.test(d.paragraph));
  const endDates = dates.filter(d => endIndicators.test(d.paragraph));

  for (const start of startDates) {
    for (const end of endDates) {
      if (end.date < start.date) {
        issues.push({
          severity: 'critical',
          type: 'date_conflict',
          description: `End date (${end.text}) is before start date (${start.text})`,
          location: `"${start.paragraph.slice(0, 80)}..." vs "${end.paragraph.slice(0, 80)}..."`,
          suggestion: 'Verify that termination/expiry dates are after the effective/start date.',
        });
      }
    }
  }

  return { name: 'legal_date_consistency', passed: issues.length === 0, issues };
}

// --- NDA Triage: Essential Provisions ---

const DEFAULT_NDA_PROVISIONS = [
  'confidentiality period',
  'scope of confidential information',
  'exceptions to confidentiality',
  'return or destruction',
];

const NDA_PROVISION_PATTERNS: Record<string, RegExp[]> = {
  'confidentiality period': [
    /(?:period|term|duration)\s+of\s+(?:\w+\s+){0,3}(?:confidential|non-disclosure)/i,
    /confidentiality\s+period/i,
    /(?:for\s+a\s+period\s+of|(?:\d+)\s+(?:year|month)s?\s+from)/i,
  ],
  'scope of confidential information': [
    /(?:definition|scope)\s+of\s+confidential/i,
    /confidential\s+information\s+(?:means|includes|shall\s+(?:mean|include))/i,
    /scope\s+of\s+confidential\s+information/i,
  ],
  'exceptions to confidentiality': [
    /exception/i,
    /(?:shall|does)\s+not\s+apply\s+to/i,
    /(?:exclud(?:e|ing|es)|exempt)/i,
    /publicly\s+available/i,
  ],
  'return or destruction': [
    /return\s+(?:or|and)\s+destruct/i,
    /(?:return|destroy)\s+(?:all\s+)?confidential/i,
    /destruction\s+of\s+(?:all\s+)?(?:materials|information|confidential)/i,
  ],
};

export function checkLegalNdaProvisions(
  content: string,
  config?: Record<string, unknown>,
): CheckResult {
  const required = (config?.required_provisions as string[]) ?? DEFAULT_NDA_PROVISIONS;
  const issues: Issue[] = [];

  for (const provision of required) {
    const patterns = NDA_PROVISION_PATTERNS[provision] ?? [new RegExp(provision.replace(/\s+/g, '\\s+'), 'i')];
    const found = patterns.some(p => p.test(content));

    if (!found) {
      issues.push({
        severity: 'warning',
        type: 'missing_clause',
        description: `Missing NDA provision: "${provision}"`,
        suggestion: `Add a "${provision}" section to strengthen the NDA.`,
      });
    }
  }

  return { name: 'legal_nda_provisions', passed: issues.length === 0, issues };
}

// --- Legal Terminology ---

const DEFAULT_AMBIGUOUS_TERMS = [
  'reasonable efforts',
  'best efforts',
  'promptly',
  'timely manner',
  'material adverse',
  'as soon as practicable',
];

export function checkLegalTerminology(
  content: string,
  config?: Record<string, unknown>,
): CheckResult {
  const issues: Issue[] = [];

  // Check jurisdiction / governing law
  const hasJurisdiction = /govern(?:ed|ing)\s+(?:by\s+)?(?:the\s+)?law/i.test(content)
    || /jurisdiction/i.test(content)
    || /choice\s+of\s+law/i.test(content);

  if (!hasJurisdiction) {
    issues.push({
      severity: 'warning',
      type: 'jurisdiction_issue',
      description: 'No governing law or jurisdiction clause found.',
      suggestion: 'Specify the governing law and jurisdiction to avoid legal ambiguity.',
    });
  }

  // Flag ambiguous terms
  const ambiguousTerms = (config?.ambiguous_terms as string[]) ?? DEFAULT_AMBIGUOUS_TERMS;

  for (const term of ambiguousTerms) {
    const regex = new RegExp(`\\b${escapeRegex(term)}\\b`, 'i');
    if (regex.test(content)) {
      issues.push({
        severity: 'info',
        type: 'ambiguity',
        description: `Ambiguous term found: "${term}"`,
        suggestion: `Consider defining "${term}" more precisely or replacing with specific obligations.`,
      });
    }
  }

  // Pass/fail based on non-info issues
  const nonInfo = issues.filter(i => i.severity !== 'info');
  return { name: 'legal_terminology', passed: nonInfo.length === 0, issues };
}
