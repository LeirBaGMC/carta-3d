const cues = [
  { offset: 0.16, duration: 0.70, frequency: 1200, gain: 0.043, type: 'highpass', decay: 2 },
  { offset: 0.13, duration: 0.13, frequency: 2100, gain: 0.21, type: 'bandpass', decay: 8 },
  { offset: 0.86, duration: 0.40, frequency: 620, gain: 0.09, type: 'bandpass', decay: 3 },
  { offset: 1.72, duration: 0.96, frequency: 950, gain: 0.10, type: 'bandpass', decay: 2 },
]

export async function playOpeningSounds(audio, stage) {
  const AudioContext = window.AudioContext || window.webkitAudioContext
  if (!AudioContext) return

  audio.current ??= new AudioContext()
  const context = audio.current
  await context.resume()
  const start = context.currentTime + 0.02

  for (const cue of stage === 'ribbon' ? cues.slice(0, 1) : cues.slice(1)) {
    const length = Math.floor(cue.duration * context.sampleRate)
    const buffer = context.createBuffer(1, length, context.sampleRate)
    const samples = buffer.getChannelData(0)
    for (let index = 0; index < length; index++) {
      const progress = index / length
      const attack = Math.min(progress * 75, 1)
      samples[index] = (Math.random() * 2 - 1) * attack * (1 - progress) ** cue.decay
    }

    const source = context.createBufferSource()
    const filter = context.createBiquadFilter()
    const volume = context.createGain()
    source.buffer = buffer
    filter.type = cue.type
    filter.frequency.value = cue.frequency
    volume.gain.value = cue.gain
    source.connect(filter).connect(volume).connect(context.destination)
    source.onended = () => {
      source.disconnect()
      filter.disconnect()
      volume.disconnect()
    }
    source.start(start + cue.offset)
  }
}
