import { useMemo, useState } from 'react';
import {
  Briefcase,
  Compass,
  Landmark,
  Percent,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { EUROPE_COUNTRIES, COUNTRY_BY_ISO3 } from './data/europeData';
import {
  AGE_BRACKETS,
  type AgeBracket,
  type GdpMode,
  type MetricId,
  type PayPeriod,
  type SalaryBasis,
  type WealthStat,
} from './types/economy';
import type { MetricState } from './utils/metrics';
import { EuropeMap } from './components/EuropeMap';
import { CountryDetailDrawer } from './components/CountryDetailDrawer';
import { LeaderboardBar } from './components/LeaderboardBar';

const METRIC_TABS: { id: MetricId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'medianSalary', label: 'Median Salary', icon: Wallet },
  { id: 'averageSalary', label: 'Average Salary', icon: Briefcase },
  { id: 'taxWedge', label: 'Tax Wedge', icon: Percent },
  { id: 'gdpPerCapita', label: 'GDP (PIB) / Capita', icon: Landmark },
  { id: 'netWorthByAge', label: 'Net Worth by Age', icon: TrendingUp },
];

export function App() {
  const [selectedIso3, setSelectedIso3] = useState<string>('DEU');
  const [metric, setMetric] = useState<MetricId>('medianSalary');
  const [salaryBasis, setSalaryBasis] = useState<SalaryBasis>('net');
  const [payPeriod, setPayPeriod] = useState<PayPeriod>('monthly');
  const [gdpMode, setGdpMode] = useState<GdpMode>('pps');
  const [ageBracket, setAgeBracket] = useState<AgeBracket>('35to44');
  const [wealthStat, setWealthStat] = useState<WealthStat>('median');

  const metricState: MetricState = useMemo(
    () => ({
      metric,
      salaryBasis,
      payPeriod,
      gdpMode,
      ageBracket,
      wealthStat,
    }),
    [metric, salaryBasis, payPeriod, gdpMode, ageBracket, wealthStat]
  );

  const selectedCountry = useMemo(
    () => COUNTRY_BY_ISO3.get(selectedIso3) ?? EUROPE_COUNTRIES[0],
    [selectedIso3]
  );

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-slate-900 flex flex-col">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200/90 sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 leading-none">
                EuroAtlas
                <span className="font-serif-editorial italic font-normal text-slate-500 ml-2">
                  Salaries, Taxes, PIB &amp; Wealth
                </span>
              </h1>
              <p className="text-[11px] text-slate-500 mt-1">
                31 European nations (EU-27, UK, Switzerland, Norway, Iceland) · Eurostat, OECD Taxing Wages 2025 &amp; ECB HFCS
              </p>
            </div>
          </div>

          {/* Quick Country Selector */}
          <div className="flex items-center gap-2">
            <label htmlFor="country-jump" className="text-xs font-medium text-slate-500">
              Inspect:
            </label>
            <select
              id="country-jump"
              value={selectedCountry.iso3}
              onChange={(e) => setSelectedIso3(e.target.value)}
              className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
            >
              {[...EUROPE_COUNTRIES]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((c) => (
                  <option key={c.iso3} value={c.iso3}>
                    {c.flag} {c.name}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Metric Layer Bar + Contextual Sub-Controls */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-3 flex flex-wrap items-center justify-between gap-2.5">
          {/* Primary Metric Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {METRIC_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = metric === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMetric(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Contextual Sub-Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {(metric === 'medianSalary' || metric === 'averageSalary') && (
              <>
                <div className="inline-flex p-0.5 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setSalaryBasis('net')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      salaryBasis === 'net'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Net Take-Home
                  </button>
                  <button
                    type="button"
                    onClick={() => setSalaryBasis('gross')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      salaryBasis === 'gross'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Gross
                  </button>
                </div>

                <div className="inline-flex p-0.5 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setPayPeriod('monthly')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      payPeriod === 'monthly'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayPeriod('annual')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      payPeriod === 'annual'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Annual
                  </button>
                </div>
              </>
            )}

            {metric === 'gdpPerCapita' && (
              <div className="inline-flex p-0.5 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setGdpMode('pps')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                    gdpMode === 'pps'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Purchasing Power (PPS)
                </button>
                <button
                  type="button"
                  onClick={() => setGdpMode('nominal')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                    gdpMode === 'nominal'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Nominal EUR
                </button>
              </div>
            )}

            {metric === 'netWorthByAge' && (
              <>
                <div className="inline-flex flex-wrap p-0.5 bg-slate-100 rounded-lg">
                  {AGE_BRACKETS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setAgeBracket(b.id)}
                      className={`px-2 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                        ageBracket === b.id
                          ? 'bg-violet-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {b.shortLabel}
                    </button>
                  ))}
                </div>

                <div className="inline-flex p-0.5 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setWealthStat('median')}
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
                    onClick={() => setWealthStat('mean')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      wealthStat === 'mean'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Mean
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 space-y-5 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 xl:col-span-8">
            <EuropeMap
              countries={EUROPE_COUNTRIES}
              selectedIso3={selectedCountry.iso3}
              onSelectCountry={setSelectedIso3}
              metricState={metricState}
            />
          </div>

          <div className="lg:col-span-5 xl:col-span-4 lg:h-[600px]">
            <CountryDetailDrawer
              country={selectedCountry}
              selectedAgeBracket={ageBracket}
              onSelectAgeBracket={setAgeBracket}
              wealthStat={wealthStat}
              onChangeWealthStat={setWealthStat}
            />
          </div>
        </div>

        {/* Sortable Country Table */}
        <LeaderboardBar
          countries={EUROPE_COUNTRIES}
          selectedIso3={selectedCountry.iso3}
          onSelectCountry={setSelectedIso3}
          metricState={metricState}
        />
      </main>
    </div>
  );
}

export default App;
