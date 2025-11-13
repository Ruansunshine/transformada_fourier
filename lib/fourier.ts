/**
 * Fourier Series and Transform Utilities
 * Educational implementation for signal analysis with explicit function documentation
 */

export interface FourierComponent {
  frequency: number
  amplitude: number
  phase: number
  type: "sine" | "cosine"
}

export interface FourierSeriesOutput {
  t: number[]
  x: number[]
  components: number[][]
  metadata: {
    samplingRate: number
    duration: number
    numSamples: number
    numComponents: number
  }
}

export interface FFTOutput {
  frequencies: number[]
  magnitudes: number[]
  phases: number[]
  metadata: {
    Nfft: number
    nyquistFrequency: number
    spectralResolution: number
  }
}

/**
 * ===== FUNÇÃO: serieFourier() =====
 * 
 * OBJETIVO: Gera um sinal no domínio do tempo (time-domain) 
 * como a SOMA de componentes senoidais/cossenoidais.
 * 
 * ENTRADA (Parâmetros):
 *   - components: array de objetos { frequency, amplitude, fase, type }
 *   - duration: duração do sinal em segundos
 *   - samplingRate: taxa de amostragem em Hz
 * 
 * PROCESSO (Passo-a-passo):
 *   1. Criar vetor de tempo t[] com espaçamento 1/samplingRate até duration
 *   2. Para cada componente, calcular: amplitude × sin(2π × frequency × t + phase)
 *   3. SOMAR todos os componentes para obter o sinal final x(t)
 * 
 * SAÍDA (Retorno):
 *   - t[]: vetor de tempo
 *   - x[]: sinal resultante (soma de todos os componentes)
 *   - components[][]: matriz com valores de cada componente individualmente
 *   - metadata: informações sobre amostragem
 */
export function serieFourier(
  components: FourierComponent[],
  duration: number,
  samplingRate: number,
): FourierSeriesOutput {
  console.log("[serieFourier] Iniciando cálculo...")
  console.log("[serieFourier] Entrada:", { numComponents: components.length, duration, samplingRate })

  // Validação de entrada
  if (samplingRate < 256) samplingRate = 256
  if (samplingRate > 4096) samplingRate = 4096
  if (duration < 0.1) duration = 0.1
  if (duration > 5) duration = 5

  // PASSO 1: Criar vetor de tempo
  const numSamples = Math.round(duration * samplingRate)
  const t: number[] = []

  for (let i = 0; i < numSamples; i++) {
    t.push(i / samplingRate)
  }

  console.log(`[serieFourier] Vetor de tempo criado: ${numSamples} amostras de 0s até ${duration}s`)

  // PASSO 2 e 3: Inicializar sinal de soma e processar cada componente
  const x: number[] = new Array(numSamples).fill(0)
  const componentsValues: number[][] = []

  components.forEach((comp, compIndex) => {
    const componentValues: number[] = []

    console.log(
      `[serieFourier] Processando componente ${compIndex + 1}: ${comp.frequency}Hz, amplitude=${comp.amplitude}, tipo=${comp.type}`,
    )

    // Calcular cada amostra desta componente
    for (let i = 0; i < numSamples; i++) {
      const timeVal = t[i]
      // Fórmula: A × sin(2π × f × t + φ)  ou  A × cos(2π × f × t + φ)
      const arg = 2 * Math.PI * comp.frequency * timeVal + comp.phase

      let value: number
      if (comp.type === "sine") {
        value = comp.amplitude * Math.sin(arg)
      } else {
        value = comp.amplitude * Math.cos(arg)
      }

      componentValues.push(value)
      // SOMAR nesta amostra
      x[i] += value
    }

    componentsValues.push(componentValues)
  })

  console.loge

  return {
    t,
    x,
    components: componentsValues,
    metadata: {
      samplingRate,
      duration,
      numSamples,
      numComponents: components.length,
    },
  }
}

