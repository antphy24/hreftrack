'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'

interface CategoryChartProps {
  data: { name: string; value: number }[]
}

// The --chart-1 to --chart-5 tokens (light values; the admin workspace is light). HreFTrack green leads.
// SVG fill attributes cannot read CSS variables, so the values are written out here.
const COLORS = ['#1f7a55', '#2463eb', '#8354d4', '#e49825', '#22a1d3']

export default function CategoryChart({ data }: CategoryChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        No category data available yet.
      </div>
    )
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            stroke="#ffffff"
            dataKey="value"
            label
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #dfe2ea', boxShadow: 'none', fontSize: 13 }} />
          <Legend verticalAlign="bottom" height={36} formatter={(value) => <span className="text-sm text-slate-700">{value}</span>} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
