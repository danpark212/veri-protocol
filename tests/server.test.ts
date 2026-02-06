import { describe, it, expect } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createTrustProtocolServer } from '../src/server.js';
import { TrustCertificate } from '../src/types/trust-certificate.js';

async function createTestClient() {
  const server = createTrustProtocolServer();
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  await server.connect(serverTransport);

  const client = new Client({ name: 'test-client', version: '0.1.0' });
  await client.connect(clientTransport);

  return { client, server };
}

describe('MCP Server', () => {
  it('lists verify_output tool', async () => {
    const { client } = await createTestClient();
    const { tools } = await client.listTools();
    const names = tools.map(t => t.name);
    expect(names).toContain('verify_output');
  });

  it('verify_output returns valid TrustCertificate', async () => {
    const { client } = await createTestClient();
    const result = await client.callTool({
      name: 'verify_output',
      arguments: {
        content: `# Report\n\nRevenue was $10M.\n\nExpenses were $6M.\n\nNet profit: $4M.\n\nSources:\n- Internal records`,
        context: 'Financial report',
      },
    });

    expect(result.isError).toBeFalsy();

    const content = result.content as Array<{ type: string; text: string }>;
    expect(content[0].type).toBe('text');

    const certificate = JSON.parse(content[0].text);
    const parsed = TrustCertificate.safeParse(certificate);
    expect(parsed.success).toBe(true);
  });

  it('verify_output rejects empty content', async () => {
    const { client } = await createTestClient();
    const result = await client.callTool({
      name: 'verify_output',
      arguments: {
        content: '',
        context: 'test',
      },
    });

    expect(result.isError).toBe(true);
  });

  it('verify_output accepts optional rules filter', async () => {
    const { client } = await createTestClient();
    const result = await client.callTool({
      name: 'verify_output',
      arguments: {
        content: `# Report\n\nData here.\n\nMore data.\n\nSources:\n- ref`,
        context: 'test',
        rules: ['completeness'],
      },
    });

    expect(result.isError).toBeFalsy();
    const cert = JSON.parse((result.content as Array<{ text: string }>)[0].text);
    expect(cert.metadata.checks_run).toBe(1);
  });

  describe('get_verification_rules', () => {
    it('is listed as a tool', async () => {
      const { client } = await createTestClient();
      const { tools } = await client.listTools();
      expect(tools.map(t => t.name)).toContain('get_verification_rules');
    });

    it('returns default rules', async () => {
      const { client } = await createTestClient();
      const result = await client.callTool({
        name: 'get_verification_rules',
        arguments: {},
      });

      expect(result.isError).toBeFalsy();
      const rules = JSON.parse((result.content as Array<{ text: string }>)[0].text);
      expect(rules.length).toBeGreaterThanOrEqual(3);
      expect(rules[0]).toHaveProperty('id');
      expect(rules[0]).toHaveProperty('check');
    });

    it('filters by domain', async () => {
      const { client } = await createTestClient();

      // First add a domain-specific rule
      await client.callTool({
        name: 'add_custom_rule',
        arguments: {
          id: 'legal-test',
          name: 'Legal test rule',
          description: 'Only for legal',
          check: 'completeness',
          severity: 'warning',
          domain: ['legal'],
        },
      });

      const result = await client.callTool({
        name: 'get_verification_rules',
        arguments: { domain: 'legal' },
      });

      const rules = JSON.parse((result.content as Array<{ text: string }>)[0].text);
      expect(rules.some((r: { id: string }) => r.id === 'legal-test')).toBe(true);

      // Finance should NOT have the legal rule
      const finResult = await client.callTool({
        name: 'get_verification_rules',
        arguments: { domain: 'finance' },
      });
      const finRules = JSON.parse((finResult.content as Array<{ text: string }>)[0].text);
      expect(finRules.some((r: { id: string }) => r.id === 'legal-test')).toBe(false);
    });
  });

  describe('add_custom_rule', () => {
    it('is listed as a tool', async () => {
      const { client } = await createTestClient();
      const { tools } = await client.listTools();
      expect(tools.map(t => t.name)).toContain('add_custom_rule');
    });

    it('adds a custom rule and returns it', async () => {
      const { client } = await createTestClient();
      const result = await client.callTool({
        name: 'add_custom_rule',
        arguments: {
          id: 'custom-test-1',
          name: 'Test Rule',
          description: 'A test rule',
          check: 'source_attribution',
          severity: 'info',
        },
      });

      expect(result.isError).toBeFalsy();
      const added = JSON.parse((result.content as Array<{ text: string }>)[0].text);
      expect(added.id).toBe('custom-test-1');
      expect(added.enabled).toBe(true);
    });

    it('rejects duplicate rule id', async () => {
      const { client } = await createTestClient();
      const rule = {
        id: 'dup-rule',
        name: 'Dup',
        description: 'test',
        check: 'completeness',
        severity: 'warning',
      };

      await client.callTool({ name: 'add_custom_rule', arguments: rule });
      const result = await client.callTool({ name: 'add_custom_rule', arguments: rule });
      expect(result.isError).toBe(true);
    });

    it('custom rule is used by verify_output', async () => {
      const { client } = await createTestClient();

      // Add an extra source_attribution check
      await client.callTool({
        name: 'add_custom_rule',
        arguments: {
          id: 'extra-source',
          name: 'Extra Source Check',
          description: 'Duplicate source check',
          check: 'source_attribution',
          severity: 'critical',
        },
      });

      // Verify content without sources → should get 2 missing_source issues
      const result = await client.callTool({
        name: 'verify_output',
        arguments: {
          content: '# Report\n\nRevenue was $10M.\n\nExpenses were $6M.\n\nAll good.',
          context: 'test',
        },
      });

      const cert = JSON.parse((result.content as Array<{ text: string }>)[0].text);
      const sourceIssues = cert.issues.filter((i: { type: string }) => i.type === 'missing_source');
      expect(sourceIssues.length).toBe(2);
    });
  });

  describe('legal domain integration', () => {
    it('get_verification_rules with domain=legal returns legal rules', async () => {
      const { client } = await createTestClient();
      const result = await client.callTool({
        name: 'get_verification_rules',
        arguments: { domain: 'legal' },
      });

      const rules = JSON.parse((result.content as Array<{ text: string }>)[0].text);
      const legalIds = rules.map((r: { id: string }) => r.id);
      expect(legalIds).toContain('legal-clause-completeness');
      expect(legalIds).toContain('legal-nda-provisions');
      expect(legalIds).toContain('legal-terminology');
    });

    it('verify_output with domain=legal runs legal checks on contract', async () => {
      const { client } = await createTestClient();
      const incompleteContract = [
        'SERVICES AGREEMENT',
        '',
        'This Agreement is between Acme Corp and Beta LLC.',
        '',
        '1. SERVICES',
        'Contractor shall provide consulting services.',
        '',
        '2. PAYMENT',
        'Company shall pay $10,000 per month.',
      ].join('\n');

      const result = await client.callTool({
        name: 'verify_output',
        arguments: {
          content: incompleteContract,
          context: 'legal',
        },
      });

      const cert = JSON.parse((result.content as Array<{ text: string }>)[0].text);
      // Should run legal checks AND detect missing clauses
      expect(cert.checks_failed).toContain('legal_clause_completeness');
      expect(cert.issues.some((i: { type: string }) => i.type === 'missing_clause')).toBe(true);
    });

    it('verify_output with domain=legal runs NDA checks', async () => {
      const { client } = await createTestClient();
      const bareNda = [
        'NON-DISCLOSURE AGREEMENT',
        '',
        'The parties agree to keep information confidential.',
        'Information shared shall not be disclosed to third parties.',
      ].join('\n');

      const result = await client.callTool({
        name: 'verify_output',
        arguments: {
          content: bareNda,
          context: 'legal',
        },
      });

      const cert = JSON.parse((result.content as Array<{ text: string }>)[0].text);
      expect(cert.checks_failed).toContain('legal_nda_provisions');
    });
  });
});
