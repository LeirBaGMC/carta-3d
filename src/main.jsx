import { Fragment, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { playLetterSound, prepareLetterAudio } from './sounds.js'
import BackgroundMusic from './BackgroundMusic.jsx'
import satinBow from './satin-bow.webp'
import waxSeal from './wax-seal.webp'
import '@fontsource-variable/dancing-script'
import './styles.css'

const EnvelopeDepth = lazy(() => import('./EnvelopeDepth.jsx').catch(() => ({
  default: () => null,
})))

const sparks = [
  [-36, -28], [-15, -47], [22, -36], [48, -13],
  [34, 32], [8, 47], [-29, 36], [-49, 5],
]

const glints = [
  [11, 27, 0], [26, 13, 2.1], [72, 17, 3.3], [88, 41, 1.2],
  [15, 66, 3.7], [80, 77, .6],
]

const bowRest = 'translate(-50%, -50%) rotate(-10deg) scale(1)'
const letterRest = 'translate(-50%, -36%) scale(.60) rotateX(38deg)'
const letterOpen = 'translate3d(-50%, -55%, 0px) scale(1) rotateX(0deg) rotate(1deg)'
const letterExit = 'translate3d(-50%, -36%, 0px) scale(.60) rotateX(38deg) rotate(0deg)'
const hints = {
  closed: 'Toca el lazo para desatarlo',
  untying: 'El lazo se está soltando…',
  untied: 'Ahora toca el sello',
  opening: 'La carta está saliendo…',
  closing: 'Guardando la carta…',
}

const constellationBranches = [
  [[50, 67], [31, 62], [12, 40], [3, 7], [21, -17], [39, -12]],
  [[50, 67], [68, 56], [88, 36], [97, 5], [80, -22], [64, -14]],
]

function ConstellationBranch({ points, offset }) {
  return points.slice(1).map(([x, y], index) => {
    const [startX, startY] = points[index]
    // The stage uses a 1.58:1 aspect ratio. Convert Y percentages to width units.
    const dx = x - startX
    const dy = (y - startY) / 1.58
    const angle = Math.atan2(dy, dx) * 180 / Math.PI
    const delay = .16 + index * .17 + offset
    return (
      <Fragment key={x}>
        <motion.i
          className="reveal-fx__link"
          style={{ left: `${startX}%`, top: `${startY}%`, width: `${Math.hypot(dx, dy)}%`, rotate: angle }}
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: [0, 1, 1], opacity: [.8, .94, 0] }}
          transition={{ duration: 1.06, delay, times: [0, .23, 1], ease: 'linear' }}
        />
        <motion.i
          className="reveal-fx__star"
          style={{ left: `${x}%`, top: `${y}%` }}
          initial={{ opacity: 0, scale: .32 }}
          animate={{ opacity: [0, 1, .73, 0], scale: [.32, 1.42, 1, .56], rotate: [0, 19, 8, 0] }}
          transition={{ duration: .98, delay: delay + .21, times: [0, .27, .57, 1] }}
        />
      </Fragment>
    )
  })
}

function RevealEffects() {
  return (
    <div className="reveal-fx" aria-hidden="true">
      <motion.div
        className="reveal-fx__light"
        initial={{ opacity: 0, scale: .48 }}
        animate={{ opacity: [0, .93, .44, 0], scale: [.48, 1.04, 1.22, 1.37] }}
        transition={{ duration: 1.5, delay: .46, times: [0, .35, .7, 1], ease: 'easeOut' }}
      />
      <ConstellationBranch points={constellationBranches[0]} offset={0} />
      <ConstellationBranch points={constellationBranches[1]} offset={.12} />
    </div>
  )
}

function Shine({ className, image }) {
  return (
    <div className={`shine ${className}`} style={{ maskImage: `url(${image})` }} aria-hidden="true">
      <motion.span
        initial={{ x: '-175%' }}
        animate={{ x: '175%' }}
        transition={{ delay: .3, duration: .92, ease: [.4, 0, .2, 1] }}
      />
    </div>
  )
}

