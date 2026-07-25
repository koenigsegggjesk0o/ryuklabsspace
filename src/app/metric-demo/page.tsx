'use client';

import React from 'react';
import MetricSalesCard from '@/components/MetricSalesCard';

export default function MetricDemoPage() {
  return (
    <div className="min-h-screen w-full bg-slate-[50] flex flex-col items-center justify-center p-6 md:p-12" style={{ backgroundColor: '#f8fafc' }}>
      <div className="w-full max-w-2xl text-center mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
          Sales Performance Dashboard Card
        </h1>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Interactive Metric Card Component with Framer Motion animations, custom curved area chart, dynamic timeframe switcher, hover tooltips, and file exports.
        </p>
      </div>

      <MetricSalesCard />
    </div>
  );
}
