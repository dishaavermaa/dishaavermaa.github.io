import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// Match r128's un-managed colour output so the palette reads exactly as designed.
THREE.ColorManagement.enabled = false

const VERTEX = `
attribute vec3 aColor; attribute float aSeed; attribute float aOpacity;
uniform float uSize; uniform float uDpr; uniform float uRadius; uniform float uTime; uniform float uEntropy; uniform float uScatter;
uniform vec3 uPointer;
varying vec3 vColor; varying float vFade; varying float vWarm; varying float vPulse; varying float vBaseOp;
void main(){
  vec3 n = normalize(position);
  vec3 p = position;
  // gentle ordered motion: slow radial breathing
  p += n * (sin(uTime * 0.7 + aSeed * 6.2831) * 0.006);
  // local entropy near the pointer: chaotic jitter that grows with hover
  float d = distance(n, uPointer);
  float infl = smoothstep(0.30, 0.0, d) * uEntropy;
  vWarm = infl;
  if(infl > 0.001){
    vec3 j = vec3(
      sin(uTime * 13.0 + aSeed * 91.7),
      sin(uTime * 17.0 + aSeed * 47.3),
      sin(uTime * 19.0 + aSeed * 23.1));
    p += j * infl * 0.06;
  }
  // scroll scatter: particles fly outward + disperse, then the hero fades
  if(uScatter > 0.001){
    vec3 sj = vec3(sin(aSeed * 91.7), sin(aSeed * 47.3), sin(aSeed * 23.1));
    p += n * uScatter * 3.0 + sj * uScatter * 1.6;
  }
  vec3 sp = p * uRadius;
  vec4 mv = modelViewMatrix * vec4(sp, 1.0);
  vec3 nView = normalize(mat3(modelViewMatrix) * n);
  vFade = mix(0.30, 1.0, smoothstep(0.0, 0.6, nView.z)) * smoothstep(-0.08, 0.0, nView.z);
  vColor = aColor; vBaseOp = aOpacity;
  gl_Position = projectionMatrix * mv;
  float sel = step(0.65, aSeed);
  vPulse = sel * (0.5 + 0.5 * sin(uTime * 2.0 + aSeed * 40.0));
  float sizeVar = 0.9 + 0.1 * smoothstep(-0.2, 0.6, nView.z) + infl * 0.3 + vPulse * 0.55;
  gl_PointSize = uSize * uDpr * sizeVar;
}`

const FRAGMENT = `
precision mediump float;
varying vec3 vColor; varying float vFade; varying float vWarm; varying float vPulse; varying float vBaseOp;
uniform vec3 uWarm; uniform float uFade;
void main(){
  vec2 uv = gl_PointCoord - 0.5;
  float a = smoothstep(0.5, 0.42, length(uv)) * vFade * uFade * vBaseOp;
  if(a < 0.02) discard;
  vec3 c = mix(vColor, uWarm, vWarm * 0.55);
  c = mix(c, uWarm, vPulse * 0.22);
  gl_FragColor = vec4(c, a);
}`

