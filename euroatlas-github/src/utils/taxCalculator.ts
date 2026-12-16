import type { CountryEconomy, HouseholdProfile } from '../types/economy';

export interface SalaryBreakdown {
  grossAnnual: number;
  grossMonthly: number;
  employerSscAnnual: number;
  totalEmployerCostAnnual: number;
  incomeTaxAnnual: number;
  employeeSscAnnual: number;
  childBenefitsAnnual: number;
  netAnnual: number;
  netMonthly: number;
  effectiveIncomeTaxPct: number;
  effectiveEmployeeSscPct: number;
  effectiveEmployeeTotalTaxPct: number;
  totalTaxWedgePct: number;
  /** Share of total employer cost going to net take-home (%) */
  takeHomeOfEmployerCostPct: number;
}

/**
 * Estimates gross-to-net salary, income tax, employee/employer SSC, and family benefits
 * calibrated to OECD Taxing Wages 2025 (2024 rules) at 100% average wage.
 */
export function calculateSalaryBreakdown(
  country: CountryEconomy,
  grossAnnual: number,
  profile: HouseholdProfile
): SalaryBreakdown {
  const safeGross = Math.max(4000, grossAnnual);
  const { taxes, salary } = country;
  const avgGross = salary.averageGrossAnnual;

  // Relative wage ratio against country average wage
  const ratio = safeGross / avgGross;

  // OECD Taxing Wages expresses incomeTaxRateAvg, employeeSscRate, and employerSscRate
  // as % of Total Labor Cost (Gross + Employer SSC). Convert to % of Gross Wage at avg wage.
  const laborCostToGross = 100 / Math.max(40, 100 - taxes.employerSscRate);
  const avgIncomeTaxOnGross = taxes.incomeTaxRateAvg * laborCostToGross;
  const avgEmployeeSscOnGross = taxes.employeeSscRate * laborCostToGross;
  const avgEmployerSscOnGross = taxes.employerSscRate * laborCostToGross;

  // Progressive effective income tax rate calibrated at ratio = 1.0
  const logShift = Math.log(Math.max(0.25, ratio));
  const rawIncomeTaxRate =
    avgIncomeTaxOnGross + taxes.progressivity * 18 * logShift;

  // Married + 2 kids gets family income tax relief (splitting/credits)
  const familyReliefRatio =
    profile === 'family2Kids'
      ? Math.max(0.45, 1 - (taxes.taxWedgeSingleAvg - taxes.taxWedgeFamily2Kids) / 48)
      : 1;

  const effectiveIncomeTaxPct = Math.max(
    0,
    Math.min(taxes.topMarginalIncomeTax * 0.88, rawIncomeTaxRate * familyReliefRatio)
  );

  // Social security ceilings soften effective SSC slightly above ~1.8x average wage
  const sscCapFactor = ratio > 1.8 ? 1.8 / ratio + (1 - 1.8 / ratio) * 0.45 : 1;
  const effectiveEmployeeSscPct = Math.max(0, avgEmployeeSscOnGross * sscCapFactor);
  const effectiveEmployerSscPct = Math.max(0, avgEmployerSscOnGross * (ratio > 2.0 ? 0.9 : 1));

  const incomeTaxAnnual = Math.round((safeGross * effectiveIncomeTaxPct) / 100);
  const employeeSscAnnual = Math.round((safeGross * effectiveEmployeeSscPct) / 100);
  const employerSscAnnual = Math.round((safeGross * effectiveEmployerSscPct) / 100);
  const totalEmployerCostAnnual = safeGross + employerSscAnnual;

  const childBenefitsAnnual =
    profile === 'family2Kids'
      ? Math.round(taxes.monthlyChildBenefitPerChild * 2 * 12)
      : 0;

  const netAnnual = Math.max(
    0,
    safeGross - incomeTaxAnnual - employeeSscAnnual + childBenefitsAnnual
  );
  const netMonthly = Math.round(netAnnual / 12);
  const grossMonthly = Math.round(safeGross / 12);

  const effectiveEmployeeTotalTaxPct =
    ((incomeTaxAnnual + employeeSscAnnual - childBenefitsAnnual) / safeGross) * 100;

  const totalTaxWedgePct =
    ((incomeTaxAnnual + employeeSscAnnual + employerSscAnnual - childBenefitsAnnual) /
      totalEmployerCostAnnual) *
    100;

  const takeHomeOfEmployerCostPct = (netAnnual / totalEmployerCostAnnual) * 100;

  return {
    grossAnnual: safeGross,
    grossMonthly,
    employerSscAnnual,
    totalEmployerCostAnnual,
    incomeTaxAnnual,
    employeeSscAnnual,
    childBenefitsAnnual,
    netAnnual,
    netMonthly,
    effectiveIncomeTaxPct,
    effectiveEmployeeSscPct,
    effectiveEmployeeTotalTaxPct,
    totalTaxWedgePct,
    takeHomeOfEmployerCostPct,
  };
}

export function formatEur(value: number, compact = false): string {
  if (compact) {
    if (Math.abs(value) >= 1_000_000) {
      return `€${(value / 1_000_000).toFixed(2)}M`;
    }
    if (Math.abs(value) >= 1_000) {
      return `€${Math.round(value / 1_000)}k`;
    }
  }
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPct(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}
