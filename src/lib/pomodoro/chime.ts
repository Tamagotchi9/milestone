const NOTES = [
  { frequency: 660, offset: 0 },
  { frequency: 880, offset: 0.18 },
  { frequency: 990, offset: 0.36 },
]

let audioContext: AudioContext | null = null

export const primeChime = () => {
  if (typeof AudioContext === 'undefined') return
  audioContext ??= new AudioContext()
  void audioContext.resume()
}

export const playChime = () => {
  const context = audioContext
  if (!context || context.state !== 'running') return
  const startAt = context.currentTime

  for (const { frequency, offset } of NOTES) {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const noteStart = startAt + offset

    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, noteStart)
    gain.gain.exponentialRampToValueAtTime(0.2, noteStart + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.3)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(noteStart)
    oscillator.stop(noteStart + 0.32)
  }
}
