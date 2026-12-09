import { useEffect, useRef, useState } from 'react'

export default function BackgroundMusic() {
  const picker = useRef(null)
  const player = useRef(null)
  const trackUrl = useRef(null)
  const [track, setTrack] = useState('')
  const [playing, setPlaying] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => () => {
    if (trackUrl.current) URL.revokeObjectURL(trackUrl.current)
  }, [])

  async function play() {
    setMessage('')
    try {
      await player.current.play()
    } catch (error) {
      if (error.name === 'AbortError') return
      setMessage(error.name === 'NotAllowedError'
        ? 'Pulsa Reproducir para iniciar la música.'
        : 'No se pudo reproducir el archivo. Prueba con un MP3, WAV u OGG.')
    }
  }

  function selectTrack(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return

    const previousUrl = trackUrl.current
    const audio = player.current
    audio.pause()
    trackUrl.current = URL.createObjectURL(file)
    audio.src = trackUrl.current
    audio.volume = .4
    if (previousUrl) URL.revokeObjectURL(previousUrl)
    setTrack(file.name)
    play()
  }

  function togglePlayback() {
    if (player.current.paused) play()
    else player.current.pause()
  }

  return (
    <div className="music" role="group" aria-label="Música de fondo">
      <input ref={picker} type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac" onChange={selectTrack} hidden />
      <audio ref={player} loop preload="none" onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <div className="music__controls">
        <button type="button" className="music__button" onClick={() => picker.current.click()}>
          {!track && <span aria-hidden="true">♫ </span>}
          {track ? 'Cambiar música' : 'Elegir música'}
        </button>
        {track && (
          <button type="button" className="music__button" onClick={togglePlayback} title={track}>
            {playing ? 'Pausar' : 'Reproducir'}
          </button>
        )}
      </div>
      {message && <p className="music__status" role="status">{message}</p>}
    </div>
  )
}
