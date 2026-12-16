import React, { useMemo, useState } from 'react';
import { geoAzimuthalEqualArea, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-50m.json';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import type { CountryEconomy } from '../types/economy';
import { COUNTRY_BY_NUMERIC } from '../data/europeData';
import {
  createMetricColorScale,
  formatMetricValue,
  getMetricMeta,
  getMetricValue,
  type MetricState,
} from '../utils/metrics';
import { formatEur, formatPct } from '../utils/taxCalculator';

interface EuropeMapProps {
  countries: CountryEconomy[];
  selectedIso3: string;
  onSelectCountry: (iso3: string) => void;
  metricState: MetricState;
}

interface GeoFeature {
  type: 'Feature';
  id?: string | number;
  properties: { name?: string };
  geometry: GeoJSON.Geometry;
}

const WIDTH = 920;
const HEIGHT = 640;

export const EuropeMap: React.FC<EuropeMapProps> = ({
  countries,
  selectedIso3,
  onSelectCountry,
  metricState,
}) => {
  const [hoveredCountry, setHoveredCountry] = useState<CountryEconomy | null>(null);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const geoFeatures = useMemo(() => {
    const topology = worldAtlas as unknown as Topology<{
      countries: GeometryCollection<{ name?: string }>;
    }>;
    const fc = feature(topology, topology.objects.countries) as unknown as {
      features: GeoFeature[];
    };
    return fc.features;
  }, []);

  const projection = useMemo(() => {
    return geoAzimuthalEqualArea()
      .rotate([-10, -52.5, 0])
      .scale(840)
      .translate([WIDTH / 2 + 25, HEIGHT / 2 + 22]);
  }, []);

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);

  const { scale, min, max, palette } = useMemo(
    () => createMetricColorScale(countries, metricState),
    [countries, metricState]
  );

  const meta = useMemo(() => getMetricMeta(metricState), [metricState]);

  const smallTerritories = useMemo(
    () => countries.filter((c) => c.smallTerritory),
    [countries]
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPointerPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div
      className="relative w-full h-full min-h-[460px] lg:min-h-[600px] bg-[#E8EEF3] rounded-2xl border border-slate-200/90 overflow-hidden select-none shadow-sm"
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => {
        setHoveredCountry(null);
        setIsDragging(false);
      }}
    >
      {/* Subtle cartographic grid lines */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(100,116,139,0.22) 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Top-left Active Layer Badge */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 max-w-[260px] bg-white/92 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-200/90 shadow-sm">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Active Map Layer
        </div>
        <div className="text-xs font-semibold text-slate-900 leading-snug mt-0.5">
          {meta.title}
        </div>
      </div>

      {/* Top-right Zoom Controls */}
      <div className="absolute top-3.5 right-3.5 z-10 flex flex-col gap-1 bg-white/92 backdrop-blur-md p-1 rounded-xl border border-slate-200/90 shadow-sm">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.3).toFixed(1))))}
          title="Zoom in"
          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.3).toFixed(1))))}
          title="Zoom out"
          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={resetView}
          title="Reset view"
          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* SVG Map */}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className={`w-full h-full ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <g
          transform={`translate(${WIDTH / 2 + pan.x}, ${HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-WIDTH / 2}, ${-HEIGHT / 2})`}
        >
          {/* Non-dataset European & neighboring landmasses for geographic context */}
          {geoFeatures.map((feat, idx) => {
            const numId = String(feat.id ?? '').padStart(3, '0');
            const country = COUNTRY_BY_NUMERIC.get(numId);
            if (country) return null;
            const d = pathGenerator(feat as unknown as GeoPermissibleObjects);
            if (!d) return null;
            return (
              <path
                key={`bg-${numId}-${idx}`}
                d={d}
                fill="#E2E0D8"
                stroke="#CBD5E1"
                strokeWidth={0.6 / zoom}
                className="pointer-events-none"
              />
            );
          })}

          {/* Dataset Countries (31 European nations) */}
          {geoFeatures.map((feat, idx) => {
            const numId = String(feat.id ?? '').padStart(3, '0');
            const country = COUNTRY_BY_NUMERIC.get(numId);
            if (!country) return null;
            const d = pathGenerator(feat as unknown as GeoPermissibleObjects);
            if (!d) return null;

            const value = getMetricValue(country, metricState);
            const fillColor = scale(value);
            const isSelected = country.iso3 === selectedIso3;
            const isHovered = hoveredCountry?.iso3 === country.iso3;

            return (
              <path
                key={country.iso3 + '-' + idx}
                d={d}
                fill={fillColor}
                stroke={isSelected ? '#0F172A' : isHovered ? '#1E293B' : '#FFFFFF'}
                strokeWidth={
                  isSelected ? 2.2 / zoom : isHovered ? 1.5 / zoom : 0.85 / zoom
                }
                className="transition-colors duration-150 cursor-pointer"
                style={{
                  filter: isSelected
                    ? 'drop-shadow(0px 2px 6px rgba(15, 23, 42, 0.25))'
                    : undefined,
                }}
                onMouseEnter={() => setHoveredCountry(country)}
                onMouseLeave={() => setHoveredCountry(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectCountry(country.iso3);
                }}
              />
            );
          })}

          {/* Micro-state / Island markers on map */}
          {smallTerritories.map((country) => {
            const coords = projection(country.centroid);
            if (!coords) return null;
            const value = getMetricValue(country, metricState);
            const fillColor = scale(value);
            const isSelected = country.iso3 === selectedIso3;
            return (
              <g
                key={`marker-${country.iso3}`}
                transform={`translate(${coords[0]}, ${coords[1]})`}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredCountry(country)}
                onMouseLeave={() => setHoveredCountry(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectCountry(country.iso3);
                }}
              >
                <circle
                  r={(isSelected ? 7.5 : 6) / zoom}
                  fill={fillColor}
                  stroke={isSelected ? '#0F172A' : '#FFFFFF'}
                  strokeWidth={2 / zoom}
                />
                <text
                  y={-10 / zoom}
                  textAnchor="middle"
                  fontSize={10 / zoom}
                  fontWeight={600}
                  fill="#0F172A"
                  className="pointer-events-none"
                  style={{ paintOrder: 'stroke', stroke: '#FFFFFF', strokeWidth: 3 / zoom }}
                >
                  {country.iso3}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Bottom-left Quick Micro-State Pills + Legend */}
      <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 flex flex-wrap items-end justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto bg-white/92 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-1.5">
            <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
              Scale ({meta.unitHint})
            </span>
            <span className="text-[11px] text-slate-400">
              Click any country to inspect
            </span>
          </div>
          <div className="flex items-center gap-0.5">
            {palette.map((hex, i) => (
              <div
                key={i}
                className="h-2.5 w-7 first:rounded-l-full last:rounded-r-full"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
          <div className="flex justify-between text-[11px] font-mono-num text-slate-600 mt-1">
            <span>{formatMetricValue(min, metricState.metric, true)}</span>
            <span>{formatMetricValue(Math.round((min + max) / 2), metricState.metric, true)}</span>
            <span>{formatMetricValue(max, metricState.metric, true)}</span>
          </div>
        </div>

        {/* Small country quick-select pills */}
        <div className="pointer-events-auto flex items-center gap-1.5 bg-white/92 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-slate-200/90 shadow-sm">
          <span className="text-[11px] font-medium text-slate-500 mr-1">Small states:</span>
          {smallTerritories.map((c) => {
            const active = c.iso3 === selectedIso3;
            return (
              <button
                key={c.iso3}
                type="button"
                onClick={() => onSelectCountry(c.iso3)}
                className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {c.flag} {c.iso3}
              </button>
            );
          })}
        </div>
      </div>

      {/* Floating Hover Tooltip */}
      {hoveredCountry && !isDragging && (
        <div
          className="pointer-events-none absolute z-20 w-64 bg-slate-900/95 text-white rounded-xl p-3 shadow-xl border border-slate-700/80 backdrop-blur-sm transition-opacity duration-75"
          style={{
            left: Math.min(pointerPos.x + 16, 620),
            top: Math.max(12, Math.min(pointerPos.y - 20, 440)),
          }}
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-700/80">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <span className="text-base">{hoveredCountry.flag}</span>
              <span>{hoveredCountry.name}</span>
            </div>
            <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
              {hoveredCountry.euMember ? 'EU-27' : 'EFTA/UK'}
            </span>
          </div>

          <div className="mt-2">
            <div className="text-[11px] text-slate-400">{meta.shortLabel}</div>
            <div className="text-lg font-bold font-mono-num text-white">
              {formatMetricValue(
                getMetricValue(hoveredCountry, metricState),
                metricState.metric
              )}
            </div>
          </div>

          <div className="mt-2.5 pt-2 border-t border-slate-800 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
            <div className="text-slate-400">Median Net / mo</div>
            <div className="text-right font-mono-num text-slate-200">
              {formatEur(Math.round(hoveredCountry.salary.medianNetAnnual / 12))}
            </div>
            <div className="text-slate-400">Tax Wedge</div>
            <div className="text-right font-mono-num text-amber-300">
              {formatPct(hoveredCountry.taxes.taxWedgeSingleAvg)}
            </div>
            <div className="text-slate-400">GDP / cap (PPS)</div>
            <div className="text-right font-mono-num text-emerald-300">
              {formatEur(hoveredCountry.gdp.perCapitaPpsEur, true)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
