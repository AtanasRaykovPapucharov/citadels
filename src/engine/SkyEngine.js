// ═══════════════════════════════════════════════════════════════════
//  SkyEngine — живото небе зад книгата.
//  Един постоянен Three.js свят; сцените са набори параметри,
//  към които всичко плавно прелива (цветове, камера, мъгла, цитадела…).
// ═══════════════════════════════════════════════════════════════════
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { SCENES } from './scenes.js'
import { NOISE } from './shaders.js'

const TAIL = /* glsl */`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`

const rand = (a = 0, b = 1) => a + Math.random() * (b - a)
const domeY = (r) => 0.72 * Math.pow(Math.max(0, 1 - r * r), 0.55)

function convert (preset) {
  const out = {}
  for (const k in preset) {
    const v = preset[k]
    if (typeof v === 'string' && v[0] === '#') out[k] = new THREE.Color(v)
    else if (Array.isArray(v)) out[k] = new THREE.Vector3(v[0], v[1], v[2])
    else out[k] = v
  }
  return out
}
function cloneParams (p) {
  const out = {}
  for (const k in p) out[k] = (p[k] && p[k].clone) ? p[k].clone() : p[k]
  return out
}

export class SkyEngine {
  constructor (canvas, opts = {}) {
    this.canvas = canvas
    this.quality = opts.quality || 'high'
    this.reducedMotion = !!opts.reducedMotion
    this.onThunder = null
    this.time = 0
    this.flash = 0
    this.impulse = 0
    this.dolly = 0
    this.pointer = new THREE.Vector2()
    this.pointerS = new THREE.Vector2()
    this.frame = new THREE.Vector2()
    this.frameT = new THREE.Vector2()
    this.orbitAngle = 0
    this.nextStrike = 3
    this.running = false
    this.presetName = null
    // временни обекти за кадъра (без боклук за GC → без микро-засичания)
    this._tA = new THREE.Vector3(); this._tB = new THREE.Vector3(); this._tC = new THREE.Vector3()
    this._tD = new THREE.Vector3(); this._tE = new THREE.Vector3()
    this._up = new THREE.Vector3(0, 1, 0)
    this._white = new THREE.Color('#ffffff')
    // динамична резолюция: 1 = пълна; пада до 0.6 при бавни кадри, преди да сваляме качеството
    this.dyn = 1
    this._dynT = 0

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: this.quality !== 'low', powerPreference: 'high-performance', alpha: false })
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer = renderer

    this.scene = new THREE.Scene()
    this.scene.fog = new THREE.FogExp2(0x000000, 0.0004)
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.5, 20000)

    this.cur = convert(SCENES.title)
    this.tgt = cloneParams(this.cur)

    this._buildLights()
    this._buildSky()
    this._buildFog()
    this._buildClouds()
    this._buildCitadel()
    this._buildOthers()
    this._buildTowers()
    this._buildRail()
    this._buildForest()
    this._buildSpace()
    this._buildCave()
    this._buildParticles()
    this._buildLightning()
    this._setupComposer()

    this._resize = this._resize.bind(this)
    this._loop = this._loop.bind(this)
    this._vis = () => { if (document.hidden) this.stop(); else this.start() }
    window.addEventListener('resize', this._resize)
    document.addEventListener('visibilitychange', this._vis)
    this._resize()
    this._precompile()
  }

  // Компилираме шейдърите на всички светове предварително. Иначе първото влизане
  // в пещерата/гората/космоса компилира в момента на прехода и картината засича.
  _precompile () {
    const hidden = []
    this.scene.traverse(o => { if (!o.visible) { hidden.push(o); o.visible = true } })
    try {
      if (this.renderer.compileAsync) {
        this.renderer.compileAsync(this.scene, this.camera).catch(() => {}).finally(() => this._warm())
      } else { this.renderer.compile(this.scene, this.camera); setTimeout(() => this._warm(), 0) }
    } catch (e) {}
    for (const o of hidden) o.visible = false
  }

  // Един невидим за играча кадър с всички обекти — качва геометриите и текстурите в GPU.
  _warm () {
    if (this._warmed) return
    this._warmed = true
    const hidden = []
    this.scene.traverse(o => { if (!o.visible) { hidden.push(o); o.visible = true } })
    // рисуваме в малка скрита текстура, не на екрана
    const rt = new THREE.WebGLRenderTarget(16, 16)
    const prev = this.renderer.getRenderTarget()
    try { this.renderer.setRenderTarget(rt); this.renderer.render(this.scene, this.camera) } catch (e) {}
    this.renderer.setRenderTarget(prev)
    rt.dispose()
    for (const o of hidden) o.visible = false
  }

  // ───────────────────────────── публично API ─────────────────────────────
  setPreset (name, instant = false) {
    const p = SCENES[name] || SCENES.tower_dawn
    const next = convert(p)
    const token = (this._presetToken = (this._presetToken || 0) + 1)
    this.presetName = name
    // Голям скок (навън ⇄ вътре в звяра, космос, далечна камера) — кинематографичен воал
    if (!instant && this.onVeil && this._isBigJump(next)) {
      const color = next.caveOn > 0.5 ? '#160509' : next.earthOn > 0.5 ? '#000000' : (next.fogY > 150 || next.forestOn > 0.5) ? '#d6eee4' : '#ece6ee'
      this.onVeil(color, 1300)
      setTimeout(() => {
        if (token !== this._presetToken) return
        this.tgt = next
        this.cur = cloneParams(next)
        this.orbitAngle = 0
        this.nudge(1.4)
      }, 470)
      return
    }
    this.tgt = next
    if (instant) this.cur = cloneParams(this.tgt)
  }

  _isBigJump (next) {
    const c = this.tgt
    if (!c || !c.camPos) return false
    if ((c.caveOn > 0.5) !== (next.caveOn > 0.5)) return true
    if ((c.earthOn > 0.5) !== (next.earthOn > 0.5)) return true
    if ((c.forestOn > 0.5) !== (next.forestOn > 0.5)) return true
    return c.camPos.distanceTo(next.camPos) > 1100
  }

  // Кинематографичен тласък: камерата се отдръпва и плавно се плъзга напред
  nudge (amount = 1) { if (!this.reducedMotion) this.dolly = Math.min(1.6, (this.dolly || 0) + amount) }

  setPointer (x, y) { this.pointer.set(x, y) }
  // измества центъра на кадъра (части от ширината/височината), за да остави място за текста
  setFrame (x, y, instant = false) { this.frameT.set(x, y); if (instant) this.frame.copy(this.frameT) }
  pulse (strength = 1) { this.impulse = Math.min(2, this.impulse + strength) }
  strike () { this._strike(true) }

  setQuality (q) {
    this.quality = q
    this._resize()
  }

  start () {
    if (this.running) return
    this.running = true
    this.clock = performance.now()
    requestAnimationFrame(this._loop)
  }

  stop () { this.running = false }

  dispose () {
    this.stop()
    window.removeEventListener('resize', this._resize)
    document.removeEventListener('visibilitychange', this._vis)
    this.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose()
      if (o.material) {
        const m = Array.isArray(o.material) ? o.material : [o.material]
        m.forEach(mm => { if (mm.map) mm.map.dispose(); mm.dispose() })
      }
    })
    this.composer && this.composer.dispose && this.composer.dispose()
    this.renderer.dispose()
  }

  // Рендерира един кадър със стъпка dt (за тестове/скрийншоти)
  renderFrame (dt = 1 / 60) {
    this._update(dt)
    this._render()
  }

  // ───────────────────────────── изграждане ─────────────────────────────
  _buildLights () {
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x223344, 0.9)
    this.sun = new THREE.DirectionalLight(0xffffff, 1.5)
    this.scene.add(this.hemi, this.sun, this.sun.target)
  }

  _buildSky () {
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, bot: { value: new THREE.Color() },
        sunDir: { value: new THREE.Vector3(0, 0.1, -1) }, sunCol: { value: new THREE.Color() },
        sunSize: { value: 1 }, stars: { value: 0 }, time: { value: 0 }, flash: { value: 0 }
      },
      vertexShader: /* glsl */`
        varying vec3 vDir;
        void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }
      `,
      fragmentShader: /* glsl */`
        ${NOISE}
        uniform vec3 top, hor, bot, sunDir, sunCol; uniform float sunSize, stars, time, flash;
        varying vec3 vDir;
        void main(){
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col = h > 0.0 ? mix(hor, top, pow(smoothstep(0.0, 1.0, h), 0.5)) : mix(hor, bot, pow(smoothstep(0.0, -0.6, h), 0.6));
          float sd = max(dot(d, normalize(sunDir)), 0.0);
          col += sunCol * (pow(sd, 900.0) * 6.0 * sunSize + pow(sd, 40.0) * 0.45 * sunSize + pow(sd, 4.0) * 0.18 * min(sunSize, 1.0));
          // звезди
          vec3 p = d * 260.0; vec3 c = floor(p); float r = hash13(c);
          float st = step(0.9972, r) * smoothstep(0.5, 0.0, length(fract(p) - 0.5));
          st *= 0.6 + 0.4 * sin(time * (1.5 + r * 4.0) + r * 50.0);
          col += vec3(0.9, 0.95, 1.0) * st * stars * 2.2 * smoothstep(-0.1, 0.15, h);
          // млечен път
          float band = exp(-pow(dot(d, normalize(vec3(0.3, 0.8, 0.5))), 2.0) * 18.0);
          col += vec3(0.25, 0.22, 0.4) * band * stars * fbm(d.xz * 6.0 + d.y * 3.0) * 0.5;
          col += flash * vec3(0.55, 0.5, 0.85);
          gl_FragColor = vec4(col, 1.0);
          ${TAIL}
        }
      `
    })
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(15000, 48, 32), mat)
    this.sky.renderOrder = -10
    this.sky.frustumCulled = false
    this.scene.add(this.sky)
  }

  _buildFog () {
    const mat = new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide, fog: false,
      uniforms: {
        fogCol: { value: new THREE.Color() }, fogDeep: { value: new THREE.Color() }, veinCol: { value: new THREE.Color() },
        horCol: { value: new THREE.Color() }, camPos: { value: new THREE.Vector3() },
        time: { value: 0 }, vein: { value: 0 }, opacity: { value: 1 }, speed: { value: 1 }, flash: { value: 0 }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }
      },
      vertexShader: /* glsl */`
        varying vec3 vW;
        void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
      `,
      fragmentShader: /* glsl */`
        ${NOISE}
        uniform vec3 fogCol, fogDeep, veinCol, horCol, camPos, sunDir, sunCol; uniform float time, vein, opacity, speed, flash;
        varying vec3 vW;
        void main(){
          vec2 q = vW.xz;
          float t = time * speed;
          float n = fbm(q * 0.0032 + vec2(t * 0.012, t * 0.007));
          float n2 = fbm(q * 0.011 - vec2(t * 0.02, -t * 0.013) + n * 1.5);
          float m = smoothstep(0.25, 0.85, n * 0.65 + n2 * 0.45);
          vec3 c = mix(fogDeep, fogCol, m) * 0.82;
          // слънчев отблясък
          c += sunCol * 0.12 * pow(max(0.0, dot(normalize(vec3(q.x - camPos.x, 0.0, q.y - camPos.z) + vec3(0.0,1e-3,0.0)), normalize(vec3(sunDir.x, 0.0, sunDir.z)))), 6.0) * smoothstep(200.0, 2500.0, length(q - camPos.xz));
          // жилките на мицела
          float v1 = abs(fbm(q * 0.006 + vec2(3.0, t * 0.004)) - 0.5);
          float v2 = abs(fbm(q * 0.018 + vec2(-t * 0.01, 9.0) + n) - 0.5);
          float line = smoothstep(0.022, 0.0, v1) + 0.55 * smoothstep(0.016, 0.0, v2);
          float pulse = 0.55 + 0.45 * sin(time * 1.6 - length(q) * 0.01 + n * 8.0);
          c += veinCol * line * vein * pulse * 1.6;
          float d = length(q - camPos.xz);
          c = mix(c, horCol, smoothstep(700.0, 4200.0, d));
          c += flash * 0.35;
          gl_FragColor = vec4(c, opacity);
          ${TAIL}
        }
      `
    })
    const geo = new THREE.PlaneGeometry(9000, 9000, 1, 1)
    geo.rotateX(-Math.PI / 2)
    this.fog = new THREE.Mesh(geo, mat)
    this.fog.renderOrder = -5
    this.scene.add(this.fog)
  }

  _puffTexture () {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')
    for (let i = 0; i < 14; i++) {
      const x = 64 + rand(-30, 30); const y = 64 + rand(-18, 18); const r = rand(18, 40)
      const grd = g.createRadialGradient(x, y, 0, x, y, r)
      grd.addColorStop(0, 'rgba(255,255,255,0.55)')
      grd.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = grd
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill()
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }

  _buildClouds () {
    this.cloudMat = new THREE.SpriteMaterial({ map: this._puffTexture(), transparent: true, depthWrite: false, fog: true, opacity: 0.8 })
    this.clouds = []
    const n = 90
    const group = new THREE.Group()
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(this.cloudMat)
      const sc = rand(140, 420)
      s.scale.set(sc * rand(1.4, 2.2), sc * rand(0.6, 0.9), 1)
      s.userData = { ox: rand(-1800, 1800), oz: rand(-1800, 1800), oy: rand(15, 260), sp: rand(0.6, 1.4) }
      group.add(s)
      this.clouds.push(s)
    }
    this.cloudGroup = group
    this.scene.add(group)
  }

  _buildCitadel () {
    const g = new THREE.Group()
    // ── камбана ──
    const pts = []
    for (let i = 0; i <= 40; i++) {
      const r = i / 40
      pts.push(new THREE.Vector2(r * 1.0 + 0.0001, domeY(r)))
    }
    pts.push(new THREE.Vector2(1.04, -0.03), new THREE.Vector2(1.06, -0.07), new THREE.Vector2(0.98, -0.06))
    const bellGeo = new THREE.LatheGeometry(pts, 96)
    this.bellMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
      uniforms: {
        time: { value: 0 }, glow: { value: 1 }, decay: { value: 0.4 }, opacity: { value: 1 }, flash: { value: 0 }, pulse: { value: 1 },
        baseCol: { value: new THREE.Color('#bcd8f0') }, veinCol: { value: new THREE.Color('#6fd6ff') }
      },
      vertexShader: /* glsl */`
        uniform float time, pulse;
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){
          vec3 p = position;
          float br = 1.0 + 0.03 * sin(time * 0.9 * pulse - p.y * 4.0);
          p.xz *= br; p.y *= 1.0 - 0.02 * sin(time * 0.9 * pulse);
          vP = p;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */`
        ${NOISE}
        uniform vec3 baseCol, veinCol; uniform float glow, decay, time, opacity, flash, pulse;
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){
          float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
          float n = fbm(vP.xz * 3.5 + vec2(vP.y * 3.0, time * 0.04));
          float veins = smoothstep(0.04, 0.0, abs(n - 0.5));
          float veins2 = smoothstep(0.025, 0.0, abs(fbm(vP.xz * 9.0 + vP.y * 6.0 - time * 0.03) - 0.5));
          float wave = 0.5 + 0.5 * sin(vP.y * 16.0 - time * 2.2 * pulse);
          float dmask = smoothstep(0.35, 0.75, fbm(vP.xz * 2.2 + 3.0)) * smoothstep(0.2, -0.5, vP.x) * decay;
          vec3 col = baseCol * 0.12 + baseCol * fres * 0.75;
          col += veinCol * (veins * 1.1 + veins2 * 0.5) * (0.35 + 0.65 * wave) * glow;
          col += veinCol * fres * glow * 0.55;
          col = mix(col, vec3(0.32, 0.3, 0.29) * (0.5 + 0.5 * n), dmask * 0.9);
          col += flash * 0.5;
          float a = clamp(0.28 + fres * 0.65 + veins * 0.35, 0.0, 1.0);
          a = mix(a, 0.95, dmask);
          gl_FragColor = vec4(col, a * opacity);
          ${TAIL}
        }
      `
    })
    const bell = new THREE.Mesh(bellGeo, this.bellMat)
    bell.renderOrder = 2
    g.add(bell)

    // ── вътрешно ядро и пръстени ──
    this.coreMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      uniforms: { col: { value: new THREE.Color() }, glow: { value: 1 }, opacity: { value: 1 } },
      vertexShader: /* glsl */`varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */`uniform vec3 col; uniform float glow, opacity; varying vec3 vN; varying vec3 vV;
        void main(){ float f = pow(max(dot(normalize(vN), normalize(vV)), 0.0), 2.5); gl_FragColor = vec4(col * f * glow * 0.9 * opacity, 1.0); ${TAIL} }`
    })
    const core = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), this.coreMat)
    core.scale.set(0.55, 0.32, 0.55); core.position.y = 0.26
    g.add(core)
    this.ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5, fog: false })
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 8, 48), this.ringMat)
      const a = (i / 4) * Math.PI * 2
      ring.position.set(Math.cos(a) * 0.3, 0.2, Math.sin(a) * 0.3)
      ring.rotation.set(Math.PI / 2, 0, a)
      g.add(ring)
    }

    // ── градът на гърба ──
    const cityMat = new THREE.MeshStandardMaterial({ color: '#ece6f2', roughness: 0.35, metalness: 0.25, emissive: '#6a7aa8', emissiveIntensity: 0.18, flatShading: true })
    const boxGeo = new THREE.BoxGeometry(1, 1, 1); boxGeo.translate(0, 0.5, 0)
    const nT = this.quality === 'low' ? 110 : 190
    const towers = new THREE.InstancedMesh(boxGeo, cityMat, nT)
    const coneGeo = new THREE.ConeGeometry(1, 1, 6); coneGeo.translate(0, 0.5, 0)
    const spires = new THREE.InstancedMesh(coneGeo, cityMat, nT)
    const m = new THREE.Matrix4(); const q = new THREE.Quaternion(); const s = new THREE.Vector3(); const p = new THREE.Vector3()
    const winPos = []
    for (let i = 0; i < nT; i++) {
      const r = Math.pow(Math.random(), 0.7) * 0.72
      const a = Math.random() * Math.PI * 2
      const y = domeY(r) - 0.012
      const h = 0.03 + Math.pow(Math.random(), 2.2) * 0.26 * (1 - r * 0.7)
      const w = rand(0.014, 0.04)
      p.set(Math.cos(a) * r, y, Math.sin(a) * r)
      q.setFromEuler(new THREE.Euler(0, rand(0, Math.PI), 0))
      s.set(w, h, w * rand(0.8, 1.3))
      m.compose(p, q, s); towers.setMatrixAt(i, m)
      s.set(w * 0.75, h * rand(0.25, 0.6), w * 0.75)
      m.compose(new THREE.Vector3(p.x, y + h, p.z), q, s); spires.setMatrixAt(i, m)
      const nw = Math.floor(h * 60)
      for (let k = 0; k < nw; k++) winPos.push(p.x + rand(-w, w) * 0.6, y + rand(0.1, 0.95) * h, p.z + rand(-w, w) * 0.6)
    }
    g.add(towers, spires)
    const winGeo = new THREE.BufferGeometry(); winGeo.setAttribute('position', new THREE.Float32BufferAttribute(winPos, 3))
    this.winMat = new THREE.PointsMaterial({ color: '#ffcf8a', size: 2.2, sizeAttenuation: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
    g.add(new THREE.Points(winGeo, this.winMat))

    // ── пипала ──
    const nTent = this.quality === 'low' ? 40 : 64
    const nP = 36
    this.tent = []
    for (let i = 0; i < nTent; i++) {
      const inner = i < nTent * 0.18
      const a = Math.random() * Math.PI * 2
      this.tent.push({
        a, r: inner ? rand(0.05, 0.3) : rand(0.86, 1.02), L: inner ? rand(1.2, 2.3) : rand(1.1, 3.4),
        ph: rand(0, 100), amp: inner ? 0.2 : 0.09
      })
    }
    const tPos = new Float32Array(nTent * (nP - 1) * 2 * 3)
    const tCol = new Float32Array(nTent * (nP - 1) * 2 * 3)
    let ci = 0
    for (let i = 0; i < nTent; i++) {
      for (let j = 0; j < nP - 1; j++) {
        for (const jj of [j, j + 1]) {
          const t = jj / (nP - 1)
          const c = Math.pow(1 - t, 0.8) * (0.6 + 0.4 * Math.random())
          tCol[ci++] = c; tCol[ci++] = c; tCol[ci++] = c
        }
      }
    }
    const tGeo = new THREE.BufferGeometry()
    tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3))
    tGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3))
    this.tentMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
    this.tentLines = new THREE.LineSegments(tGeo, this.tentMat)
    this.tentLines.frustumCulled = false
    this.tentNP = nP
    g.add(this.tentLines)

    // светещи импулси, които текат надолу по пипалата (споделят позициите на линиите)
    const segs = nTent * (nP - 1) * 2
    const uArr = new Float32Array(segs); const phArr = new Float32Array(segs)
    let ui = 0
    for (let i = 0; i < nTent; i++) {
      const ph = Math.random()
      for (let j = 0; j < nP - 1; j++) { uArr[ui] = j / (nP - 1); phArr[ui++] = ph; uArr[ui] = (j + 1) / (nP - 1); phArr[ui++] = ph }
    }
    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', tGeo.attributes.position)
    pGeo.setAttribute('u', new THREE.BufferAttribute(uArr, 1))
    pGeo.setAttribute('ph', new THREE.BufferAttribute(phArr, 1))
    this.pulseMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      uniforms: { time: { value: 0 }, col: { value: new THREE.Color() }, glow: { value: 1 }, opacity: { value: 1 }, pr: { value: 1 } },
      vertexShader: /* glsl */`
        attribute float u; attribute float ph; uniform float time, pr; varying float vB;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float w = fract(u * 1.3 - time * 0.28 + ph);
          vB = smoothstep(0.07, 0.0, abs(w - 0.5)) * (1.0 - u * 0.7);
          gl_PointSize = (0.6 + 7.0 * vB) * pr * (520.0 / max(1.0, -mv.z));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */`
        uniform vec3 col; uniform float glow, opacity; varying float vB;
        void main(){ if (vB < 0.02) discard; float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(col * a * a * vB * 1.8 * glow * opacity, 1.0); ${TAIL} }
      `
    })
    this.pulses = new THREE.Points(pGeo, this.pulseMat)
    this.pulses.frustumCulled = false
    g.add(this.pulses)

    this.citadel = g
    this.scene.add(g)
  }

  // Други Цитадели в далечината (за финала „Хорът на света“)
  _buildOthers () {
    const g = new THREE.Group()
    const spots = [[-1500, 560, -2300, 0.62], [1700, 720, -2700, 0.72], [-2700, 420, -1000, 0.5], [2500, 480, -1100, 0.56], [300, 980, -3800, 0.85], [-600, 1300, -3000, 0.45]]
    spots.forEach(([x, y, z, sc], i) => {
      const c = this.citadel.clone()
      c.position.set(x, y, z)
      c.scale.setScalar(sc * 180)
      c.rotation.y = i * 1.3
      c.userData.base = new THREE.Vector3(x, y, z)
      c.userData.ph = i * 1.7
      g.add(c)
    })
    this.others = g
    this.scene.add(g)
  }

  _updateTentacles (t) {
    const pos = this.tentLines.geometry.attributes.position.array
    const nP = this.tentNP
    let k = 0
    for (const T of this.tent) {
      const ca = Math.cos(T.a); const sa = Math.sin(T.a)
      let px, py, pz
      for (let j = 0; j < nP; j++) {
        const u = j / (nP - 1)
        const sway = T.amp * u * T.L
        const x = ca * T.r * (1 - 0.3 * u) + Math.sin(t * 0.55 + T.ph + u * 5.0) * sway * 0.6
        const z = sa * T.r * (1 - 0.3 * u) + Math.cos(t * 0.47 + T.ph * 1.3 + u * 4.0) * sway * 0.6
        const y = -0.04 - u * T.L + Math.sin(t * 0.9 + T.ph) * 0.03 * u
        if (j > 0) {
          pos[k++] = px; pos[k++] = py; pos[k++] = pz
          pos[k++] = x; pos[k++] = y; pos[k++] = z
        }
        px = x; py = y; pz = z
      }
    }
    this.tentLines.geometry.attributes.position.needsUpdate = true
  }

  _buildTower (scale = 1) {
    const g = new THREE.Group()
    const stone = new THREE.MeshStandardMaterial({ color: '#4c4852', roughness: 0.95, metalness: 0.05, flatShading: true })
    const metal = new THREE.MeshStandardMaterial({ color: '#2a2830', roughness: 0.6, metalness: 0.6, flatShading: true })
    let y = -130; let r = 17
    const win = []
    for (let i = 0; i < 10; i++) {
      const h = 22
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.93, r, h, 9), stone)
      seg.position.set(rand(-0.6, 0.6), y + h / 2, rand(-0.6, 0.6))
      seg.rotation.y = rand(0, 3)
      g.add(seg)
      y += h
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.08, 0.9, 5, 18), metal)
      ring.rotation.x = Math.PI / 2; ring.position.y = y
      g.add(ring)
      for (let k = 0; k < 7; k++) {
        const a = rand(0, Math.PI * 2)
        win.push(Math.cos(a) * r * 0.97, y - rand(4, 18), Math.sin(a) * r * 0.97)
      }
      r *= 0.93
    }
    // камбанарията
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + Math.PI / 4
      const post = new THREE.Mesh(new THREE.BoxGeometry(1.4, 14, 1.4), metal)
      post.position.set(Math.cos(a) * r * 0.8, y + 7, Math.sin(a) * r * 0.8)
      g.add(post)
    }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(r * 1.35, 16, 8), metal)
    roof.position.y = y + 22
    g.add(roof)
    const bellPts = []
    for (let i = 0; i <= 12; i++) { const t = i / 12; bellPts.push(new THREE.Vector2(0.2 + Math.pow(t, 1.6) * 4.2, 9 - t * 9)) }
    const bellMesh = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 20), new THREE.MeshStandardMaterial({ color: '#d4a24a', metalness: 1, roughness: 0.3, emissive: '#5a3a10', emissiveIntensity: 0.4 }))
    bellMesh.position.y = y + 3
    g.add(bellMesh)
    this.towerBell = this.towerBell || bellMesh
    const wGeo = new THREE.BufferGeometry(); wGeo.setAttribute('position', new THREE.Float32BufferAttribute(win, 3))
    g.add(new THREE.Points(wGeo, new THREE.PointsMaterial({ color: '#ffb866', size: 2.6, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })))
    // въжета за пране
    const ropeMat = new THREE.LineBasicMaterial({ color: '#8a8290', transparent: true, opacity: 0.6 })
    for (let k = 0; k < 5; k++) {
      const a = rand(0, Math.PI * 2); const yy = rand(-40, 40)
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(Math.cos(a) * 14, yy, Math.sin(a) * 14),
        new THREE.Vector3(Math.cos(a) * 60, yy - 18, Math.sin(a) * 60),
        new THREE.Vector3(Math.cos(a) * 110, yy - rand(-10, 30), Math.sin(a) * 110))
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(16)), ropeMat))
    }
    g.scale.setScalar(scale)
    return g
  }

  _buildTowers () {
    const g = new THREE.Group()
    g.add(this._buildTower(1))
    const t2 = this._buildTower(0.8); t2.position.set(-700, -30, -1000); g.add(t2)
    const t3 = this._buildTower(0.9); t3.position.set(900, -40, -1500); g.add(t3)
    const t4 = this._buildTower(0.6); t4.position.set(-1500, -20, -600); g.add(t4)
    this.towers = g
    this.scene.add(g)
  }

  _buildRail () {
    const g = new THREE.Group()
    const steel = new THREE.MeshStandardMaterial({ color: '#5a3a2a', roughness: 0.8, metalness: 0.5, flatShading: true })
    for (let x = -2400; x <= 2400; x += 150) {
      const py = new THREE.Mesh(new THREE.BoxGeometry(8, 320, 8), steel)
      py.position.set(x, -140, -60)
      g.add(py)
      const cross = new THREE.Mesh(new THREE.BoxGeometry(5, 3, 40), steel)
      cross.position.set(x, 18, -60)
      g.add(cross)
      const brace = new THREE.Mesh(new THREE.BoxGeometry(3, 90, 3), steel)
      brace.position.set(x + 30, -20, -60); brace.rotation.z = 0.6
      g.add(brace)
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(4800, 3, 8), steel)
    rail.position.set(0, 21, -60)
    g.add(rail)
    // влакът
    const train = new THREE.Group()
    const iron = new THREE.MeshStandardMaterial({ color: '#3a2c26', roughness: 0.7, metalness: 0.7, flatShading: true, emissive: '#2a1008', emissiveIntensity: 0.3 })
    const lights = []
    for (let i = 0; i < 14; i++) {
      const car = new THREE.Mesh(new THREE.BoxGeometry(40, i === 0 ? 18 : 13, 15), iron)
      car.position.set(-i * 45, 30 + (i === 0 ? 2 : 0), -60)
      train.add(car)
      for (let k = 0; k < 3; k++) {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(1.6, 12, 5), iron)
        sp.position.set(-i * 45 + rand(-16, 16), 42, -60 + rand(-5, 5)); sp.rotation.z = rand(-0.6, 0.6)
        train.add(sp)
      }
      lights.push(-i * 45 + 10, 32, -52, -i * 45 - 10, 32, -52)
    }
    // скелет на медуза на локомотива
    for (let k = 0; k < 5; k++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(14 - k, 0.8, 4, 16, Math.PI), new THREE.MeshStandardMaterial({ color: '#e8e0d0', roughness: 0.9 }))
      rib.position.set(8 - k * 4, 40, -60); rib.rotation.y = Math.PI / 2
      train.add(rib)
    }
    const lGeo = new THREE.BufferGeometry(); lGeo.setAttribute('position', new THREE.Float32BufferAttribute(lights, 3))
    train.add(new THREE.Points(lGeo, new THREE.PointsMaterial({ color: '#ffaa44', size: 4, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })))
    g.add(train)
    this.train = train
    this.rail = g
    this.scene.add(g)
  }

  _buildForest () {
    const g = new THREE.Group()
    // земя с река
    const groundMat = new THREE.ShaderMaterial({
      fog: false,
      uniforms: { time: { value: 0 }, horCol: { value: new THREE.Color() }, camPos: { value: new THREE.Vector3() } },
      vertexShader: /* glsl */`varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */`
        ${NOISE}
        uniform float time; uniform vec3 horCol, camPos; varying vec3 vW;
        void main(){
          vec2 q = vW.xz;
          float n = fbm(q * 0.01);
          vec3 c = mix(vec3(0.05, 0.16, 0.07), vec3(0.16, 0.32, 0.12), n);
          float river = abs(q.y + 260.0 - sin(q.x * 0.0035) * 260.0 - cos(q.x * 0.011) * 40.0);
          float w = smoothstep(46.0, 34.0, river);
          vec3 water = vec3(0.55, 0.78, 0.82) * (0.7 + 0.3 * fbm(q * 0.05 + vec2(time * 0.4, 0.0)));
          c = mix(c, water, w);
          c = mix(c, horCol, smoothstep(600.0, 2400.0, length(q - camPos.xz)));
          gl_FragColor = vec4(c, 1.0);
          ${TAIL}
        }
      `
    })
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), groundMat)
    ground.position.y = -165
    this.groundMat = groundMat
    g.add(ground)
    // дървета
    const n = this.quality === 'low' ? 260 : 460
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.6, 1, 1, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: '#3a2a1e', roughness: 1, flatShading: true }), n)
    const crownMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, flatShading: true })
    const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), crownMat, n)
    const crown2 = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), crownMat, n)
    const m = new THREE.Matrix4(); const col = new THREE.Color()
    let i = 0
    while (i < n) {
      const x = rand(-1800, 1800); const z = rand(-2200, 600)
      const river = Math.abs(z + 260 - Math.sin(x * 0.0035) * 260 - Math.cos(x * 0.011) * 40)
      if (river < 70) continue
      if (Math.abs(x) < 60 && z > -40) continue
      const h = rand(70, 170); const w = rand(4, 9)
      m.compose(new THREE.Vector3(x, -165, z), new THREE.Quaternion(), new THREE.Vector3(w, h, w)); trunk.setMatrixAt(i, m)
      const cr = rand(22, 50)
      m.compose(new THREE.Vector3(x, -165 + h, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rand(0, 3), 0)), new THREE.Vector3(cr, cr * rand(0.9, 1.5), cr)); crown.setMatrixAt(i, m)
      col.setHSL(rand(0.22, 0.38), rand(0.4, 0.7), rand(0.12, 0.28)); crown.setColorAt(i, col)
      const c2 = cr * rand(0.6, 0.9)
      m.compose(new THREE.Vector3(x + rand(-cr, cr) * 0.6, -165 + h - cr * rand(0.3, 0.8), z + rand(-cr, cr) * 0.6), new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(0, 3), rand(0, 3), 0)), new THREE.Vector3(c2, c2 * 1.1, c2)); crown2.setMatrixAt(i, m)
      col.offsetHSL(rand(-0.03, 0.03), 0, rand(-0.05, 0.02)); crown2.setColorAt(i, col)
      i++
    }
    g.add(trunk, crown, crown2)
    // светлинни стълбове
    const shaftMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      uniforms: { opacity: { value: 1 }, time: { value: 0 } },
      vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */`uniform float opacity, time; varying vec2 vUv; void main(){ float a = pow(vUv.y, 1.6) * (0.5 + 0.5 * sin(vUv.x * 30.0 + time * 0.4)) * 0.16; gl_FragColor = vec4(vec3(1.0, 0.97, 0.85) * a * opacity, 1.0); ${TAIL} }`
    })
    this.shaftMat = shaftMat
    for (let k = 0; k < 7; k++) {
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(rand(10, 25), rand(50, 90), 170, 16, 1, true), shaftMat)
      sh.position.set(rand(-500, 400), -82, rand(-900, -100))
      sh.rotation.z = rand(-0.2, 0.2)
      g.add(sh)
    }
    this.forest = g
    this.scene.add(g)
  }

  _buildSpace () {
    // Земята
    const earthMat = new THREE.ShaderMaterial({
      transparent: true, fog: false,
      uniforms: { time: { value: 0 }, sunDir: { value: new THREE.Vector3(1, 0.3, -0.4) }, opacity: { value: 0 } },
      vertexShader: /* glsl */`varying vec3 vN; varying vec3 vV; varying vec3 vO; void main(){ vO = normalize(position); vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - (modelMatrix * vec4(position,1.0)).xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */`
        ${NOISE}
        uniform float time, opacity; uniform vec3 sunDir; varying vec3 vN; varying vec3 vV; varying vec3 vO;
        void main(){
          float land = fbm3(vO * 3.2);
          vec3 ocean = vec3(0.02, 0.09, 0.22);
          vec3 green = mix(vec3(0.07, 0.25, 0.08), vec3(0.32, 0.28, 0.16), fbm3(vO * 9.0));
          vec3 c = mix(ocean, green, smoothstep(0.5, 0.53, land));
          float cl = smoothstep(0.5, 0.75, fbm3(vO * 6.0 + vec3(time * 0.004, 0.0, 0.0)));
          c = mix(c, vec3(0.92), cl * 0.85);
          float l = max(dot(normalize(vN), normalize(sunDir)), 0.0);
          c *= 0.06 + l * 1.1;
          float f = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 3.0);
          c += vec3(0.25, 0.5, 1.0) * f * (0.3 + l);
          gl_FragColor = vec4(c, opacity);
          ${TAIL}
        }
      `
    })
    this.earth = new THREE.Mesh(new THREE.SphereGeometry(5000, 96, 64), earthMat)
    this.earth.position.set(0, -5300, -2200)
    this.scene.add(this.earth)
    const atmoMat = new THREE.ShaderMaterial({
      transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
      uniforms: { opacity: { value: 0 } },
      vertexShader: /* glsl */`varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */`uniform float opacity; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.5); float r = smoothstep(0.0, 0.6, f) * smoothstep(1.0, 0.75, f); gl_FragColor = vec4(vec3(0.35, 0.6, 1.0) * r * 1.4 * opacity, 1.0); ${TAIL} }`
    })
    this.atmo = new THREE.Mesh(new THREE.SphereGeometry(5260, 64, 48), atmoMat)
    this.atmo.position.copy(this.earth.position)
    this.scene.add(this.atmo)

    // Зенитът — станцията
    const st = new THREE.Group()
    const hull = new THREE.MeshStandardMaterial({ color: '#c8ccd8', metalness: 0.8, roughness: 0.35, flatShading: true })
    st.add(new THREE.Mesh(new THREE.TorusGeometry(160, 9, 10, 96), hull))
    for (let k = 0; k < 6; k++) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 160, 6), hull)
      sp.rotation.z = Math.PI / 2; sp.rotation.y = k * Math.PI / 3
      sp.position.set(Math.cos(k * Math.PI / 3) * 80, 0, -Math.sin(k * Math.PI / 3) * 80)
      st.add(sp)
    }
    st.add(new THREE.Mesh(new THREE.SphereGeometry(24, 16, 12), hull))
    const mirror = new THREE.MeshStandardMaterial({ color: '#ffe8b0', metalness: 1, roughness: 0.1, emissive: '#ffcf70', emissiveIntensity: 0.9, side: THREE.DoubleSide })
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2
      const pnl = new THREE.Mesh(new THREE.PlaneGeometry(52, 26), mirror)
      pnl.position.set(Math.cos(a) * 200, rand(-6, 6), Math.sin(a) * 200)
      pnl.lookAt(0, 120, 0)
      st.add(pnl)
    }
    st.position.set(520, 860, -1300)
    st.rotation.set(1.1, 0.2, 0.3)
    this.station = st
    this.scene.add(st)
  }

  _buildCave () {
    const caveMat = new THREE.ShaderMaterial({
      transparent: true, side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        time: { value: 0 }, base: { value: new THREE.Color() }, vein: { value: new THREE.Color() }, glow: { value: 1 }, opacity: { value: 0 }, flash: { value: 0 }
      },
      vertexShader: /* glsl */`
        ${NOISE}
        uniform float time; varying vec3 vP;
        void main(){
          vec3 p = position;
          p += normal * (fbm3(p * 3.0 + time * 0.05) - 0.5) * 0.28;
          vP = p;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */`
        ${NOISE}
        uniform float time, glow, opacity, flash; uniform vec3 base, vein; varying vec3 vP;
        void main(){
          float n = fbm3(vP * 2.6 + time * 0.025);
          float n2 = fbm3(vP * 6.5 - time * 0.02 + n);
          float v1 = smoothstep(0.02, 0.0, abs(n - 0.5));
          float v2 = smoothstep(0.012, 0.0, abs(n2 - 0.5));
          float halo = smoothstep(0.14, 0.0, abs(n - 0.5));
          float pulse = 0.5 + 0.5 * sin(vP.y * 6.0 + vP.x * 2.0 - time * 1.6 + n * 5.0);
          vec3 c = base * (0.35 + 1.1 * n2);
          c += vein * (v1 * 1.25 + v2 * 0.55) * (0.25 + 0.75 * pulse) * glow;
          c += vein * halo * 0.1 * glow;
          // светещи възли
          float spots = smoothstep(0.72, 0.9, fbm3(vP * 4.0 + 20.0)) * (0.5 + 0.5 * sin(time * 2.0 + n * 20.0));
          c += vein * spots * 0.5 * glow;
          c *= 0.55 + 0.45 * smoothstep(-0.9, 0.4, vP.y);
          c += flash * vec3(0.5, 0.45, 0.8) * 0.4;
          gl_FragColor = vec4(c, opacity);
          ${TAIL}
        }
      `
    })
    this.caveMat = caveMat
    this.cave = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), caveMat)
    this.cave.renderOrder = 5
    this.scene.add(this.cave)

    // Хоралът — светеща решетка с деца
    const lat = new THREE.Group()
    const cols = 19; const rows = 12; const R = 300; const span = 1.7; const H = 300
    const node = (i, j) => {
      const a = (i / (cols - 1) - 0.5) * span
      const y = (j / (rows - 1) - 0.5) * H + Math.sin(a * 3) * 10
      return new THREE.Vector3(Math.sin(a) * R, y, -Math.cos(a) * R + 120)
    }
    const lp = []
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const a = node(i, j)
        if (i < cols - 1) { const b = node(i + 1, j); lp.push(a.x, a.y, a.z, b.x, b.y, b.z) }
        if (j < rows - 1) { const b = node(i, j + 1); lp.push(a.x, a.y, a.z, b.x, b.y, b.z) }
        if (i < cols - 1 && j < rows - 1 && (i + j) % 2 === 0) { const b = node(i + 1, j + 1); lp.push(a.x, a.y, a.z, b.x, b.y, b.z) }
      }
    }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3))
    this.latLineMat = new THREE.LineBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
    lat.add(new THREE.LineSegments(lg, this.latLineMat))
    const op = []; const ph = []; const sz = []
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        if (Math.random() < 0.15) continue
        const a = node(i, j)
        op.push(a.x, a.y, a.z); ph.push(rand(0, 6.28)); sz.push(rand(7, 12))
      }
    }
    const theo = node((cols - 1) / 2, rows - 1)
    op.push(theo.x, theo.y + 26, theo.z); ph.push(0); sz.push(34)
    const og = new THREE.BufferGeometry()
    og.setAttribute('position', new THREE.Float32BufferAttribute(op, 3))
    og.setAttribute('phase', new THREE.Float32BufferAttribute(ph, 1))
    og.setAttribute('size', new THREE.Float32BufferAttribute(sz, 1))
    this.orbMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      uniforms: { time: { value: 0 }, col: { value: new THREE.Color() }, opacity: { value: 0 }, pr: { value: 1 } },
      vertexShader: /* glsl */`attribute float phase; attribute float size; uniform float time, pr; varying float vB;
        void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vB = 0.55 + 0.45 * sin(time * 1.7 + phase); gl_PointSize = size * pr * (420.0 / -mv.z) * (0.8 + 0.3 * vB); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */`uniform vec3 col; uniform float opacity; varying float vB;
        void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a = a * a; gl_FragColor = vec4(col * a * vB * 1.6 * opacity, 1.0); ${TAIL} }`
    })
    lat.add(new THREE.Points(og, this.orbMat))
    lat.children.forEach(ch => { ch.renderOrder = 6 })
    this.lattice = lat
    this.scene.add(lat)

    // Струните — вертикални нишки в тунела
    const sp = []; const sph = []; const st = []
    for (let k = 0; k < 260; k++) {
      const x = rand(-130, 130); const z = rand(-700, 120); const top = rand(90, 130); const bot = rand(-110, -40)
      const ph = rand(0, 6.28)
      const N = 8
      for (let s = 0; s < N; s++) {
        const t0 = s / N; const t1 = (s + 1) / N
        sp.push(x, top + (bot - top) * t0, z, x, top + (bot - top) * t1, z)
        sph.push(ph, ph); st.push(t0, t1)
      }
    }
    const sg = new THREE.BufferGeometry()
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3))
    sg.setAttribute('phase', new THREE.Float32BufferAttribute(sph, 1))
    sg.setAttribute('tt', new THREE.Float32BufferAttribute(st, 1))
    this.strMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      uniforms: { time: { value: 0 }, col: { value: new THREE.Color() }, opacity: { value: 0 } },
      vertexShader: /* glsl */`attribute float phase; attribute float tt; uniform float time; varying float vT; varying float vB;
        void main(){ vec3 p = position; float sw = sin(tt * 3.14159); p.x += sin(time * 2.2 + phase) * sw * 5.0; p.z += cos(time * 1.7 + phase) * sw * 3.0; vT = tt; vB = 0.5 + 0.5 * sin(time * 3.0 + phase * 3.0 - tt * 6.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0); }`,
      fragmentShader: /* glsl */`uniform vec3 col; uniform float opacity; varying float vT; varying float vB;
        void main(){ gl_FragColor = vec4(col * (0.35 + 0.9 * vB) * opacity, 1.0); ${TAIL} }`
    })
    this.strings = new THREE.LineSegments(sg, this.strMat)
    this.strings.frustumCulled = false
    this.strings.renderOrder = 6
    this.scene.add(this.strings)
  }

  _buildParticles () {
    const n = this.quality === 'low' ? 700 : 1800
    const seed = new Float32Array(n * 3); const rnd = new Float32Array(n)
    for (let i = 0; i < n; i++) { seed[i * 3] = Math.random(); seed[i * 3 + 1] = Math.random(); seed[i * 3 + 2] = Math.random(); rnd[i] = Math.random() }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(seed, 3))
    g.setAttribute('rnd', new THREE.BufferAttribute(rnd, 1))
    this.pMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      uniforms: {
        time: { value: 0 }, spread: { value: 500 }, size: { value: 2 }, pr: { value: 1 },
        vel: { value: new THREE.Vector3() }, center: { value: new THREE.Vector3() }, col: { value: new THREE.Color() }, opacity: { value: 0.4 }
      },
      vertexShader: /* glsl */`
        attribute float rnd; uniform float time, spread, size, pr; uniform vec3 vel, center; varying float vA; varying float vR;
        void main(){
          vec3 p = position * spread + vel * time * (0.7 + 0.6 * rnd);
          p += vec3(sin(time * 0.3 + rnd * 40.0) * 8.0, cos(time * 0.4 + rnd * 30.0) * 4.0, cos(time * 0.25 + rnd * 20.0) * 8.0);
          vec3 w = center + mod(p - center, spread) - spread * 0.5;
          vA = 1.0 - smoothstep(0.3 * spread, 0.5 * spread, length(w - center));
          vR = rnd;
          vec4 mv = viewMatrix * vec4(w, 1.0);
          gl_PointSize = size * pr * (0.5 + rnd) * (260.0 / max(1.0, -mv.z));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */`
        uniform vec3 col; uniform float opacity, time; varying float vA; varying float vR;
        void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, d); float fl = 0.7 + 0.3 * sin(time * (2.0 + vR * 6.0) + vR * 30.0);
          gl_FragColor = vec4(col * a * vA * opacity * fl, 1.0); ${TAIL} }
      `
    })
    this.particles = new THREE.Points(g, this.pMat)
    this.particles.frustumCulled = false
    this.particles.renderOrder = 7
    this.scene.add(this.particles)
  }

  _buildLightning () {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(60 * 2 * 3), 3))
    this.boltMat = new THREE.LineBasicMaterial({ color: '#efe8ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
    this.bolt = new THREE.LineSegments(g, this.boltMat)
    this.bolt.frustumCulled = false
    this.bolt.renderOrder = 8
    this.scene.add(this.bolt)
  }

  _strike (manual = false) {
    const c = this.cur
    const tgt = c.camTarget
    const start = new THREE.Vector3(tgt.x + rand(-500, 500), tgt.y + rand(350, 600), tgt.z + rand(-500, -100))
    const end = new THREE.Vector3(start.x + rand(-200, 200), Math.max(c.fogY, tgt.y - 400), start.z + rand(-100, 100))
    const pos = this.bolt.geometry.attributes.position.array
    let k = 0
    const segs = 30
    let prev = start.clone()
    for (let i = 1; i <= segs && k < pos.length - 6; i++) {
      const t = i / segs
      const p = start.clone().lerp(end, t).add(new THREE.Vector3(rand(-30, 30), rand(-8, 8), rand(-20, 20)))
      pos[k++] = prev.x; pos[k++] = prev.y; pos[k++] = prev.z; pos[k++] = p.x; pos[k++] = p.y; pos[k++] = p.z
      // разклонение
      if (Math.random() < 0.18 && k < pos.length - 12) {
        const b = p.clone().add(new THREE.Vector3(rand(-80, 80), rand(-60, -20), rand(-40, 40)))
        pos[k++] = p.x; pos[k++] = p.y; pos[k++] = p.z; pos[k++] = b.x; pos[k++] = b.y; pos[k++] = b.z
      }
      prev = p
    }
    for (; k < pos.length; k++) pos[k] = pos[k - 3]
    this.bolt.geometry.attributes.position.needsUpdate = true
    this.flash = 1
    const dist = start.distanceTo(this.camera.position)
    // ръчно извиканата мълния е само визуална — звукът идва от историята
    if (this.onThunder && !manual) this.onThunder(Math.min(1, 900 / dist), Math.min(2.5, dist / 900))
  }

  _setupComposer () {
    this.composer = new EffectComposer(this.renderer)
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.7, 0.55, 0.86)
    this.composer.addPass(this.bloomPass)
    this.composer.addPass(new OutputPass())
  }

  _resize () {
    const parent = this.canvas.parentElement || document.body
    const w = parent.clientWidth || window.innerWidth
    const h = parent.clientHeight || window.innerHeight
    const prMax = this.quality === 'low' ? 1 : (this.quality === 'medium' ? 1.25 : 1.75)
    this.prBase = Math.min(window.devicePixelRatio || 1, prMax)
    const pr = Math.max(0.5, this.prBase * (this.dyn || 1))
    this.pr = pr
    this.renderer.setPixelRatio(pr)
    this.renderer.setSize(w, h, false)
    this.composer.setPixelRatio(pr)
    this.composer.setSize(w, h)
    this.bloomPass.resolution.set(w / 2, h / 2)
    this.W = w; this.H = h
    this.camera.aspect = w / h
    // на тесни (мобилни) екрани разширяваме зрителното поле
    this.fovBoost = w / h < 0.8 ? 1.35 : 1
    this.camera.updateProjectionMatrix()
  }

  // ───────────────────────────── цикъл ─────────────────────────────
  _loop () {
    if (!this.running) return
    const now = performance.now()
    const raw = (now - this.clock) / 1000
    const dt = Math.min(0.05, raw)
    this.clock = now
    this._adapt(raw)
    this._update(dt)
    this._render()
    requestAnimationFrame(this._loop)
  }

  // Адаптивност. Първо плавно сваляме резолюцията (почти незабележимо), и едва ако
  // и на минимум е бавно — качеството. Когато пак е бързо, резолюцията се връща.
  _adapt (raw) {
    if (raw > 0.5) return // раздел във фонов режим / пауза
    this.ema = this.ema === undefined ? raw : this.ema * 0.9 + raw * 0.1
    this._dynT += raw
    if (this._dynT > 1.2) {
      this._dynT = 0
      if (this.ema > 0.026 && this.dyn > 0.6) { this._setDyn(this.dyn - 0.1); return }
      if (this.ema < 0.0185 && this.dyn < 1) { this._setDyn(this.dyn + 0.05); return }
    }
    this.slow = (this.slow || 0) + (this.ema > 0.04 && this.dyn <= 0.6 ? raw : -raw * 0.5)
    if (this.slow < 0) this.slow = 0
    if (this.slow > 3 && this.quality !== 'low') {
      const next = this.quality === 'high' ? 'medium' : 'low'
      this.slow = 0; this.ema = undefined
      this.dyn = 0.85
      this.setQuality(next)
      if (this.onQualityDrop) this.onQualityDrop(next)
    }
  }

  _setDyn (v) {
    const d = Math.max(0.6, Math.min(1, Math.round(v * 100) / 100))
    if (d === this.dyn) return
    this.dyn = d
    this.ema = undefined
    this._resize()
  }

  _render () {
    if (this.quality === 'low') {
      this.renderer.render(this.scene, this.camera)
    } else {
      this.composer.render()
    }
  }

  _lerpParams (dt) {
    const a = 1 - Math.exp(-dt * 1.15)
    for (const k in this.tgt) {
      const tv = this.tgt[k]; const cv = this.cur[k]
      if (tv && tv.isColor) cv.lerp(tv, a)
      else if (tv && tv.isVector3) cv.lerp(tv, k === 'camPos' || k === 'camTarget' ? a * 0.8 : a)
      else this.cur[k] = cv + (tv - cv) * a
    }
  }

  _update (dt) {
    const motion = this.reducedMotion ? 0.25 : 1
    this.time += dt * (this.reducedMotion ? 0.5 : 1)
    const t = this.time
    this._lerpParams(dt)
    const c = this.cur
    this.flash = Math.max(0, this.flash - dt * 3.2)
    this.impulse = Math.max(0, this.impulse - dt * 0.9)
    this.pointerS.lerp(this.pointer, 1 - Math.exp(-dt * 3))

    // светкавици
    if (c.lightning > 0.05) {
      this.nextStrike -= dt * c.lightning
      if (this.nextStrike <= 0) { this._strike(); this.nextStrike = rand(2.2, 7) }
    }
    const fl = this.flash * this.flash

    // камера
    const target = this._tA.copy(c.camTarget)
    const base = this._tB.copy(c.camPos)
    if (this.tgt.camOrbit > 0.0001) this.orbitAngle += dt * c.camOrbit * motion
    else this.orbitAngle *= 1 - Math.min(1, dt * 0.8)
    if (Math.abs(this.orbitAngle) > 1e-5) {
      const off = this._tC.copy(base).sub(target)
      off.applyAxisAngle(this._up, this.orbitAngle)
      base.copy(target).add(off)
    }
    if (this.dolly > 0.001) {
      // ease-out: отдръпване, което се стопява
      const k = this.dolly * this.dolly
      base.sub(target).multiplyScalar(1 + k * 0.09).add(target)
      base.y += k * 6
      this.dolly *= Math.exp(-dt * 1.1)
    }
    const d = c.camDrift * motion
    base.x += Math.sin(t * 0.07) * d; base.y += Math.sin(t * 0.093) * d * 0.4; base.z += Math.cos(t * 0.061) * d
    const fwd = this._tC.copy(target).sub(base).normalize()
    const right = this._tD.crossVectors(fwd, this._up).normalize()
    const up = this._tE.crossVectors(right, fwd)
    const dist = target.distanceTo(base)
    base.addScaledVector(right, this.pointerS.x * dist * 0.035 * motion)
    base.addScaledVector(up, this.pointerS.y * dist * 0.02 * motion)
    const sh = (c.shake + this.impulse * 0.3 + fl * 0.4) * motion
    if (sh > 0.001) {
      base.x += (Math.sin(t * 37.1) + Math.sin(t * 23.3)) * sh * 1.2
      base.y += (Math.sin(t * 41.7) + Math.cos(t * 19.9)) * sh * 1.2
      target.x += Math.sin(t * 29.3) * sh * 2
    }
    this.camera.position.copy(base)
    this.camera.lookAt(target)
    this.frame.lerp(this.frameT, 1 - Math.exp(-dt * 2.2))
    if (Math.abs(this.frame.x) > 1e-4 || Math.abs(this.frame.y) > 1e-4) this.camera.setViewOffset(this.W, this.H, this.frame.x * this.W, this.frame.y * this.H, this.W, this.H)
    else this.camera.clearViewOffset()
    this.camera.fov = (c.fov - this.impulse * 2.5) * this.fovBoost
    if (this.camera.fov > 100) this.camera.fov = 100
    this.camera.updateProjectionMatrix()

    // небе
    const su = this.sky.material.uniforms
    su.top.value.copy(c.skyTop); su.hor.value.copy(c.skyHorizon); su.bot.value.copy(c.skyBottom)
    su.sunDir.value.copy(c.sunDir).normalize(); su.sunCol.value.copy(c.sunColor)
    su.sunSize.value = c.sunSize; su.stars.value = c.stars; su.time.value = t; su.flash.value = fl * 0.7
    this.sky.position.copy(this.camera.position)
    this.scene.fog.color.copy(c.skyHorizon)
    this.scene.fog.density = c.haze

    // светлини
    this.hemi.color.copy(c.ambColor); this.hemi.groundColor.copy(c.fogDeep)
    this.hemi.intensity = c.ambInt + fl * 1.5
    this.sun.color.copy(c.sunColor); this.sun.intensity = c.sunInt
    this.sun.position.copy(c.sunDir).normalize().multiplyScalar(1000).add(target)
    this.sun.target.position.copy(target)

    // мъгла
    const fu = this.fog.material.uniforms
    fu.fogCol.value.copy(c.fogColor); fu.fogDeep.value.copy(c.fogDeep); fu.veinCol.value.copy(c.veinColor)
    fu.horCol.value.copy(c.skyHorizon); fu.camPos.value.copy(this.camera.position)
    fu.time.value = t; fu.vein.value = c.fogVein; fu.speed.value = c.fogSpeed; fu.flash.value = fl * 0.5
    fu.sunDir.value.copy(c.sunDir); fu.sunCol.value.copy(c.sunColor)
    const outside = 1 - c.caveOn
    fu.opacity.value = c.fogOpacity * outside
    this.fog.visible = fu.opacity.value > 0.01
    this.fog.position.set(this.camera.position.x, c.fogY, this.camera.position.z)

    // облаци
    this.cloudMat.color.copy(c.cloudColor).multiplyScalar(1 + fl * 1.5)
    this.cloudMat.opacity = c.cloudOpacity * outside
    this.cloudGroup.visible = this.cloudMat.opacity > 0.01
    if (this.cloudGroup.visible) {
      const cp = this.camera.position
      // по-малко прозрачни слоеве едно върху друго при по-ниско качество (облаците са най-скъпото запълване)
      const lim = this.quality === 'low' ? 40 : this.quality === 'medium' ? 60 : 90
      for (let i = 0; i < this.clouds.length; i++) {
        const s = this.clouds[i]
        if (i >= lim) { s.visible = false; continue }
        const u = s.userData
        u.oz += c.cloudSpeed * dt * u.sp
        u.ox += dt * 4 * u.sp
        if (u.oz > 1800) u.oz -= 3600
        if (u.oz < -1800) u.oz += 3600
        if (u.ox > 1800) u.ox -= 3600
        s.position.set(cp.x + u.ox, c.fogY + u.oy, cp.z + u.oz)
        const dx = s.position.x - cp.x; const dy = (s.position.y - cp.y) * 1.8; const dz = s.position.z - cp.z
        s.visible = dx * dx + dy * dy + dz * dz > 380 * 380
      }
    }

    // цитадела
    const cv = c.cOpacity * outside
    this.citadel.visible = cv > 0.01
    if (this.citadel.visible) {
      this.citadel.position.copy(c.cPos)
      this.citadel.position.y += Math.sin(t * 0.25) * c.cScale * 0.03 * motion
      this.citadel.scale.setScalar(c.cScale)
      this.citadel.rotation.y += dt * c.cSpin
      this.citadel.rotation.z = c.cTilt + Math.sin(t * 0.31) * 0.02
      this.citadel.rotation.x = Math.sin(t * 0.21) * 0.025
      const glow = c.cGlow + this.impulse * 0.8 + fl * 0.6
      const bu = this.bellMat.uniforms
      bu.time.value = t; bu.glow.value = glow; bu.decay.value = c.cDecay; bu.opacity.value = cv; bu.flash.value = fl
      bu.pulse.value = c.cPulse; bu.baseCol.value.copy(c.cBase); bu.veinCol.value.copy(c.cVein)
      this.coreMat.uniforms.col.value.copy(c.cVein); this.coreMat.uniforms.glow.value = glow; this.coreMat.uniforms.opacity.value = cv
      this.ringMat.color.copy(c.cVein); this.ringMat.opacity = 0.45 * cv * glow
      this.tentMat.color.copy(c.cVein).multiplyScalar(0.55 * glow); this.tentMat.opacity = cv
      const pu = this.pulseMat.uniforms
      pu.time.value = t * motion; pu.col.value.copy(c.cVein).lerp(this._white, 0.35); pu.glow.value = glow; pu.opacity.value = cv; pu.pr.value = this.pr
      this.winMat.opacity = cv
      this._updateTentacles(t * motion + 0.0001)
    }

    // други цитадели
    this.others.visible = c.othersOn > 0.01 && this.citadel.visible
    if (this.others.visible) {
      for (const o of this.others.children) {
        o.position.copy(o.userData.base)
        o.position.y += Math.sin(t * 0.2 + o.userData.ph) * 30 - (1 - c.othersOn) * 1500
        o.rotation.y += dt * 0.02
      }
    }

    // кули / релси / гора / космос
    const ty = (1 - c.towerOn) * -260
    this.towers.position.y = ty
    this.towers.visible = c.towerOn > 0.01 && outside > 0.05
    if (this.towerBell) this.towerBell.rotation.z = Math.sin(t * 1.3) * 0.08
    this.rail.position.y = 40 + (1 - c.railOn) * -300
    this.rail.visible = c.railOn > 0.01 && outside > 0.05
    if (this.rail.visible) this.train.position.x = this.camera.position.x + ((t * 30) % 1800) - 700
    this.forest.visible = c.forestOn > 0.01 && outside > 0.05
    if (this.forest.visible) {
      this.forest.position.y = (1 - c.forestOn) * -200
      this.groundMat.uniforms.time.value = t; this.groundMat.uniforms.horCol.value.copy(c.skyHorizon); this.groundMat.uniforms.camPos.value.copy(this.camera.position)
      this.shaftMat.uniforms.time.value = t; this.shaftMat.uniforms.opacity.value = c.forestOn
    }
    this.earth.visible = this.atmo.visible = c.earthOn > 0.01
    this.earth.material.uniforms.opacity.value = c.earthOn
    this.earth.material.uniforms.time.value = t
    this.earth.material.uniforms.sunDir.value.copy(c.sunDir)
    this.atmo.material.uniforms.opacity.value = c.earthOn
    this.station.visible = c.stationOn > 0.01
    this.station.rotation.y += dt * 0.05
    this.station.scale.setScalar(Math.max(0.001, c.stationOn))

    // пещера
    const cu = this.caveMat.uniforms
    cu.opacity.value = c.caveOn; cu.time.value = t; cu.base.value.copy(c.caveBase); cu.vein.value.copy(c.caveVein)
    cu.glow.value = c.caveGlow + this.impulse * 0.6; cu.flash.value = fl
    this.cave.visible = c.caveOn > 0.01
    this.cave.position.copy(c.caveC)
    this.cave.scale.copy(c.caveScale)
    this.lattice.visible = c.latticeOn > 0.01
    this.lattice.position.copy(c.caveC)
    this.latLineMat.color.copy(c.latticeColor); this.latLineMat.opacity = c.latticeOn * 0.45 * (0.8 + 0.2 * Math.sin(t * 2))
    this.orbMat.uniforms.col.value.copy(c.latticeColor); this.orbMat.uniforms.opacity.value = c.latticeOn; this.orbMat.uniforms.time.value = t; this.orbMat.uniforms.pr.value = this.pr
    this.strings.visible = c.stringsOn > 0.01
    this.strings.position.copy(c.caveC)
    this.strMat.uniforms.col.value.copy(c.caveOn > 0.5 ? c.caveVein : c.veinColor)
    this.strMat.uniforms.opacity.value = c.stringsOn * 0.8; this.strMat.uniforms.time.value = t

    // частици
    const pu = this.pMat.uniforms
    pu.time.value = t; pu.spread.value = c.pSpread; pu.size.value = c.pSize; pu.pr.value = this.pr
    pu.vel.value.copy(c.pVel).multiplyScalar(motion); pu.center.value.copy(this.camera.position); pu.col.value.copy(c.pColor); pu.opacity.value = c.pOpacity
    this.particles.visible = c.pOpacity > 0.01

    // мълния
    this.boltMat.opacity = this.flash > 0.02 ? Math.min(1, this.flash * 1.4) * (Math.random() > 0.15 ? 1 : 0.3) : 0
    this.bolt.visible = this.boltMat.opacity > 0.01

    // пост
    this.renderer.toneMappingExposure = c.exposure + fl * 0.35
    this.bloomPass.strength = c.bloom * 0.55 + this.impulse * 0.3
  }
}