export function ParticleGlobe() {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isMobile = window.matchMedia('(max-width: 940px)').matches
    const lowMem = (navigator as { deviceMemory?: number }).deviceMemory
      ? (navigator as { deviceMemory?: number }).deviceMemory! <= 4
      : false
    const N = isMobile ? 5000 : lowMem ? 6500 : 9000

    // teardown handles collected as setup proceeds
    let renderer: THREE.WebGLRenderer | null = null
    let geom: THREE.BufferGeometry | null = null
    let mat: THREE.ShaderMaterial | null = null
    let raf = 0
    let visible = true
    let disposed = false
    const cleanups: Array<() => void> = []

    const fail = (e?: unknown) => {
      if (e) console.warn('sphere fallback:', e)
      host.classList.add('is-fallback')
    }

    try {
      // ---- ~uniform points on a sphere (Fibonacci) ----
      const posA = new Float32Array(N * 3)
      const colA = new Float32Array(N * 3)
      const seedA = new Float32Array(N)
      const opA = new Float32Array(N)
      const GA = Math.PI * (3 - Math.sqrt(5))
      const cRose = new THREE.Color(0x5da2d5)
      const cRoseL = new THREE.Color(0xf78888)
      const cSteel = new THREE.Color(0xf3d250)
      const cRoseD = new THREE.Color(0x90ccf4)
      const hash = (i: number, s: number) => {
        const v = Math.sin(i * s + s) * 43758.5453
        return v - Math.floor(v)
      }
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2
        const rad = Math.sqrt(Math.max(0, 1 - y * y))
        const th = i * GA
        posA[i * 3] = Math.cos(th) * rad
        posA[i * 3 + 1] = y
        posA[i * 3 + 2] = Math.sin(th) * rad
        const h = hash(i, 127.1)
        let col: THREE.Color
        let op: number
        if (h < 0.66) {
          col = cRose
          op = 0.85
        } else if (h < 0.86) {
          col = cRoseL
          op = 0.8
        } else if (h < 0.96) {
          col = cSteel
          op = 0.75
        } else {
          col = cRoseD
          op = 0.9
        }
        colA[i * 3] = col.r
        colA[i * 3 + 1] = col.g
        colA[i * 3 + 2] = col.b
        opA[i] = op
        seedA[i] = hash(i, 311.7)
      }

      geom = new THREE.BufferGeometry()
      geom.setAttribute('position', new THREE.BufferAttribute(posA, 3))
      geom.setAttribute('aColor', new THREE.BufferAttribute(colA, 3))
      geom.setAttribute('aSeed', new THREE.BufferAttribute(seedA, 1))
      geom.setAttribute('aOpacity', new THREE.BufferAttribute(opA, 1))
      geom.computeBoundingSphere()

      const uniforms = {
        uSize: { value: 2.6 },
        uDpr: { value: 1 },
        uRadius: { value: 1.0 },
        uTime: { value: 0 },
        uEntropy: { value: 0 },
        uScatter: { value: 0 },
        uFade: { value: 1 },
        uPointer: { value: new THREE.Vector3(0, 0, 1) },
        uWarm: { value: new THREE.Color(0xf78888) },
      }

      mat = new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthTest: true,
        depthWrite: true,
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
      })

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
      camera.position.set(0, 0, 4.7)

      const outer = new THREE.Group()
      const inner = new THREE.Group()
      const points = new THREE.Points(geom, mat)
      inner.add(points)
      outer.add(inner)
      scene.add(outer)
      outer.rotation.z = 0.1

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false, // points are soft-edged in the shader; MSAA on a full-viewport canvas is costly
        powerPreference: 'high-performance',
      })
      renderer.setClearColor(0x000000, 0)

      const resize = () => {
        if (!renderer) return
        const w = host.clientWidth || 1
        const h = host.clientHeight || 1
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
        renderer.setPixelRatio(dpr)
        renderer.setSize(w, h, false)
        const aspect = w / h
        camera.aspect = aspect
        camera.updateProjectionMatrix()
        uniforms.uDpr.value = dpr
        const vHalf = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z
        const fit = Math.min(vHalf, vHalf * aspect) * 0.85
        uniforms.uRadius.value = Math.min(1.0, fit)
      }
      resize()
      window.addEventListener('resize', resize, { passive: true })
      cleanups.push(() => window.removeEventListener('resize', resize))
      canvas.classList.add('is-ready')

      if (reduce) {
        renderer.render(scene, camera)
        return () => teardown()
      }

      // ---- pointer: subtle tilt + local entropy ----
      const MAXYAW = (10 * Math.PI) / 180
      const MAXPITCH = (6 * Math.PI) / 180
      let targetYaw = 0
      let targetPitch = 0
      let curYaw = 0
      let curPitch = 0
      let targetEntropy = 0
      let curEntropy = 0
      const pointerLocal = new THREE.Vector3(0, 0, 1)
      const ray = new THREE.Raycaster()
      const sphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1)
      const ndc = new THREE.Vector2()
      const hit = new THREE.Vector3()

      const onPointerMove = (e: PointerEvent) => {
        const r = host.getBoundingClientRect()
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1
        const ny = -(((e.clientY - r.top) / r.height) * 2 - 1)
        targetYaw = nx * MAXYAW
        targetPitch = ny * MAXPITCH
        ndc.set(nx, ny)
        ray.setFromCamera(ndc, camera)
        if (ray.ray.intersectSphere(sphere, hit)) {
          points.worldToLocal(hit)
          pointerLocal.copy(hit).normalize()
          targetEntropy = 1
        } else {
          targetEntropy = 0
        }
      }
      const onPointerLeave = () => {
        targetYaw = 0
        targetPitch = 0
        targetEntropy = 0
      }
      host.addEventListener('pointermove', onPointerMove, { passive: true })
      host.addEventListener('pointerleave', onPointerLeave)
      cleanups.push(() => {
        host.removeEventListener('pointermove', onPointerMove)
        host.removeEventListener('pointerleave', onPointerLeave)
      })

      const IDLE = (Math.PI * 2) / 150
      let lastNow = 0
      let tSec = 0
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame)
        const dt = lastNow ? (now - lastNow) / 1000 : 0.016
        lastNow = now
        const cdt = dt > 0.1 ? 0.1 : dt
        tSec += cdt
        inner.rotation.y += IDLE * cdt
        const aTilt = 1 - Math.exp(-6 * cdt)
        curYaw += (targetYaw - curYaw) * aTilt
        curPitch += (targetPitch - curPitch) * aTilt
        const aEnt = 1 - Math.exp((targetEntropy > curEntropy ? -9 : -4) * cdt)
        curEntropy += (targetEntropy - curEntropy) * aEnt
        outer.rotation.y = curYaw
        outer.rotation.x = curPitch
        let sp = window.scrollY / (window.innerHeight || 1)
        sp = sp < 0 ? 0 : sp > 1 ? 1 : sp
        const s = sp / 0.5
        const sc = sp <= 0 ? 0 : sp >= 0.5 ? 1 : s * s * (3 - 2 * s)
        let fq = (sp - 0.7) / 0.3
        fq = fq < 0 ? 0 : fq > 1 ? 1 : fq
        const uf = 1 - fq * fq * (3 - 2 * fq)
        uniforms.uTime.value = tSec
        uniforms.uEntropy.value = curEntropy
        uniforms.uScatter.value = sc
        uniforms.uFade.value = uf
        uniforms.uPointer.value.copy(pointerLocal)
        renderer!.render(scene, camera)
      }
      const start = () => {
        if (!raf && !disposed) {
          lastNow = 0
          raf = requestAnimationFrame(frame)
        }
      }
      const stop = () => {
        if (raf) {
          cancelAnimationFrame(raf)
          raf = 0
        }
      }

      const io = new IntersectionObserver(
        (en) => {
          visible = en[0].isIntersecting
          if (visible && !document.hidden) start()
          else stop()
        },
        { threshold: 0 },
      )
      io.observe(host)
      cleanups.push(() => io.disconnect())

      const onVis = () => {
        if (document.hidden) stop()
        else if (visible) start()
      }
      document.addEventListener('visibilitychange', onVis)
      cleanups.push(() => document.removeEventListener('visibilitychange', onVis))
      cleanups.push(stop)
      start()
    } catch (e) {
      fail(e)
    }

    function teardown() {
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      cleanups.forEach((c) => c())
      geom?.dispose()
      mat?.dispose()
      renderer?.dispose()
    }
    return () => teardown()
  }, [])

  return (
    <div className="hero__globe" aria-hidden="true" ref={hostRef}>
      <canvas ref={canvasRef} />
      <div className="hero__globe-fallback" />
    </div>
  )
}
