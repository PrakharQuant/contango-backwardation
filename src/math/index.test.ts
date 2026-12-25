import { describe, it, expect } from 'vitest';
import {
  futuresPrice,
  equityFuturesPrice,
  regime,
  regimeFromPrices,
  rollYield,
  annualizedRollYield,
  totalReturn,
  workedExampleRollYield,
  convergencePath,
  riskPremium,
  generateCurve,
  formatPercent,
  formatPrice,
} from './index';

describe('futuresPrice', () => {
  it('computes cost-of-carry correctly', () => {
    const F = futuresPrice({ S0: 100, r: 0.05, u: 0.02, y: 0.01, T: 1 });
    expect(F).toBeCloseTo(100 * Math.exp(0.06), 8);
  });

  it('returns S0 when net carry is zero', () => {
    expect(futuresPrice({ S0: 50, r: 0.03, u: 0.02, y: 0.05, T: 2 })).toBeCloseTo(50);
  });

  it('handles T=0', () => {
    expect(futuresPrice({ S0: 100, r: 0.05, u: 0, y: 0, T: 0 })).toBe(100);
  });

  it('returns NaN for invalid inputs', () => {
    expect(futuresPrice({ S0: -1, r: 0, u: 0, y: 0, T: 1 })).toBeNaN();
    expect(futuresPrice({ S0: 100, r: 0, u: 0, y: 0, T: -1 })).toBeNaN();
  });
});

describe('equityFuturesPrice', () => {
  it('computes equity formula', () => {
    const F = equityFuturesPrice({ S0: 4000, r: 0.05, q: 0.02, T: 0.25 });
    expect(F).toBeCloseTo(4000 * Math.exp(0.03 * 0.25), 6);
  });

  it('returns NaN for invalid', () => {
    expect(equityFuturesPrice({ S0: -1, r: 0, q: 0, T: 1 })).toBeNaN();
  });
});

describe('regime', () => {
  it('detects contango', () => {
    expect(regime({ S0: 100, r: 0.05, u: 0.02, y: 0.01, T: 1 })).toBe('contango');
  });

  it('detects backwardation', () => {
    expect(regime({ S0: 100, r: 0.02, u: 0.01, y: 0.08, T: 1 })).toBe('backwardation');
  });

  it('detects flat', () => {
    expect(regimeFromPrices(100, 100)).toBe('flat');
    expect(regimeFromPrices(100.000000001, 100)).toBe('flat');
    expect(regimeFromPrices(99, 100)).toBe('backwardation');
  });
});

describe('rollYield', () => {
  it('computes negative roll in contango', () => {
    expect(rollYield(100, 105)).toBeCloseTo(-5 / 105, 10);
  });

  it('computes positive roll in backwardation', () => {
    expect(rollYield(105, 100)).toBeCloseTo(0.05, 10);
  });

  it('worked example matches -4.76%', () => {
    const ry = workedExampleRollYield();
    expect(ry).toBeCloseTo(-0.0476190476, 8);
    expect(formatPercent(ry, 2)).toBe('-4.76%');
  });

  it('returns NaN when F_far is 0', () => {
    expect(rollYield(100, 0)).toBeNaN();
  });
});

describe('annualizedRollYield', () => {
  it('computes continuous annualized', () => {
    const ay = annualizedRollYield(100, 105, 1 / 12);
    expect(ay).toBeCloseTo(Math.log(100 / 105) / (1 / 12), 8);
  });

  it('returns NaN for invalid', () => {
    expect(annualizedRollYield(100, 0, 0.1)).toBeNaN();
    expect(annualizedRollYield(0, 100, 0.1)).toBeNaN();
    expect(annualizedRollYield(100, 105, 0)).toBeNaN();
  });
});

describe('totalReturn', () => {
  it('sums components', () => {
    expect(totalReturn(0.05, -0.03, 0.04)).toBeCloseTo(0.06);
  });
});

describe('riskPremium', () => {
  it('computes E[ST] - F0', () => {
    expect(riskPremium(110, 105)).toBe(5);
    expect(riskPremium(100, 105)).toBe(-5);
  });
});

describe('convergencePath', () => {
  it('starts at F0 and ends at ST', () => {
    const path = convergencePath(105, 100, 1, 4);
    expect(path[0].futures).toBeCloseTo(105);
    expect(path[path.length - 1].futures).toBeCloseTo(100);
    expect(path.length).toBe(5);
  });

  it('returns empty for invalid', () => {
    expect(convergencePath(100, 100, 0)).toEqual([]);
    expect(convergencePath(100, 100, 1, 1)).toEqual([]);
  });
});

describe('generateCurve', () => {
  it('generates increasing curve in contango', () => {
    const curve = generateCurve(100, 0.05, 1, 4);
    expect(curve[0].F).toBeCloseTo(100);
    expect(curve[curve.length - 1].F).toBeGreaterThan(100);
  });
});

describe('formatters', () => {
  it('formats percent and price', () => {
    expect(formatPercent(0.0476, 2)).toBe('4.76%');
    expect(formatPercent(-0.05)).toBe('-5.00%');
    expect(formatPrice(123.456)).toBe('123.46');
    expect(formatPercent(NaN)).toBe('—');
    expect(formatPrice(NaN)).toBe('—');
  });
});
