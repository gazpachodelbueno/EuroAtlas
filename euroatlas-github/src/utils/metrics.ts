import { scaleQuantize } from 'd3-scale';
import type {
  AgeBracket,
  CountryEconomy,
  GdpMode,
  MetricId,
  PayPeriod,
  SalaryBasis,
  WealthStat,
} from '../types/economy';
import { AGE_BRACKETS } from '../types/economy';
import { formatEur, formatPct } from './taxCalculator';

export interface MetricState {
  metric: MetricId;
  salaryBasis: SalaryBasis;
  payPeriod: PayPeriod;
  gdpMode: GdpMode;
  ageBracket: AgeBracket;
  wealthStat: WealthStat;
}

export interface MetricMeta {
  id: MetricId;
  title: string;
  shortLabel: string;
  subtitle: string;
  palette: string[];
  unitHint: string;
}

const SALARY_PALETTE = [
  '#E0F2FE',
  '#BAE6FD',
  '#7DD3FC',
  '#38BDF8',
  '#0284C7',
  '#0369A1',
  '#1E3A5F',
];

const TAX_PALETTE = [
  '#FEF3C7',
  '#FDE68A',
  '#FCD34D',
  '#F59E0B',
  '#EA580C',
  '#C2410C',
  '#7C2D12',
];

const GDP_PALETTE = [
  '#DCFCE7',
  '#BBF7D0',
  '#86EFAC',
  '#34D399',
  '#059669',
  '#047857',
  '#064E3B',
];

const WEALTH_PALETTE = [
  '#EDE9FE',
  '#DDD6FE',
  '#C4B5FD',
  '#A78BFA',
  '#7C3AED',
  '#5B21B6',
  '#3B0764',
];

export function getMetricMeta(state: MetricState): MetricMeta {
  const periodLabel = state.payPeriod === 'annual' ? 'Annual' : 'Monthly';
  const basisLabel = state.salaryBasis === 'gross' ? 'Gross' : 'Net Take-Home';

  switch (state.metric) {
    case 'medianSalary':
      return {
        id: 'medianSalary',
        title: `Median Salary (${basisLabel}, ${periodLabel})`,
        shortLabel: 'Median Salary',
        subtitle: 'Estimated full-time equivalent midpoint earnings in EUR',
        palette: SALARY_PALETTE,
        unitHint: 'EUR',
      };
    case 'averageSalary':
      return {
        id: 'averageSalary',
        title: `Average Salary (${basisLabel}, ${periodLabel})`,
        shortLabel: 'Average Salary',
        subtitle: 'Eurostat FTE adjusted mean salary in EUR',
        palette: SALARY_PALETTE,
        unitHint: 'EUR',
      };
    case 'taxWedge':
      return {
        id: 'taxWedge',
        title: 'Total Tax Wedge (Single, Avg Wage)',
        shortLabel: 'Tax Wedge',
        subtitle: 'Income tax + employee & employer SSC as % of total labor cost (OECD 2025)',
        palette: TAX_PALETTE,
        unitHint: '% of labor cost',
      };
    case 'gdpPerCapita':
      return {
        id: 'gdpPerCapita',
        title:
          state.gdpMode === 'nominal'
            ? 'GDP (PIB) per Capita — Nominal EUR'
            : 'GDP (PIB) per Capita — Purchasing Power (PPS)',
        shortLabel: 'GDP / PIB per Capita',
        subtitle:
          state.gdpMode === 'nominal'
            ? 'Nominal economic output per resident (Eurostat)'
            : 'Price-level adjusted output per resident (EU-27 = €41.6k)',
        palette: GDP_PALETTE,
        unitHint: 'EUR',
      };
    case 'netWorthByAge': {
      const bracket = AGE_BRACKETS.find((b) => b.id === state.ageBracket)?.label ?? '';
      const statLabel = state.wealthStat === 'median' ? 'Median' : 'Average (Mean)';
      return {
        id: 'netWorthByAge',
        title: `${statLabel} Net Worth — Age ${bracket}`,
        shortLabel: 'Net Worth by Age',
        subtitle: 'Household assets minus liabilities (ECB HFCS & national wealth surveys)',
        palette: WEALTH_PALETTE,
        unitHint: 'EUR per household',
      };
    }
  }
}

export function getMetricValue(country: CountryEconomy, state: MetricState): number {
  const divisor = state.payPeriod === 'monthly' ? 12 : 1;

  switch (state.metric) {
    case 'medianSalary': {
      const raw =
        state.salaryBasis === 'gross'
          ? country.salary.medianGrossAnnual
          : country.salary.medianNetAnnual;
      return Math.round(raw / divisor);
    }
    case 'averageSalary': {
      const raw =
        state.salaryBasis === 'gross'
          ? country.salary.averageGrossAnnual
          : country.salary.averageNetAnnual;
      return Math.round(raw / divisor);
    }
    case 'taxWedge':
      return country.taxes.taxWedgeSingleAvg;
    case 'gdpPerCapita':
      return state.gdpMode === 'nominal'
        ? country.gdp.perCapitaNominalEur
        : country.gdp.perCapitaPpsEur;
    case 'netWorthByAge':
      return country.wealth.byAge[state.ageBracket][state.wealthStat];
  }
}

export function formatMetricValue(
  value: number,
  metric: MetricId,
  compact = false
): string {
  if (metric === 'taxWedge') {
    return formatPct(value, 1);
  }
  return formatEur(value, compact);
}

export function createMetricColorScale(
  countries: CountryEconomy[],
  state: MetricState
) {
  const values = countries.map((c) => getMetricValue(c, state));
  const min = Math.min(...values);
  const max = Math.max(...values);

  // Cap extreme outliers (e.g. Luxembourg GDP/wealth) at 92nd percentile for better visual spread
  const sorted = [...values].sort((a, b) => a - b);
  const p94 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.93))];
  const domainMax = max > p94 * 1.45 ? p94 * 1.15 : max;

  const meta = getMetricMeta(state);
  const scale = scaleQuantize<string>()
    .domain([min, domainMax])
    .range(meta.palette);

  return {
    scale,
    min,
    max,
    domainMax,
    palette: meta.palette,
  };
}
