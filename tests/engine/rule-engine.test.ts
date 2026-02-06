import { describe, it, expect, beforeEach } from 'vitest';
import { RuleEngine, type Rule } from '../../src/engine/rule-engine.js';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_RULES_PATH = resolve(__dirname, '../../src/rules/default.yaml');

describe('RuleEngine', () => {
  let engine: RuleEngine;

  beforeEach(() => {
    engine = new RuleEngine();
  });

  describe('loadFromYaml', () => {
    it('loads rules from default.yaml', () => {
      engine.loadFromYaml(DEFAULT_RULES_PATH);
      const rules = engine.getRules();
      expect(rules.length).toBeGreaterThanOrEqual(3);
    });

    it('loaded rules have required fields', () => {
      engine.loadFromYaml(DEFAULT_RULES_PATH);
      const rules = engine.getRules();
      for (const rule of rules) {
        expect(rule.id).toBeTruthy();
        expect(rule.name).toBeTruthy();
        expect(rule.check).toBeTruthy();
        expect(typeof rule.enabled).toBe('boolean');
      }
    });

    it('throws on non-existent file', () => {
      expect(() => engine.loadFromYaml('/nonexistent.yaml')).toThrow();
    });
  });

  describe('getRules', () => {
    beforeEach(() => {
      engine.loadFromYaml(DEFAULT_RULES_PATH);
    });

    it('returns all rules without domain filter', () => {
      const rules = engine.getRules();
      expect(rules.length).toBeGreaterThanOrEqual(3);
    });

    it('filters by domain when specified', () => {
      engine.addRule({
        id: 'legal-only',
        name: 'Legal check',
        description: 'Legal-specific rule',
        check: 'completeness',
        severity: 'warning',
        enabled: true,
        domain: ['legal'],
      });
      const legalRules = engine.getRules('legal');
      const financeRules = engine.getRules('finance');
      expect(legalRules.some(r => r.id === 'legal-only')).toBe(true);
      expect(financeRules.some(r => r.id === 'legal-only')).toBe(false);
    });

    it('includes rules with no domain (universal) in all domain queries', () => {
      engine.loadFromYaml(DEFAULT_RULES_PATH);
      const rules = engine.getRules('legal');
      // Universal rules (no domain) should appear in any domain query
      const universalRules = engine.getRules().filter(r => !r.domain);
      for (const ur of universalRules) {
        expect(rules.some(r => r.id === ur.id)).toBe(true);
      }
    });
  });

  describe('getEnabledRules', () => {
    it('only returns enabled rules', () => {
      engine.addRule({
        id: 'enabled-one',
        name: 'Enabled',
        description: 'test',
        check: 'completeness',
        severity: 'warning',
        enabled: true,
      });
      engine.addRule({
        id: 'disabled-one',
        name: 'Disabled',
        description: 'test',
        check: 'completeness',
        severity: 'warning',
        enabled: false,
      });
      const enabled = engine.getEnabledRules();
      expect(enabled.some(r => r.id === 'enabled-one')).toBe(true);
      expect(enabled.some(r => r.id === 'disabled-one')).toBe(false);
    });
  });

  describe('addRule', () => {
    it('adds a custom rule', () => {
      const rule: Rule = {
        id: 'custom-1',
        name: 'Custom check',
        description: 'A custom rule',
        check: 'completeness',
        severity: 'warning',
        enabled: true,
      };
      const added = engine.addRule(rule);
      expect(added.id).toBe('custom-1');
      expect(engine.getRules()).toContainEqual(added);
    });

    it('rejects duplicate id', () => {
      const rule: Rule = {
        id: 'dup',
        name: 'First',
        description: 'test',
        check: 'completeness',
        severity: 'warning',
        enabled: true,
      };
      engine.addRule(rule);
      expect(() => engine.addRule({ ...rule, name: 'Second' })).toThrow(/already exists/);
    });

    it('supports config on custom rules', () => {
      const rule: Rule = {
        id: 'with-config',
        name: 'Configured',
        description: 'Has config',
        check: 'completeness',
        severity: 'critical',
        enabled: true,
        config: { min_length: 200 },
      };
      engine.addRule(rule);
      const found = engine.getRules().find(r => r.id === 'with-config');
      expect(found?.config?.min_length).toBe(200);
    });
  });

  describe('hot reload', () => {
    it('reloadFromYaml replaces file-loaded rules but keeps custom rules', () => {
      engine.loadFromYaml(DEFAULT_RULES_PATH);
      engine.addRule({
        id: 'custom-keep',
        name: 'Keep me',
        description: 'Should survive reload',
        check: 'completeness',
        severity: 'info',
        enabled: true,
      });
      const beforeCount = engine.getRules().length;

      engine.reloadFromYaml();
      const after = engine.getRules();
      expect(after.some(r => r.id === 'custom-keep')).toBe(true);
      expect(after.length).toBe(beforeCount);
    });
  });
});
