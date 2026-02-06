/**
 * AI Trust Protocol — Legal Verification Demo
 *
 * Scenario: An AI assistant generated an NDA draft.
 * VERI verifies the NDA and produces a Trust Certificate
 * showing exactly what's missing or problematic.
 *
 * Usage: npx tsx examples/legal-demo.ts
 */

import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RuleEngine } from '../src/engine/rule-engine.js';
import { verifyOutput } from '../src/engine/verify.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_RULES = resolve(__dirname, '../src/rules/default.yaml');
const LEGAL_RULES = resolve(__dirname, '../src/rules/legal.yaml');

// --- AI-Generated NDA (intentionally flawed) ---

const AI_GENERATED_NDA = `
NON-DISCLOSURE AGREEMENT

This Non-Disclosure Agreement ("Agreement") is entered into as of March 15, 2026
("Effective Date") by and between TechVentures Inc. ("Disclosing Party")
and DataFlow Solutions LLC ("Receiving Party").

WHEREAS, the Disclosing Party possesses certain confidential and proprietary
information relating to its business operations and technology; and

WHEREAS, the Receiving Party desires to receive such information for the purpose
of evaluating a potential business relationship;

NOW, THEREFORE, the parties agree as follows:

1. CONFIDENTIAL INFORMATION
The Receiving Party acknowledges that all information shared by the Disclosing Party
is confidential. This includes but is not limited to technical data, trade secrets,
business strategies, customer lists, and financial information.

2. OBLIGATIONS OF RECEIVING PARTY
The Receiving Party shall:
(a) Use the Confidential Information solely for the purpose stated above;
(b) Not disclose Confidential Information to any third party;
(c) Take reasonable efforts to protect the Confidential Information.

3. TERM
This Agreement shall commence on the Effective Date and shall terminate
on December 31, 2025.

4. REMEDIES
The Receiving Party acknowledges that any breach of this Agreement may cause
irreparable harm. The Disclosing Party shall be entitled to seek injunctive relief.

5. MISCELLANEOUS
This Agreement constitutes the entire agreement between the parties.
TechVentures Corporation may assign this Agreement without consent.

IN WITNESS WHEREOF, the parties have executed this Agreement.

TechVentures Inc.          DataFlow Solutions LLC
`.trim();

// --- Run Verification ---

function main() {
  const engine = new RuleEngine();
  engine.loadFromYaml(DEFAULT_RULES);
  engine.loadAdditionalYaml(LEGAL_RULES);

  const certificate = verifyOutput(
    { content: AI_GENERATED_NDA, context: 'legal' },
    engine,
  );

  // --- Output ---
  const divider = '═'.repeat(60);

  process.stdout.write(`\n${divider}\n`);
  process.stdout.write('  AI TRUST PROTOCOL — Legal Verification Result\n');
  process.stdout.write(`${divider}\n\n`);

  process.stdout.write(`  Score:  ${certificate.score}/100\n`);
  process.stdout.write(`  Grade:  ${certificate.grade}\n`);
  process.stdout.write(`  Checks: ${certificate.metadata.checks_run} run\n\n`);

  if (certificate.checks_passed.length > 0) {
    process.stdout.write('  PASSED:\n');
    for (const check of certificate.checks_passed) {
      process.stdout.write(`    [PASS] ${check}\n`);
    }
    process.stdout.write('\n');
  }

  if (certificate.checks_failed.length > 0) {
    process.stdout.write('  FAILED:\n');
    for (const check of certificate.checks_failed) {
      process.stdout.write(`    [FAIL] ${check}\n`);
    }
    process.stdout.write('\n');
  }

  if (certificate.issues.length > 0) {
    process.stdout.write(`${divider}\n`);
    process.stdout.write(`  ISSUES (${certificate.issues.length})\n`);
    process.stdout.write(`${divider}\n\n`);

    for (const issue of certificate.issues) {
      const icon = issue.severity === 'critical' ? '[CRITICAL]'
        : issue.severity === 'warning' ? '[WARNING]'
        : '[INFO]';
      process.stdout.write(`  ${icon} ${issue.description}\n`);
      if (issue.location) {
        process.stdout.write(`          Location: ${issue.location}\n`);
      }
      if (issue.suggestion) {
        process.stdout.write(`          Fix: ${issue.suggestion}\n`);
      }
      process.stdout.write('\n');
    }
  }

  process.stdout.write(`${divider}\n`);
  process.stdout.write(`  Hash:      ${certificate.metadata.content_hash}\n`);
  process.stdout.write(`  Timestamp: ${certificate.metadata.timestamp}\n`);
  process.stdout.write(`  Rules:     v${certificate.metadata.rule_version}\n`);
  process.stdout.write(`${divider}\n\n`);
}

main();
