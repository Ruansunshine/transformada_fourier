"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

interface ComponentGraphProps {
  data: {
    t: number[]
    x: number[]
    components: number[][]
  }
  components: Array<{
    id: string
    frequency: number
    amplitude: number
    phase: number
    type: "sine" | "cosine"
  }>
  selectedFrequency: number | null
}

const colors = [
  "#3b82f6",
  "#ef4444",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f97316",
  "#6366f1",
  "#06b6d4",
]

export default function ComponentsGraph({ data, components, selectedFrequency }: ComponentGraphProps) {
  const chartData = data.t.map((time, idx) => {
    const point: any = { time: Number.parseFloat(time.toFixed(3)) }
    components.forEach((comp, i) => {
      point[`comp${i}`] = data.components[i]?.[idx] || 0
    })
    return point
  })

  // Downsample for performance
  const sampledData = chartData.filter((_, i) => i % Math.max(1, Math.floor(chartData.length / 500)) === 0)

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={sampledData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis
          dataKey="time"
          tick={{ fontSize: 12 }}
          label={{ value: "Tempo (s)", position: "insideBottomRight", offset: -5 }}
        />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip
          contentStyle={{ backgroundColor: "rgba(0,0,0,0.8)", border: "none", borderRadius: "4px" }}
          labelStyle={{ color: "#fff" }}
          formatter={(value: any) => Number.parseFloat(value).toFixed(3)}
        />
        <Legend />
        {components.map((comp, i) => (
          <Line
            key={comp.id}
            type="linear"
            dataKey={`comp${i}`}
            stroke={colors[i % colors.length]}
            dot={false}
            strokeWidth={2}
            opacity={selectedFrequency === comp.frequency ? 1 : 0.5}
            name={`f=${comp.frequency.toFixed(1)}Hz`}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}
