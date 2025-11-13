"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface SpectrumGraphProps {
  data: {
    frequencies: number[]
    magnitudes: number[]
    phases: number[]
  }
  scale: "linear" | "dB"
  onFrequencyClick: (frequency: number) => void
  selectedFrequency: number | null
}

export default function SpectrumGraph({ data, scale, onFrequencyClick, selectedFrequency }: SpectrumGraphProps) {
  const chartData = data.frequencies
    .map((freq, idx) => ({
      frequency: Number.parseFloat(freq.toFixed(2)),
      magnitude: scale === "dB" ? Math.max(20 * Math.log10(data.magnitudes[idx] + 1e-10), -80) : data.magnitudes[idx],
    }))
    .filter((_, i) => i < data.frequencies.length / 2) // Show only up to Nyquist

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis
          dataKey="frequency"
          tick={{ fontSize: 12 }}
          label={{ value: "Frequência (Hz)", position: "insideBottomRight", offset: -5 }}
        />
        <YAxis
          tick={{ fontSize: 12 }}
          label={{
            value: scale === "dB" ? "Magnitude (dB)" : "Magnitude",
            angle: -90,
            position: "insideLeft",
          }}
        />
        <Tooltip
          contentStyle={{ backgroundColor: "rgba(0,0,0,0.8)", border: "none", borderRadius: "4px" }}
          labelStyle={{ color: "#fff" }}
          formatter={(value: any) => Number.parseFloat(value).toFixed(2)}
        />
        <Bar dataKey="magnitude" fill="#06b6d4" onClick={(data) => onFrequencyClick(data.frequency)} cursor="pointer" />
      </BarChart>
    </ResponsiveContainer>
  )
}
