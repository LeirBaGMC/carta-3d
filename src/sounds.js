const effects = {
  ribbon: {
    textures: [
      { at: .14, length: .35, from: 1850, to: 1250, level: .14, attack: .075, pan: .18 },
      { at: .39, length: .22, from: 3000, to: 1750, level: .10, attack: .037, pan: .32 },
      { at: .58, length: .44, from: 1560, to: 790, level: .12, attack: .061, pan: .42 },
    ],
  },
  wax: {
    textures: [
      { at: .13, length: .14, from: 2850, to: 1050, level: .33, attack: .004, pan: 0 },
      { at: .22, length: .10, from: 4100, to: 2050, level: .18, attack: .005, pan: -.22 },
      { at: .35, length: .16, from: 2370, to: 950, level: .14, attack: .009, pan: .22 },
      { at: .74, length: .55, from: 1000, to: 1700, level: .10, attack: .07, pan: -.13 },
      { at: 1.65, length: .62, from: 2600, to: 1200, level: .12, attack: .1, pan: .08 },
      { at: 2.17, length: .47, from: 1770, to: 850, level: .10, attack: .06, pan: -.12 },
    ],
    tones: [
      { at: .13, frequency: 192, length: .16, level: .058, pan: 0 },
      { at: .42, frequency: 880, length: .46, level: .027, pan: -.27 },
      { at: .56, frequency: 1109, length: .46, level: .024, pan: .24 },
      { at: .71, frequency: 1318, length: .56, level: .020, pan: 0 },
    ],
  },
  close: {
    textures: [
      { at: .07, length: .64, from: 1930, to: 740, level: .11, attack: .07, pan: -.08 },
      { at: .73, length: .34, from: 1030, to: 580, level: .07, attack: .05, pan: .06 },
      { at: 1.10, length: .15, from: 980, to: 460, level: .13, attack: .008, pan: 0 },
    ],
  },
}

const noiseCache = new WeakMap()

export async function prepareLetterAudio(audio) {
  const AudioContext = window.AudioContext || window.webkitAudioContext
  if (!AudioContext) return null
  audio.current ??= new AudioContext()
  if (audio.current.state !== 'running') await audio.current.resume()
  return audio.current
}

function playTexture(context, cue, start) {
  let noise = noiseCache.get(context)
  if (!noise) {
    noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
    const samples = noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    noiseCache.set(context, noise)
  }

  const at = start + cue.at
  const source = context.createBufferSource()
  const filter = context.createBiquadFilter()
  source.buffer = noise
  filter.type = 'bandpass'
  filter.Q.value = .75
  filter.frequency.setValueAtTime(cue.from, at)
  filter.frequency.exponentialRampToValueAtTime(cue.to, at + cue.length)
  connectCue(context, source, filter, at, cue)
  source.start(at, .3 + Math.random() * .65, cue.length)
}

function playTone(context, cue, start) {
  const at = start + cue.at
  const source = context.createOscillator()
  source.type = cue.frequency < 300 ? 'triangle' : 'sine'
  source.frequency.setValueAtTime(cue.frequency, at)
  source.frequency.exponentialRampToValueAtTime(cue.frequency * .94, at + cue.length)
  connectCue(context, source, null, at, { ...cue, attack: .012 })
  source.start(at)
  source.stop(at + cue.length)
}

function connectCue(context, source, filter, at, cue) {
  const envelope = context.createGain()
  envelope.gain.setValueAtTime(.0001, at)
  envelope.gain.exponentialRampToValueAtTime(cue.level, at + cue.attack)
  envelope.gain.exponentialRampToValueAtTime(.0001, at + cue.length)
  const panner = context.createStereoPanner?.()
  if (panner) {
    panner.pan.value = cue.pan
    envelope.connect(panner).connect(context.destination)
  } else {
    envelope.connect(context.destination)
  }
  if (filter) source.connect(filter).connect(envelope)
  else source.connect(envelope)
  source.onended = () => {
    source.disconnect()
    filter?.disconnect()
    envelope.disconnect()
    panner?.disconnect()
  }
}

export async function playLetterSound(audio, stage, short) {
  const context = await prepareLetterAudio(audio)
  if (!context) return
  const { textures, tones = [] } = effects[stage]
  const start = context.currentTime + .014
  if (short) {
    playTexture(context, { ...textures[0], at: 0, length: .18, attack: .01 }, start)
    return
  }
  for (const cue of textures) playTexture(context, cue, start)
  for (const cue of tones) playTone(context, cue, start)
}
