"use client"

import { useState } from "react"
import { ChevronDown } from 'lucide-react'

interface StepByStepProps {
  components: Array<{
    id: string
    frequency: number
    amplitude: number
    phase: number
    type: "sine" | "cosine"
  }>
  duration: number
  samplingRate: number
  fourierData: {
    t: number[]
    x: number[]
    components: number[][]
  } | null
  spectrumData: {
    frequencies: number[]
    magnitudes: number[]
    metadata: {
      Nfft: number
      nyquistFrequency: number
      spectralResolution: number
    }
  } | null
}

export default function FunctionStepByStep({
  components,
  duration,
  samplingRate,
  fourierData,
  spectrumData,
}: StepByStepProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>("serieFourier")

  const numSamples = fourierData?.t.length || 0

  return (
    <div className="space-y-4">
      {/* SÉRIE DE FOURIER SECTION */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-lg border-l-4 border-blue-500">
        <button
          onClick={() => setExpandedSection(expandedSection === "serieFourier" ? null : "serieFourier")}
          className="w-full p-4 flex items-center justify-between hover:bg-blue-100/50 dark:hover:bg-blue-800/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">∑</span>
            <div>
              <h3 className="font-bold text-blue-900 dark:text-blue-200">serieFourier()</h3>
              <p className="text-sm text-blue-700 dark:text-blue-300">Gera sinal somando ondas senoidais</p>
            </div>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-blue-600 transition-transform ${
              expandedSection === "serieFourier" ? "rotate-180" : ""
            }`}
          />
        </button>

        {expandedSection === "serieFourier" && (
          <div className="px-4 pb-4 space-y-4 bg-white dark:bg-slate-800/50 rounded-b">
            {/* PASSO 1 */}
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded border border-blue-200 dark:border-blue-700">
              <div className="font-mono text-xs text-blue-900 dark:text-blue-200">
                <div className="font-bold text-blue-700 dark:text-blue-300 mb-2">PASSO 1: Criar vetor de tempo t[]</div>
                <div className="ml-2">
                  <div>
                    <span className="text-cyan-600">numSamples</span> = duration × samplingRate
                  </div>
                  <div>
                    <span className="text-cyan-600">numSamples</span> = {duration} × {samplingRate} ={" "}
                    <span className="font-bold text-green-600">{numSamples}</span>
                  </div>
                  <div className="mt-1">
                    <span className="text-cyan-600">t[i]</span> = i / samplingRate , para i = 0..{numSamples - 1}
                  </div>
                  <div>Resultado: t = [0, {(1 / samplingRate).toFixed(6)}, ..., {duration.toFixed(3)}]</div>
                </div>
              </div>
            </div>

            {/* PASSO 2 */}
            <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded border border-purple-200 dark:border-purple-700">
              <div className="font-mono text-xs text-purple-900 dark:text-purple-200">
                <div className="font-bold text-purple-700 dark:text-purple-300 mb-2">PASSO 2: Para cada componente</div>
                <div className="ml-2 space-y-2">
                  <div>Fórmula: y(t) = A × sin(2π × f × t + φ)</div>
                  <div>onde: A = amplitude, f = frequência, φ = fase</div>

                  <div className="mt-3 space-y-2 max-h-40 overflow-y-auto">
                    {components.map((comp, idx) => (
                      <div key={comp.id} className="bg-white dark:bg-slate-800 p-2 rounded border-l-2 border-purple-400">
                        <div className="font-bold">Componente {idx + 1}</div>
                        <div>
                          {comp.type === "sine" ? "sin" : "cos"}(2π × {comp.frequency.toFixed(2)} × t +{" "}
                          {(comp.phase * (180 / Math.PI)).toFixed(0)}°) × {comp.amplitude.toFixed(2)}
                        </div>
                        {fourierData && (
                          <div className="text-green-600 dark:text-green-400 text-xs mt-1">
                            Primeiro valor: {fourierData.components[idx]?.[0]?.toFixed(6) || "N/A"}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* PASSO 3 */}
            <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded border border-green-200 dark:border-green-700">
              <div className="font-mono text-xs text-green-900 dark:text-green-200">
                <div className="font-bold text-green-700 dark:text-green-300 mb-2">PASSO 3: SOMAR todas as componentes</div>
                <div className="ml-2">
                  <div>x[i] = componente1[i] + componente2[i] + ... + componenteN[i]</div>
                  <div className="mt-2">
                    <span className="text-cyan-600">SAÍDA:</span>
                  </div>
                  <div>• t[]: {numSamples} amostras</div>
                  <div>• x[]: sinal resultante</div>
                  <div>• components[][]: matriz de cada componente</div>

                  {fourierData && (
                    <>
                      <div className="mt-2 text-green-600 dark:text-green-400">
                        x[0] = {fourierData.x[0]?.toFixed(6)}
                      </div>
                      <div className="text-green-600 dark:text-green-400">
                        x[max] = {fourierData.x[Math.floor(fourierData.x.length / 2)]?.toFixed(6)}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* TRANSFORMADA DE FOURIER SECTION */}
      <div className="bg-gradient-to-r from-cyan-50 to-cyan-100 dark:from-cyan-900/30 dark:to-cyan-800/30 rounded-lg border-l-4 border-cyan-500">
        <button
          onClick={() =>
            setExpandedSection(expandedSection === "transformadaFourier" ? null : "transformadaFourier")
          }
          className="w-full p-4 flex items-center justify-between hover:bg-cyan-100/50 dark:hover:bg-cyan-800/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">🌊</span>
            <div>
              <h3 className="font-bold text-cyan-900 dark:text-cyan-200">transformadaFourier()</h3>
              <p className="text-sm text-cyan-700 dark:text-cyan-300">Calcula espectro no domínio da frequência</p>
            </div>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-cyan-600 transition-transform ${
              expandedSection === "transformadaFourier" ? "rotate-180" : ""
            }`}
          />
        </button>

        {expandedSection === "transformadaFourier" && (
          <div className="px-4 pb-4 space-y-4 bg-white dark:bg-slate-800/50 rounded-b">
            {/* PASSO 1 */}
            <div className="bg-cyan-50 dark:bg-cyan-900/20 p-3 rounded border border-cyan-200 dark:border-cyan-700">
              <div className="font-mono text-xs text-cyan-900 dark:text-cyan-200">
                <div className="font-bold text-cyan-700 dark:text-cyan-300 mb-2">PASSO 1: Zero-padding para potência de 2</div>
                <div className="ml-2">
                  <div>
                    Entrada: x[] com {numSamples} amostras
                  </div>
                  {spectrumData && (
                    <>
                      <div>
                        Próxima potência de 2: <span className="font-bold text-green-600">{spectrumData.metadata.Nfft}</span>
                      </div>
                      <div>
                        Padding necessário:{" "}
                        <span className="font-bold">{spectrumData.metadata.Nfft - numSamples}</span> zeros
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* PASSO 2 */}
            <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded border border-orange-200 dark:border-orange-700">
              <div className="font-mono text-xs text-orange-900 dark:text-orange-200">
                <div className="font-bold text-orange-700 dark:text-orange-300 mb-2">PASSO 2: Calcular FFT complexa (Cooley-Tukey)</div>
                <div className="ml-2">
                  <div>Algoritmo: Dividir pares/ímpares, calcular recursivamente, combinar</div>
                  <div className="mt-2">Input: array de N amostras reais</div>
                  <div>Output: array de N números complexos [real, imag, real, imag, ...]</div>
                </div>
              </div>
            </div>

            {/* PASSO 3 */}
            <div className="bg-pink-50 dark:bg-pink-900/20 p-3 rounded border border-pink-200 dark:border-pink-700">
              <div className="font-mono text-xs text-pink-900 dark:text-pink-200">
                <div className="font-bold text-pink-700 dark:text-pink-300 mb-2">PASSO 3: Extrair MAGNITUDES</div>
                <div className="ml-2">
                  <div>Para cada frequência k:</div>
                  <div className="ml-2">magnitude[k] = sqrt(real² + imag²) / N</div>
                  <div>phase[k] = atan2(imag, real)</div>
                </div>
              </div>
            </div>

            {/* PASSO 4 */}
            <div className="bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded border border-indigo-200 dark:border-indigo-700">
              <div className="font-mono text-xs text-indigo-900 dark:text-indigo-200">
                <div className="font-bold text-indigo-700 dark:text-indigo-300 mb-2">PASSO 4: Construir vetor de frequências</div>
                <div className="ml-2">
                  <div>
                    Nyquist frequency = samplingRate / 2 ={" "}
                    <span className="text-green-600">{(samplingRate / 2).toFixed(2)} Hz</span>
                  </div>
                  <div className="mt-1">
                    frequencies[i] = i × (nyquist / numFrequencies)
                  </div>
                </div>
              </div>
            </div>

            {/* PASSO 5 */}
            <div className="bg-violet-50 dark:bg-violet-900/20 p-3 rounded border border-violet-200 dark:border-violet-700">
              <div className="font-mono text-xs text-violet-900 dark:text-violet-200">
                <div className="font-bold text-violet-700 dark:text-violet-300 mb-2">PASSO 5: Calcular resolução espectral</div>
                <div className="ml-2">
                  {spectrumData && (
                    <>
                      <div>
                        Resolução = samplingRate / Nfft = {samplingRate} / {spectrumData.metadata.Nfft} ={" "}
                        <span className="text-green-600 font-bold">{spectrumData.metadata.spectralResolution.toFixed(4)} Hz</span>
                      </div>
                      <div className="mt-2">
                        Espectro calculado: <span className="text-green-600 font-bold">{spectrumData.frequencies.length}</span> frequências de 0 a{" "}
                        <span className="text-green-600 font-bold">{spectrumData.metadata.nyquistFrequency.toFixed(2)}</span> Hz
                      </div>
                    </>
                  )}
                  {!spectrumData && <div>Calcule FFT para ver dados</div>}
                </div>
              </div>
            </div>

            {/* SAÍDA */}
            {spectrumData && (
              <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded border border-green-200 dark:border-green-700">
                <div className="font-mono text-xs text-green-900 dark:text-green-200">
                  <div className="font-bold text-green-700 dark:text-green-300 mb-2">SAÍDA:</div>
                  <div className="ml-2">
                    <div>• frequencies[]: {spectrumData.frequencies.length} valores</div>
                    <div>• magnitudes[]: amplitude de cada frequência</div>
                    <div>
                      • Peak magnitude:{" "}
                      <span className="text-green-600">
                        {Math.max(...spectrumData.magnitudes).toFixed(6)}
                      </span>
                    </div>
                    <div>• Frequência do pico: {spectrumData.frequencies[spectrumData.magnitudes.indexOf(Math.max(...spectrumData.magnitudes))]?.toFixed(2)} Hz</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
