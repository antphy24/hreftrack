'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { useIsDark } from '@/components/ThemeToggle'

interface CategoryChartProps {
  data: { name: string; value: number }[]
}

// The --chart-1 to --chart-5 tokens (light values, which also read well on dark). HreFTrack green leads.
// SVG fill attributes cannot read CSS variables, so the values are written out here, and the slice gaps and
// tooltip follow light or dark through useIsDark.
const COLORS = ['#1f7a55', '#2463eb', '#8354d4', '#e49825', '#22a1d3']

export default function CategoryChart({ data }: CategoryChartProps) {
  const dark = useIsDark()
  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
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
            stroke={dark ? '#1a1e28' : '#ffffff'}
            dataKey="value"
            label
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: 10,
              border: `1px solid ${dark ? '#2c3243' : '#dfe2ea'}`,
              background: dark ? '#1a1e28' : '#ffffff',
              boxShadow: 'none',
              fontSize: 13,
            }}
            itemStyle={{ color: dark ? '#e8eaf0' : '#16181d' }}
          />
          <Legend verticalAlign="bottom" height={36} formatter={(value) => <span className="text-sm text-foreground">{value}</span>} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
