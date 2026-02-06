import { describe, it, expect } from 'vitest';
import {
  checkLegalClauseCompleteness,
  checkLegalPartyConsistency,
  checkLegalDateConsistency,
  checkLegalNdaProvisions,
  checkLegalTerminology,
} from '../../../src/engine/checks/legal.js';

// --- Fixtures ---

const COMPLETE_CONTRACT = `
SERVICES AGREEMENT

This Services Agreement ("Agreement") is entered into as of January 15, 2026
("Effective Date") by and between Acme Corporation ("Company") and Beta LLC ("Contractor").

1. SERVICES
Contractor shall provide consulting services to Company as described in Exhibit A.

2. TERM AND TERMINATION
This Agreement shall commence on the Effective Date and continue for twelve (12) months.
Either party may terminate this Agreement with thirty (30) days written notice.
This Agreement shall terminate on January 15, 2027.

3. CONFIDENTIALITY
Each party agrees to maintain the confidentiality of the other party's proprietary information.

4. LIMITATION OF LIABILITY
In no event shall either party's aggregate liability exceed the total fees paid under this Agreement.

5. INDEMNIFICATION
Each party shall indemnify and hold harmless the other party from claims arising from breach of this Agreement.

6. DISPUTE RESOLUTION
Any dispute arising under this Agreement shall be resolved through binding arbitration
in accordance with the rules of the American Arbitration Association.

7. GOVERNING LAW
This Agreement shall be governed by the laws of the State of Delaware, without regard
to its conflict of laws principles.

IN WITNESS WHEREOF, the parties have executed this Agreement as of the Effective Date.

Acme Corporation         Beta LLC
`.trim();

const INCOMPLETE_CONTRACT = `
SERVICES AGREEMENT

This Agreement is entered into by Acme Corp and Beta LLC.

1. SERVICES
Contractor shall provide consulting services.

2. PAYMENT
Company shall pay $10,000 per month.
`.trim();

const NDA_COMPLETE = `
NON-DISCLOSURE AGREEMENT

This Non-Disclosure Agreement ("Agreement") is entered into as of February 1, 2026
by and between Acme Corporation ("Disclosing Party") and Beta LLC ("Receiving Party").

1. DEFINITION OF CONFIDENTIAL INFORMATION
"Confidential Information" means any non-public information disclosed by the Disclosing Party,
including but not limited to trade secrets, business plans, financial data, customer lists,
and technical specifications. The scope of confidential information includes all written,
oral, and electronic communications.

2. OBLIGATIONS
The Receiving Party agrees to hold all Confidential Information in strict confidence
for a period of three (3) years from the date of disclosure (the "Confidentiality Period").

3. EXCEPTIONS TO CONFIDENTIALITY
The obligations shall not apply to information that:
(a) is or becomes publicly available through no fault of the Receiving Party;
(b) was already known to the Receiving Party prior to disclosure;
(c) is independently developed by the Receiving Party;
(d) is disclosed pursuant to a court order.

4. RETURN OR DESTRUCTION OF MATERIALS
Upon termination of this Agreement or upon request, the Receiving Party shall promptly
return or destroy all Confidential Information and certify such destruction in writing.

5. GOVERNING LAW
This Agreement shall be governed by the laws of the State of New York.
`.trim();

const NDA_INCOMPLETE = `
NON-DISCLOSURE AGREEMENT

The parties agree to keep information confidential.
Information shared between the parties shall not be disclosed to third parties.
`.trim();

// --- Tests ---

