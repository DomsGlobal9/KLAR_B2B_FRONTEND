import { describe, expect, it } from 'vitest';
import {
  getInsuranceAgentCommission,
  getInsuranceFareTotal,
  getInsurancePlanPrice,
} from '@/utils/insuranceUtils';

const SD = '2025-06-16';
const ED = '2025-06-20'; // 5-day trip

/** Search-shape plan: `pfd.ppd.ppdf[days]` -> one fare-component row per traveller. */
const searchPlan = (rows: any[], days = '5') => ({
  pfd: { ppd: { ppdf: { [days]: rows } } },
});

/** Review/Book-shape plan: one fare block per traveller, plus aggregated `tfd`. */
const reviewPlan = (ifcs: any[], tfd?: any) => ({
  iti: ifcs.map((ifc) => ({ fd: { ifc } })),
  ...(tfd ? { tfd: { ifc: tfd } } : {}),
});

// The reported case: age 35, single traveller.
const REPORTED = { age: 35, ifc: { BXP: 26.95, SPGST: 415.68, SP: 2309.32, AC: 1039, TF: 2725, BXPGST: 4.85 } };

describe('TripSafe fare identities (contract proof)', () => {
  // NF = TF - AC + ACTDS, verbatim from TripSafe v6.0 sample responses.
  const samples = [
    { name: 'book sample (AC 278)', AC: 278.0, ACTDS: 5.56, TF: 730.0, NF: 457.56, BXPGST: 1.8 },
    { name: 'book sample (AC 614)', AC: 614.0, ACTDS: 12.28, TF: 1610.0, NF: 1008.28, BXPGST: 1.8 },
    // Search-response sample carries no BXP/BXPGST at all, yet the identity still closes.
    { name: 'search sample (AC 3822)', AC: 3822.0, ACTDS: 76.44, TF: 8200.0, NF: 4454.44, BXPGST: undefined },
  ];

  it.each(samples)('$name: NF = TF - AC + ACTDS holds with raw AC', ({ AC, ACTDS, TF, NF }) => {
    expect(TF - AC + ACTDS).toBeCloseTo(NF, 2);
  });

  it.each(samples.filter((s) => s.BXPGST !== undefined))(
    '$name: AC - BXPGST breaks the identity',
    ({ AC, ACTDS, TF, NF, BXPGST }) => {
      expect(TF - (AC - (BXPGST as number)) + ACTDS).not.toBeCloseTo(NF, 2);
    },
  );
});

describe('getInsuranceAgentCommission', () => {
  it('returns raw AC for the reported case, not AC - BXPGST', () => {
    const commission = getInsuranceAgentCommission(searchPlan([REPORTED]), SD, ED);
    expect(commission).toBe(1039);
    expect(commission).not.toBe(1034.15);
  });

  it('leaves the reported selling price untouched (SP + SPGST = TF)', () => {
    expect(getInsurancePlanPrice(searchPlan([REPORTED]), SD, ED)).toBe(2725);
  });

  it('sums across multiple travellers of differing ages', () => {
    const plan = searchPlan([
      REPORTED,
      { age: 61, ifc: { AC: 1500.5, TF: 4000, SP: 3389.83, SPGST: 610.17, BXPGST: 9.1 } },
      { age: 8, ifc: { AC: 200.25, TF: 900, SP: 762.71, SPGST: 137.29 } },
    ]);
    expect(getInsuranceAgentCommission(plan, SD, ED)).toBeCloseTo(2739.75, 2);
    expect(getInsurancePlanPrice(plan, SD, ED)).toBe(7625);
  });

  it('sums per traveller on the review/book shape', () => {
    const plan = reviewPlan([{ AC: 278, TF: 730 }, { AC: 278, TF: 730 }]);
    expect(getInsuranceAgentCommission(plan)).toBe(556);
  });

  it('falls back to the aggregated tfd total when travellers carry no AC', () => {
    const plan = reviewPlan([{ TF: 730 }], { AC: 278, TF: 730 });
    expect(getInsuranceAgentCommission(plan)).toBe(278);
  });

  it('is unaffected by a missing BXPGST', () => {
    const withGst = searchPlan([{ ifc: { AC: 1039, TF: 2725, BXPGST: 4.85 } }]);
    const withoutGst = searchPlan([{ ifc: { AC: 1039, TF: 2725 } }]);
    expect(getInsuranceAgentCommission(withoutGst, SD, ED)).toBe(
      getInsuranceAgentCommission(withGst, SD, ED),
    );
  });

  it('handles BXPGST = 0 and AC = 0 without NaN or negatives', () => {
    expect(getInsuranceAgentCommission(searchPlan([{ ifc: { AC: 1039, BXPGST: 0 } }]), SD, ED)).toBe(1039);
    expect(getInsuranceAgentCommission(searchPlan([{ ifc: { AC: 0, TF: 2725 } }]), SD, ED)).toBe(0);
  });

  it('keeps decimal precision', () => {
    expect(getInsuranceAgentCommission(searchPlan([{ ifc: { AC: 1034.15 } }]), SD, ED)).toBeCloseTo(1034.15, 2);
  });

  it('degrades to 0 rather than NaN on missing/garbage input', () => {
    for (const plan of [null, undefined, {}, { pfd: {} }, searchPlan([]), searchPlan([{ ifc: { AC: 'x' } }])]) {
      const result = getInsuranceAgentCommission(plan as any, SD, ED);
      expect(Number.isNaN(result)).toBe(false);
      expect(result).toBe(0);
    }
  });

  it('picks the same day bucket as the price calculation', () => {
    // Trip is 5 days; only a 3-day and a 30-day bucket exist -> both must use "3".
    const plan = {
      pfd: {
        ppd: {
          ppdf: {
            '3': [{ ifc: { AC: 100, TF: 500 } }],
            '30': [{ ifc: { AC: 900, TF: 4000 } }],
          },
        },
      },
    };
    expect(getInsuranceAgentCommission(plan, SD, ED)).toBe(100);
    expect(getInsurancePlanPrice(plan, SD, ED)).toBe(500);
  });
});

describe('getInsuranceFareTotal', () => {
  it('totals ACTDS and NF for the earnings breakdown', () => {
    const plan = reviewPlan([{ AC: 614, ACTDS: 12.28, NF: 1008.28, TF: 1610 }]);
    expect(getInsuranceFareTotal(plan, 'ACTDS')).toBeCloseTo(12.28, 2);
    expect(getInsuranceFareTotal(plan, 'NF')).toBeCloseTo(1008.28, 2);
  });

  it('returns 0 for an absent component instead of NaN', () => {
    expect(getInsuranceFareTotal(reviewPlan([{ AC: 614 }]), 'ACTDS')).toBe(0);
  });
});
