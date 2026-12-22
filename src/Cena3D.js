import * as T from 'three'
import * as S from './shaders.js'
import { CENAS } from './roteiro.js'

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const sua = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x) }
const FOV = 45, CAM = 10, MEIA = Math.tan(FOV * Math.PI / 360) * CAM
const AMARELO = [1, .78, .2], CLARO = [1, .92, .58]
// x, y (0..1), raio, giro/brilho
const ESTRELAS = [[.8, .86, .085, 1], [.47, .66, .115, -.62], [.2, .93, .045, 1], [.5, .95, .035, -1], [.62, .8, .03, 1],
  [.9, .62, .05, 1], [.3, .79, .04, -1], [.72, .52, .04, 1], [.14, .6, .035, -1], [.4, .47, .03, 1], [.95, .42, .03, -1]]

export default class Cena3D {
  constructor(canvas, aoCarregar) {
    this.calmo = matchMedia('(prefers-reduced-motion: reduce)').matches
    this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.r.autoClear = false
    this.cam = new T.PerspectiveCamera(FOV, 1, .1, 60); this.cam.position.z = CAM
    this.cena = new T.Scene()
    this.t = 0; this.rolagem = 0; this.aceso = false; this.onda = 0; this.qual = 1; this.lentos = 0
    this.pt = { x: .5, y: .5, f: 0, sx: 0, sy: 0 }; this.anelV = .12; this.anelA = 0; this.arvA = 0; this.roloX = 0; this.fogo = 99; this.brilho = 0
    this.mundo = { hor: .44, campo: 0, luz: 1, temp: 0, esc: .9, vila: 1 }
    this.tops = []
    this.fazCeu(); this.carrega(aoCarregar); this.fazFotos(); this.fazAnel(); this.fazArvore(); this.fazFogos(); this.fazNeve(); this.fazCoracoes()
    this.tamanho()
  }
  mat(f, v, u, o = {}) { return new T.ShaderMaterial({ fragmentShader: f, vertexShader: v, uniforms: u, transparent: true, ...o }) }

