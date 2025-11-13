"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface TimeGraphProps {
  data: {
    t: number[]
    x: number[]
    components: number[][]
  }
  selectedFrequency: number | null
}

export default function TimeGraph({ data, selectedFrequency }: TimeGraphProps) {
  const chartData = data.t.map((time, idx) => ({
    time: Number.parseFloat(time.toFixed(3)),
    signal: data.x[idx],
  }))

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
          formatter={(value: any) => Number.parseFloat(value).toFixed(4)}
        />
        <Line
          type="monotone"
          dataKey="signal"
          stroke="#0ea5e9"
          strokeWidth={2.5}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