/**
 * ===== FUNÇÃO: transformadaFourier() =====
 * 
 * OBJETIVO: Calcula a TRANSFORMADA DE FOURIER (FFT) do sinal
 * para obter seu espectro no domínio da frequência.
 * 
 * ENTRADA (Parâmetros):
 *   - x[]: vetor do sinal no tempo (saída de serieFourier)
 *   - samplingRate: taxa de amostragem em Hz
 * 
 * PROCESSO (Passo-a-passo):
 *   1. Aplicar zero-padding para próxima potência de 2 (melhora resolução)
 *   2. Calcular FFT complexa (algoritmo Cooley-Tukey)
 *   3. Extrair MAGNITUDES (amplitude de cada frequência)
 *   4. Construir vetor de frequências (0 até Nyquist = samplingRate/2)
 *   5. Calcular resolução espectral (samplingRate / Nfft)
 * 
 * SAÍDA (Retorno):
 *   - frequencies[]: vetor de frequências (0..Nyquist)
 *   - magnitudes[]: amplitude em cada frequência
 *   - phases[]: fase em cada frequência (opcional)
 *   - metadata: Nfft, nyquistFrequency, resolutionHz
 */
export function transformadaFourier(x: number[], samplingRate: number): FFTOutput {
  console.log("[transformadaFourier] Iniciando FFT...")
  console.log("[transformadaFourier] Entrada:", { numSamples: x.length, samplingRate })

  if (samplingRate < 256) samplingRate = 256

  // PASSO 1: Zero-padding para próxima potência de 2
  let n = 1
  while (n < x.length) n *= 2

  const padded = [...x, ...new Array(n - x.length).fill(0)]
  console.log(`[transformadaFourier] Zero-padding aplicado: ${x.length} → ${n} amostras`)

  // PASSO 2: Calcular FFT complexa
  const fft = performFFT(padded)
  console.log("[transformadaFourier] FFT complexa calculada")

  // PASSO 3: Extrair MAGNITUDES (sqrt(real² + imag²))
  const magnitudes: number[] = []
  const phases: number[] = []

  for (let i = 0; i < fft.length / 2; i++) {
    const real = fft[2 * i]
    const imag = fft[2 * i + 1]

    // Magnitude = sqrt(real² + imag²) / N (normalizar)
    const mag = Math.sqrt(real * real + imag * imag) / n
    magnitudes.push(mag)

    // Fase = atan2(imag, real)
    phases.push(Math.atan2(imag, real))
  }

  console.log(`[transformadaFourier] Magnitudes extraídas: ${magnitudes.length} frequências`)

  // PASSO 4: Construir vetor de frequências
  const nyquist = samplingRate / 2
  const frequencies = magnitudes.map((_, i) => (i / magnitudes.length) * nyquist)

  // PASSO 5: Calcular resolução espectral
  const spectralResolution = samplingRate / n

  console.log(
    `[transformadaFourier] Frequência Nyquist: ${nyquist}Hz, Resolução: ${spectralResolution.toFixed(4)}Hz`,
  )
  console.log("[transformadaFourier] Retornando espectro.")

  return {
    frequencies,
    magnitudes,
    phases,
    metadata: {
      Nfft: n,
      nyquistFrequency: nyquist,
      spectralResolution,
    },
  }
}

/**
 * Recursive FFT implementation (Cooley-Tukey algorithm)
 * Separa pares e ímpares, recursivamente calcula FFT, depois combina
 */
function performFFT(x: number[]): number[] {
  const n = x.length

  if (n <= 1) {
    return n === 1 ? [x[0], 0] : []
  }

  // Dividir em pares (even) e ímpares (odd)
  const even: number[] = []
  const odd: number[] = []

  for (let i = 0; i < n; i++) {
    if (i % 2 === 0) even.push(x[i])
    else odd.push(x[i])
  }

  // Calcular FFT recursivamente
  const fftEven = performFFT(even)
  const fftOdd = performFFT(odd)

  // Combinar resultados
  const result = new Array(n * 2).fill(0)

  for (let k = 0; k < n / 2; k++) {
    const realEven = fftEven[2 * k]
    const imagEven = fftEven[2 * k + 1]
    const realOdd = fftOdd[2 * k]
    const imagOdd = fftOdd[2 * k + 1]

    const angle = (-2 * Math.PI * k) / n
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)

    const realT = realOdd * cos - imagOdd * sin
    const imagT = realOdd * sin + imagOdd * cos

    result[2 * k] = realEven + realT
    result[2 * k + 1] = imagEven + imagT
    result[2 * (k + n / 2)] = realEven - realT
    result[2 * (k + n / 2) + 1] = imagEven - imagT
  }

  return result
}

// Manter compatibilidade com código anterior
export function generateFourierSeries(
  components: FourierComponent[],
  duration: number,
  samplingRate: number,
): FourierSeriesOutput {
  return serieFourier(components, duration, samplingRate)
}

export function calculateFFT(x: number[], samplingRate: number): FFTOutput {
  return transformadaFourier(x, samplingRate)
}
