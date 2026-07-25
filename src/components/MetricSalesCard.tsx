'use client';

import React, { useState, useRef, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, ChevronDown, TrendingUp, TrendingDown, Check } from 'lucide-react';

export type Timeframe = 'Weekly' | 'Monthly' | 'Quarterly' | 'Yearly';
export type ExportFormat = 'PNG' | 'JPG' | 'CSV' | 'JSON';

export interface DataPoint {
  label: string;      // X-axis label e.g., "Jan", "Feb", "Q1", "2025"
  dateDetail?: string; // Detail for tooltip e.g., "May 2025", "Apr 2025", "2026"
  value: number;       // Raw value e.g., 79240
}

export interface TimeframeConfig {
  totalValue: number;
  trendPercent: number; // positive for increase, negative for decrease
  deltaValue: number;   // e.g. 9440.00
  data: DataPoint[];
  yMax: number;
}

const TIMEFRAME_DATA: Record<Timeframe, TimeframeConfig> = {
  Weekly: {
    totalValue: 14250,
    trendPercent: 12.45,
    deltaValue: 1575.00,
    yMax: 20000,
    data: [
      { label: 'W1', dateDetail: 'Week 1 2025', value: 2800 },
      { label: 'W2', dateDetail: 'Week 2 2025', value: 3400 },
      { label: 'W3', dateDetail: 'Week 3 2025', value: 3850 },
      { label: 'W4', dateDetail: 'Week 4 2025', value: 4200 },
    ],
  },
  Monthly: {
    totalValue: 55000,
    trendPercent: 20.72,
    deltaValue: 9440.00,
    yMax: 92000,
    data: [
      { label: 'Jan', dateDetail: 'Jan 2025', value: 45200 },
      { label: 'Feb', dateDetail: 'Feb 2025', value: 46800 },
      { label: 'Mar', dateDetail: 'Mar 2025', value: 47100 },
      { label: 'Apr', dateDetail: 'Apr 2025', value: 49380 },
      { label: 'May', dateDetail: 'May 2025', value: 79240 },
      { label: 'Jun', dateDetail: 'Jun 2025', value: 42100 },
      { label: 'Jul', dateDetail: 'Jul 2025', value: 51000 },
      { label: 'Aug', dateDetail: 'Aug 2025', value: 48500 },
      { label: 'Sep', dateDetail: 'Sep 2025', value: 47900 },
      { label: 'Oct', dateDetail: 'Oct 2025', value: 54200 },
      { label: 'Nov', dateDetail: 'Nov 2025', value: 72800 },
      { label: 'Dec', dateDetail: 'Dec 2025', value: 55000 },
    ],
  },
  Quarterly: {
    totalValue: 168000,
    trendPercent: 18.50,
    deltaValue: 26200.00,
    yMax: 200000,
    data: [
      { label: 'Q1', dateDetail: 'Q1 2025', value: 139100 },
      { label: 'Q2', dateDetail: 'Q2 2025', value: 170720 },
      { label: 'Q3', dateDetail: 'Q3 2025', value: 147400 },
      { label: 'Q4', dateDetail: 'Q4 2025', value: 182000 },
    ],
  },
  Yearly: {
    totalValue: 332000,
    trendPercent: -31.19,
    deltaValue: -150464.00,
    yMax: 544000,
    data: [
      { label: '2025', dateDetail: '2025', value: 482464 },
      { label: '2026', dateDetail: '2026', value: 332000 },
    ],
  },
};

