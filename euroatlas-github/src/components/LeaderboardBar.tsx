import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import { AGE_BRACKETS, type CountryEconomy } from '../types/economy';
import { formatEur, formatPct } from '../utils/taxCalculator';
import { formatMetricValue, getMetricMeta, getMetricValue, type MetricState } from '../utils/metrics';

interface LeaderboardBarProps {
  countries: CountryEconomy[];
  selectedIso3: string;
  onSelectCountry: (iso3: string) => void;
  metricState: MetricState;
}

type SortKey = 'active' | 'medianNet' | 'taxWedge' | 'gdpPps' | 'wealth';

export const LeaderboardBar: React.FC<LeaderboardBarProps> = ({
  countries,
  selectedIso3,
  onSelectCountry,
  metricState,
}) => {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [euOnly, setEuOnly] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('active');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const meta = useMemo(() => getMetricMeta(metricState), [metricState]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const filtered = useMemo(() => {
    return countries
      .filter((c) => {
        if (euOnly && !c.euMember) return false;
        if (regionFilter !== 'All' && c.region !== regionFilter) return false;
        if (
          search.trim() &&
          !c.name.toLowerCase().includes(search.trim().toLowerCase()) &&
          !c.iso3.toLowerCase().includes(search.trim().toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        let va = 0;
        let vb = 0;
        switch (sortKey) {
          case 'active':
            va = getMetricValue(a, metricState);
            vb = getMetricValue(b, metricState);
            break;
          case 'medianNet':
            va = a.salary.medianNetAnnual;
            vb = b.salary.medianNetAnnual;
            break;
          case 'taxWedge':
            va = a.taxes.taxWedgeSingleAvg;
            vb = b.taxes.taxWedgeSingleAvg;
            break;
          case 'gdpPps':
            va = a.gdp.perCapitaPpsEur;
            vb = b.gdp.perCapitaPpsEur;
            break;
          case 'wealth':
            va = a.wealth.byAge[metricState.ageBracket][metricState.wealthStat];
            vb = b.wealth.byAge[metricState.ageBracket][metricState.wealthStat];
            break;
        }
        return sortDir === 'desc' ? vb - va : va - vb;
      });
  }, [countries, euOnly, regionFilter, search, sortKey, sortDir, metricState]);

  const regions = ['All', 'Western', 'Northern', 'Southern', 'Central & Eastern'];

  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
      {/* Header Controls */}
      <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            European Country Comparison ({filtered.length} countries)
          </h3>
          <p className="text-xs text-slate-500">
            Click any row to highlight on the map and inspect tax &amp; wealth details
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter country..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 w-40"
            />
          </div>

          {/* Region pills */}
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
            {regions.map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => setRegionFilter(reg)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  regionFilter === reg
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>

          {/* EU-27 toggle */}
          <button
            type="button"
            onClick={() => setEuOnly((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              euOnly
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            EU-27 Only
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto max-h-[340px]">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-sm border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-2.5 px-4 font-semibold">#</th>
              <th className="py-2.5 px-3 font-semibold">Country</th>
              <th
                onClick={() => handleSort('active')}
                className="py-2.5 px-3 font-semibold text-right cursor-pointer hover:text-slate-900"
              >
                <span className="inline-flex items-center gap-1">
                  {meta.shortLabel}
                  {sortKey === 'active' &&
                    (sortDir === 'desc' ? (
                      <ArrowDown className="w-3 h-3" />
                    ) : (
                      <ArrowUp className="w-3 h-3" />
                    ))}
                </span>
              </th>
              <th
                onClick={() => handleSort('medianNet')}
                className="py-2.5 px-3 font-semibold text-right cursor-pointer hover:text-slate-900"
              >
                <span className="inline-flex items-center gap-1">
                  Median Net / yr
                  {sortKey === 'medianNet' &&
                    (sortDir === 'desc' ? (
                      <ArrowDown className="w-3 h-3" />
                    ) : (
                      <ArrowUp className="w-3 h-3" />
                    ))}
                </span>
              </th>
              <th
                onClick={() => handleSort('taxWedge')}
                className="py-2.5 px-3 font-semibold text-right cursor-pointer hover:text-slate-900"
              >
                <span className="inline-flex items-center gap-1">
                  Tax Wedge
                  {sortKey === 'taxWedge' &&
                    (sortDir === 'desc' ? (
                      <ArrowDown className="w-3 h-3" />
                    ) : (
                      <ArrowUp className="w-3 h-3" />
                    ))}
                </span>
              </th>
              <th
                onClick={() => handleSort('gdpPps')}
                className="py-2.5 px-3 font-semibold text-right cursor-pointer hover:text-slate-900"
              >
                <span className="inline-flex items-center gap-1">
                  GDP / cap (PPS)
                  {sortKey === 'gdpPps' &&
                    (sortDir === 'desc' ? (
                      <ArrowDown className="w-3 h-3" />
                    ) : (
                      <ArrowUp className="w-3 h-3" />
                    ))}
                </span>
              </th>
              <th
                onClick={() => handleSort('wealth')}
                className="py-2.5 px-4 font-semibold text-right cursor-pointer hover:text-slate-900"
              >
                <span className="inline-flex items-center gap-1">
                  Net Worth ({AGE_BRACKETS.find((b) => b.id === metricState.ageBracket)?.shortLabel}, {metricState.wealthStat})
                  {sortKey === 'wealth' &&
                    (sortDir === 'desc' ? (
                      <ArrowDown className="w-3 h-3" />
                    ) : (
                      <ArrowUp className="w-3 h-3" />
                    ))}
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((c, idx) => {
              const isSelected = c.iso3 === selectedIso3;
              const activeVal = getMetricValue(c, metricState);
              const wealthVal = c.wealth.byAge[metricState.ageBracket][metricState.wealthStat];
              return (
                <tr
                  key={c.iso3}
                  onClick={() => onSelectCountry(c.iso3)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-sky-50/90 hover:bg-sky-50'
                      : 'hover:bg-slate-50/80'
                  }`}
                >
                  <td className="py-2.5 px-4 font-mono-num text-slate-400">
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-900">
                    <span className="mr-2">{c.flag}</span>
                    {c.name}
                    {!c.euMember && (
                      <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                        {c.iso3}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-slate-900">
                    {formatMetricValue(activeVal, metricState.metric)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono-num text-slate-700">
                    {formatEur(c.salary.medianNetAnnual)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono-num text-amber-800">
                    {formatPct(c.taxes.taxWedgeSingleAvg)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono-num text-emerald-800">
                    {formatEur(c.gdp.perCapitaPpsEur)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono-num text-violet-900">
                    {formatEur(wealthVal, true)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
