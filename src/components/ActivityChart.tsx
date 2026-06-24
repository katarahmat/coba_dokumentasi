/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface ActivityChartProps {
  data: Record<string, number>;
  title: string;
  type?: 'bar' | 'line';
}

export default function ActivityChart({
  data,
  title,
  type = 'bar'
}: ActivityChartProps) {
  const entries = Object.entries(data);
  const maxValue = Math.max(...entries.map(([, val]) => val), 1);
  
  // Dimensions
  const width = 500;
  const height = 220;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;
  
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  return (
    <div className="w-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
      <h3 className="font-display font-semibold text-sm text-gray-800 dark:text-gray-200 mb-4 tracking-tight">
        {title}
      </h3>

      {entries.length === 0 ? (
        <div className="h-[220px] flex items-center justify-center text-xs text-gray-400">
          Belum ada data aktivitas tersedia.
        </div>
      ) : (
        <div className="relative">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
            
            {/* Gridlines & Y-Axis Scale Labels */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
              const yVal = paddingTop + (1 - ratio) * chartHeight;
              const labelVal = Math.round(ratio * maxValue);
              return (
                <g key={idx} className="opacity-40">
                  <line 
                    x1={paddingLeft} 
                    y1={yVal} 
                    x2={width - paddingRight} 
                    y2={yVal} 
                    stroke="currentColor" 
                    strokeDasharray="4 4"
                    className="text-gray-200 dark:text-gray-800"
                  />
                  <text 
                    x={paddingLeft - 10} 
                    y={yVal + 4} 
                    fontSize="9" 
                    textAnchor="end"
                    className="fill-gray-400 font-mono font-medium"
                  >
                    {labelVal}
                  </text>
                </g>
              );
            })}

            {/* Render Bars */}
            {type === 'bar' && entries.map(([key, val], idx) => {
              const barWidth = Math.max((chartWidth / entries.length) * 0.6, 12);
              const spacing = chartWidth / entries.length;
              const xVal = paddingLeft + idx * spacing + (spacing - barWidth) / 2;
              const barHeight = (val / maxValue) * chartHeight;
              const yVal = height - paddingBottom - barHeight;

              return (
                <g key={idx} className="group cursor-pointer">
                  {/* Tooltip Hover value */}
                  <title>{`${key}: ${val}`}</title>
                  
                  {/* Bar Body with gradient-like shading color */}
                  <rect
                    x={xVal}
                    y={yVal}
                    width={barWidth}
                    height={barHeight}
                    rx="4"
                    className="fill-blue-800 dark:fill-blue-500 hover:fill-amber-500 hover:dark:fill-amber-400 transition-colors duration-150"
                  />
                  
                  {/* Label Text */}
                  <text
                    x={xVal + barWidth / 2}
                    y={height - paddingBottom + 16}
                    fontSize="9"
                    fontWeight="500"
                    textAnchor="middle"
                    className="fill-gray-500 dark:fill-gray-400"
                  >
                    {key.length > 8 ? `${key.substring(0, 6)}..` : key}
                  </text>
                  
                  {/* Floating Number value above Bar */}
                  <text
                    x={xVal + barWidth / 2}
                    y={yVal - 6}
                    fontSize="9"
                    fontWeight="bold"
                    textAnchor="middle"
                    className="fill-blue-900 dark:fill-blue-300 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Render Line Graph */}
            {type === 'line' && (
              <>
                {/* Generate Points */}
                {(() => {
                  const spacing = chartWidth / (entries.length - 1 || 1);
                  const points = entries.map(([key, val], idx) => {
                    const x = paddingLeft + idx * spacing;
                    const y = height - paddingBottom - (val / maxValue) * chartHeight;
                    return { x, y, key, val };
                  });

                  const dPath = points.reduce((path, p, idx) => {
                    return idx === 0 ? `M ${p.x} ${p.y}` : `${path} L ${p.x} ${p.y}`;
                  }, '');

                  return (
                    <g>
                      {/* Connection Line */}
                      <path
                        d={dPath}
                        fill="none"
                        stroke="#0F52BA"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="dark:stroke-blue-500"
                      />

                      {/* Data Nodes */}
                      {points.map((p, idx) => (
                        <g key={idx} className="group cursor-pointer">
                          <title>{`${p.key}: ${p.val}`}</title>
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r="5"
                            className="fill-white stroke-blue-900 dark:stroke-blue-400 stroke-[3px]"
                          />
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r="9"
                            className="fill-blue-500 opacity-0 group-hover:opacity-20 transition-opacity"
                          />
                          <text
                            x={p.x}
                            y={height - paddingBottom + 16}
                            fontSize="9"
                            fontWeight="500"
                            textAnchor="middle"
                            className="fill-gray-500 dark:fill-gray-400"
                          >
                            {p.key.length > 8 ? `${p.key.substring(0, 6)}..` : p.key}
                          </text>
                          <text
                            x={p.x}
                            y={p.y - 10}
                            fontSize="9"
                            fontWeight="bold"
                            textAnchor="middle"
                            className="fill-blue-900 dark:fill-blue-300 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            {p.val}
                          </text>
                        </g>
                      ))}
                    </g>
                  );
                })()}
              </>
            )}

            {/* Base Axes Lines */}
            <line 
              x1={paddingLeft} 
              y1={height - paddingBottom} 
              x2={width - paddingRight} 
              y2={height - paddingBottom} 
              stroke="currentColor" 
              className="text-gray-300 dark:text-gray-700 stroke-[1.5]"
            />
            
          </svg>
        </div>
      )}
    </div>
  );
}