export default function MetricSalesCard() {
  const gradientId = useId();
  const [timeframe, setTimeframe] = useState<Timeframe>('Monthly');
  const [isTimeframeOpen, setIsTimeframeOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(4); // Default hover on May

  const svgRef = useRef<SVGSVGElement>(null);
  const currentConfig = TIMEFRAME_DATA[timeframe];
  const { totalValue, trendPercent, deltaValue, data, yMax } = currentConfig;

  // Format currency helpers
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

  const formatYAxis = (val: number) => {
    if (val === 0) return '$0';
    if (val >= 1000) return `$${Math.round(val / 1000)}k`;
    return `$${val}`;
  };

  const totalParts = formatTotalParts(totalValue);
  const isPositive = trendPercent >= 0;

  // Generate Y-axis grid ticks (4 intervals)
  const yTicks = [yMax, yMax * 0.75, yMax * 0.5, yMax * 0.25, 0];

  // SVG Chart Dimensions
  const chartWidth = 500;
  const chartHeight = 160;
  const paddingLeft = 45;
  const paddingRight = 15;
  const paddingTop = 15;
  const paddingBottom = 30;

  const drawableWidth = chartWidth - paddingLeft - paddingRight;
  const drawableHeight = chartHeight - paddingTop - paddingBottom;

  // Compute (x, y) coordinates for data points
  const points = data.map((d, index) => {
    const x = data.length === 1
      ? paddingLeft + drawableWidth / 2
      : paddingLeft + (index / (data.length - 1)) * drawableWidth;
    const y = paddingTop + (1 - d.value / yMax) * drawableHeight;
    return { x, y, data: d, index };
  });

  // Build Catmull-Rom / Monotone Smooth Spline Path
  const buildSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    if (pts.length === 2) return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`;

    let path = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i === 0 ? i : i - 1];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return path;
  };

  const strokePath = buildSmoothPath(points);

  // Closed Area Path for gradient fill
  const areaPath = points.length > 0
    ? `${strokePath} L ${points[points.length - 1].x} ${chartHeight - paddingBottom} L ${points[0].x} ${chartHeight - paddingBottom} Z`
    : '';

  // Active Hover Point
  const activePt = hoverIndex !== null && points[hoverIndex] ? points[hoverIndex] : null;

  // Handle Mouse Move over chart
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * chartWidth;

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

  // Export Trigger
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
      data.forEach(d => {
        csv += `"${d.label}","${d.dateDetail || ''}",${d.value}\n`;
      });
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sales_performance_${timeframe.toLowerCase()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      alert(`Exporting as ${format}... Image generation triggered!`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-[560px] mx-auto bg-white rounded-[28px] border border-slate-100 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.05)] p-6 md:p-8 font-sans select-none relative"
    >
      {/* Top Header Row */}
      <div className="flex items-start justify-between mb-6">
        <div>
          {/* Title */}
          <span className="text-xs font-semibold text-slate-400 tracking-wide block mb-1">
            Sales Performance
          </span>

          {/* Main Value & Trend Badge */}
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <motion.div 
              key={timeframe + totalValue}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-baseline"
            >
              <span className="text-3xl md:text-[34px] font-bold text-slate-900 tracking-tight">
                {totalParts.main}
              </span>
              <span className="text-xl md:text-2xl font-medium text-slate-300 ml-0.5">
                {totalParts.cents}
              </span>
            </motion.div>

            {/* Trend Badge */}
            <motion.span
              key={timeframe + trendPercent}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-tight ${
                isPositive
                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200/50'
                  : 'bg-rose-50 text-rose-600 border border-rose-200/50'
              }`}
            >
              {isPositive ? <TrendingUp size={11} strokeWidth={2.5} /> : <TrendingDown size={11} strokeWidth={2.5} />}
              {isPositive ? `+${trendPercent.toFixed(2)}%` : `${trendPercent.toFixed(2)}%`}
            </motion.span>
          </div>

          {/* Sub-text */}
          <p className="text-xs font-medium text-slate-400 mt-1">
            {formatDelta(deltaValue)}
          </p>
        </div>

        {/* Controls Header Right */}
        <div className="flex items-center gap-2 relative">
          {/* Timeframe Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setIsTimeframeOpen(!isTimeframeOpen);
                setIsExportOpen(false);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/60 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95"
            >
              {timeframe}
              <ChevronDown size={13} className={`text-slate-400 transition-transform ${isTimeframeOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isTimeframeOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-1.5 w-32 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-slate-100 p-1.5 z-30"
                >
                  {(['Weekly', 'Monthly', 'Quarterly', 'Yearly'] as Timeframe[]).map((tf) => (
                    <button
                      key={tf}
                      onClick={() => {
                        setTimeframe(tf);
                        setIsTimeframeOpen(false);
                        setHoverIndex(null);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                        timeframe === tf
                          ? 'bg-blue-50 text-blue-600 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {tf}
                      {timeframe === tf && <Check size={12} className="text-blue-600" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Export Menu Button */}
          <div className="relative">
            <button
              onClick={() => {
                setIsExportOpen(!isExportOpen);
                setIsTimeframeOpen(false);
              }}
              className="p-1.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/60 text-slate-600 transition-all cursor-pointer shadow-xs active:scale-95 flex items-center justify-center"
              aria-label="Export Data"
            >
              <Download size={14} className="text-slate-500" />
            </button>

            <AnimatePresence>
              {isExportOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-1.5 w-28 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-slate-100 p-1.5 z-30"
                >
                  {(['PNG', 'JPG', 'CSV', 'JSON'] as ExportFormat[]).map((format) => (
                    <button
                      key={format}
                      onClick={() => handleExport(format)}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      {format}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Chart Visual Area */}
      <div className="relative w-full h-[180px] mt-4">
        {/* Floating Tooltip Card */}
        <AnimatePresence>
          {activePt && (
            <motion.div
              key={activePt.index + timeframe}
              initial={{ opacity: 0, y: 5, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.15 }}
              style={{
                left: `${(activePt.x / chartWidth) * 100}%`,
                top: `${(activePt.y / chartHeight) * 100}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-[120%] z-20 pointer-events-none"
            >
              <div className="bg-white rounded-2xl shadow-[0_8px_25px_-5px_rgba(0,0,0,0.1)] border border-slate-100 px-3.5 py-2 min-w-[110px] text-center">
                <span className="text-[11px] font-medium text-slate-400 block mb-0.5">
                  {activePt.data.dateDetail || activePt.data.label}
                </span>
                <span className="text-sm font-bold text-slate-900 block">
                  {new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    minimumFractionDigits: 2,
                  }).format(activePt.data.value)}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive SVG Chart */}
        <svg
          ref={svgRef}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-full overflow-visible"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIndex(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Y-Axis Horizontal Dashed Gridlines */}
          {yTicks.map((tick, i) => {
            const yPos = paddingTop + (1 - tick / yMax) * drawableHeight;
            return (
              <g key={i}>
                <line
                  x1={paddingLeft}
                  y1={yPos}
                  x2={chartWidth - paddingRight}
                  y2={yPos}
                  stroke="#F1F5F9"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                {/* Y-Axis Labels */}
                <text
                  x={paddingLeft - 8}
                  y={yPos + 4}
                  fill="#94A3B8"
                  fontSize="10"
                  fontWeight="500"
                  textAnchor="end"
                  className="font-sans"
                >
                  {formatYAxis(tick)}
                </text>
              </g>
            );
          })}

          {/* Area Fill */}
          {areaPath && (
            <motion.path
              key={timeframe + 'area'}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              d={areaPath}
              fill={`url(#${gradientId})`}
            />
          )}

          {/* Curved Line Stroke */}
          {strokePath && (
            <motion.path
              key={timeframe + 'stroke'}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              d={strokePath}
              fill="none"
              stroke="#3B82F6"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Active Hover Dotted Guideline & Glowing Dot */}
          {activePt && (
            <g>
              {/* Dotted Vertical Guideline */}
              <line
                x1={activePt.x}
                y1={activePt.y}
                x2={activePt.x}
                y2={chartHeight - paddingBottom}
                stroke="#3B82F6"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              {/* Outer Glow Halo */}
              <circle
                cx={activePt.x}
                cy={activePt.y}
                r="7"
                fill="#3B82F6"
                fillOpacity="0.2"
              />
              {/* Inner Solid Dot */}
              <circle
                cx={activePt.x}
                cy={activePt.y}
                r="4.5"
                fill="#3B82F6"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </g>
          )}

          {/* X-Axis Labels */}
          {points.map((pt, idx) => {
            const isHovered = hoverIndex === idx;
            return (
              <text
                key={idx}
                x={pt.x}
                y={chartHeight - 8}
                fill={isHovered ? '#3B82F6' : '#94A3B8'}
                fontSize="11"
                fontWeight={isHovered ? '700' : '500'}
                textAnchor="middle"
                className="transition-colors cursor-pointer font-sans"
              >
                {pt.data.label}
              </text>
            );
          })}
        </svg>
      </div>
    </motion.div>
  );
}
