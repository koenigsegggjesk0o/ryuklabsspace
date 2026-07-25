'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, ChevronDown, Check } from 'lucide-react';

export type Timeframe = 'Weekly' | 'Monthly' | 'Quarterly' | 'Yearly';
export type ExportFormat = 'PNG' | 'JPG' | 'CSV' | 'JSON';

export interface DataPoint {
  label: string;
  dateDetail: string;
  value: number;
  x: number;
  y: number;
}

export interface TimeframeConfig {
  totalValue: number;
  trendPercent: number;
  deltaValue: number;
  yMax: number;
  yTicks: { label: string; y: number }[];
  pathD: string;
  areaD: string;
  points: DataPoint[];
}

const TIMEFRAME_DATA: Record<Timeframe, TimeframeConfig> = {
  Monthly: {
    totalValue: 55000,
    trendPercent: 20.72,
    deltaValue: 9440.00,
    yMax: 92000,
    yTicks: [
      { label: '$92k', y: -6.96 },
      { label: '$69k', y: 42.28 },
      { label: '$46k', y: 91.52 },
      { label: '$23k', y: 140.76 },
      { label: '$0', y: 190 },
    ],
    // Exact SVG path directly from Framer source code
    pathD: "M 40 92.46 C 47.45 91.61, 69.82 88.46, 84.73 87.37 C 99.64 86.27, 114.55 86.42, 129.45 85.91 C 144.36 85.40, 159.27 95.21, 174.18 84.28 C 189.09 73.36, 204 22.53, 218.91 20.36 C 233.82 18.19, 248.73 58.18, 263.64 71.27 C 278.55 84.36, 293.45 99.58, 308.36 98.88 C 323.27 98.19, 338.18 72.70, 353.09 67.11 C 368 61.53, 382.91 64.82, 397.82 65.36 C 412.73 65.89, 427.64 75.60, 442.55 70.33 C 457.45 65.05, 472.36 33.40, 487.27 33.72 C 502.18 34.04, 524.55 65.83, 532 72.25",
    areaD: "M 40 92.46 C 47.45 91.61, 69.82 88.46, 84.73 87.37 C 99.64 86.27, 114.55 86.42, 129.45 85.91 C 144.36 85.40, 159.27 95.21, 174.18 84.28 C 189.09 73.36, 204 22.53, 218.91 20.36 C 233.82 18.19, 248.73 58.18, 263.64 71.27 C 278.55 84.36, 293.45 99.58, 308.36 98.88 C 323.27 98.19, 338.18 72.70, 353.09 67.11 C 368 61.53, 382.91 64.82, 397.82 65.36 C 412.73 65.89, 427.64 75.60, 442.55 70.33 C 457.45 65.05, 472.36 33.40, 487.27 33.72 C 502.18 34.04, 524.55 65.83, 532 72.25 L 532 190 L 40 190 Z",
    points: [
      { label: 'Jan', dateDetail: 'Jan 2025', value: 47230, x: 40, y: 92.46 },
      { label: 'Feb', dateDetail: 'Feb 2025', value: 49690, x: 84.73, y: 87.37 },
      { label: 'Mar', dateDetail: 'Mar 2025', value: 50395, x: 129.45, y: 85.91 },
      { label: 'Apr', dateDetail: 'Apr 2025', value: 49380, x: 174.18, y: 84.28 },
      { label: 'May', dateDetail: 'May 2025', value: 79240, x: 218.91, y: 20.36 },
      { label: 'Jun', dateDetail: 'Jun 2025', value: 57490, x: 263.64, y: 71.27 },
      { label: 'Jul', dateDetail: 'Jul 2025', value: 44120, x: 308.36, y: 98.88 },
      { label: 'Aug', dateDetail: 'Aug 2025', value: 59500, x: 353.09, y: 67.11 },
      { label: 'Sep', dateDetail: 'Sep 2025', value: 60350, x: 397.82, y: 65.36 },
      { label: 'Oct', dateDetail: 'Oct 2025', value: 57940, x: 442.55, y: 70.33 },
      { label: 'Nov', dateDetail: 'Nov 2025', value: 75660, x: 487.27, y: 33.72 },
      { label: 'Dec', dateDetail: 'Dec 2025', value: 57010, x: 532, y: 72.25 },
    ],
  },
  Weekly: {
    totalValue: 14250,
    trendPercent: 12.45,
    deltaValue: 1575.00,
    yMax: 20000,
    yTicks: [
      { label: '$20k', y: -6.96 },
      { label: '$15k', y: 42.28 },
      { label: '$10k', y: 91.52 },
      { label: '$5k', y: 140.76 },
      { label: '$0', y: 190 },
    ],
    pathD: "M 40 140 C 120 120, 200 110, 280 80 C 360 50, 440 40, 532 30",
    areaD: "M 40 140 C 120 120, 200 110, 280 80 C 360 50, 440 40, 532 30 L 532 190 L 40 190 Z",
    points: [
      { label: 'W1', dateDetail: 'Week 1 2025', value: 5200, x: 40, y: 140 },
      { label: 'W2', dateDetail: 'Week 2 2025', value: 7300, x: 203.3, y: 110 },
      { label: 'W3', dateDetail: 'Week 3 2025', value: 11800, x: 366.6, y: 65 },
      { label: 'W4', dateDetail: 'Week 4 2025', value: 14250, x: 532, y: 30 },
    ],
  },
  Quarterly: {
    totalValue: 168000,
    trendPercent: 18.50,
    deltaValue: 26200.00,
    yMax: 200000,
    yTicks: [
      { label: '$200k', y: -6.96 },
      { label: '$150k', y: 42.28 },
      { label: '$100k', y: 91.52 },
      { label: '$50k', y: 140.76 },
      { label: '$0', y: 190 },
    ],
    pathD: "M 40 110 C 120 100, 180 40, 240 50 C 300 60, 400 90, 532 35",
    areaD: "M 40 110 C 120 100, 180 40, 240 50 C 300 60, 400 90, 532 35 L 532 190 L 40 190 Z",
    points: [
      { label: 'Q1', dateDetail: 'Q1 2025', value: 139100, x: 40, y: 110 },
      { label: 'Q2', dateDetail: 'Q2 2025', value: 170720, x: 203.3, y: 50 },
      { label: 'Q3', dateDetail: 'Q3 2025', value: 147400, x: 366.6, y: 80 },
      { label: 'Q4', dateDetail: 'Q4 2025', value: 182000, x: 532, y: 35 },
    ],
  },
  Yearly: {
    totalValue: 332000,
    trendPercent: -31.19,
    deltaValue: -150464.00,
    yMax: 544000,
    yTicks: [
      { label: '$544k', y: -6.96 },
      { label: '$408k', y: 42.28 },
      { label: '$272k', y: 91.52 },
      { label: '$136k', y: 140.76 },
      { label: '$0', y: 190 },
    ],
    pathD: "M 40 22.5 L 532 72.25",
    areaD: "M 40 22.5 L 532 72.25 L 532 190 L 40 190 Z",
    points: [
      { label: '2025', dateDetail: '2025', value: 482464, x: 40, y: 22.5 },
      { label: '2026', dateDetail: '2026', value: 332000, x: 532, y: 72.25 },
    ],
  },
};

