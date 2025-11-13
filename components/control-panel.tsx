"use client"

import { useState } from "react"

interface Component {
  id: string
  frequency: number
  amplitude: number
  phase: number
  type: "sine" | "cosine"
}

interface ControlPanelProps {
  components: Component[]
  duration: number
  samplingRate: number
  onAddComponent: () => void
  onRemoveComponent: (id: string) => void
  onUpdateComponent: (id: string, updates: Partial<Component>) => void
  onDurationChange: (duration: number) => void
  onSamplingRateChange: (rate: number) => void
  onLoadPreset: (preset: "square" | "sawtooth" | "random") => void
  onReset: () => void
}

export default function ControlPanel({
  components,
  duration,
  samplingRate,
  onAddComponent,
  onRemoveComponent,
  onUpdateComponent,
  onDurationChange,
  onSamplingRateChange,
  onLoadPreset,
  onReset,
}: ControlPanelProps) {
  const [showComponents, setShowComponents] = useState(true)

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Controles da Série de Fourier</h2>

      {/* Global Parameters */}
      <div className="space-y-4 mb-6 pb-6 border-b border-slate-200 dark:border-slate-700">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Duração (segundos): {duration.toFixed(2)}s
          </label>
          <input
            type="range"
            min="0.1"
            max="5"
            step="0.1"
            value={duration}
            onChange={(e) => onDurationChange(Number.parseFloat(e.target.value))}
            className="w-full"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Taxa de Amostragem (Hz): {samplingRate}
          </label>
          <input
            type="range"
            min="256"
            max="4096"
            step="256"
            value={samplingRate}
            onChange={(e) => onSamplingRateChange(Number.parseInt(e.target.value))}
            className="w-full"
          />
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="mb-6">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Exemplos:</p>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => onLoadPreset("square")}
            className="px-3 py-2 text-xs bg-purple-500 hover:bg-purple-600 text-white rounded transition-colors font-medium"
          >
            Quadrada
          </button>
          <button
            onClick={() => onLoadPreset("sawtooth")}
            className="px-3 py-2 text-xs bg-purple-500 hover:bg-purple-600 text-white rounded transition-colors font-medium"
          >
            Dente-de-Serra
          </button>
          <button
            onClick={() => onLoadPreset("random")}
            className="px-3 py-2 text-xs bg-purple-500 hover:bg-purple-600 text-white rounded transition-colors font-medium"
          >
            Aleatória
          </button>
        </div>
      </div>

      {/* Components */}
      <div className="mb-6">
        <button
          onClick={() => setShowComponents(!showComponents)}
          className="flex items-center justify-between w-full p-3 bg-slate-100 dark:bg-slate-700 rounded hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
        >
          <span className="font-semibold text-slate-900 dark:text-white">
            Componentes ({components.length}/{12})
          </span>
          <span className="text-slate-600 dark:text-slate-400">{showComponents ? "−" : "+"}</span>
        </button>

        {showComponents && (
          <div className="mt-4 space-y-3 max-h-96 overflow-y-auto">
            {components.map((comp, idx) => (
              <div
                key={comp.id}
                className="p-3 bg-slate-50 dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-slate-900 dark:text-white">Componente {idx + 1}</span>
                  {components.length > 1 && (
                    <button
                      onClick={() => onRemoveComponent(comp.id)}
                      className="text-xs px-2 py-1 bg-red-500 hover:bg-red-600 text-white rounded transition-colors"
                    >
                      Remover
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <label className="text-xs text-slate-600 dark:text-slate-400">
                      Freq. (Hz): {comp.frequency.toFixed(2)}
                    </label>
                    <input
                      type="range"
                      min="0.1"
                      max="20"
                      step="0.1"
                      value={comp.frequency}
                      onChange={(e) => onUpdateComponent(comp.id, { frequency: Number.parseFloat(e.target.value) })}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 dark:text-slate-400">
                      Amplitude: {comp.amplitude.toFixed(2)}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="2"
                      step="0.05"
                      value={comp.amplitude}
                      onChange={(e) => onUpdateComponent(comp.id, { amplitude: Number.parseFloat(e.target.value) })}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 dark:text-slate-400">
                      Fase (°): {((comp.phase * 180) / Math.PI).toFixed(0)}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      step="5"
                      value={((comp.phase * 180) / Math.PI) % 360}
                      onChange={(e) =>
                        onUpdateComponent(comp.id, {
                          phase: (Number.parseFloat(e.target.value) * Math.PI) / 180,
                        })
                      }
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 dark:text-slate-400">Tipo:</label>
                    <select
                      value={comp.type}
                      onChange={(e) => onUpdateComponent(comp.id, { type: e.target.value as "sine" | "cosine" })}
                      className="w-full px-2 py-1 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="sine">Seno</option>
                      <option value="cosine">Cosseno</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {components.length < 12 && (
          <button
            onClick={onAddComponent}
            className="w-full mt-3 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded transition-colors font-medium text-sm"
          >
            + Adicionar Componente
          </button>
        )}
      </div>

      {/* Reset Button */}
      <button
        onClick={onReset}
        className="w-full px-4 py-2 bg-slate-400 hover:bg-slate-500 text-white rounded transition-colors font-medium"
      >
        Resetar
      </button>
    </div>
  )
}
