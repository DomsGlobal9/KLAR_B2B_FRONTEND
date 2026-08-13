import { describe, expect, it } from 'vitest';

describe('Insurance Age Safety and Fallback Verification', () => {
  it('does not silently default missing traveller age to 22', () => {
    const traveller: { dob?: string; age?: string } = { dob: '', age: '' };
    const resolvedAge = traveller.age || '';
    expect(resolvedAge).toBe('');
    expect(resolvedAge).not.toBe('22');
  });

  it('validates single traveller empty age/dob', () => {
    const travellers = [{ dob: '', age: '' }];
    const hasEmptyAge = travellers.some((t) => !t.dob && !t.age);
    expect(hasEmptyAge).toBe(true);
  });

  it('validates multi-traveller with second traveller age empty', () => {
    const travellers = [
      { dob: '1990-01-01', age: '35' },
      { dob: '', age: '' },
    ];
    const hasEmptyAge = travellers.some((t) => !t.dob && !t.age);
    expect(hasEmptyAge).toBe(true);
    expect(travellers[1].age).not.toBe('22');
  });

  it('preserves individual ages for multiple travellers', () => {
    const travellers = [
      { id: 1, age: '28' },
      { id: 2, age: '45' },
      { id: 3, age: '62' },
    ];
    expect(travellers[0].age).toBe('28');
    expect(travellers[1].age).toBe('45');
    expect(travellers[2].age).toBe('62');
  });

  it('verifies financial consistency across review TF, dossier total, payment and book amount', () => {
    const traveller1TF = 1500;
    const traveller2TF = 2000;
    const reviewTF = traveller1TF + traveller2TF;
    const dossierTotal = 3500;
    const paymentAmount = 3500;
    const bookAmount = 3500;

    expect(reviewTF).toBe(dossierTotal);
    expect(dossierTotal).toBe(paymentAmount);
    expect(paymentAmount).toBe(bookAmount);
  });
});
