import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  Calculator,
  Calendar,
  HeartPulse,
  Home,
  Info,
  Landmark,
  Percent,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  AGE_BRACKETS,
  type AgeBracket,
  type CountryEconomy,
  type HouseholdProfile,
  type WealthStat,
} from '../types/economy';
import { EUROPEAN_BENCHMARKS } from '../data/europeData';
import { calculateSalaryBreakdown, formatEur, formatPct } from '../utils/taxCalculator';

interface CountryDetailDrawerProps {
  country: CountryEconomy;
  selectedAgeBracket: AgeBracket;
  onSelectAgeBracket: (bracket: AgeBracket) => void;
  wealthStat: WealthStat;
  onChangeWealthStat: (stat: WealthStat) => void;
}

type DrawerTab = 'overview' | 'taxCalc' | 'benefits' | 'wealth';

export const CountryDetailDrawer: React.FC<CountryDetailDrawerProps> = ({
  country,
  selectedAgeBracket,
  onSelectAgeBracket,
  wealthStat,
  onChangeWealthStat,
}) => {
  const [activeTab, setActiveTab] = useState<DrawerTab>('overview');
  const [simGross, setSimGross] = useState<number>(country.salary.averageGrossAnnual);
  const [profile, setProfile] = useState<HouseholdProfile>('single');

  // Reset simulator default salary when user clicks a different country
  useEffect(() => {
    setSimGross(country.salary.averageGrossAnnual);
  }, [country.iso3, country.salary.averageGrossAnnual]);

  const breakdown = useMemo(
    () => calculateSalaryBreakdown(country, simGross, profile),
    [country, simGross, profile]
  );

  const maxAgeWealth = useMemo(() => {
    const vals = AGE_BRACKETS.map((b) => country.wealth.byAge[b.id][wealthStat]);
    return Math.max(...vals, 1);
  }, [country, wealthStat]);

  const tabs: { id: DrawerTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'taxCalc', label: 'Tax Calc' },
    { id: 'benefits', label: 'Benefits' },
    { id: 'wealth', label: 'Net Worth' },
  ];

  const vsEuSalaryPct =
    ((country.salary.averageGrossAnnual - EUROPEAN_BENCHMARKS.averageGrossSalary) /
      EUROPEAN_BENCHMARKS.averageGrossSalary) *
    100;

  return (
    <aside className="bg-white rounded-2xl border border-slate-200/90 shadow-sm flex flex-col overflow-hidden h-full">
      {/* Country Header */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-br from-slate-50/80 to-white">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl leading-none" role="img" aria-label={country.name}>
              {country.flag}
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900 leading-tight">
                {country.name}
              </h2>
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {country.region} Europe
                </span>
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                    country.euMember
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {country.euMember ? 'EU-27' : 'Non-EU (EFTA/UK)'}
                </span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {country.currency}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[11px] text-slate-400">Population</div>
            <div className="text-sm font-semibold font-mono-num text-slate-700">
              {country.populationMillions.toFixed(2)}M
            </div>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="grid grid-cols-4 gap-1 mt-4 p-1 bg-slate-100/90 rounded-xl">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
        {activeTab === 'overview' && (
          <>
            {/* Salary Grid */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5" />
                  Annual &amp; Monthly Earnings
                </h3>
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                    vsEuSalaryPct >= 0
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {vsEuSalaryPct >= 0 ? '+' : ''}
                  {vsEuSalaryPct.toFixed(0)}% vs EU avg
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[11px] text-slate-500">Median Gross / yr</div>
                  <div className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">
                    {formatEur(country.salary.medianGrossAnnual)}
                  </div>
                  <div className="text-[11px] font-mono-num text-slate-500 mt-0.5">
                    Net: {formatEur(country.salary.medianNetAnnual)}/yr
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[11px] text-slate-500">Average Gross / yr</div>
                  <div className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">
                    {formatEur(country.salary.averageGrossAnnual)}
                  </div>
                  <div className="text-[11px] font-mono-num text-slate-500 mt-0.5">
                    Net: {formatEur(country.salary.averageNetAnnual)}/yr
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-100">
                  <div className="text-[11px] text-sky-800">Median Net / month</div>
                  <div className="text-base font-bold font-mono-num text-sky-950 mt-0.5">
                    {formatEur(Math.round(country.salary.medianNetAnnual / 12))}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-100">
                  <div className="text-[11px] text-sky-800">Price Level (EU=100)</div>
                  <div className="text-base font-bold font-mono-num text-sky-950 mt-0.5">
                    {country.salary.priceLevelIndex}
                    <span className="text-[11px] font-normal text-sky-700 ml-1">
                      ({country.salary.priceLevelIndex > 100 ? 'Above' : 'Below'} EU)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* GDP (PIB) & Tax Wedge */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
                <Landmark className="w-3.5 h-3.5" />
                Macro Economy &amp; Labor Taxes
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                  <div className="text-[11px] text-emerald-800">GDP (PIB) / capita</div>
                  <div className="text-lg font-bold font-mono-num text-emerald-950 mt-0.5">
                    {formatEur(country.gdp.perCapitaNominalEur)}
                  </div>
                  <div className="text-[11px] font-mono-num text-emerald-700 mt-0.5">
                    PPS: {formatEur(country.gdp.perCapitaPpsEur)} ({country.gdp.ppsIndex} idx)
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100">
                  <div className="text-[11px] text-amber-900">OECD Tax Wedge</div>
                  <div className="text-lg font-bold font-mono-num text-amber-950 mt-0.5">
                    {formatPct(country.taxes.taxWedgeSingleAvg)}
                  </div>
                  <div className="text-[11px] font-mono-num text-amber-800 mt-0.5">
                    Family (2 kids): {formatPct(country.taxes.taxWedgeFamily2Kids)}
                  </div>
                </div>
              </div>
            </div>

            {/* Wealth Snapshot */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5" />
                  Household Net Worth
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('wealth')}
                  className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  View by age →
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 rounded-xl bg-violet-50/60 border border-violet-100">
                  <div className="text-[10px] text-violet-800">Median</div>
                  <div className="text-sm font-bold font-mono-num text-violet-950 mt-0.5">
                    {formatEur(country.wealth.medianNetWorth, true)}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-violet-50/60 border border-violet-100">
                  <div className="text-[10px] text-violet-800">Average (Mean)</div>
                  <div className="text-sm font-bold font-mono-num text-violet-950 mt-0.5">
                    {formatEur(country.wealth.meanNetWorth, true)}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] text-slate-500">Homeownership</div>
                  <div className="text-sm font-bold font-mono-num text-slate-900 mt-0.5">
                    {formatPct(country.wealth.homeownershipPct)}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick CTA to Tax Calc */}
            <button
              type="button"
              onClick={() => setActiveTab('taxCalc')}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-900 text-white text-xs font-semibold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              Simulate Your Gross-to-Net Salary in {country.name}
            </button>
          </>
        )}

        {activeTab === 'taxCalc' && (
          <div className="space-y-4">
            {/* Gross Salary Input & Presets */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="gross-salary-input"
                  className="text-xs font-semibold text-slate-700"
                >
                  Gross Annual Salary (EUR)
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSimGross(country.salary.medianGrossAnnual)}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Median
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimGross(country.salary.averageGrossAnnual)}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Average
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  id="gross-salary-input"
                  type="range"
                  min={10000}
                  max={200000}
                  step={1000}
                  value={Math.min(200000, simGross)}
                  onChange={(e) => setSimGross(Number(e.target.value))}
                  className="euro-slider flex-1"
                />
                <input
                  type="number"
                  min={4000}
                  max={1000000}
                  step={1000}
                  value={simGross}
                  onChange={(e) => setSimGross(Number(e.target.value) || 0)}
                  className="w-24 px-2.5 py-1.5 text-right text-sm font-mono-num font-semibold bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              {/* Household Profile Toggle */}
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setProfile('single')}
                  className={`py-1.5 px-2.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
                    profile === 'single'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  Single (No Kids)
                </button>
                <button
                  type="button"
                  onClick={() => setProfile('family2Kids')}
                  className={`py-1.5 px-2.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
                    profile === 'family2Kids'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  Couple + 2 Kids
                </button>
              </div>
            </div>

            {/* Take-Home Highlight */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="text-[11px] font-medium text-emerald-800">
                  Estimated Net / Month
                </div>
                <div className="text-2xl font-bold font-mono-num text-emerald-950 mt-0.5">
                  {formatEur(breakdown.netMonthly)}
                </div>
                <div className="text-[11px] font-mono-num text-emerald-700 mt-0.5">
                  {formatEur(breakdown.netAnnual)} / year
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
                <div className="text-[11px] font-medium text-amber-900">
                  Total Tax Wedge
                </div>
                <div className="text-2xl font-bold font-mono-num text-amber-950 mt-0.5">
                  {formatPct(breakdown.totalTaxWedgePct)}
                </div>
                <div className="text-[11px] font-mono-num text-amber-800 mt-0.5">
                  Employee eff. tax: {formatPct(breakdown.effectiveEmployeeTotalTaxPct)}
                </div>
              </div>
            </div>

            {/* Visual Cost-to-Take-Home Stacked Bar */}
            <div>
              <div className="flex justify-between text-[11px] font-medium text-slate-500 mb-1.5">
                <span>Total Employer Cost: {formatEur(breakdown.totalEmployerCostAnnual)}</span>
                <span>Take-home: {formatPct(breakdown.takeHomeOfEmployerCostPct, 0)}</span>
              </div>
              <div className="h-4 w-full rounded-full overflow-hidden flex bg-slate-100">
                <div
                  style={{
                    width: `${(breakdown.netAnnual / breakdown.totalEmployerCostAnnual) * 100}%`,
                  }}
                  className="bg-emerald-500 h-full"
                  title="Net Take-Home"
                />
                <div
                  style={{
                    width: `${(breakdown.incomeTaxAnnual / breakdown.totalEmployerCostAnnual) * 100}%`,
                  }}
                  className="bg-amber-500 h-full"
                  title="Income Tax"
                />
                <div
                  style={{
                    width: `${(breakdown.employeeSscAnnual / breakdown.totalEmployerCostAnnual) * 100}%`,
                  }}
                  className="bg-orange-500 h-full"
                  title="Employee Social Security"
                />
                <div
                  style={{
                    width: `${(breakdown.employerSscAnnual / breakdown.totalEmployerCostAnnual) * 100}%`,
                  }}
                  className="bg-rose-600 h-full"
                  title="Employer Social Security"
                />
              </div>
              <div className="flex flex-wrap gap-3 mt-2 text-[11px] text-slate-600">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Net Pay
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" /> Income Tax
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-orange-500" /> Employee SSC
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-rose-600" /> Employer SSC
                </span>
              </div>
            </div>

            {/* Detailed Line Items */}
            <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs">
              <div className="flex justify-between px-3 py-2 bg-slate-50/70">
                <span className="text-slate-600 font-medium">Total Employer Cost</span>
                <span className="font-mono-num font-semibold text-slate-900">
                  {formatEur(breakdown.totalEmployerCostAnnual)}
                </span>
              </div>
              <div className="flex justify-between px-3 py-2">
                <span className="text-slate-600">
                  Employer Social Security ({formatPct(country.taxes.employerSscRate)})
                </span>
                <span className="font-mono-num text-rose-700">
                  −{formatEur(breakdown.employerSscAnnual)}
                </span>
              </div>
              <div className="flex justify-between px-3 py-2 bg-slate-50/40">
                <span className="text-slate-800 font-semibold">Gross Annual Salary</span>
                <span className="font-mono-num font-semibold text-slate-900">
                  {formatEur(breakdown.grossAnnual)}
                </span>
              </div>
              <div className="flex justify-between px-3 py-2">
                <span className="text-slate-600">
                  Personal Income Tax ({formatPct(breakdown.effectiveIncomeTaxPct)})
                </span>
                <span className="font-mono-num text-amber-700">
                  −{formatEur(breakdown.incomeTaxAnnual)}
                </span>
              </div>
              <div className="flex justify-between px-3 py-2">
                <span className="text-slate-600">
                  Employee Social Security ({formatPct(breakdown.effectiveEmployeeSscPct)})
                </span>
                <span className="font-mono-num text-orange-700">
                  −{formatEur(breakdown.employeeSscAnnual)}
                </span>
              </div>
              {breakdown.childBenefitsAnnual > 0 && (
                <div className="flex justify-between px-3 py-2 bg-emerald-50/50">
                  <span className="text-emerald-800">Child Cash Benefits (2 kids)</span>
                  <span className="font-mono-num font-medium text-emerald-700">
                    +{formatEur(breakdown.childBenefitsAnnual)}
                  </span>
                </div>
              )}
              <div className="flex justify-between px-3 py-2.5 bg-emerald-50/70 font-semibold">
                <span className="text-emerald-950">Net Take-Home Annual</span>
                <span className="font-mono-num text-emerald-950">
                  {formatEur(breakdown.netAnnual)}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
              <span>
                Top marginal income tax: <strong>{formatPct(country.taxes.topMarginalIncomeTax)}</strong> · Standard VAT:{' '}
                <strong>{formatPct(country.taxes.vatRate, 1)}</strong>. Modelled from OECD Taxing Wages 2025 curves.
              </span>
            </div>
          </div>
        )}

        {activeTab === 'benefits' && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                  Paid Time Off
                </div>
                <div className="text-lg font-bold font-mono-num text-slate-900 mt-1">
                  {country.benefits.paidVacationDays + country.benefits.publicHolidays} days
                </div>
                <div className="text-[11px] text-slate-500">
                  {country.benefits.paidVacationDays} vacation + {country.benefits.publicHolidays} public
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Percent className="w-3.5 h-3.5 text-emerald-600" />
                  Min. Wage / mo
                </div>
                <div className="text-lg font-bold font-mono-num text-slate-900 mt-1">
                  {country.salary.minimumWageMonthly
                    ? formatEur(country.salary.minimumWageMonthly)
                    : 'Sectoral CBA'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {country.salary.minimumWageMonthly
                    ? 'Statutory gross floor'
                    : 'Set by collective agreements'}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <HeartPulse className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Healthcare System
                  </div>
                  <div className="text-xs font-medium text-slate-800 mt-0.5">
                    {country.benefits.healthcareModel}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 pt-2 border-t border-slate-200/70">
                <ShieldCheck className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Parental Leave
                  </div>
                  <div className="text-xs font-medium text-slate-800 mt-0.5">
                    {country.benefits.parentalLeave}
                  </div>
                </div>
              </div>
            </div>

            {/* Replacement Rates */}
            <div className="p-3.5 rounded-xl border border-slate-200 space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 font-medium">
                    Unemployment Net Replacement
                  </span>
                  <span className="font-mono-num font-semibold text-slate-900">
                    {country.benefits.unemploymentReplacementPct}%
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-600 rounded-full"
                    style={{ width: `${country.benefits.unemploymentReplacementPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 font-medium">
                    Public Pension Net Replacement
                  </span>
                  <span className="font-mono-num font-semibold text-slate-900">
                    {country.benefits.pensionReplacementPct}%
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${country.benefits.pensionReplacementPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Key Country Highlights */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                Notable Policy &amp; Perks
              </h4>
              <ul className="space-y-1.5">
                {country.benefits.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-slate-700 bg-slate-50 border border-slate-100 px-3 py-2 rounded-lg flex items-start gap-2"
                  >
                    <span className="text-indigo-600 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'wealth' && (
          <div className="space-y-4">
            {/* Mean vs Median Toggle */}
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-slate-700">
                Household Net Worth by Age
              </div>
              <div className="inline-flex p-0.5 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => onChangeWealthStat('median')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                    wealthStat === 'median'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Median
                </button>
                <button
                  type="button"
                  onClick={() => onChangeWealthStat('mean')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                    wealthStat === 'mean'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Average (Mean)
                </button>
              </div>
            </div>

            {/* Summary KPIs */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded-xl bg-violet-50 border border-violet-100">
                <div className="text-[10px] text-violet-800">All-Age Median</div>
                <div className="text-sm font-bold font-mono-num text-violet-950 mt-0.5">
                  {formatEur(country.wealth.medianNetWorth, true)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-violet-50 border border-violet-100">
                <div className="text-[10px] text-violet-800">All-Age Mean</div>
                <div className="text-sm font-bold font-mono-num text-violet-950 mt-0.5">
                  {formatEur(country.wealth.meanNetWorth, true)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="text-[10px] text-slate-500 flex items-center gap-1">
                  <Home className="w-3 h-3" /> Owners
                </div>
                <div className="text-sm font-bold font-mono-num text-slate-900 mt-0.5">
                  {formatPct(country.wealth.homeownershipPct)}
                </div>
              </div>
            </div>

            {/* Lifecycle Bar Chart */}
            <div className="p-3.5 rounded-xl border border-slate-200 space-y-2.5">
              <div className="text-[11px] text-slate-500 mb-1">
                Click any age group to sync the Europe map
              </div>
              {AGE_BRACKETS.map((bracket) => {
                const val = country.wealth.byAge[bracket.id][wealthStat];
                const pct = Math.max(4, (val / maxAgeWealth) * 100);
                const isActive = bracket.id === selectedAgeBracket;
                return (
                  <button
                    key={bracket.id}
                    type="button"
                    onClick={() => onSelectAgeBracket(bracket.id)}
                    className={`w-full text-left p-1.5 rounded-lg transition-colors cursor-pointer ${
                      isActive ? 'bg-violet-50 ring-1 ring-violet-300' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span
                        className={`font-medium ${
                          isActive ? 'text-violet-950 font-semibold' : 'text-slate-700'
                        }`}
                      >
                        {bracket.label}
                      </span>
                      <span className="font-mono-num font-semibold text-slate-900">
                        {formatEur(val)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isActive ? 'bg-violet-600' : 'bg-violet-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-start gap-2 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
              <span>
                Source: <strong>{country.wealth.sourceNote}</strong>. Net worth equals real estate + financial assets minus mortgages &amp; debt. Mean exceeds median due to top-decile wealth concentration.
              </span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
