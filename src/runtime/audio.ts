export class AudioService {
  private context: AudioContext | null = null

  constructor(private enabled = true) {}

  setEnabled(enabled: boolean) { this.enabled = enabled }
  isEnabled() { return this.enabled }

  beep(frequency: number, duration: number) {
    if (!this.enabled) return
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return
    this.context ??= new AudioContextClass()
    if (this.context.state === 'suspended') void this.context.resume()
    const oscillator = this.context.createOscillator()
    const gain = this.context.createGain()
    oscillator.frequency.value = frequency
    oscillator.type = 'sine'
    gain.gain.setValueAtTime(.045, this.context.currentTime)
    gain.gain.exponentialRampToValueAtTime(.001, this.context.currentTime + duration)
    oscillator.connect(gain).connect(this.context.destination)
    oscillator.start()
    oscillator.stop(this.context.currentTime + duration)
  }
}
