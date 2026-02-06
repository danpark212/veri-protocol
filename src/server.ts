import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod/v4';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyOutput } from './engine/verify.js';
import { RuleEngine } from './engine/rule-engine.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_RULES_PATH = resolve(__dirname, 'rules/default.yaml');
const LEGAL_RULES_PATH = resolve(__dirname, 'rules/legal.yaml');

export function createTrustProtocolServer(): McpServer {
  const server = new McpServer({
    name: 'ai-trust-protocol',
    version: '0.1.0',
  });

  const ruleEngine = new RuleEngine();
  ruleEngine.loadFromYaml(DEFAULT_RULES_PATH);
  ruleEngine.loadAdditionalYaml(LEGAL_RULES_PATH);

  // --- verify_output ---
  server.tool(
    'verify_output',
    'Verify AI-generated content and return a TrustCertificate with score, grade, and issues.',
    {
      content: z.string().min(1).describe('The AI-generated content to verify'),
      context: z.string().min(1).describe('Context about what the content is (e.g. "legal contract", "financial report")'),
      rules: z.array(z.string()).optional().describe('Optional list of specific check types or rule IDs to apply'),
    },
    async ({ content, context, rules }) => {
      const certificate = verifyOutput({ content, context, rules }, ruleEngine);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(certificate, null, 2) }],
      };
    },
  );

  // --- get_verification_rules ---
  server.tool(
    'get_verification_rules',
    'List available verification rules. Optionally filter by domain.',
    {
      domain: z.string().optional().describe('Filter rules by domain (e.g. "legal", "finance", "medical")'),
    },
    async ({ domain }) => {
      const rules = domain ? ruleEngine.getRules(domain) : ruleEngine.getRules();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(rules, null, 2) }],
      };
    },
  );

  // --- add_custom_rule ---
  server.tool(
    'add_custom_rule',
    'Add a custom verification rule at runtime.',
    {
      id: z.string().min(1).describe('Unique rule identifier'),
      name: z.string().min(1).describe('Human-readable rule name'),
      description: z.string().describe('What this rule checks'),
      check: z.string().min(1).describe('Check type to run (completeness, consistency, source_attribution)'),
      severity: z.enum(['critical', 'warning', 'info']).describe('Issue severity when check fails'),
      domain: z.array(z.string()).optional().describe('Restrict rule to specific domains'),
      config: z.record(z.string(), z.unknown()).optional().describe('Check-specific configuration'),
    },
    async (params) => {
      try {
        const added = ruleEngine.addRule({ ...params, enabled: true });
        return {
          content: [{ type: 'text' as const, text: JSON.stringify(added, null, 2) }],
        };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: 'text' as const, text: (err as Error).message }],
        };
      }
    },
  );

  return server;
}
