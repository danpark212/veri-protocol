import { z } from 'zod/v4';

export const IssueSeverity = z.enum(['critical', 'warning', 'info']);
export type IssueSeverity = z.infer<typeof IssueSeverity>;

export const IssueType = z.enum([
  'hallucination',
  'inconsistency',
  'incompleteness',
  'missing_source',
  'ambiguity',
  // Legal domain
  'missing_clause',
  'party_mismatch',
  'date_conflict',
  'undefined_term',
  'jurisdiction_issue',
]);
export type IssueType = z.infer<typeof IssueType>;

export const Issue = z.object({
  severity: IssueSeverity,
  type: IssueType,
  description: z.string(),
  location: z.string().optional(),
  suggestion: z.string().optional(),
});
export type Issue = z.infer<typeof Issue>;

export const Grade = z.enum(['A+', 'A', 'B', 'C', 'F']);
export type Grade = z.infer<typeof Grade>;

export const TrustCertificate = z.object({
  score: z.number().min(0).max(100),
  grade: Grade,
  issues: z.array(Issue),
  checks_passed: z.array(z.string()),
  checks_failed: z.array(z.string()),
  metadata: z.object({
    timestamp: z.string(),
    rule_version: z.string(),
    content_hash: z.string(),
    checks_run: z.number(),
  }),
});
export type TrustCertificate = z.infer<typeof TrustCertificate>;

export const VerifyInput = z.object({
  content: z.string().min(1),
  context: z.string().min(1),
  rules: z.array(z.string()).optional(),
});
export type VerifyInput = z.infer<typeof VerifyInput>;

export function scoreToGrade(score: number): Grade {
  if (score >= 95) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 60) return 'B';
  if (score >= 40) return 'C';
  return 'F';
}
