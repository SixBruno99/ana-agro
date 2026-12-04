import { useEffect, useRef } from 'react'
import * as THREE from 'three'

function makeLeaflet(length: number, width: number) {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  const steps = 28
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps
    const envelope = Math.pow(Math.sin(Math.PI * t), 0.74) * width
    const tooth = i % 2 === 0 ? 1 : 0.82
    shape.lineTo(length * t, envelope * tooth)
  }
  shape.quadraticCurveTo(length * 0.98, 0.02, length, 0)
  for (let i = steps - 1; i >= 1; i -= 1) {
    const t = i / steps
    const envelope = Math.pow(Math.sin(Math.PI * t), 0.74) * width
    const tooth = i % 2 === 0 ? 1 : 0.82
    shape.lineTo(length * t, -envelope * tooth)
  }
  shape.lineTo(0, 0)

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.012,
    bevelThickness: 0.012,
  })
  geometry.computeVertexNormals()
  return geometry
}

function makeVein(length: number, color: THREE.ColorRepresentation, opacity = 0.7) {
  const points = [new THREE.Vector3(0.03, 0, 0.066), new THREE.Vector3(length * 0.97, 0, 0.066)]
  const geometry = new THREE.BufferGeometry().setFromPoints(points)
  return new THREE.Line(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity }))
}

export default function BotanicalScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
    camera.position.set(0, 0, 10)

    scene.add(new THREE.AmbientLight(0xf7f1dc, 2.2))
    const keyLight = new THREE.DirectionalLight(0xd6bd83, 3.2)
    keyLight.position.set(-3, 5, 7)
    scene.add(keyLight)
    const fillLight = new THREE.PointLight(0x668c69, 3.5, 20)
    fillLight.position.set(3, -1, 4)
    scene.add(fillLight)

    const plant = new THREE.Group()
    plant.position.set(0, -0.28, 0)
    scene.add(plant)

    const leafMaterial = new THREE.MeshStandardMaterial({
      color: 0x48634d,
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
    const veinColor = new THREE.Color(0xc8a96e)
    const petioleMaterial = new THREE.MeshStandardMaterial({ color: 0xc8a96e, roughness: 0.68 })
    const lobeLengths = [2.3, 2.12, 1.88, 1.56, 1.25, 0.92, 0.62]
    const angles = [90, 65, 115, 42, 138, 20, 160]

    lobeLengths.forEach((length, index) => {
      const leaflet = new THREE.Mesh(makeLeaflet(length, length * 0.135), leafMaterial)
      leaflet.rotation.z = THREE.MathUtils.degToRad(angles[index])
      leaflet.position.z = 0.02 + index * 0.002
      plant.add(leaflet)

      const vein = makeVein(length, veinColor, 0.62)
      vein.rotation.z = leaflet.rotation.z
      vein.position.z = 0.025 + index * 0.002
      plant.add(vein)
    })

    const stalkGeometry = new THREE.CylinderGeometry(0.025, 0.04, 1.5, 8)
    const stalk = new THREE.Mesh(stalkGeometry, petioleMaterial)
    stalk.position.set(0, -1.04, 0.04)
    stalk.rotation.z = -0.12
    plant.add(stalk)

    const particleCount = 72
    const particlePositions = new Float32Array(particleCount * 3)
    const random = (min: number, max: number) => min + Math.random() * (max - min)
    for (let i = 0; i < particleCount; i += 1) {
      particlePositions[i * 3] = random(-4.5, 4.5)
      particlePositions[i * 3 + 1] = random(-3.2, 3.6)
      particlePositions[i * 3 + 2] = random(-0.8, 1.2)
    }
    const particleGeometry = new THREE.BufferGeometry()
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({ color: 0xc8a96e, size: 0.035, transparent: true, opacity: 0.66, sizeAttenuation: true }),
    )
    scene.add(particles)

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect()
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.position.x = width < 600 ? 0 : 0.5
      camera.position.y = width < 600 ? -0.1 : 0
      camera.position.z = width < 600 ? 11.5 : 10
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    let frame = 0
    const start = performance.now()
    const render = (time: number) => {
      const seconds = (time - start) / 1000
      plant.rotation.z = Math.sin(seconds * 0.28) * 0.035
      plant.rotation.y = Math.sin(seconds * 0.2) * 0.035
      plant.position.y = -0.28 + Math.sin(seconds * 0.45) * 0.06
      particles.rotation.z = seconds * 0.012
      renderer.render(scene, camera)
      frame = window.requestAnimationFrame(render)
    }
    frame = window.requestAnimationFrame(render)

    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => material.dispose())
        }
      })
      renderer.dispose()
    }
  }, [])

  return <canvas aria-hidden="true" className="botanical-scene__canvas" ref={canvasRef} />
}