describe('Legal Checks', () => {
  describe('checkLegalClauseCompleteness', () => {
    it('passes when all essential clauses are present', () => {
      const result = checkLegalClauseCompleteness(COMPLETE_CONTRACT);
      expect(result.passed).toBe(true);
      expect(result.issues).toHaveLength(0);
    });

    it('detects missing clauses', () => {
      const result = checkLegalClauseCompleteness(INCOMPLETE_CONTRACT);
      expect(result.passed).toBe(false);
      const missing = result.issues.filter(i => i.type === 'missing_clause');
      expect(missing.length).toBeGreaterThanOrEqual(4);
      // Should detect: governing law, termination, limitation of liability,
      // dispute resolution, confidentiality, indemnification
      const descriptions = missing.map(i => i.description.toLowerCase());
      expect(descriptions.some(d => d.includes('governing law'))).toBe(true);
      expect(descriptions.some(d => d.includes('termination'))).toBe(true);
    });

    it('accepts custom required_clauses config', () => {
      const result = checkLegalClauseCompleteness(INCOMPLETE_CONTRACT, {
        required_clauses: ['governing law', 'payment'],
      });
      // payment IS present, governing law is NOT
      const missing = result.issues.filter(i => i.type === 'missing_clause');
      expect(missing.length).toBe(1);
      expect(missing[0].description.toLowerCase()).toContain('governing law');
    });
  });

  describe('checkLegalPartyConsistency', () => {
    it('passes when party names are consistent', () => {
      const result = checkLegalPartyConsistency(COMPLETE_CONTRACT);
      expect(result.passed).toBe(true);
    });

    it('detects party name variations', () => {
      const inconsistent = `
This Agreement is between Acme Corporation ("Company") and Beta LLC ("Contractor").
Company shall pay Contractor monthly.
Later, Acme Corp agrees to provide resources.
Beta Limited shall deliver the work.
      `.trim();
      const result = checkLegalPartyConsistency(inconsistent);
      expect(result.passed).toBe(false);
      expect(result.issues.some(i => i.type === 'party_mismatch')).toBe(true);
    });
  });

  describe('checkLegalDateConsistency', () => {
    it('passes when dates are logically consistent', () => {
      const result = checkLegalDateConsistency(COMPLETE_CONTRACT);
      expect(result.passed).toBe(true);
    });

    it('detects end date before start date', () => {
      const badDates = `
This Agreement commences on March 1, 2026 ("Effective Date").
The Agreement shall terminate on January 15, 2025.
      `.trim();
      const result = checkLegalDateConsistency(badDates);
      expect(result.passed).toBe(false);
      expect(result.issues.some(i => i.type === 'date_conflict')).toBe(true);
    });
  });

  describe('checkLegalNdaProvisions', () => {
    it('passes when all NDA provisions are present', () => {
      const result = checkLegalNdaProvisions(NDA_COMPLETE);
      expect(result.passed).toBe(true);
    });

    it('detects missing NDA provisions', () => {
      const result = checkLegalNdaProvisions(NDA_INCOMPLETE);
      expect(result.passed).toBe(false);
      const missing = result.issues.filter(i => i.type === 'missing_clause');
      // Should detect missing: confidentiality period, scope, exceptions, return/destruction
      expect(missing.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('checkLegalTerminology', () => {
    it('passes for well-drafted contract with jurisdiction', () => {
      const result = checkLegalTerminology(COMPLETE_CONTRACT);
      // May still have info-level warnings for ambiguous terms
      const nonInfo = result.issues.filter(i => i.severity !== 'info');
      expect(nonInfo).toHaveLength(0);
    });

    it('flags missing jurisdiction', () => {
      const noJurisdiction = `
This Agreement is between Party A and Party B.
Party A shall provide services. Payment terms are net 30.
      `.trim();
      const result = checkLegalTerminology(noJurisdiction);
      expect(result.passed).toBe(false);
      expect(result.issues.some(i => i.type === 'jurisdiction_issue')).toBe(true);
    });

    it('flags ambiguous terms', () => {
      const ambiguous = `
This Agreement shall be governed by the laws of the State of California.
The Contractor shall use best efforts to complete the work in a timely manner.
Payment shall be made promptly after delivery.
      `.trim();
      const result = checkLegalTerminology(ambiguous);
      const ambiguityIssues = result.issues.filter(i => i.type === 'ambiguity');
      expect(ambiguityIssues.length).toBeGreaterThanOrEqual(2);
    });
  });
});
