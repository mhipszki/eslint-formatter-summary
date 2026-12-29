import { test, expect, describe } from 'vitest';
import { aggregate } from './aggregator';
// @ts-expect-error index.js has no type declarations
import formatter from '../index.js';
import { mockLintResult } from './mock-result-factory';

describe('issue #98', () => {
  test('formatter returns the formatted string instead of logging it', () => {
    const results = [mockLintResult([['no-unused-vars', 2]])];
    const output = formatter(results);

    expect(typeof output).toBe('string');
    expect(output).toContain('no-unused-vars');
  });

  test('does not count unused disable directives as syntax errors', () => {
    const results = [mockLintResult([])];
    results[0].messages = [
      {
        ruleId: null,
        severity: 1,
        message: 'Unused eslint-disable directive (no problems were reported).',
        line: 1,
        column: 1,
      },
    ];

    expect(aggregate(results)).toEqual([
      { ruleId: 'unused eslint-disable directive', errors: 0, warnings: 1 },
    ]);
  });

  test('still labels fatal parse errors as syntax error', () => {
    const results = [mockLintResult([])];
    results[0].messages = [
      {
        ruleId: null,
        fatal: true,
        severity: 2,
        message: 'Parsing error: Unexpected token',
        line: 1,
        column: 1,
      },
    ];

    expect(aggregate(results)).toEqual([
      { ruleId: 'syntax error', errors: 1, warnings: 0 },
    ]);
  });
});
