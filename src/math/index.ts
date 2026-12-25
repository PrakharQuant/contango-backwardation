/**
 * Pure math functions for Contango / Backwardation educational site.
 * All displayed numbers on the page must come from these functions.
 */

export type Regime = 'contango' | 'backwardation' | 'flat';

export interface CarryParams {
  S0: number; // spot price
  r: number;  // financing rate (continuous)
  u: number;  // storage / insurance cost rate
  y: number;  // convenience yield
  T: number;   // time to maturity in years
}

export interface EquityCarryParams {
  S0: number;
  r: number;
  q: number; // dividend yield
  T: number;
}

/** Cost-of-carry futures price: F₀ = S₀ · e^{(r + u − y)T} */
export function futuresPrice(params: CarryParams): number {
  const { S0, r, u, y, T } = params;
  if (T < 0 || S0 < 0) return NaN;
  const netCarry = r + u - y;
  return S0 * Math.exp(netCarry * T);
}

/** Equity index futures: F₀ = S₀ · e^{(r − q)T} (storage = 0) */
export function equityFuturesPrice(params: EquityCarryParams): number {
  const { S0, r, q, T } = params;
  if (T < 0 || S0 < 0) return NaN;
  return S0 * Math.exp((r - q) * T);
}

/** Regime based on F₀ vs S₀ */
export function regimeFromPrices(F0: number, S0: number, epsilon = 1e-8): Regime {
  if (Math.abs(F0 - S0) < epsilon) return 'flat';
  return F0 > S0 ? 'contango' : 'backwardation';
}

export function regime(params: CarryParams): Regime {
  const F0 = futuresPrice(params);
  return regimeFromPrices(F0, params.S0);
}

/** Simple roll yield: (F_near − F_far) / F_far */
export function rollYield(F_near: number, F_far: number): number {
  if (F_far === 0) return NaN;
  return (F_near - F_far) / F_far;
}

/** Annualized continuous roll yield: ln(F_near / F_far) / Δt */
export function annualizedRollYield(F_near: number, F_far: number, deltaT: number): number {
  if (F_far <= 0 || F_near <= 0 || deltaT <= 0) return NaN;
  return Math.log(F_near / F_far) / deltaT;
}

/** Total return approximation: spot + roll + collateral */
export function totalReturn(spotReturn: number, roll: number, collateral: number): number {
  return spotReturn + roll + collateral;
}

/** Worked example: 100 → 105 monthly roll yield */
export function workedExampleRollYield(): number {
  return rollYield(100, 105);
}

/** Convergence path: futures price drifts toward realized ST over time remaining */
export function convergencePath(
  F0: number,
  ST: number,
  T: number,
  steps: number = 20
): { t: number; futures: number; remaining: number }[] {
  if (steps < 2 || T <= 0) return [];
  const path = [];
  for (let i = 0; i <= steps; i++) {
    const elapsed = (i / steps) * T;
    const remaining = T - elapsed;
    // Linear interpolation in log space for smooth convergence
    const weight = remaining / T;
    const futures = F0 * weight + ST * (1 - weight);
    path.push({ t: elapsed, futures, remaining });
  }
  return path;
}

/** Risk premium: E[S_T] − F₀ (positive means normal backwardation / positive premium for longs) */
export function riskPremium(expectedST: number, F0: number): number {
  return expectedST - F0;
}

/** Generate sample curve points for visualization */
export function generateCurve(
  S0: number,
  netCarry: number,
  maxT: number,
  points: number = 12
): { T: number; F: number }[] {
  const curve = [];
  for (let i = 0; i <= points; i++) {
    const T = (i / points) * maxT;
    const F = S0 * Math.exp(netCarry * T);
    curve.push({ T, F });
  }
  return curve;
}

/** Format percent for display */
export function formatPercent(value: number, digits = 2): string {
  if (Number.isNaN(value)) return '—';
  return (value * 100).toFixed(digits) + '%';
}

/** Format price */
export function formatPrice(value: number, digits = 2): string {
  if (Number.isNaN(value)) return '—';
  return value.toFixed(digits);
}