function Letter({ headingRef, readable }) {
  const message = useRef(null)
  const [atEnd, setAtEnd] = useState(false)
  const reduceMotion = useReducedMotion()

  function turnPage() {
    const area = message.current
    const behavior = reduceMotion ? 'instant' : 'smooth'
    if (atEnd) area.scrollTo({ top: 0, behavior })
    else area.scrollBy({ top: area.clientHeight * .8, behavior })
  }

  return (
    <article className="letter" aria-labelledby="letter-greeting">
      <div
        className="letter__message"
        id="letter-message"
        role="region"
        aria-label="Mensaje para Elizabeth"
        ref={message}
        tabIndex={readable ? 0 : -1}
        onScroll={event => {
          const area = event.currentTarget
          setAtEnd(area.scrollTop + area.clientHeight >= area.scrollHeight - 2)
        }}
      >
        <h1 id="letter-greeting" tabIndex={-1} ref={headingRef}>Hola, amor.</h1>
        <p>Quería desearte un feliz cumpleaños. Me da ternura recordar cómo nos conocimos. Fue tan raro y, para mí, tan vergonzoso. Al principio, te confieso que no imaginaba que llegaría a tener algo serio contigo. Cargaba con muchas inseguridades y todavía cargo con algunas. Por eso me costaba dar el primer paso, pero decidí arriesgarme y darle otra oportunidad a algo serio.</p>
        <p>La verdad es que en mis relaciones anteriores las cosas no me habían ido bien. Cuando vi que tú sí querías construir algo conmigo, me dio curiosidad saber qué podía pasar entre nosotros. En estos meses he vuelto a aprender a amar y a querer, aunque todavía me dé miedo lo que viví hace tiempo. Contigo descubrí que seguían ahí el cariño, la ternura y la paciencia que pensé que había perdido.</p>
        <p>Gracias por ayudarme a reconocer esa parte de mí. Y perdón por las veces en que las cosas se nos hicieron difíciles. Sé que todavía tengo heridas que sanar y que hay miedos e inseguridades que me acompañan. Aun así, tengo muchas ganas de seguir construyendo esto contigo.</p>
        <p>Gracias por comprenderme y por estar a mi lado. Gracias por todo lo que haces día a día y, sobre todo, por ser tú. <strong>Te amo, Elizabeth. Feliz cumpleaños, mi amorcito.</strong></p>
      </div>
      <button type="button" className="letter__scroll-note" tabIndex={readable ? 0 : -1} aria-controls="letter-message" onClick={turnPage}>
        {atEnd ? 'Volver al inicio ↑' : 'Seguir leyendo ↓'}
      </button>
    </article>
  )
}

