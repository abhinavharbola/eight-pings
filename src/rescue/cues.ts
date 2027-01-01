let audio: AudioContext | undefined
export function cue(type: 'bearing' | 'range' | 'miss' | 'found') {
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume().catch(() => {})
    const tone = audio.createOscillator(),
      envelope = audio.createGain()
    const t = audio.currentTime
    const [from, to] = {
      range: [1050, 780],
      bearing: [520, 890],
      miss: [300, 120],
      found: [460, 1300],
    }[type]
    tone.frequency.setValueAtTime(from, t)
    tone.frequency.exponentialRampToValueAtTime(to, t + 0.18)
    envelope.gain.setValueAtTime(0.001, t)
    envelope.gain.exponentialRampToValueAtTime(0.07, t + 0.01)
    envelope.gain.exponentialRampToValueAtTime(0.0001, t + 0.48)
    tone.connect(envelope).connect(audio.destination)
    tone.start(t)
    tone.stop(t + 0.5)
  } catch {
    return
  }
}
