// ─── Web Audio API Sound Engine ───────────────────────────────────────────────
// 모든 사운드를 AudioContext로 프로시저럴 합성 (외부 파일 불필요)

class SoundEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private compressor: DynamicsCompressorNode | null = null

  // Ambient layer nodes
  private trafficGain: GainNode | null = null
  private natureGain: GainNode | null = null
  private industrialGain: GainNode | null = null
  private windGain: GainNode | null = null
  private cityHumGain: GainNode | null = null

  private _ready = false
  private _lastSliderValue = -1
  private _cameraMoving = false
  private _cameraSoundNode: AudioBufferSourceNode | null = null
  private _cameraGain: GainNode | null = null

  // ─── Init (call on first user gesture) ──────────────────────────────────────

  init() {
    if (this._ready) {
      this.ctx?.resume()
      return
    }
    this.ctx = new AudioContext()
    this.master = this.ctx.createGain()
    this.master.gain.value = 0.65

    this.compressor = this.ctx.createDynamicsCompressor()
    this.compressor.threshold.value = -18
    this.compressor.ratio.value = 4
    this.master.connect(this.compressor)
    this.compressor.connect(this.ctx.destination)

    this._buildAmbient()
    this._ready = true
  }

  get ready() { return this._ready }

  // ─── Noise buffer generator ──────────────────────────────────────────────────

  private _noiseBuffer(seconds = 2, type: 'white' | 'pink' | 'brown' = 'white'): AudioBuffer {
    const ctx = this.ctx!
    const length = ctx.sampleRate * seconds
    const buf = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buf.getChannelData(0)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1
      if (type === 'pink') {
        b0 = 0.99886 * b0 + white * 0.0555179
        b1 = 0.99332 * b1 + white * 0.0750759
        b2 = 0.96900 * b2 + white * 0.1538520
        b3 = 0.86650 * b3 + white * 0.3104856
        b4 = 0.55000 * b4 + white * 0.5329522
        b5 = -0.7616 * b5 - white * 0.0168980
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + white * 0.5362) * 0.11
      } else if (type === 'brown') {
        b0 = (b0 + white * 0.02) / 1.02
        data[i] = b0 * 3.5
      } else {
        data[i] = white
      }
    }
    return buf
  }

  // ─── Ambient city soundscape ─────────────────────────────────────────────────

  private _buildAmbient() {
    const ctx = this.ctx!
    const master = this.master!

    // 1. Traffic hum (pink noise → bandpass ~200 Hz)
    const trafficSrc = ctx.createBufferSource()
    trafficSrc.buffer = this._noiseBuffer(3, 'pink')
    trafficSrc.loop = true
    const trafficBP = ctx.createBiquadFilter()
    trafficBP.type = 'bandpass'
    trafficBP.frequency.value = 180
    trafficBP.Q.value = 0.8
    this.trafficGain = ctx.createGain()
    this.trafficGain.gain.value = 0.07
    trafficSrc.connect(trafficBP)
    trafficBP.connect(this.trafficGain)
    this.trafficGain.connect(master)
    trafficSrc.start()

    // 2. Nature / birds (white noise → narrow bandpass ~2kHz, low volume)
    const natureSrc = ctx.createBufferSource()
    natureSrc.buffer = this._noiseBuffer(4, 'white')
    natureSrc.loop = true
    const natureBP = ctx.createBiquadFilter()
    natureBP.type = 'bandpass'
    natureBP.frequency.value = 2200
    natureBP.Q.value = 4
    const natureLP = ctx.createBiquadFilter()
    natureLP.type = 'lowpass'
    natureLP.frequency.value = 4000
    this.natureGain = ctx.createGain()
    this.natureGain.gain.value = 0.0
    natureSrc.connect(natureBP)
    natureBP.connect(natureLP)
    natureLP.connect(this.natureGain)
    this.natureGain.connect(master)
    natureSrc.start()

    // 3. Industrial rumble (brown noise → lowpass ~80 Hz)
    const indSrc = ctx.createBufferSource()
    indSrc.buffer = this._noiseBuffer(3, 'brown')
    indSrc.loop = true
    const indLP = ctx.createBiquadFilter()
    indLP.type = 'lowpass'
    indLP.frequency.value = 90
    this.industrialGain = ctx.createGain()
    this.industrialGain.gain.value = 0.0
    indSrc.connect(indLP)
    indLP.connect(this.industrialGain)
    this.industrialGain.connect(master)
    indSrc.start()

    // 4. Wind turbine hum (sine oscillator ~120 Hz with slow LFO vibrato)
    const windOsc = ctx.createOscillator()
    windOsc.type = 'sine'
    windOsc.frequency.value = 118
    const windLFO = ctx.createOscillator()
    windLFO.frequency.value = 0.3
    const windLFOGain = ctx.createGain()
    windLFOGain.gain.value = 3
    windLFO.connect(windLFOGain)
    windLFOGain.connect(windOsc.frequency)
    this.windGain = ctx.createGain()
    this.windGain.gain.value = 0.0
    windOsc.connect(this.windGain)
    this.windGain.connect(master)
    windOsc.start()
    windLFO.start()

    // 5. City electric hum (60 Hz)
    const humOsc = ctx.createOscillator()
    humOsc.type = 'sine'
    humOsc.frequency.value = 60
    this.cityHumGain = ctx.createGain()
    this.cityHumGain.gain.value = 0.025
    humOsc.connect(this.cityHumGain)
    this.cityHumGain.connect(master)
    humOsc.start()

    // 6. Camera movement — noise burst (built once, triggered on demand)
    const camSrc = ctx.createBufferSource()
    camSrc.buffer = this._noiseBuffer(5, 'pink')
    camSrc.loop = true
    const camBP = ctx.createBiquadFilter()
    camBP.type = 'bandpass'
    camBP.frequency.value = 400
    camBP.Q.value = 0.6
    this._cameraGain = ctx.createGain()
    this._cameraGain.gain.value = 0
    camSrc.connect(camBP)
    camBP.connect(this._cameraGain)
    this._cameraGain.connect(master)
    camSrc.start()
    this._cameraSoundNode = camSrc
  }

  // ─── Update ambient mix based on visual state ─────────────────────────────

  updateAmbient(params: {
    trafficDensity: number   // 0-1
    greenery: number         // 0-1
    smokeIntensity: number   // 0-1
    windRatio: number        // 0-100
  }) {
    if (!this._ready) return
    const now = this.ctx!.currentTime
    const RAMP = 1.5

    this.trafficGain?.gain.linearRampToValueAtTime(
      0.04 + params.trafficDensity * 0.12, now + RAMP
    )
    this.natureGain?.gain.linearRampToValueAtTime(
      params.greenery * 0.06, now + RAMP
    )
    this.industrialGain?.gain.linearRampToValueAtTime(
      params.smokeIntensity * 0.10, now + RAMP
    )
    this.windGain?.gain.linearRampToValueAtTime(
      (params.windRatio / 100) * 0.06, now + RAMP
    )
  }

  // ─── Camera movement sound ────────────────────────────────────────────────

  onCameraStart() {
    if (!this._ready || !this._cameraGain) return
    this._cameraMoving = true
    const now = this.ctx!.currentTime
    this._cameraGain.gain.cancelScheduledValues(now)
    this._cameraGain.gain.linearRampToValueAtTime(0.055, now + 0.12)
  }

  onCameraStop() {
    if (!this._ready || !this._cameraGain) return
    this._cameraMoving = false
    const now = this.ctx!.currentTime
    this._cameraGain.gain.cancelScheduledValues(now)
    this._cameraGain.gain.linearRampToValueAtTime(0, now + 0.35)
  }

  // ─── Slider tick ──────────────────────────────────────────────────────────
  // 슬라이더 드래그: 값에 따라 음높이 변화하는 틱 사운드

  sliderTick(value: number, domain: 'urban' | 'arch' | 'env') {
    if (!this._ready) return
    // 같은 값 반복 방지
    if (Math.round(value) === this._lastSliderValue) return
    this._lastSliderValue = Math.round(value)

    const ctx = this.ctx!
    const now = ctx.currentTime

    // 주파수: 도메인별 음역대 + 값에 따라 변화
    const baseFreqs = { urban: 440, arch: 550, env: 330 }
    const base = baseFreqs[domain]
    const freq = base * (0.7 + (value / 100) * 0.9)

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = freq

    const env = ctx.createGain()
    env.gain.setValueAtTime(0, now)
    env.gain.linearRampToValueAtTime(0.18, now + 0.008)
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.09)

    osc.connect(env)
    env.connect(this.master!)
    osc.start(now)
    osc.stop(now + 0.1)

    // 고조파 (약간 더 밝은 소리)
    const osc2 = ctx.createOscillator()
    osc2.type = 'triangle'
    osc2.frequency.value = freq * 2.01
    const env2 = ctx.createGain()
    env2.gain.setValueAtTime(0, now)
    env2.gain.linearRampToValueAtTime(0.06, now + 0.005)
    env2.gain.exponentialRampToValueAtTime(0.001, now + 0.06)
    osc2.connect(env2)
    env2.connect(this.master!)
    osc2.start(now)
    osc2.stop(now + 0.07)
  }

  // ─── Button / Tab click ────────────────────────────────────────────────────

  buttonClick(type: 'tab' | 'road' | 'grade' = 'tab') {
    if (!this._ready) return
    const ctx = this.ctx!
    const now = ctx.currentTime

    if (type === 'tab') {
      // 탭 전환: 부드러운 스웹 톤
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(280, now)
      osc.frequency.linearRampToValueAtTime(420, now + 0.12)

      const g = ctx.createGain()
      g.gain.setValueAtTime(0.18, now)
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18)
      osc.connect(g)
      g.connect(this.master!)
      osc.start(now)
      osc.stop(now + 0.2)
    } else {
      // 버튼 클릭: 짧고 선명한 클릭
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate)
      const d = buf.getChannelData(0)
      for (let i = 0; i < d.length; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.15))
      }
      const src = ctx.createBufferSource()
      src.buffer = buf
      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 600
      const g = ctx.createGain()
      g.gain.value = 0.3
      src.connect(hp)
      hp.connect(g)
      g.connect(this.master!)
      src.start(now)
    }
  }

  // ─── Scenario load: 도시 전환 사운드 ──────────────────────────────────────

  scenarioLoad(score: number) {
    if (!this._ready) return
    const ctx = this.ctx!
    const now = ctx.currentTime

    // 상승 아르페지오
    const baseFreq = 220 + score * 2.8
    const notes = [1, 1.25, 1.5, 2, 2.5]
    notes.forEach((ratio, i) => {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = baseFreq * ratio

      const g = ctx.createGain()
      const t = now + i * 0.08
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.15, t + 0.03)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35)

      osc.connect(g)
      g.connect(this.master!)
      osc.start(t)
      osc.stop(t + 0.4)
    })

    // 스웹 사운드 (워시)
    const noise = ctx.createBufferSource()
    noise.buffer = this._noiseBuffer(0.6, 'pink')
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.setValueAtTime(300, now)
    bp.frequency.linearRampToValueAtTime(1800, now + 0.45)
    bp.Q.value = 2
    const sweepGain = ctx.createGain()
    sweepGain.gain.setValueAtTime(0.08, now)
    sweepGain.gain.linearRampToValueAtTime(0, now + 0.5)
    noise.connect(bp)
    bp.connect(sweepGain)
    sweepGain.connect(this.master!)
    noise.start(now)
  }

  // ─── Score change notification ────────────────────────────────────────────

  scoreChange(oldScore: number, newScore: number) {
    if (!this._ready) return
    const delta = newScore - oldScore
    if (Math.abs(delta) < 3) return

    const ctx = this.ctx!
    const now = ctx.currentTime

    if (delta > 0) {
      // 점수 상승: 밝은 상승음
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(520, now)
      osc.frequency.linearRampToValueAtTime(780, now + 0.2)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.12, now)
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
      osc.connect(g)
      g.connect(this.master!)
      osc.start(now)
      osc.stop(now + 0.32)
    } else {
      // 점수 하락: 낮은 하강음
      const osc = ctx.createOscillator()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(280, now)
      osc.frequency.linearRampToValueAtTime(140, now + 0.25)
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 400
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.1, now)
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.35)
      osc.connect(lp)
      lp.connect(g)
      g.connect(this.master!)
      osc.start(now)
      osc.stop(now + 0.38)
    }
  }

  // ─── Master volume ────────────────────────────────────────────────────────

  setVolume(v: number) {
    if (this.master) this.master.gain.value = Math.max(0, Math.min(1, v))
  }
}

export const soundEngine = new SoundEngine()