function App() {
  const [stage, setStage] = useState('closed')
  const [depthReady, setDepthReady] = useState(false)
  const [needsFront, setNeedsFront] = useState(false)
  const [aligning, setAligning] = useState(false)
  const opened = stage === 'open'
  const closing = stage === 'closing'
  const busy = stage === 'opening' || stage === 'untying' || closing || aligning
  const stageRef = useRef(null)
  const poseRef = useRef(null)
  const rotorRef = useRef(null)
  const sealControl = useRef(null)
  const letterHeading = useRef(null)
  const transferFocus = useRef(false)
  const audio = useRef(null)
  const alignment = useRef(null)
  const pan = useRef({ pitch: 0, yaw: 0, degreesPerPixel: 1, moved: false })
  const reduceMotion = useReducedMotion()
  const pitch = useSpring(0, { stiffness: 210, damping: 30, restDelta: 0.1 })
  const yaw = useSpring(0, { stiffness: 210, damping: 30, restDelta: 0.1 })

  const roll = useSpring(0, { stiffness: 210, damping: 30, restDelta: 0.1 })
  const hoverPitch = useSpring(0, { stiffness: 270, damping: 23, mass: .55 })
  const hoverYaw = useSpring(0, { stiffness: 270, damping: 23, mass: .55 })
  const tiltX = useTransform(hoverPitch, value => `${value}deg`)
  const tiltY = useTransform(hoverYaw, value => `${value}deg`)
  const skyX = useSpring(0, { stiffness: 55, damping: 21 })
  const skyY = useSpring(0, { stiffness: 55, damping: 21 })
  const distantX = useTransform(skyX, value => value * .44)
  const distantY = useTransform(skyY, value => value * .44)
  const facing = useTransform(() => Math.cos(pitch.get() * Math.PI / 180) * Math.cos(yaw.get() * Math.PI / 180))
  useMotionValueEvent(facing, 'change', value => setNeedsFront(current => current ? value < .54 : value < .43))

  useEffect(() => () => clearTimeout(alignment.current), [])

  useEffect(() => {
    if (!transferFocus.current) return
    if (stage === 'untied') sealControl.current?.focus({ preventScroll: true })
    if (stage === 'open') letterHeading.current?.focus({ preventScroll: true })
  }, [stage])

  function turnRoll(angle) {
    if (reduceMotion) roll.jump(angle)
    else roll.set(angle)
  }

  function turnTo(nextPitch, nextYaw) {
    if (reduceMotion) {
      pitch.jump(nextPitch)
      yaw.jump(nextYaw)
    } else {
      pitch.set(nextPitch)
      yaw.set(nextYaw)
    }
  }

  function startTurn(event) {
    if (busy) return
    if (opened && event.target.closest('.letter__message, .letter__scroll-note')) {
      pan.current = null
      return
    }
    pan.current = {
      pitch: pitch.get(),
      yaw: yaw.get(),
      roll: roll.get(),
      rollOnly: event.shiftKey,
      degreesPerPixel: 400 / event.currentTarget.getBoundingClientRect().width,
      moved: false,
    }
  }

  function dragTurn(_event, info) {
    if (busy || !pan.current) return
    const origin = pan.current
    origin.moved = true
    if (origin.rollOnly) {
      turnRoll(origin.roll + info.offset.x * origin.degreesPerPixel)
      return
    }
    turnTo(
      origin.pitch - info.offset.y * origin.degreesPerPixel,
      origin.yaw + info.offset.x * origin.degreesPerPixel,
    )
  }

  function rotateWithKeys(event) {
    if (busy || event.target !== event.currentTarget) return
    const directions = {
      ArrowUp: [30, 0],
      ArrowDown: [-30, 0],
      ArrowLeft: [0, -30],
      ArrowRight: [0, 30],
    }
    if (event.key === 'Home') {
      event.preventDefault()
      faceForward()
    } else if (event.key === 'q' || event.key === 'e') {
      event.preventDefault()
      turnRoll(roll.get() + (event.key === 'q' ? -30 : 30))
    } else if (directions[event.key]) {
      event.preventDefault()
      const [vertical, horizontal] = directions[event.key]
      turnTo(pitch.get() + vertical, yaw.get() + horizontal)
    }
  }

  function faceForward() {
    turnTo(Math.round(pitch.get() / 360) * 360, Math.round(yaw.get() / 360) * 360)
    turnRoll(Math.round(roll.get() / 360) * 360)
  }

  function untie(event) {
    if (busy || stage !== 'closed' || (event.detail && pan.current.moved)) return
    transferFocus.current = event.detail === 0
    prepareLetterAudio(audio).catch(() => {})
    actFromFront(() => {
      setStage(reduceMotion ? 'untied' : 'untying')
      playLetterSound(audio, 'ribbon', reduceMotion).catch(() => {})
    })
  }

  function breakSeal(event) {
    if (busy || stage !== 'untied' || (event.detail && pan.current.moved)) return
    transferFocus.current = event.detail === 0
    prepareLetterAudio(audio).catch(() => {})
    actFromFront(() => {
      setStage(reduceMotion ? 'open' : 'opening')
      playLetterSound(audio, 'wax', reduceMotion).catch(() => {})
    })
  }

  function actFromFront(action) {
    faceForward()
    if (reduceMotion || !needsFront) {
      action()
      return
    }

    setAligning(true)
    alignment.current = setTimeout(() => {
      setAligning(false)
      action()
    }, 470)
  }

  function closeLetter() {
    transferFocus.current = false
    faceForward()
    setStage(reduceMotion ? 'closed' : 'closing')
    playLetterSound(audio, 'close', reduceMotion).catch(() => {})
    stageRef.current?.focus({ preventScroll: true })
  }

  function moveLight(event) {
    if (reduceMotion || event.pointerType === 'touch' || event.buttons || busy || opened) return
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - left) / width
    const y = (event.clientY - top) / height
    const { style } = event.currentTarget
    hoverPitch.set((0.5 - y) * 12)
    hoverYaw.set((x - 0.5) * 15)
    style.setProperty('--light-x', `${x * 100}%`)
    style.setProperty('--light-y', `${y * 100}%`)
  }

  function resetLight(event) {
    hoverPitch.set(0)
    hoverYaw.set(0)
    for (const property of ['--light-x', '--light-y']) {
      event.currentTarget.style.removeProperty(property)
    }
  }

  function moveSky(event) {
    if (reduceMotion || event.pointerType === 'touch') return
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    skyX.set((.5 - (event.clientX - left) / width) * 35)
    skyY.set((.5 - (event.clientY - top) / height) * 26)
  }

  function resetSky() {
    skyX.set(0)
    skyY.set(0)
  }

  return (
    <main className="scene" data-phase={stage} onPointerMove={moveSky} onPointerLeave={resetSky}>
      <BackgroundMusic />
      <div className="scene__lighting" aria-hidden="true" />
      {!reduceMotion && [0, 1].map(layer => (
        <motion.div
          key={layer}
          className="scene__dust"
          aria-hidden="true"
          style={layer === 0 ? { x: distantX, y: distantY } : { x: skyX, y: skyY }}
        >
          {glints.filter((_, index) => index % 2 === layer).map(([x, y, delay]) => (
            <motion.i
              className="scene__glint"
              key={x}
              style={{ left: `${x}%`, top: `${y}%` }}
              initial={{ opacity: 0, scale: .35 }}
              animate={{ opacity: [0, .9, 0, 0], scale: [.35, 1, .5, .35] }}
              transition={{ duration: 6, times: [0, .17, .34, 1], delay, repeat: Infinity }}
            />
          ))}
        </motion.div>
      ))}
      <div className="experience">
        <motion.div
          className="envelope-stage"
          role="group"
          tabIndex={0}
          aria-label="Sobre interactivo. Arrastra o usa las flechas para girar. Q y E giran sobre el eje Z. Inicio restaura la vista."
          ref={stageRef}
          data-state={stage}
          data-depth={depthReady ? 'webgl' : 'css'}
          onPointerDownCapture={startTurn}
          onPan={dragTurn}
          onKeyDown={rotateWithKeys}
          onPointerMove={moveLight}
          onPointerLeave={resetLight}
        >
          {!reduceMotion && stage === 'opening' && <RevealEffects />}
          <Suspense fallback={null}>
            <EnvelopeDepth pose={poseRef} rotor={rotorRef} showBack={!opened && !closing && stage !== 'opening'} onReady={setDepthReady} />
          </Suspense>
          <motion.div className="envelope-pose" ref={poseRef} style={{ '--tilt-x': tiltX, '--tilt-y': tiltY }}>
            <motion.div className="envelope-rotor" ref={rotorRef} style={{ rotateX: pitch, rotateY: yaw, rotateZ: roll }}>
              <div className="envelope-edge envelope-edge--top" aria-hidden="true" />
              <div className="envelope-edge envelope-edge--bottom" aria-hidden="true" />
              <div className="envelope-edge envelope-edge--left" aria-hidden="true" />
              <div className="envelope-edge envelope-edge--right" aria-hidden="true" />
              <div className="envelope">
                <div className="envelope__lining" aria-hidden="true" />
                <motion.div
                  className="letter-slot"
                  id="carta"
                  aria-hidden={!opened}
                  initial={false}
                  animate={{
                    transform: closing
                      ? [letterOpen, 'translate3d(-49%, -50%, 0px) scale(.83) rotateX(18deg) rotate(-3deg)', letterExit]
                      : stage === 'opening'
                      ? [
                          letterExit,
                          'translate3d(-52%, -61%, 0px) scale(.75) rotateX(28deg) rotate(-6deg)',
                          'translate3d(-50%, -56%, 20px) scale(1.02) rotateX(-4deg) rotate(2deg)',
                          letterOpen,
                        ]
                      : opened ? letterOpen : letterRest,
                    opacity: closing ? [1, 1, 0] : stage === 'opening' ? [0, 1, 1, 1] : Number(opened),
                  }}
                  transition={closing
                    ? { duration: .88, times: [0, .54, 1], ease: [.42, 0, .38, 1] }
                    : stage === 'opening'
                    ? { delay: 1.64, duration: 1.42, times: [0, .4, .75, 1], ease: [.38, .05, .24, 1] }
                    : { duration: 0 }}
                  onAnimationComplete={() => {
                    if (stage === 'opening') setStage('open')
                  }}
                >
                  <Letter headingRef={letterHeading} readable={opened} />
                </motion.div>
                <div className="envelope__left paper" aria-hidden="true" />
                <div className="envelope__right paper" aria-hidden="true" />
                <div className="envelope__bottom paper" aria-hidden="true" />
                <div className="envelope__pocket-surface" aria-hidden="true" />
                <div className="envelope__closed-surface" aria-hidden="true" />
                <motion.div
                  className="envelope__flap"
                  aria-hidden="true"
                  initial={false}
                  animate={{ rotateX: stage === 'opening' || opened ? 171 : 0 }}
                  transition={closing
                    ? { delay: .63, duration: .68, ease: [.42, 0, .22, 1] }
                    : stage === 'opening'
                    ? { delay: .70, duration: .88, ease: [.42, 0, .23, 1] }
                    : { duration: 0 }}
                  onAnimationComplete={() => {
                    if (closing) setStage('closed')
                  }}
                >
                  <div className="flap__face paper" />
                  <div className="flap__lining" />
                </motion.div>
                <div className="ribbon" aria-hidden="true" />
                <motion.img
                  className="bow"
                  src={satinBow}
                  alt=""
                  draggable={false}
                  initial={false}
                  animate={{
                    transform: stage === 'untying'
                      ? [
                          bowRest,
                          'translate(-41%, -51%) rotate(-5deg) scale(.98)',
                          'translate(-22%, -57%) rotate(13deg) scale(.89)',
                          'translate(72%, 31%) rotate(45deg) scale(.62)',
                        ]
                      : bowRest,
                    opacity: stage === 'untying' ? [1, 1, .92, 0] : 1,
                  }}
                  transition={stage === 'untying'
                    ? { duration: 1.08, times: [0, .25, .57, 1], ease: [.37, 0, .27, 1] }
                    : { duration: 0 }}
                  onAnimationComplete={() => {
                    if (stage === 'untying') setStage('untied')
                  }}
                />
                {!reduceMotion && stage === 'closed' && <Shine className="bow bow--shine" image={satinBow} />}
                <div className="wax" aria-hidden="true">
                  <img className="seal seal--whole" src={waxSeal} alt="" draggable={false} />
                  {!reduceMotion && stage === 'untied' && <Shine className="seal seal--shine" image={waxSeal} />}
                  <img className="seal seal--left" src={waxSeal} alt="" draggable={false} />
                  <img className="seal seal--right" src={waxSeal} alt="" draggable={false} />
                  {stage === 'opening' && sparks.map(([x, y], index) => (
                    <motion.i
                      className="wax__spark"
                      key={x}
                      initial={{ x: 0, y: 0, opacity: 0, scale: .45 }}
                      animate={{ x: [0, x * .68, x], y: [0, y, y + 13], opacity: [0, .95, 0], scale: [.45, 1, .55], rotate: [0, 80, 145] }}
                      transition={{ duration: .61 + (index % 3) * .08, delay: .14 + index * .024, ease: 'easeOut' }}
                    />
                  ))}
                </div>
                {!busy && !opened && <div className="envelope__light" aria-hidden="true" />}
                {stage === 'closed' && !needsFront && !aligning && (
                  <motion.button className="envelope__target envelope__target--bow" type="button" aria-label="Desatar el lazo" onClick={untie}
                    whileTap={reduceMotion ? undefined : { scale: .92, backgroundColor: '#f0b66d24' }} />
                )}
                {stage === 'untied' && !needsFront && !aligning && (
                  <motion.button className="envelope__target envelope__target--wax" type="button" aria-label="Romper el sello" aria-controls="carta" ref={sealControl} onClick={breakSeal}
                    whileTap={reduceMotion ? undefined : { scale: .92, backgroundColor: '#f0b66d24' }} />
                )}
              </div>
              <div className="envelope-back paper" aria-hidden="true">
                {opened && (
                  <>
                    <div className="envelope-back__flap paper" />
                    <div className="letter letter--back" />
                  </>
                )}
                <div className="envelope-back__face paper" />
                {!opened && !closing && <div className="ribbon ribbon--back" />}
              </div>
            </motion.div>
          </motion.div>
          {needsFront && !busy && (stage === 'closed' || stage === 'untied') && (
            <button
              className="envelope__side-target"
              type="button"
              aria-label={stage === 'closed' ? 'Girar al frente y desatar el lazo' : 'Girar al frente y romper el sello'}
              ref={stage === 'untied' ? sealControl : undefined}
              onClick={stage === 'closed' ? untie : breakSeal}
            />
          )}
        </motion.div>
        <div className="scene__interaction">
          <p className="scene__hint" role="status">
            {aligning ? 'Girando el sobre…' : needsFront && stage === 'closed'
              ? 'Toca el sobre para desatar el lazo'
              : needsFront && stage === 'untied'
                ? 'Toca el sobre para romper el sello'
                : hints[stage]}
          </p>
          {stage === 'closed' && <p className="scene__gesture">Arrastra el sobre para girarlo</p>}
          {opened && <button className="scene__control" type="button" onClick={closeLetter}>Guardar la carta</button>}
        </div>
        {stage === 'closed' && (
          <figure className="scene__dedication">
            <blockquote>
              <p>«Para mí, el amor no tiene que ver con la perfección, sino con encontrar a alguien cuya rareza combine con la tuya. Alguien que mire tu oscuridad y aun así decida quedarse».</p>
            </blockquote>
            <figcaption>Atribuida a Tim Burton</figcaption>
          </figure>
        )}
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
