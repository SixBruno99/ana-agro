import { useEffect, useRef } from 'react'
import * as THREE from 'three'

function makeLeaflet(length: number, width: number) {
  const shape = new THREE.Shape()
  const toothWidths = [0.074, 0.086, 0.075, 0.091, 0.078, 0.083, 0.072, 0.089, 0.07]
  const toothDepths = [0.74, 0.91, 0.8, 0.96, 0.72, 0.9, 0.77, 0.85, 0.68]
  const firstTooth = 0.105
  const centerline = (t: number) => length * 0.018 * Math.sin(Math.PI * t)
  const halfWidth = (t: number) => width * Math.pow(Math.sin(Math.PI * t), 0.76) * (0.84 + 0.28 * (1 - t))
  const serration = (t: number, index: number) => length * 0.026 * toothDepths[index] * Math.pow(Math.sin(Math.PI * t), 0.7)
  const edgePoint = (t: number, side: 1 | -1) => new THREE.Vector2(
    length * t,
    centerline(t) + side * halfWidth(t),
  )
  const toothPoint = (t: number, side: 1 | -1, index: number) => new THREE.Vector2(
    length * t,
    centerline(t) + side * (halfWidth(t) + serration(t, index)),
  )

  shape.moveTo(0, 0)

  shape.lineTo(...edgePoint(firstTooth, 1).toArray())
  let start = firstTooth
  toothWidths.forEach((toothSpan, i) => {
    const end = start + toothSpan
    shape.lineTo(...toothPoint(start + toothSpan * (0.49 + (i % 2) * 0.035), 1, i).toArray())
    shape.lineTo(...edgePoint(end, 1).toArray())
    start = end
  })
  shape.lineTo(...edgePoint(0.94, 1).toArray())
  shape.quadraticCurveTo(length * 0.99, centerline(0.99), length, 0)

  start = firstTooth
  const toothStarts = toothWidths.map((toothSpan) => {
    const current = start
    start += toothSpan
    return current
  })
  for (let i = toothWidths.length - 1; i >= 0; i -= 1) {
    const startT = toothStarts[i]
    const end = startT + toothWidths[i]
    shape.lineTo(...edgePoint(end, -1).toArray())
    shape.lineTo(...toothPoint(startT + toothWidths[i] * (0.51 - (i % 2) * 0.035), -1, i).toArray())
    shape.lineTo(...edgePoint(startT, -1).toArray())
  }
  shape.lineTo(0, 0)

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelSegments: 1,
    steps: 1,
    bevelSize: 0.007,
    bevelThickness: 0.007,
  })
  geometry.computeVertexNormals()
  return geometry
}

function makeVeins(length: number, width: number, color: THREE.ColorRepresentation) {
  const group = new THREE.Group()
  const midribMaterial = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.78 })
  const branchMaterial = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.38 })
  const centerline = (t: number) => length * 0.018 * Math.sin(Math.PI * t)
  const halfWidth = (t: number) => width * Math.pow(Math.sin(Math.PI * t), 0.76) * (0.84 + 0.28 * (1 - t))
  const midribPoints = Array.from({ length: 18 }, (_, index) => {
    const t = 0.025 + (0.94 * index) / 17
    return new THREE.Vector3(length * t, centerline(t), 0.045)
  })
  const midribGeometry = new THREE.BufferGeometry().setFromPoints(midribPoints)
  group.add(new THREE.Line(midribGeometry, midribMaterial))

  const branchPositions: number[] = []
  for (let i = 0; i < 5; i += 1) {
    const t = 0.22 + i * 0.125
    const x0 = length * t
    const y0 = centerline(t)
    const x1 = length * Math.min(t + 0.105, 0.94)
    const y1 = halfWidth(t + 0.075) * 0.68
    branchPositions.push(x0, y0, 0.045, x1, centerline(t + 0.075) + y1, 0.045)
    branchPositions.push(x0, y0, 0.045, x1, centerline(t + 0.075) - y1, 0.045)
  }
  const branchGeometry = new THREE.BufferGeometry()
  branchGeometry.setAttribute('position', new THREE.Float32BufferAttribute(branchPositions, 3))
  group.add(new THREE.LineSegments(branchGeometry, branchMaterial))
  return group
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
    const veinColor = new THREE.Color(0xb4b596)
    const petioleMaterial = new THREE.MeshStandardMaterial({ color: 0x87977c, roughness: 0.76 })
    const lobeLengths = [2.34, 2.05, 2.05, 1.63, 1.63, 1.16, 1.16]
    const angles = [90, 67, 113, 43, 137, 20, 160]

    lobeLengths.forEach((length, index) => {
      const width = length * 0.12
      const material = leafMaterial.clone()
      material.color.offsetHSL(0, 0, (index % 3 - 1) * 0.018)
      const leaflet = new THREE.Mesh(makeLeaflet(length, width), material)
      leaflet.rotation.z = THREE.MathUtils.degToRad(angles[index])
      leaflet.rotation.y = (index % 2 === 0 ? 1 : -1) * 0.035
      leaflet.position.z = 0.018 + index * 0.0015
      plant.add(leaflet)

      const vein = makeVeins(length, width, veinColor)
      vein.rotation.z = leaflet.rotation.z
      vein.position.z = leaflet.position.z
      plant.add(vein)
    })

    const leafHub = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 12), leafMaterial)
    leafHub.scale.set(1, 0.84, 0.4)
    leafHub.position.set(0, 0, 0.075)
    plant.add(leafHub)

    const stalkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, -1.78, 0.02),
      new THREE.Vector3(-0.04, -1.22, 0.025),
      new THREE.Vector3(-0.08, -0.62, 0.035),
      new THREE.Vector3(0, -0.08, 0.04),
    ])
    const stalkGeometry = new THREE.TubeGeometry(stalkCurve, 28, 0.022, 7, false)
    const stalk = new THREE.Mesh(stalkGeometry, petioleMaterial)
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