  fazCeu() {
    const n = 256, d = new Uint8Array(n * n * 4); let s = 7
    for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s >>> 24 }
    const ru = new T.DataTexture(d, n, n); ru.wrapS = ru.wrapT = T.RepeatWrapping; ru.minFilter = ru.magFilter = T.LinearFilter; ru.needsUpdate = true
    this.alvoF = new T.WebGLRenderTarget(160, 256, { depthBuffer: false }); this.alvoC = new T.WebGLRenderTarget(4, 4, { depthBuffer: false })
    const c = this.uc = {
      uS: { value: ESTRELAS.map(() => new T.Vector4()) }, uT: { value: 0 }, uAsp: { value: 1 }, uHor: { value: .37 }, uCampo: { value: 0 }, uTemp: { value: 0 }, uVila: { value: 1 },
      uToque: { value: new T.Vector3() }, uFluxo: { value: this.alvoF.texture }, uRuido: { value: ru }, uLuz: { value: 1 }, uOnda: { value: -.3 },
      uOrigem: { value: new T.Vector2(.5, .5) }, uEscuro: { value: 1 }, uLado: { value: 0 }, uPx: { value: 1 },
    }
    const g = new T.PlaneGeometry(2, 2), op = { depthTest: false, depthWrite: false, transparent: false }
    this.q = new T.Mesh(g); this.q.frustumCulled = false; this.sq = new T.Scene(); this.sq.add(this.q); this.oc = new T.Camera()
    this.mF = this.mat(S.FLUXO, S.VERT, c, op); this.mT = this.mat(S.TINTA, S.VERT, c, op)
    this.mC = this.mat('varying vec2 vUv;uniform sampler2D m;void main(){gl_FragColor=texture2D(m,vUv);}', S.VERT, { m: { value: this.alvoC.texture } }, op)
  }

  carrega(cb) {
    const L = new T.TextureLoader(); this.tex = []; let n = 0
    for (let i = 1; i <= 20; i++) {
      const t = this.tex[i] = L.load(`./fotos/${String(i).padStart(2, '0')}.webp`, () => { this.r.initTexture(t); if (++n === 20) this.fazRolo(); cb(n / 20) },
        undefined, () => { if (++n === 20) this.fazRolo(); cb(n / 20) })
      t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4
    }
  }
  foto(i, w, geo) {
    const m = new T.Mesh(geo || new T.PlaneGeometry(1, 4 / 3, 16, 1), this.mat(S.FOTO_F, S.FOTO_V, { uMap: { value: this.tex[i] }, uR: { value: 0 }, uT: { value: 0 }, uSem: { value: i * 7.3 }, uCurva: { value: 0 } }, { side: T.DoubleSide }))
    m.scale.setScalar(w); m.visible = false; return m
  }
  fazFotos() { this.fotos = CENAS.map(c => (c.fotos || []).map(i => { const m = this.foto(i, 1); this.cena.add(m); return m })) }

  fazRolo() {
    const c = CENAS.find(c => c.rolo), n = c.rolo.length, W = 400, H = 660, k = document.createElement('canvas'); k.width = W * n; k.height = H
    const x = k.getContext('2d'); x.fillStyle = '#050a1c'; x.fillRect(0, 0, k.width, H)
    c.rolo.forEach((f, i) => { const im = this.tex[f].image; if (im) x.drawImage(im, i * W + 12, 78, W - 24, 504) })
    x.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < n * 8; i++) for (const y of [20, H - 54]) { x.beginPath(); x.roundRect(i * 50 + 12, y, 26, 34, 6); x.fill() }
    const t = new T.CanvasTexture(k); t.generateMipmaps = false; t.minFilter = T.LinearFilter
    this.roloL = n * W / H
    this.rolo = new T.Mesh(new T.PlaneGeometry(this.roloL, 1, 160, 1), this.mat(S.ROLO_F, S.ROLO_V, { uMap: { value: t }, uT: { value: 0 }, uR: { value: 1 }, uCorte: { value: -9 } }, { side: T.DoubleSide }))
    this.rolo.frustumCulled = false; this.rolo.visible = false; this.cena.add(this.rolo)
  }
  fazAnel() {
    this.anel = new T.Group(); const l = CENAS.find(c => c.anel).anel
    l.forEach((f, i) => { const m = this.foto(f, 1.55), a = i / l.length * Math.PI * 2; m.position.set(Math.sin(a) * 2.75, 0, Math.cos(a) * 2.75); m.rotation.y = a; m.visible = true; this.anel.add(m) })
    this.anel.visible = false; this.cena.add(this.anel)
  }
  fazArvore() {
    const N = 4200, p = [], s = [], c = [], r = [], H = 4.7, R = 1.62, rnd = Math.random
    const raio = h => R * (1 - h) * (.8 + .28 * (1 - (h * 6 % 1))) + .03
    const az = [[.07, .21, .52], [.13, .34, .70], [.25, .50, .84], [.05, .14, .38], [.55, .76, .93]]
    for (let i = 0; i < N; i++) {
      const g = i % 4 === 0; let h, a, q
      if (g) { h = i / N; a = h * Math.PI * 2 * 6.5 + (rnd() - .5) * .12; q = raio(h) + .07; h += (rnd() - .5) * .012 } else { h = 1 - Math.sqrt(rnd()); a = rnd() * 6.283; q = raio(h) * (.72 + .3 * rnd()) }
      p.push(Math.cos(a) * q, h * H - H / 2, Math.sin(a) * q)
      s.push((rnd() - .5) * 14, (rnd() - .5) * 13, (rnd() - .5) * 9 - 2)
      c.push(...(g ? (rnd() < .5 ? AMARELO : CLARO) : az[Math.floor(rnd() * rnd() * 1.4 * 5) % 5])); r.push(rnd(), rnd(), rnd())
    }
    const geo = new T.BufferGeometry(), at = (n, v) => geo.setAttribute(n, new T.Float32BufferAttribute(v, 3))
    at('position', p); at('aCeu', s); at('aCor', c); at('aRnd', r)
    this.uA = { uForma: { value: 0 }, uT: { value: 0 }, uEsc: { value: 1 } }
    this.arv = new T.Group(); this.pingos = new T.Points(geo, this.mat(S.PINGO_F, S.PINGO_V, this.uA)); this.pingos.frustumCulled = false; this.arv.add(this.pingos)
    const l = CENAS.find(c => c.arvore).arvore, ge = new T.PlaneGeometry(1, 1)
    this.enf = l.map((f, i) => {
      const h = .07 + .72 * i / (l.length - 1), a = i * 2.4, m = new T.Mesh(ge, this.mat(S.ENFEITE_F, S.FOTO_V, { uMap: { value: this.tex[f] }, uR: { value: 0 }, uCurva: { value: 0 } }, { transparent: false }))
      m.position.set(Math.cos(a) * (raio(h) + .22), h * H - H / 2, Math.sin(a) * (raio(h) + .22)); m.scale.setScalar(.92 - .3 * h); this.arv.add(m); return m
    })
    this.est = new T.Mesh(ge, this.mat(S.ESTRELA_F, S.FOTO_V, { uT: { value: 0 }, uBr: { value: 0 }, uCurva: { value: 0 } }, { depthWrite: false })); this.est.position.y = H / 2 + .16; this.est.renderOrder = 5; this.arv.add(this.est)
    this.arv.visible = false; this.cena.add(this.arv)
  }
  fazFogos() {
    const p = [], b = [], c = [], O = [[0, 2.9, 0, 0], [-1.3, 1.9, -1, .45], [1.4, 2.4, -1, .8], [-.6, 3.3, -2, 1.3], [1.1, .9, -1, 1.7], [-1.5, 3, -2, 2.2], [.3, 2.2, 0, 2.7]], K = [AMARELO, CLARO, [.55, .8, 1], AMARELO]
    O.forEach((o, j) => { for (let i = 0; i < 130; i++) { const y = 1 - 2 * (i + .5) / 130, a = i * 2.39996, q = Math.sqrt(1 - y * y), v = 1.5 * (.75 + .25 * Math.random()); p.push(Math.cos(a) * q * v, y * v, Math.sin(a) * q * v); b.push(...o); c.push(...K[j % 4]) } })
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(b, 4)); g.setAttribute('aCor', new T.Float32BufferAttribute(c, 3))
    this.uG = { uF: { value: 99 }, uEsc: { value: 1 } }; this.fg = new T.Points(g, this.mat(S.FOGO_F, S.FOGO_V, this.uG, { depthWrite: false, blending: T.AdditiveBlending })); this.fg.frustumCulled = false; this.fg.renderOrder = 9; this.cena.add(this.fg)
  }
  fazNeve() {
    const p = [], r = []; for (let i = 0; i < 170; i++) { p.push((Math.random() - .5) * 13, Math.random() * 11, Math.random() * 7 - 3); r.push(Math.random(), Math.random(), Math.random()) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aRnd', new T.Float32BufferAttribute(r, 3))
    this.uN = { uT: { value: 0 }, uEsc: { value: 1 }, uR: { value: 0 }, uCor: { value: new T.Color(.9, .95, 1) } }
    this.neve = new T.Points(g, this.mat(S.NEVE_F, S.NEVE_V, this.uN, { depthWrite: false })); this.neve.frustumCulled = false; this.neve.renderOrder = 8; this.cena.add(this.neve)
  }

  // corações 3D que saltam do toque
  fazCoracoes() {
    const f = new T.Shape(); f.moveTo(0, -.5); f.bezierCurveTo(-.95, .1, -.5, .72, 0, .3); f.bezierCurveTo(.5, .72, .95, .1, 0, -.5)
    const g = new T.ExtrudeGeometry(f, { depth: .16, bevelEnabled: true, bevelSize: .07, bevelThickness: .08, bevelSegments: 3, curveSegments: 10 }); g.center()
    const m = this.mat('precision highp float;varying vec3 vN,vC;void main(){vec3 n=normalize(vN);float l=.74+.42*max(dot(n,normalize(vec3(-.4,.7,.6))),0.);float e=pow(max(dot(n,normalize(vec3(-.25,.5,.85))),0.),26.);gl_FragColor=vec4(vC*l+e*.55,1.);}',
      'varying vec3 vN,vC;void main(){vN=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);vC=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', {}, { transparent: false })
    const N = 48; this.cor = new T.InstancedMesh(g, m, N); this.cor.frustumCulled = false; this.cor.renderOrder = 7
    const K = [AMARELO, [.16, .42, .86], CLARO, [.36, .62, .95]], c = new T.Color()
    this.cs = Array.from({ length: N }, (_, i) => { this.cor.setColorAt(i, c.setRGB(...K[i % 4])); return { v: 9 } }); this.ci = 0; this.o = new T.Object3D()
    this.cor.visible = false; this.cena.add(this.cor)
  }
  reage(px, py) {
    const n = new T.Vector2(px / this.w * 2 - 1, 1 - py / this.h * 2), z = 2.2, k = (CAM - z) / CAM
    const x = n.x * this.mw * k, y = n.y * MEIA * k, q = this.calmo ? 4 : 12
    for (let i = 0; i < q; i++) {
      const a = i / q * 6.283 + Math.random() * .5, f = 1.1 + Math.random() * 1.5
      Object.assign(this.cs[this.ci++ % this.cs.length], { v: 0, x, y, z, a: Math.cos(a) * f, b: Math.sin(a) * f + 1.5, c: (Math.random() - .3) * 2.2, r: Math.random() * 6, g: (Math.random() - .5) * 9, t: .15 + Math.random() * .17 })
    }
    const R = this.raio || (this.raio = new T.Raycaster()); R.setFromCamera(n, this.cam)
    const h = R.intersectObjects([...this.fotos.flat(), ...(this.anel.visible ? this.anel.children : []), ...(this.arv.visible ? this.enf : [])].filter(m => m.visible))[0]
    if (h && !(h.object.userData.g > 0)) h.object.userData.g = 1
  }
  // volta completa com impulso; devolve o ângulo extra
  giro(m, dt) { const u = m.userData; if (!(u.g > 0)) return 0; u.g = Math.max(0, u.g - dt / 1.5); const p = 1 - u.g; return (1 - Math.pow(1 - p, 3)) * Math.PI * 2 }

  tamanho() {
    const el = this.r.domElement, w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight
    if (this.w === w && Math.abs(h - (this.h || 0)) < 2) return
    this.w = w; this.h = h; this.asp = w / h; this.largo = this.asp > 1
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setSize(w, h, false)
    this.cam.aspect = this.asp; this.cam.updateProjectionMatrix(); this.mw = MEIA * this.asp; this.tamCeu()
    const e = h * Math.min(devicePixelRatio || 1, 2); this.uA.uEsc.value = e * .17; this.uG.uEsc.value = e * .11; this.uN.uEsc.value = e * .085
    this.fw = this.largo ? 4.15 : Math.min(this.mw * 1.6, 3.2); this.fx = this.largo ? this.mw * .42 : 0; this.fy = this.largo ? 0 : 1.2
  }
  tamCeu() { const k = Math.min(1.3, 1000 / Math.max(this.w, this.h)) * this.qual; this.alvoC.setSize(Math.round(this.w * k), Math.round(this.h * k)) }

  acender(x, y) { this.aceso = true; this.uc.uOrigem.value.set(x, y); this.onda = 0 }
  celebra() { this.fogo = 0; this.fg.position.z = .5; this.brilho = 1 }
  toque(x, y) { this.pt.x = x; this.pt.y = y; this.pt.f = 1 }
  arrasta(dx) { this.anelV += dx * .012; this.arvV = (this.arvV || 0) + dx * .012; this.roloX += dx * .008 }
  naEstrela(px, py) {
    if (!this.arv.visible || this.uA.uForma.value < .8) return false
    const v = this.est.getWorldPosition(new T.Vector3()).project(this.cam); return Math.hypot((v.x * .5 + .5) * this.w - px, (.5 - v.y * .5) * this.h - py) < 80
  }

  quadro(dt) {
    const cr = dt; dt = Math.min(dt, .05); this.t += dt * (this.calmo ? .2 : 1)
    if (cr > .034 && cr < .2) { if (++this.lentos > 50 && this.qual > .5) { this.qual -= .2; this.lentos = 0; this.tamCeu() } } else this.lentos = Math.max(0, this.lentos - 1)
    this.atualiza(dt); this.desenha()
  }
  atualiza(dt) {
    const t = this.t, sm = (a, b, k) => a + (b - a) * (1 - Math.exp(-k * dt)), y = this.rolagem, vh = this.vh || this.h, W = this.mundo
    // cena atual
    let at = -1; this.tops.forEach((s, i) => { if (y + vh * .55 >= s.top) at = i })
    let alvo = at < 0 ? { hor: (this.h < 700 ? .56 : .44) + (this.player ? .2 : 0), luz: 1, vila: 1, esc: .9 } : at >= CENAS.length ? (at === CENAS.length ? { hor: 1.2, campo: 1, luz: 1, esc: .75 } : { hor: .4, campo: 1, luz: 1.3, esc: .2 }) : { esc: .95, ...CENAS[at].ceu }
    for (const k of ['hor', 'campo', 'luz', 'temp', 'esc', 'vila']) W[k] = sm(W[k], alvo[k] || 0, k === 'hor' ? 2.2 : 2.6)
    // o horizonte acompanha a rolagem quando o trigo sobe e quando o céu volta
    const it = CENAS.findIndex(c => c.trigo), st = this.tops[it], sf = this.tops[CENAS.length + 1]; let hor = W.hor
    if (sf && y > sf.top - vh) hor = W.hor = Math.max(.4, .4 - (y - sf.top) / vh)
    else if (st) hor += Math.max(0, (y - st.top - st.h) / vh + 1)
    if (this.aceso) this.onda = Math.min(4, this.onda + dt * (.35 + this.onda * .9))
    this.pt.f = sm(this.pt.f, 0, 1.4); this.pt.sx = sm(this.pt.sx, this.pt.x - .5, 4); this.pt.sy = sm(this.pt.sy, this.pt.y - .5, 4)
    const u = this.uc, sh = y / vh * .09
    ESTRELAS.forEach((s, i) => { const yy = ((s[1] - (at < 0 ? 0 : 0) + sh * 1 - .3) % 1.1 + 1.1) % 1.1 + .3 - .0; const q = u.uS.value[i]; const yf = yy > 1.22 ? yy - 1.1 : yy; q.set(s[0] * this.asp, yf, s[2] * (this.largo ? 1.25 : 1), s[3]) })
    u.uT.value = t; u.uAsp.value = this.asp; u.uHor.value = hor; u.uCampo.value = W.campo; u.uTemp.value = W.temp; u.uVila.value = W.vila; u.uLuz.value = W.luz; u.uOnda.value = this.aceso ? this.onda : -.4
    u.uEscuro.value = W.esc; u.uLado.value = this.largo && at >= 0 && at < CENAS.length ? 1 : 0; u.uToque.value.set(this.pt.x, this.pt.y, this.pt.f)

    CENAS.forEach((c, i) => {
      const s = this.tops[i]; if (!s) return; const e = (y - s.top) / vh, H = s.h / vh
      this.fotos[i].forEach((m, k) => {
        const n = this.fotos[i].length, v = e - k * .95, ul = k === n - 1 && !c.rolo, sai = ul ? Math.max(.5, H - 1 - k * .95 + .05) : .5
        const a = sua(-.62, -.02, v), b = sua(sai, sai + .55, v); m.visible = v > -.62 && b < .995; if (!m.visible) return
        const l = (k + i) % 2 ? 1 : -1, z = this.calmo ? 0 : 1
        m.position.set(this.fx + z * l * ((1 - a) * 3.2 - b * 3.4) + this.pt.sx * .25, this.fy + z * ((1 - a) * -1.6 + (c.trigo ? Math.max(0, e - H + 1) * 8.3 : b * 2.6)) + Math.sin(t * .7 + i) * .05, z * ((1 - a) * -13 + b * 4.2))
        m.rotation.set(-this.pt.sy * .22 + z * b * .4, this.pt.sx * .5 + z * l * ((1 - a) * -1.1 + b * .8), z * l * (.045 + (1 - a) * .5 - b * .3))
        const gi = this.giro(m, dt); if (gi) { const s = Math.sin(gi / 2); m.rotation.y += gi; m.position.z += s * 1.1 }
        m.scale.setScalar(this.fw); const q = m.material.uniforms; q.uR.value = Math.min(sua(-.5, .1, v), 1 - sua(sai + .1, sai + .5, v)); q.uT.value = t; q.uCurva.value = .06 + .5 * (1 - a + b)
      })
      if (c.rolo && this.rolo) {
        const v = e - .95, r = sua(-.35, .05, v), f = sua(H - 1 - .95 + .1, H - 1 - .95 + .7, v), m = this.rolo; m.visible = r > 0 && f < 1
        const al = this.largo ? 4.6 : 3.7, L = this.roloL * al, pr = lim((v + .3) / (H - 1.6))
        this.roloX = sm(this.roloX, 0, .25); m.scale.set(al, al, 1); m.position.set(this.fx + (L / 2 - this.mw * .55) * (1 - 2 * pr) + (1 - r) * 5 + this.roloX, this.fy + f * 5, 0); m.rotation.z = -.05
        m.material.uniforms.uT.value = t; m.material.uniforms.uR.value = Math.min(1, r * 1.5); m.material.uniforms.uCorte.value = this.largo ? 0 : -9
      }
      if (c.anel) {
        const r = sua(-.55, .1, e), f = sua(H - 1, H - .3, e); this.anel.visible = r > 0 && f < 1
        this.anelV = sm(this.anelV, this.calmo ? 0 : .16, 1.6); this.anelA += this.anelV * dt * 2.2
        this.anel.rotation.set(.13 + this.pt.sy * -.15, this.anelA + (1 - r) * -2.4, 0); this.anel.position.set(this.fx, this.fy + .1 + f * 6, -1.1 - (1 - r) * 9); this.anel.scale.setScalar(this.largo ? 1.25 : Math.min(1, this.mw / 1.9))
        this.anel.children.forEach((m, k) => { m.rotation.y = k / this.anel.children.length * Math.PI * 2 + this.giro(m, dt); m.material.uniforms.uR.value = r; m.material.uniforms.uT.value = t })
      }
      if (c.arvore) {
        const r = sua(-.75, .35, e), f = sua(H - 1, H - .25, e); this.arv.visible = r > 0 && f < 1
        this.arvV = sm(this.arvV || 0, 0, 1.6); this.arvA += dt * ((this.calmo ? .03 : .3) + this.arvV * 1.6)
        this.arv.rotation.set(.06, this.arvA, 0); this.arv.position.set(this.fx, this.fy + (this.largo ? -.35 : .38) + f * 7, 0); this.arv.scale.setScalar(this.largo ? 1.22 : Math.min(.8, this.mw / 2.3))
        this.uA.uForma.value = r; this.uA.uT.value = t; const inv = this.arv.quaternion.clone().invert()
        this.enf.forEach(m => { m.quaternion.copy(inv); const gi = this.giro(m, dt), b = m.userData.b || (m.userData.b = m.scale.x); m.scale.setScalar(b * (1 + Math.sin(gi / 2) * .9)); m.material.uniforms.uR.value = sua(.75, 1, r) })
        this.brilho = sm(this.brilho, 0, .35); this.est.quaternion.copy(inv); this.est.scale.setScalar((1.7 + this.brilho * 1.5) * sua(.7, 1, r)); this.est.material.uniforms.uT.value = t; this.est.material.uniforms.uBr.value = this.brilho
        this.uN.uR.value = Math.max(at < 0 ? .7 * +this.aceso : .22, r * (1 - f)); if (at > i) this.uN.uR.value = 0
      }
      if (c.trigo) { if (e > -.1 && e < H && !this.fez) { this.fez = 1; this.fogo = 0; this.fg.position.z = -3 } if (e < -1) this.fez = 0 }
    })
    let vivo = false
    this.cs.forEach((c, i) => {
      c.v += dt; const o = this.o, s = c.v < 2 ? c.t * Math.min(1, c.v * 9) * sua(2, 1.2, c.v) : 0
      if (s) { vivo = true; o.position.set(c.x + c.a * c.v, c.y + c.b * c.v - 1.5 * c.v * c.v, c.z + c.c * c.v); o.rotation.set(c.r * .3, c.r + c.g * c.v, Math.sin(c.r + c.v * 3) * .4) }
      o.scale.setScalar(s); o.updateMatrix(); this.cor.setMatrixAt(i, o.matrix)
    }); this.cor.visible = vivo; this.cor.instanceMatrix.needsUpdate = true
    this.fogo += dt; this.uG.uF.value = this.fogo; this.fg.visible = this.fogo < 6; this.fg.position.x = this.fx; this.uN.uT.value = t
  }
  desenha() {
    const r = this.r, p = (m, a) => { this.q.material = m; r.setRenderTarget(a); r.render(this.sq, this.oc) }
    p(this.mF, this.alvoF); p(this.mT, this.alvoC); r.setRenderTarget(null); r.clear(); p(this.mC, null); r.clearDepth(); r.render(this.cena, this.cam)
  }
  fim() { this.r.dispose(); this.alvoC.dispose(); this.alvoF.dispose() }
}
