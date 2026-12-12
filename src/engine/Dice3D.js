// ═══════════════════════════════════════════════════════════════════
//  Dice3D — дванадесетостенен зар на съдбата (D12) с Three.js.
//  Резултатът е предварително определен; анимацията „пада“ точно на него.
// ═══════════════════════════════════════════════════════════════════
import * as THREE from 'three'

function faceTexture (n) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.clearRect(0, 0, 256, 256)
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.font = '600 132px "Cormorant Garamond", Georgia, serif'
  g.shadowColor = 'rgba(255,200,110,0.9)'; g.shadowBlur = 18
  g.fillStyle = '#ffe2a0'
  g.fillText(String(n), 128, 140)
  if (n === 6 || n === 9) { g.fillRect(92, 212, 72, 8) }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

export class Dice3D {
  constructor (canvas) {
    this.canvas = canvas
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    r.toneMapping = THREE.ACESFilmicToneMapping
    r.outputColorSpace = THREE.SRGBColorSpace
    this.renderer = r
    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50)
    this.camera.position.set(0, 0, 7.2)

    this.scene.add(new THREE.HemisphereLight('#c8d8ff', '#2a1a10', 1.1))
    const key = new THREE.DirectionalLight('#ffe0b0', 2.4); key.position.set(3, 4, 5); this.scene.add(key)
    const rim = new THREE.PointLight('#6fd6ff', 30, 20); rim.position.set(-3, -2, 2); this.scene.add(rim)
    this.glowLight = new THREE.PointLight('#ffcf70', 0, 10); this.glowLight.position.set(0, 0, 3); this.scene.add(this.glowLight)

    const die = new THREE.Group()
    const geo = new THREE.DodecahedronGeometry(1, 0)
    this.bodyMat = new THREE.MeshStandardMaterial({ color: '#2c2440', metalness: 0.7, roughness: 0.3, flatShading: true, emissive: '#1a1030' })
    die.add(new THREE.Mesh(geo, this.bodyMat))
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: '#e3b55a', transparent: true, opacity: 0.9 }))
    die.add(edges)

    // нормалите на 12-те стени — изчислени от самата геометрия
    const pa = geo.attributes.position
    const normals = []
    const a = new THREE.Vector3(); const b = new THREE.Vector3(); const c = new THREE.Vector3()
    for (let i = 0; i < pa.count; i += 3) {
      a.fromBufferAttribute(pa, i); b.fromBufferAttribute(pa, i + 1); c.fromBufferAttribute(pa, i + 2)
      const nrm = new THREE.Vector3().subVectors(c, b).cross(new THREE.Vector3().subVectors(a, b)).normalize()
      if (nrm.dot(a) < 0) nrm.negate()
      if (!normals.some(n => n.distanceTo(nrm) < 1e-3)) normals.push(nrm)
    }
    this.normals = normals
    const inR = 0.7947
    this.faceMats = []
    this.planeQ = []
    normals.forEach((n, i) => {
      const mat = new THREE.MeshBasicMaterial({ map: faceTexture(i + 1), transparent: true, depthWrite: false, toneMapped: false })
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), mat)
      pl.position.copy(n).multiplyScalar(inR + 0.004)
      pl.lookAt(n.clone().multiplyScalar(2))
      this.planeQ.push(pl.quaternion.clone())
      die.add(pl)
      this.faceMats.push(mat)
    })
    this.die = die
    this.scene.add(die)
    die.quaternion.setFromEuler(new THREE.Euler(0.6, 0.8, 0.2))

    this._loop = this._loop.bind(this)
    this.running = true
    this.anim = null
    this.idle = 0
    this.resize()
    requestAnimationFrame(this._loop)
  }

  resize () {
    const w = this.canvas.clientWidth || 300; const h = this.canvas.clientHeight || 300
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  // връща Promise, който се изпълнява, когато заровете паднат
  roll (result, duration = 1900) {
    const idx = result - 1
    const n = this.normals[idx]
    // целева ориентация: стената с резултата гледа към камерата (+Z)
    const qFace = new THREE.Quaternion().setFromUnitVectors(n, new THREE.Vector3(0, 0, 1))
    // завъртаме около Z, за да е числото изправено
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.planeQ[idx]).applyQuaternion(qFace)
    const ang = Math.atan2(-up.x, up.y)
    const twist = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -ang + (Math.random() - 0.5) * 0.25)
    const target = twist.multiply(qFace)
    const start = this.die.quaternion.clone()
    const axis = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize()
    const spins = 3 + Math.random() * 2
    this.faceMats.forEach(m => { m.color.set('#ffffff') })
    this.glowLight.intensity = 0
    return new Promise(resolve => {
      this.anim = { t0: performance.now(), duration, start, target, axis, spins, idx, resolve }
    })
  }

  _loop (now) {
    if (!this.running) return
    const a = this.anim
    if (a) {
      const u = Math.min(1, (now - a.t0) / a.duration)
      const e = 1 - Math.pow(1 - u, 3.2)
      const q = a.start.clone().slerp(a.target, e)
      const extra = new THREE.Quaternion().setFromAxisAngle(a.axis, (1 - e) * a.spins * Math.PI * 2)
      this.die.quaternion.copy(extra.multiply(q))
      // подскачане
      const bounce = Math.abs(Math.sin(u * Math.PI * 3.2)) * Math.pow(1 - u, 1.6) * 1.4
      this.die.position.set(Math.sin(u * 7) * (1 - u) * 0.6, bounce - (1 - u) * 0.2, 0)
      const sc = 1 + (1 - u) * 0.25
      this.die.scale.setScalar(sc)
      if (u >= 1) {
        this.anim = null
        this.faceMats.forEach((m, i) => m.color.set(i === a.idx ? '#ffffff' : '#7a6a50'))
        this.glowLight.intensity = 6
        this.landed = now
        a.resolve()
      }
    } else {
      this.idle += 0.004
      if (!this.landed) this.die.rotation.y += 0.006
      if (this.glowLight.intensity > 0) this.glowLight.intensity = 2.5 + Math.sin(now / 200) * 1.5
    }
    this.renderer.render(this.scene, this.camera)
    requestAnimationFrame(this._loop)
  }

  dispose () {
    this.running = false
    this.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose()
      if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose() }
    })
    this.renderer.dispose()
  }
}
