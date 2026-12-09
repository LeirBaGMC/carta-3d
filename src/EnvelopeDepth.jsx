import { Component, Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Matrix4, SRGBColorSpace, TextureLoader } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import backArtwork from './envelope-celestial-back.webp'

const perspective = 1100
const halfDepth = 7

class WebGLFallback extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onReady(false)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function EnvelopeMesh({ pose, rotor, showBack, onReady }) {
  const group = useRef(null)
  const renderer = useThree(state => state.gl)
  const { width, height } = useThree(state => state.size)
  const geometry = useMemo(
    () => new RoundedBoxGeometry(Math.max(1, width / 1.7), Math.max(1, height / 2.1), halfDepth * 2, 4, 5),
    [width, height],
  )
  const texture = useLoader(TextureLoader, backArtwork)
  const matrices = useMemo(() => ({
    pose: new Matrix4(),
    rotor: new Matrix4(),
    flipY: new Matrix4().makeScale(1, -1, 1),
  }), [])

  useEffect(() => () => geometry.dispose(), [geometry])

  useEffect(() => {
    texture.colorSpace = SRGBColorSpace
    texture.needsUpdate = true
    const canvas = renderer.domElement
    const lost = () => onReady(false)
    const restored = () => onReady(true)
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)
    onReady(true)
    return () => {
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
    }
  }, [onReady, renderer, texture])

  useFrame(({ camera, size }) => {
    if (!pose.current || !rotor.current) return

    const poseStyle = getComputedStyle(pose.current)
    const rotorStyle = getComputedStyle(rotor.current)
    const poseTransform = new DOMMatrix(poseStyle.transform === 'none' ? undefined : poseStyle.transform)
    const rotorTransform = new DOMMatrixReadOnly(rotorStyle.transform === 'none' ? undefined : rotorStyle.transform)
    const offsetY = parseFloat(poseStyle.translate.split(' ')[1]) || 0

    // CSS uses a downward vertical axis. Three.js uses an upward one.
    poseTransform.m42 += offsetY
    matrices.pose.fromArray(poseTransform.toFloat32Array())
    matrices.rotor.fromArray(rotorTransform.toFloat32Array())
    group.current.matrix.copy(matrices.flipY).multiply(matrices.pose).multiply(matrices.rotor).multiply(matrices.flipY)
    group.current.matrixWorldNeedsUpdate = true

    // Match the CSS projection in pixels, including the space around the stage.
    const fov = 2 * Math.atan(size.height / (2 * perspective)) * 180 / Math.PI
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
  })

  return (
    <group ref={group} matrixAutoUpdate={false}>
      <mesh geometry={geometry}>
        <meshStandardMaterial attach="material-0" color="#3d4654" roughness={.91} />
        <meshStandardMaterial attach="material-1" color="#374152" roughness={.91} />
        <meshStandardMaterial attach="material-2" color="#535868" roughness={.86} />
        <meshStandardMaterial attach="material-3" color="#2d3342" roughness={.93} />
        <meshBasicMaterial attach="material-4" visible={false} />
        <meshStandardMaterial attach="material-5" map={texture} color="#e5e8f0" roughness={.92} visible={showBack} />
      </mesh>
    </group>
  )
}

export default function EnvelopeDepth({ pose, rotor, showBack, onReady }) {
  return (
    <div className="envelope-depth" aria-hidden="true">
      <WebGLFallback onReady={onReady}>
        <Canvas
          camera={{ position: [0, 0, perspective], near: 1, far: 3000 }}
          dpr={[1, 1.5]}
          fallback={null}
          flat
        >
          <ambientLight intensity={1.35} />
          <directionalLight position={[-300, 420, 650]} intensity={1.2} color="#fff2df" />
          <directionalLight position={[350, 100, -400]} intensity={.55} color="#b9ccd9" />
          <Suspense fallback={null}>
            <EnvelopeMesh pose={pose} rotor={rotor} showBack={showBack} onReady={onReady} />
          </Suspense>
        </Canvas>
      </WebGLFallback>
    </div>
  )
}
