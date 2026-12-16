export type AgeBracket =
  | 'under35'
  | '35to44'
  | '45to54'
  | '55to64'
  | '65to74'
  | '75plus';

export const AGE_BRACKETS: { id: AgeBracket; label: string; shortLabel: string }[] = [
  { id: 'under35', label: 'Under 35', shortLabel: '<35' },
  { id: '35to44', label: '35 – 44 yrs', shortLabel: '35–44' },
  { id: '45to54', label: '45 – 54 yrs', shortLabel: '45–54' },
  { id: '55to64', label: '55 – 64 yrs', shortLabel: '55–64' },
  { id: '65to74', label: '65 – 74 yrs', shortLabel: '65–74' },
  { id: '75plus', label: '75+ yrs', shortLabel: '75+' },
];

export type MetricId =
  | 'medianSalary'
  | 'averageSalary'
  | 'taxWedge'
  | 'gdpPerCapita'
  | 'netWorthByAge';

export type SalaryBasis = 'gross' | 'net';
export type PayPeriod = 'annual' | 'monthly';
export type GdpMode = 'nominal' | 'pps';
export type WealthStat = 'mean' | 'median';
export type HouseholdProfile = 'single' | 'family2Kids';

export interface NetWorthPair {
  mean: number;
  median: number;
}

export type NetWorthByAge = Record<AgeBracket, NetWorthPair>;

export interface TaxProfile {
  /** Total OECD tax wedge at 100% average wage, single no children (% of total labor cost) */
  taxWedgeSingleAvg: number;
  /** Tax wedge for married one-earner couple with 2 children (% of total labor cost) */
  taxWedgeFamily2Kids: number;
  /** Personal income tax as % of gross wage at 100% average wage */
  incomeTaxRateAvg: number;
  /** Employee social security contributions as % of gross wage */
  employeeSscRate: number;
  /** Employer social security contributions as % added on top of gross wage */
  employerSscRate: number;
  /** Top statutory personal income tax marginal rate (%) */
  topMarginalIncomeTax: number;
  /** Progressivity slope (0.12 for flat-tax regimes, up to 0.55 for steep progressive regimes) */
  progressivity: number;
  /** Standard VAT rate (%) */
  vatRate: number;
  /** Monthly child allowance per child in EUR (indicative for 2-child household) */
  monthlyChildBenefitPerChild: number;
}

export interface BenefitsProfile {
  paidVacationDays: number;
  publicHolidays: number;
  healthcareModel: string;
  parentalLeave: string;
  unemploymentReplacementPct: number;
  pensionReplacementPct: number;
  highlights: string[];
}

export interface CountryEconomy {
  iso3: string;
  isoNumeric: string;
  name: string;
  flag: string;
  region: 'Western' | 'Northern' | 'Southern' | 'Central & Eastern';
  euMember: boolean;
  eurozone: boolean;
  currency: string;
  populationMillions: number;
  centroid: [number, number];
  smallTerritory?: boolean;
  salary: {
    averageGrossAnnual: number;
    medianGrossAnnual: number;
    averageNetAnnual: number;
    medianNetAnnual: number;
    minimumWageMonthly: number | null;
    priceLevelIndex: number;
  };
  gdp: {
    perCapitaNominalEur: number;
    perCapitaPpsEur: number;
    ppsIndex: number;
  };
  taxes: TaxProfile;
  benefits: BenefitsProfile;
  wealth: {
    medianNetWorth: number;
    meanNetWorth: number;
    homeownershipPct: number;
    byAge: NetWorthByAge;
    sourceNote: string;
  };
}
