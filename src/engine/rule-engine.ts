import { readFileSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod/v4';
import type { IssueSeverity } from '../types/trust-certificate.js';

export const RuleSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  check: z.string().min(1),
  severity: z.enum(['critical', 'warning', 'info']),
  enabled: z.boolean(),
  domain: z.array(z.string()).optional(),
  config: z.record(z.string(), z.unknown()).optional(),
});

export type Rule = z.infer<typeof RuleSchema>;

const RuleFileSchema = z.object({
  version: z.string(),
  rules: z.array(RuleSchema),
});

export class RuleEngine {
  private fileRules = new Map<string, Rule>();
  private customRules = new Map<string, Rule>();
  private yamlPath: string | null = null;

  loadFromYaml(filePath: string): void {
    this.yamlPath = filePath;
    const raw = readFileSync(filePath, 'utf-8');
    const parsed = parseYaml(raw);
    const validated = RuleFileSchema.parse(parsed);

    this.fileRules.clear();
    for (const rule of validated.rules) {
      this.fileRules.set(rule.id, rule);
    }
  }

  loadAdditionalYaml(filePath: string): void {
    const raw = readFileSync(filePath, 'utf-8');
    const parsed = parseYaml(raw);
    const validated = RuleFileSchema.parse(parsed);

    for (const rule of validated.rules) {
      this.fileRules.set(rule.id, rule);
    }
  }

  reloadFromYaml(): void {
    if (!this.yamlPath) {
      throw new Error('No YAML file loaded. Call loadFromYaml first.');
    }
    this.loadFromYaml(this.yamlPath);
  }

  addRule(rule: Rule): Rule {
    const validated = RuleSchema.parse(rule);
    if (this.fileRules.has(validated.id) || this.customRules.has(validated.id)) {
      throw new Error(`Rule "${validated.id}" already exists.`);
    }
    this.customRules.set(validated.id, validated);
    return validated;
  }

  getRules(domain?: string): Rule[] {
    const all = [...this.fileRules.values(), ...this.customRules.values()];
    if (!domain) return all;

    return all.filter(r => !r.domain || r.domain.includes(domain));
  }

  getEnabledRules(domain?: string): Rule[] {
    return this.getRules(domain).filter(r => r.enabled);
  }
}