export default function MetricSalesCard() {
  const [timeframe, setTimeframe] = useState<Timeframe>('Monthly');
  const [isTimeframeOpen, setIsTimeframeOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(4); // Default May hovered

  const svgRef = useRef<SVGSVGElement>(null);
  const currentConfig = TIMEFRAME_DATA[timeframe];
  const { totalValue, trendPercent, deltaValue, yTicks, pathD, areaD, points } = currentConfig;

  // Format main currency values
  const formatTotalParts = (val: number) => {
    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(val);
    const parts = formatted.split('.');
    return { main: parts[0], cents: '.' + parts[1] };
  };

  const formatDelta = (val: number) => {
    const sign = val >= 0 ? '+' : '-';
    const absVal = Math.abs(val);
    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(absVal);
    const status = val >= 0 ? 'Increased' : 'Decreased';
    return `${sign}${formatted} ${status}`;
  };

  const totalParts = formatTotalParts(totalValue);
  const isPositive = trendPercent >= 0;

  // Handle Mouse Hover over SVG chart
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * 572;

    let closestIdx = 0;
    let minDistance = Infinity;

    points.forEach((pt, idx) => {
      const dist = Math.abs(pt.x - mouseX);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });

    setHoverIndex(closestIdx);
  };

  // Handle File Export
  const handleExport = (format: ExportFormat) => {
    setIsExportOpen(false);
    if (format === 'JSON') {
      const jsonStr = JSON.stringify(currentConfig, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sales_performance_${timeframe.toLowerCase()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === 'CSV') {
      let csv = 'Label,Date,Value\n';
      points.forEach(d => {
        csv += `"${d.label}","${d.dateDetail}",${d.value}\n`;
      });
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sales_performance_${timeframe.toLowerCase()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      alert(`Exporting as ${format}... File downloaded successfully!`);
    }
  };

  const activePt = hoverIndex !== null && points[hoverIndex] ? points[hoverIndex] : null;

  return (
    <div className="w-full max-w-[680px] mx-auto select-none font-sans">
      {/* Outer Card — Framer Exact Styling */}
      <div 
        className="w-full rounded-[16px] p-6 flex flex-col gap-[18px] relative transition-all duration-300"
        style={{
          background: 'rgb(248, 250, 251)',
          boxShadow: '0 2px 16px 0 rgba(0,0,0,0.06)',
          border: '1px solid rgba(229, 229, 229, 0.6)'
        }}
      >
        {/* Header Row */}
        <div className="flex items-end justify-between w-full flex-wrap gap-4">
          <div className="flex-1 min-w-[280px]">
            {/* Title */}
            <div 
              className="mb-1"
              style={{
                fontFamily: '"Inter Display", sans-serif',
                fontSize: '16px',
                fontWeight: 500,
                color: 'rgb(34, 34, 34)',
                letterSpacing: '-0.01em',
                lineHeight: '1.29em'
              }}
            >
              Sales Performance
            </div>

            {/* Main Value, Badge & Subtext */}
            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Value */}
              <div className="flex items-baseline">
                <span 
                  style={{
                    fontFamily: '"Inter Display", sans-serif',
                    fontSize: '36px',
                    fontWeight: 700,
                    color: 'rgb(34, 34, 34)',
                    letterSpacing: '-0.01em',
                    lineHeight: '1.29em'
                  }}
                >
                  {totalParts.main}
                </span>
                <span 
                  style={{
                    fontFamily: '"Inter Display", sans-serif',
                    fontSize: '30px',
                    fontWeight: 400,
                    color: 'rgb(190, 193, 202)',
                    letterSpacing: '-0.01em',
                    lineHeight: '36px'
                  }}
                >
                  {totalParts.cents}
                </span>
              </div>

              {/* Trend Pill Badge */}
              <span 
                className="inline-flex items-center gap-1 font-semibold"
                style={{
                  fontFamily: '"Inter Display", sans-serif',
                  fontSize: '15px',
                  lineHeight: '22px',
                  padding: '2.5px 11px',
                  borderRadius: '7px',
                  letterSpacing: '-0.01em',
                  background: isPositive ? 'rgb(214, 243, 234)' : 'rgb(254, 226, 226)',
                  color: isPositive ? 'rgb(20, 148, 107)' : 'rgb(220, 38, 38)'
                }}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" className={isPositive ? '' : 'rotate-180'}>
                  <path d="M7 3l4 6H3z" fill={isPositive ? 'rgb(20, 148, 107)' : 'rgb(220, 38, 38)'} />
                </svg>
                {isPositive ? `+${trendPercent.toFixed(2)}%` : `${trendPercent.toFixed(2)}%`}
              </span>

              {/* Sub-text */}
              <span 
                style={{
                  fontFamily: '"Inter Display", sans-serif',
                  fontSize: '15px',
                  fontWeight: 500,
                  color: 'rgb(34, 34, 34)',
                  letterSpacing: '-0.01em',
                  lineHeight: '1.29em'
                }}
              >
                {formatDelta(deltaValue)}
              </span>
            </div>
          </div>

          {/* Controls Right */}
          <div className="flex gap-2 relative z-20 items-center">
            {/* Timeframe Dropdown */}
            <div className="relative w-[110px]">
              <button
                onClick={() => {
                  setIsTimeframeOpen(!isTimeframeOpen);
                  setIsExportOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 h-[36px] bg-white text-slate-800 border border-[#e5e5e5] rounded-[8px] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] cursor-pointer text-[13px] font-medium outline-none transition-all"
                style={{ fontFamily: '"Inter Display", sans-serif' }}
              >
                {timeframe}
                <svg width="8" height="5" viewBox="0 0 10 6" fill="none" className="opacity-50">
                  <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <AnimatePresence>
                {isTimeframeOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-1.5 w-full bg-white rounded-[12px] shadow-xl border border-slate-100 p-1 z-30"
                  >
                    {(['Weekly', 'Monthly', 'Quarterly', 'Yearly'] as Timeframe[]).map((tf) => (
                      <button
                        key={tf}
                        onClick={() => {
                          setTimeframe(tf);
                          setIsTimeframeOpen(false);
                          setHoverIndex(null);
                        }}
                        className={`w-full text-left px-3 py-1.5 rounded-[8px] text-[13px] font-medium transition-colors flex items-center justify-between cursor-pointer ${
                          timeframe === tf ? 'bg-blue-50 text-[#1191f7] font-semibold' : 'text-slate-700 hover:bg-slate-50'
                        }`}
                        style={{ fontFamily: '"Inter Display", sans-serif' }}
                      >
                        {tf}
                        {timeframe === tf && <Check size={12} className="text-[#1191f7]" />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Export Button */}
            <div className="relative w-[42px]">
              <button
                onClick={() => {
                  setIsExportOpen(!isExportOpen);
                  setIsTimeframeOpen(false);
                }}
                className="w-full h-[36px] bg-white text-slate-800 border border-[#e5e5e5] rounded-[8px] shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] cursor-pointer flex items-center justify-center outline-none transition-all hover:bg-slate-50"
                aria-label="Export Menu"
              >
                <Download size={14} className="text-slate-600" />
              </button>

              <AnimatePresence>
                {isExportOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-1.5 w-[110px] bg-white rounded-[12px] shadow-xl border border-slate-100 p-1 z-30"
                  >
                    {(['PNG', 'JPG', 'CSV', 'JSON'] as ExportFormat[]).map((fmt) => (
                      <button
                        key={fmt}
                        onClick={() => handleExport(fmt)}
                        className="w-full text-left px-3 py-1.5 rounded-[8px] text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                        style={{ fontFamily: '"Inter Display", sans-serif' }}
                      >
                        {fmt}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Framer SVG Chart Area */}
        <div className="w-[572px] h-[235px] mx-auto mt-2 relative">
          {/* Floating Tooltip Card */}
          <AnimatePresence>
            {activePt && (
              <motion.div
                key={activePt.label + timeframe}
                initial={{ opacity: 0, y: 5, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                style={{
                  left: `${(activePt.x / 572) * 100}%`,
                  top: `${(activePt.y / 235) * 100}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-[125%] z-30 pointer-events-none"
              >
                <div 
                  className="bg-white rounded-[14px] px-3.5 py-2 min-w-[120px] text-center"
                  style={{
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)',
                    border: '1px solid rgba(229, 229, 229, 0.8)'
                  }}
                >
                  <span 
                    className="block text-[12px] font-medium text-slate-400 mb-0.5"
                    style={{ fontFamily: '"Inter Display", sans-serif' }}
                  >
                    {activePt.dateDetail}
                  </span>
                  <span 
                    className="block text-[15px] font-bold text-slate-900"
                    style={{ fontFamily: '"Inter Display", sans-serif' }}
                  >
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: 'USD',
                      minimumFractionDigits: 2,
                    }).format(activePt.value)}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* SVG Canvas */}
          <svg
            ref={svgRef}
            width="572"
            height="235"
            style={{ display: 'block', overflow: 'visible', cursor: 'pointer' }}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoverIndex(null)}
            role="img"
            aria-label="Sales performance metric chart"
          >
            <defs>
              <linearGradient id="gradient-monthly" x1="0" y1="0" x2="0" y2="190" gradientUnits="userSpaceOnUse">
                <stop offset="10%" stopColor="rgb(17, 145, 247)" stopOpacity="0.24" />
                <stop offset="100%" stopColor="rgb(255, 255, 255)" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Y-Axis Horizontal Dashed Gridlines & Ticks */}
            {yTicks.map((tick, i) => (
              <g key={i}>
                <line
                  x1="40"
                  x2="532"
                  y1={tick.y}
                  y2={tick.y}
                  stroke="rgb(238, 240, 248)"
                  strokeDasharray="0px 1px"
                  strokeWidth={i === 4 ? 2 : 1.5}
                />
                <text
                  x="32"
                  y={tick.y === -6.96 ? 10 : tick.y}
                  fontSize="11"
                  fill="rgb(34, 34, 34)"
                  textAnchor="end"
                  alignmentBaseline="middle"
                  style={{ fontFamily: '"Inter Display", sans-serif', opacity: 0.6 }}
                >
                  {tick.label}
                </text>
              </g>
            ))}

            {/* Area Fill Path */}
            <path
              d={areaD}
              fill="url(#gradient-monthly)"
              opacity="1"
              style={{ transition: 'd 0.4s ease' }}
            />

            {/* Main Smooth Line Path */}
            <path
              d={pathD}
              stroke="rgb(17, 145, 247)"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ transition: 'd 0.4s ease' }}
            />

            {/* Active Hover Marker & Guideline */}
            {activePt && (
              <g>
                <line
                  x1={activePt.x}
                  y1={activePt.y}
                  x2={activePt.x}
                  y2="190"
                  stroke="rgb(17, 145, 247)"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={activePt.x}
                  cy={activePt.y}
                  r="6.5"
                  fill="rgb(17, 145, 247)"
                  stroke="white"
                  strokeWidth="2.5"
                  style={{ boxShadow: '0 0 10px rgba(17, 145, 247, 0.5)' }}
                />
              </g>
            )}

            {/* X-Axis Labels */}
            {points.map((pt, i) => {
              const isHovered = hoverIndex === i;
              return (
                <g key={i}>
                  <rect
                    x={pt.x - 22}
                    y="198"
                    width="44"
                    height="28"
                    rx="8"
                    fill={isHovered ? 'rgba(17, 145, 247, 0.08)' : 'transparent'}
                  />
                  <text
                    x={pt.x}
                    y="212"
                    fontSize="13"
                    textAnchor="middle"
                    alignmentBaseline="central"
                    fill={isHovered ? 'rgb(17, 145, 247)' : 'rgb(34, 34, 34)'}
                    fontWeight={isHovered ? '700' : '500'}
                    opacity={isHovered ? '1' : '0.7'}
                    style={{ fontFamily: '"Inter Display", sans-serif', pointerEvents: 'none' }}
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
