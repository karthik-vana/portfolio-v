import * as T from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
const tau = Math.PI * 2
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = (t) => t * t * (3 - 2 * t)

// A procedural studio reflection map. Banding follows the lathe marks on the metal.
function finish(base, sheen = 1) {
  return new T.ShaderMaterial({
    uniforms: { tint: { value: new T.Color(base) }, gloss: { value: sheen } },
    vertexShader: `
      varying vec3 n, eye, p;
      void main(){
        vec4 q=vec4(position,1.);
        vec3 v=normal;
        #ifdef USE_INSTANCING
          q=instanceMatrix*q;
          v=mat3(instanceMatrix)*v;
        #endif
        vec4 mv=modelViewMatrix*q;
        eye=-mv.xyz;
        n=normalMatrix*v;
        p=position;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying vec3 n,eye,p;
      uniform vec3 tint;
      uniform float gloss;
      void main(){
        vec3 N=normalize(n), V=normalize(eye);
        vec3 R=reflect(-V,N);
        float rim=pow(1.-abs(dot(N,V)),3.);
        float stripe=sin(p.y*610.+sin(139.*p.z))*0.018;
        float key=dot(N,normalize(vec3(-.6,.93,.32)))*.48+.52;
        float panel=smoothstep(.6,.9,abs(R.x+.18*R.y));
        float soft=pow(max(0.,dot(R,normalize(vec3(-.55,.78,.36)))),10.);
        float edge=1.-smoothstep(.015,.075,abs(R.y-.45));
        float foot=smoothstep(.4,.95,-R.y);
        vec3 c=tint*(.09+key*key*1.4+stripe)+gloss*(
          vec3(.99,.92,.81)*(soft*1.9+.32*panel+.11*foot+.27*edge+rim*.48)
          +vec3(.28,.017,.005)*pow(max(0.,R.x),8.));
        c=mix(c,vec3(.864,.831,.751),smoothstep(8.,16.,length(eye)));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
}

function build(scene, low) {
  const silver = finish('#bcbab7'),
    carbon = finish('#302f2c', 0.28),
    red = finish('#f52e16', 0.35)
  const ceramic = finish('#e7ddca', 0.48)
  const lamp = new T.MeshBasicMaterial({ color: 0xff4827 })
  function add(parent, geometry, material, z = 0) {
    const mesh = new T.Mesh(geometry, material)
    mesh.position.z = z
    parent.add(mesh)
    return mesh
  }
  function copies(parent, geometry, mat, count, place) {
    const mesh = new T.InstancedMesh(geometry, mat, count)
    const ob = new T.Object3D()
    for (let i = 0; i < count; i++) {
      place(ob, i, (i * tau) / count)
      ob.updateMatrix()
      mesh.setMatrixAt(i, ob.matrix)
    }
    parent.add(mesh)
    return mesh
  }
  const ring = (group, r, w, z, mat) =>
    add(group, new T.TorusGeometry(r, w, low ? 8 : 14, 96), mat, z)
  const box = (...dims) => new T.BoxGeometry(...dims)
  const bay = new T.Group(),
    coil = new T.Group(),
    brain = new T.Group(),
    network = new T.Group()
  scene.add(bay, coil, brain, network)
  // Recessed portal, fins, sight marks and a red glass conductor.
  copies(bay, box(0.042, 1.6, 0.68), ceramic, 96, (ob, i, t) => {
    ob.position.set(3.67 * Math.cos(t), 3.67 * Math.sin(t), -1.5)
    ob.rotation.z = t + Math.PI / 2
  })
  ring(bay, 2.91, 0.055, -1.12, silver)
  ring(bay, 2.82, 0.013, -1.13, red)
  copies(bay, box(0.015, 0.122, 0.032), carbon, 120, (o, i, t) => {
    o.position.set(2.61 * Math.cos(t), 2.61 * Math.sin(t), -0.92)
    o.rotation.z = t + Math.PI / 2
    o.scale.y = i % 5 ? 0.43 : 1
  })
  ring(coil, 1.51, 0.31, 0, carbon)
  for (const z of [-0.35, 0.35]) {
    ring(coil, 1.52, 0.039, z, silver)
    ring(coil, 1.35, 0.018, z, red)
    ring(coil, 1.95, 0.023, z, carbon)
  }
  copies(coil, new T.TorusGeometry(0.397, 0.036, 8, 36), silver, 96, (o, i, t) => {
    o.position.set(1.52 * Math.cos(t), 1.52 * Math.sin(t), 0)
    o.rotation.set(Math.PI / 2, 0, t, 'ZXY')
  })
  copies(coil, box(0.32, 0.13, 0.81), red, 12, (o, i, t) => {
    o.position.set(1.52 * Math.cos(t), 1.52 * Math.sin(t), 0)
    o.rotation.z = t
  })
  ring(coil, 0.985, 0.042, 0.04, silver)
  ring(coil, 1.065, 0.012, 0.035, lamp)
  const wire = []
  for (let i = 0; i <= 360; i++) {
    const t = (i * tau) / 360,
      r = 1.54 + Math.cos(9 * t) * 0.54
    wire.push(new T.Vector3(r * Math.cos(t), r * Math.sin(t), Math.sin(9 * t) * 0.54))
  }
  add(
    coil,
    new T.TubeGeometry(new T.CatmullRomCurve3(wire, true), low ? 240 : 480, 0.028, 7, true),
    red,
  )
  // Individual parameters are illustrative. Four layers fan out along the optical axis.
  const layers = [
    [-1.54, 4],
    [-0.55, 7],
    [0.55, 7],
    [1.54, 3],
  ]
  const pts = layers.map(([x, n]) =>
    Array.from(
      { length: n },
      (_, i) => new T.Vector3(x, (i - (n - 1) / 2) * 0.46, Math.sin(i * 1.6) * 0.32),
    ),
  )
  const paths = []
  for (let k = 0; k < 3; k++) for (const a of pts[k]) for (const b of pts[k + 1]) paths.push([a, b])
  const up = new T.Vector3(0, 1, 0)
  copies(brain, new T.CylinderGeometry(0.008, 0.008, 1, 5), carbon, paths.length, (o, i) => {
    const [a, b] = paths[i],
      d = b.clone().sub(a)
    o.position.lerpVectors(a, b, 0.5)
    o.scale.y = d.length()
    o.quaternion.setFromUnitVectors(up, d.normalize())
  })
  const sphere = new T.SphereGeometry(0.14, 20, 14)
  for (let i = 0; i < 4; i++) {
    copies(brain, sphere, i === 0 || i === 3 ? red : silver, pts[i].length, (o, j) =>
      o.position.copy(pts[i][j]),
    )
    const rail = ring(brain, 1.89, 0.013, 0, i === 1 ? red : silver)
    rail.rotation.y = 1.32
    rail.position.x = layers[i][0]
  }
  const pulses = copies(brain, new T.SphereGeometry(0.043, 10, 8), lamp, 15, () => {})
  const shuttle = new T.Object3D()
  pulses.frustumCulled = false
  const core = add(network, new T.IcosahedronGeometry(0.64), red)
  const cage = add(network, new T.IcosahedronGeometry(0.92), carbon)
  cage.material = new T.MeshBasicMaterial({ color: 0x393836, wireframe: true })
  for (let i = 0; i < 3; i++) {
    const band = ring(network, 1.56 + 0.19 * i, 0.042, 0, i === 1 ? red : silver)
    band.rotation.set(0.8 * i, 0.66 + i * 0.57, i)
    copies(band, sphere, carbon, 6, (o, k, t) => {
      const r = 1.56 + 0.19 * i
      o.position.set(r * Math.cos(t), r * Math.sin(t), 0)
    })
  }
  return function pose(t) {
    const a = smooth(clamp((t - 0.18) / 0.68)),
      b = smooth(clamp((t - 1.16) / 0.69))
    // Only draw the assemblies within the current depth of field.
    coil.visible = a < 1
    coil.rotation.set(0.49 - 0.4 * a, -0.65 + 0.65 * a, t * 1.2)
    coil.scale.setScalar(1 + 2.5 * a)
    coil.position.z = 4 * a
    brain.visible = a > 0 && b < 1
    brain.position.z = -5 * (1 - a) - 2 * b
    brain.scale.setScalar((0.2 + 0.8 * a) * (1 - b))
    brain.rotation.set(0.15, 0.62 - t * 0.4, -0.25 + 0.15 * t)
    network.visible = b > 0
    network.position.z = -4 * (1 - b)
    network.scale.setScalar(0.05 + 0.95 * b)
    network.rotation.set(t * 0.42, t * 1.8, 0.23)
    core.rotation.z = t * 2
    bay.rotation.z = t * 0.32
    if (brain.visible) {
      for (let i = 0; i < 15; i++) {
        const [v, w] = paths[(i * 17) % paths.length]
        shuttle.position.lerpVectors(v, w, (i * 0.137 + 3 * t) % 1)
        shuttle.updateMatrix()
        pulses.setMatrixAt(i, shuttle.matrix)
      }
      pulses.instanceMatrix.needsUpdate = true
    }
  }
}

export function mountScene(host, story, onLoss) {
  const low = innerWidth < 800 || navigator.hardwareConcurrency <= 4
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  if (!gl) throw Error('WebGL unavailable')
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true })
  host.appendChild(canvas)
  const scene = new T.Scene()
  const pose = build(scene, low)
  const cam = new T.PerspectiveCamera(43, 1, 0.1, 30)
  let t = 0,
    x = 0,
    y = 0,
    frame = 0,
    dpr = Math.min(devicePixelRatio, low ? 1 : 1.55),
    slow = 0
  const paint = () => {
    frame = 0
    if (document.hidden) return
    const start = performance.now()
    pose(t)
    cam.position.set(0.48 * Math.sin(t * 2) + x, 0.2 + y, 7.35 - 0.45 * Math.sin(t * 3))
    cam.lookAt(0, 0, 0)
    renderer.render(scene, cam)
    if (performance.now() - start > 26 && ++slow >= 5 && dpr > 0.8) {
      dpr = 0.8
      renderer.setPixelRatio(dpr)
    }
  }
  const request = () => {
    if (!frame) frame = requestAnimationFrame(paint)
  }
  const chapters = [...story.querySelectorAll('[data-stage]')]
  const scroll = () => {
    const mobile = innerWidth <= 800 && innerHeight > 560
    const a = chapters.map(
      (el) => el.offsetTop + Math.min(el.offsetHeight / 2, innerHeight * (mobile ? 0.31 : 0.47)),
    )
    const s = scrollY + innerHeight * (mobile ? 0.73 : 0.53) - story.offsetTop
    t = clamp(s <= a[1] ? (s - a[0]) / (a[1] - a[0]) : 1 + (s - a[1]) / (a[2] - a[1]), -0.24, 2.25)
    request()
  }
  const pointer = (e) => {
    if (e.pointerType !== 'mouse') return
    x = (e.clientX / innerWidth - 0.5) * 0.7
    y = (0.5 - e.clientY / innerHeight) * 0.55
    request()
  }
  const trigger = ScrollTrigger.create({
    trigger: story,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: scroll,
    onRefresh: scroll,
  })
  const observer = new ResizeObserver(() => {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(dpr, Math.sqrt(1250000 / (w * h))))
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    cam.fov = 43 / Math.min(1, Math.max(0.72, cam.aspect))
    cam.updateProjectionMatrix()
    ScrollTrigger.refresh()
    scroll()
  })
  observer.observe(host)
  observer.observe(story)
  story.addEventListener('pointermove', pointer, { passive: true })
  canvas.addEventListener('webglcontextlost', onLoss)
  document.addEventListener('visibilitychange', request)
  return () => {
    trigger.kill()
    observer.disconnect()
    story.removeEventListener('pointermove', pointer)
    canvas.removeEventListener('webglcontextlost', onLoss)
    document.removeEventListener('visibilitychange', request)
    cancelAnimationFrame(frame)
    const resources = new Set()
    scene.traverse((o) => {
      if (o.isInstancedMesh) o.dispose()
      if (o.geometry) resources.add(o.geometry)
      if (o.material) resources.add(o.material)
    })
    resources.forEach((r) => r.dispose())
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }
}
