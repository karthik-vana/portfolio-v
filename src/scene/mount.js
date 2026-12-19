import { PerspectiveCamera, BufferAttribute, BufferGeometry, Vector2 } from 'three'
import { vertexShader, fragmentShader, seeds } from './field.js'

// One static Three.js buffer with two WebGL2 draws. No mesh materials,
// lighting engine, texture uploads or post-processing passes are needed.
function pipeline(gl, geometry, camera) {
  const program = gl.createProgram()
  const buffer = gl.createBuffer()
  function release() {
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
    geometry.dispose()
  }
  try {
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertexShader],
      [gl.FRAGMENT_SHADER, fragmentShader],
    ]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, '#version 300 es\n' + source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('Shader unavailable')
    gl.useProgram(program)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
    const seed = geometry.getAttribute('seed')
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, seed.array, gl.STATIC_DRAW)
    const slot = gl.getAttribLocation(program, 'seed')
    gl.enableVertexAttribArray(slot)
    gl.vertexAttribPointer(slot, seed.itemSize, gl.FLOAT, false, 0, 0)
    const uniforms = Object.fromEntries(
      [
        'uTime',
        'uStep',
        'uScale',
        'uAspect',
        'uMobile',
        'uPointer',
        'uGain',
        'projectionMatrix',
        'modelViewMatrix',
        'lines',
      ].map((key) => [key, gl.getUniformLocation(program, key)]),
    )
    camera.updateMatrixWorld()
    gl.uniformMatrix4fv(uniforms.modelViewMatrix, false, camera.matrixWorldInverse.elements)
    return {
      resize(w, h, scale, gain, mobile) {
        gl.viewport(0, 0, w, h)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        gl.uniformMatrix4fv(uniforms.projectionMatrix, false, camera.projectionMatrix.elements)
        gl.uniform1f(uniforms.uAspect, w / h)
        gl.uniform1f(uniforms.uScale, scale)
        gl.uniform1f(uniforms.uGain, gain)
        gl.uniform1f(uniforms.uMobile, mobile ? 1 : 0)
      },
      render(time, step, pointer) {
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.uniform1f(uniforms.uTime, time)
        gl.uniform1f(uniforms.uStep, step)
        gl.uniform2f(uniforms.uPointer, pointer.x, pointer.y)
        gl.uniform1i(uniforms.lines, 0)
        gl.drawArrays(gl.POINTS, 0, seed.count)
        if (step < 0.92) {
          gl.uniform1i(uniforms.lines, 1)
          gl.drawArraysInstanced(gl.LINE_STRIP, 0, 512, 82)
        }
      },
      release,
    }
  } catch (e) {
    release()
    throw e
  }
}

export function mount(canvas, gl) {
  const camera = new PerspectiveCamera(36.87, 1, 0.1, 10)
  camera.position.z = 3
  const small = innerWidth < 760 || navigator.hardwareConcurrency <= 4
  const grid = small ? [480, 96] : [920, 160]
  const geometry = new BufferGeometry()
  geometry.setAttribute('seed', new BufferAttribute(seeds(...grid), 4))
  const renderer = pipeline(gl, geometry, camera)
  canvas.dataset.engine = 'three'
  let dpr = Math.min(devicePixelRatio, small ? 1.35 : 1.65)
  let last = 0,
    frame = 0,
    slow = 0,
    time = 0,
    visible = true,
    dirty = true,
    disposed = false
  const target = new Vector2(),
    pointer = new Vector2()
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(dpr, Math.sqrt(2550000 / (w * h)))
    canvas.width = Math.floor(w * ratio)
    canvas.height = Math.floor(h * ratio)
    const scale = ratio * Math.min(1.5, Math.max(0.77, w / 1440)) * (small ? 1.26 : 1)
    renderer.resize(
      canvas.width,
      canvas.height,
      scale,
      small ? 1.35 : 1.7,
      w < 760 && (w < 540 || h > 520),
    )
    invalidate()
  }
  function draw(now) {
    frame = 0
    if (!visible || document.hidden || disposed) return
    const delta = last ? now - last : 0
    const active = canvas.dataset.paused !== 'true' && !document.querySelector('dialog[open]')
    if (active || dirty) {
      if (active) {
        time += Math.min(delta, 50) / 1000
        pointer.lerp(target, 0.065)
      }
      renderer.render(time, Number(canvas.dataset.step) || 0, pointer)
      if (!canvas.dataset.ready) canvas.dataset.ready = 'true'
      dirty = false
      slow = delta > 27 && delta < 200 ? slow + 1 : Math.max(0, slow - 1)
      if (active && slow > 12 && dpr > 0.85) {
        dpr = Math.max(0.83, dpr * 0.75)
        slow = 0
        resize()
      }
      last = now
    }
    if (active) request()
  }
  function request() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw)
  }
  function invalidate() {
    dirty = true
    request()
  }
  function move(e) {
    if (e.pointerType === 'mouse')
      target.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight)
  }
  const visibility = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    last = 0
    invalidate()
  })
  visibility.observe(canvas)
  const size = new ResizeObserver(resize)
  size.observe(canvas)
  const changes = new MutationObserver(invalidate)
  changes.observe(canvas, { attributes: true, attributeFilter: ['data-step', 'data-paused'] })
  changes.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })
  window.addEventListener('pointermove', move)
  document.addEventListener('visibilitychange', invalidate)
  resize()
  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    changes.disconnect()
    size.disconnect()
    visibility.disconnect()
    window.removeEventListener('pointermove', move)
    document.removeEventListener('visibilitychange', invalidate)
    renderer.release()
  }
}
