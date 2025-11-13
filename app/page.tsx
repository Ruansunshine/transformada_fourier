"use client"

import { useState, useMemo, useCallback } from "react"
import ControlPanel from "@/components/control-panel"
import ComponentsGraph from "@/components/components-graph"
import TimeGraph from "@/components/time-graph"
import SpectrumGraph from "@/components/spectrum-graph"
import ExplanationPanel from "@/components/explanation-panel"
import { serieFourier, transformadaFourier } from "@/lib/fourier"

interface Component {
  id: string
  frequency: number
  amplitude: number
  phase: number
  type: "sine" | "cosine"
}

interface FourierState {
  t: number[]
  x: number[]
  components: number[][]
}

interface SpectrumState {
  frequencies: number[]
  magnitudes: number[]
  phases: number[]
  metadata: {
    nyquistFrequency: number
    spectralResolution: number
  }
}

const defaultComponents: Component[] = [
  { id: "1", frequency: 1, amplitude: 1, phase: 0, type: "sine" },
  { id: "2", frequency: 3, amplitude: 0.5, phase: 0, type: "sine" },
]

export default function Home() {
  const [components, setComponents] = useState<Component[]>(defaultComponents)
  const [duration, setDuration] = useState(1)
  const [samplingRate, setSamplingRate] = useState(1024)
  const [showSpectrum, setShowSpectrum] = useState(false)
  const [spectralScale, setSpectralScale] = useState<"linear" | "dB">("linear")
  const [selectedFrequency, setSelectedFrequency] = useState<number | null>(null)

  const fourierData = useMemo(() => {
    console.log(
      "[App] Calling serieFourier() with",
      components.length,
      "components, duration:",
      duration,
      "s, samplingRate:",
      samplingRate,
      "Hz"
    )
    const result = serieFourier(components, duration, samplingRate)
    console.log("[App] serieFourier() returned:", {
      numSamples: result.t.length,
      signalMin: Math.min(...result.x),
      signalMax: Math.max(...result.x),
      numComponents: result.components.length,
    })
    return result
  }, [components, duration, samplingRate])

  const spectrumData = useMemo(() => {
    if (!showSpectrum) return null
    console.log("[App] Calling transformadaFourier() with", fourierData.x.length, "samples, samplingRate:", samplingRate, "Hz")
    const result = transformadaFourier(fourierData.x, samplingRate)
    console.log("[App] transformadaFourier() returned:", {
      numFrequencies: result.frequencies.length,
      nyquistFrequency: result.metadata.nyquistFrequency,
      spectralResolution: result.metadata.spectralResolution,
      maxMagnitude: Math.max(...result.magnitudes),
    })
    return result
  }, [fourierData, samplingRate, showSpectrum])

  const handleAddComponent = useCallback(() => {
    const newId = String(Date.now())
    setComponents([...components, { id: newId, frequency: 1, amplitude: 0.5, phase: 0, type: "sine" }])
  }, [components])

  const handleRemoveComponent = useCallback(
    (id: string) => {
      setComponents(components.filter((c) => c.id !== id))
    },
    [components],
  )

  const handleUpdateComponent = useCallback(
    (id: string, updates: Partial<Component>) => {
      setComponents(components.map((c) => (c.id === id ? { ...c, ...updates } : c)))
    },
    [components],
  )

  const handleLoadPreset = useCallback((preset: "square" | "sawtooth" | "random") => {
    const presets = {
      square: [
        { frequency: 1, amplitude: 1, phase: 0, type: "sine" as const },
        { frequency: 3, amplitude: 0.333, phase: 0, type: "sine" as const },
        { frequency: 5, amplitude: 0.2, phase: 0, type: "sine" as const },
        { frequency: 7, amplitude: 0.143, phase: 0, type: "sine" as const },
        { frequency: 9, amplitude: 0.111, phase: 0, type: "sine" as const },
      ],
      sawtooth: [
        { frequency: 1, amplitude: 1, phase: 0, type: "sine" as const },
        { frequency: 2, amplitude: 0.5, phase: 0, type: "sine" as const },
        { frequency: 3, amplitude: 0.333, phase: 0, type: "sine" as const },
        { frequency: 4, amplitude: 0.25, phase: 0, type: "sine" as const },
        { frequency: 5, amplitude: 0.2, phase: 0, type: "sine" as const },
      ],
      random: Array.from({ length: 5 }, (_, i) => ({
        frequency: i + 1,
        amplitude: Math.random() * 0.8 + 0.2,
        phase: Math.random() * Math.PI * 2,
        type: Math.random() > 0.5 ? ("sine" as const) : ("cosine" as const),
      })),
    }

    setComponents(
      presets[preset].map((comp, i) => ({
        id: String(i),
        ...comp,
      })),
    )
    setShowSpectrum(false)
  }, [])

  const handleReset = useCallback(() => {
    setComponents(defaultComponents)
    setShowSpectrum(false)
    setSelectedFrequency(null)
  }, [])

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-2">
            Série e Transformada de Fourier
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300">
            Visualização interativa de análise de sinais no domínio do tempo e frequência
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Control Panel */}
          <div className="lg:col-span-1">
            <ControlPanel
              components={components}
              duration={duration}
              samplingRate={samplingRate}
              onAddComponent={handleAddComponent}
              onRemoveComponent={handleRemoveComponent}
              onUpdateComponent={handleUpdateComponent}
              onDurationChange={setDuration}
              onSamplingRateChange={setSamplingRate}
              onLoadPreset={handleLoadPreset}
              onReset={handleReset}
            />
          </div>

          {/* Visualization Panels */}
          <div className="lg:col-span-2">
            <div className="space-y-6">
              {/* Components and Time Domain */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-4">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">Componentes Individuais</h2>
                  <ComponentsGraph data={fourierData} components={components} selectedFrequency={selectedFrequency} />
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    Cada onda com sua frequência e amplitude
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-4">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">
                    Sinal no Domínio do Tempo
                  </h2>
                  <TimeGraph data={fourierData} selectedFrequency={selectedFrequency} />
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Soma de todas as componentes</p>
                </div>
              </div>

              {/* Spectrum */}
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Espectro de Frequência (FFT)</h2>
                  <button
                    onClick={() => setShowSpectrum(!showSpectrum)}
                    className="px-3 py-1 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors"
                  >
                    {showSpectrum ? "Calcular" : "Calcular FFT"}
                  </button>
                </div>

                {showSpectrum && spectrumData && (
                  <>
                    <div className="mb-3 flex gap-2">
                      <button
                        onClick={() => setSpectralScale("linear")}
                        className={`px-3 py-1 text-sm rounded transition-colors ${
                          spectralScale === "linear"
                            ? "bg-blue-500 text-white"
                            : "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white"
                        }`}
                      >
                        Linear
                      </button>
                      <button
                        onClick={() => setSpectralScale("dB")}
                        className={`px-3 py-1 text-sm rounded transition-colors ${
                          spectralScale === "dB"
                            ? "bg-blue-500 text-white"
                            : "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white"
                        }`}
                      >
                        dB
                      </button>
                    </div>
                    <SpectrumGraph
                      data={spectrumData}
                      scale={spectralScale}
                      onFrequencyClick={setSelectedFrequency}
                      selectedFrequency={selectedFrequency}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Explanation Panel */}
        <ExplanationPanel
          components={components}
          duration={duration}
          samplingRate={samplingRate}
          fourierData={fourierData}
          spectrumData={spectrumData}
        />
      </div>
    </main>
  )
}
