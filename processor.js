import { processor, textures } from './chip-art.js'

const figure = document.querySelector('figure')
const hero = document.querySelector('.hero')
const canvas = document.querySelector('#processor')
const ctx = canvas.getContext('2d')
const assembly = document.querySelector('#assemble')
const reset = document.querySelector('#reset-view')
const readout = document.querySelector('#chip-readout')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

const surfaces = textures((width, height) =>
  Object.assign(document.createElement('canvas'), { width, height }),
)

const initial = { angle: 0.63, pitch: 0.448, spread: 1 }
const target = { ...initial }
const current = { ...initial, spread: reduced.matches ? 1 : 0 }
const parallax = { angle: 0, pitch: 0, targetAngle: 0, targetPitch: 0 }
const clampPitch = (n) => Math.max(0.22, Math.min(0.552, n))

const IDLE_WINDOW_MS = 10000
const IDLE_FRAME_MS = 34 // ~30fps during passive idle float; full refresh while interacting

let drag = null
let frame = null
let last = 0
let lastDraw = 0
let phase = 0
let visible = true
let idleUntil = performance.now() + IDLE_WINDOW_MS

function updateReadout() {
  if (!readout) return
  const atRest =
    !drag && Math.abs(target.angle - initial.angle) < 0.01 && Math.abs(target.pitch - initial.pitch) < 0.005
  if (atRest) {
    readout.textContent = 'Drag to rotate'
    return
  }
  const degYaw = Math.round(((((current.angle * 180) / Math.PI) % 360) + 360) % 360)
  const degPitch = Math.round(current.pitch * 90)
  readout.textContent = `θ ${String(degYaw).padStart(3, '0')}° · φ ${String(degPitch).padStart(2, '0')}°`
}

function scheduleFrame() {
  if (!frame && (visible || drag)) {
    last = 0
    frame = requestAnimationFrame(render)
  }
}

function wake(ms = IDLE_WINDOW_MS) {
  idleUntil = performance.now() + ms
  scheduleFrame()
}

function render(now) {
  frame = null
  const dt = Math.min(60, now - (last || now - 16))
  last = now

  let moving = false
  for (const key in target) {
    const delta = target[key] - current[key]
    if (reduced.matches || Math.abs(delta) < 0.0008) {
      current[key] = target[key]
    } else {
      current[key] += delta * (1 - Math.exp(-dt / (drag ? 26 : key === 'spread' ? 145 : 95)))
      moving = true
    }
  }

  const pTargetA = drag || reduced.matches ? 0 : parallax.targetAngle
  const pTargetP = drag || reduced.matches ? 0 : parallax.targetPitch
  const pDeltaA = pTargetA - parallax.angle
  const pDeltaP = pTargetP - parallax.pitch
  const parallaxMoving = Math.abs(pDeltaA) > 0.0004 || Math.abs(pDeltaP) > 0.0004
  parallax.angle += pDeltaA * (1 - Math.exp(-dt / 140))
  parallax.pitch += pDeltaP * (1 - Math.exp(-dt / 140))

  const interactive = moving || Boolean(drag) || parallaxMoving
  const idleActive = !reduced.matches && visible && !document.hidden && now < idleUntil

  // Pace passive idle levitation to ~30fps to preserve battery; run full speed while interacting
  if (!interactive && idleActive && now - lastDraw < IDLE_FRAME_MS) {
    frame = requestAnimationFrame(render)
    return
  }

  if (idleActive) {
    phase += (now - (lastDraw || now - 16)) * 0.0016
  }

  lastDraw = now
  const drawAngle = current.angle + parallax.angle
  const drawPitch = clampPitch(current.pitch + parallax.pitch)
  const drawPhase = reduced.matches ? 0 : phase

  processor(ctx, surfaces, drawAngle, drawPitch, current.spread, drawPhase)
  figure?.style.setProperty('--spread', current.spread.toFixed(3))
  updateReadout()

  if (interactive || idleActive) {
    frame = requestAnimationFrame(render)
  }
}

function change(values) {
  Object.assign(target, values)
  assembly.querySelector('span').textContent = target.spread ? 'Assemble' : 'Explode'
  reset.disabled = Object.keys(initial).every((key) => target[key] === initial[key])
  wake()
}

new ResizeObserver(() => {
  const scale = (Math.min(2, devicePixelRatio) * canvas.clientWidth) / 760
  canvas.width = Math.round(760 * scale)
  canvas.height = Math.round(650 * scale)
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  change({})
}).observe(canvas)

if ('IntersectionObserver' in window && figure) {
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake(6000)
    },
    { threshold: 0.02 },
  ).observe(figure)
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && visible) wake(6000)
})

if (hero) {
  hero.addEventListener('pointermove', (event) => {
    if (reduced.matches || event.pointerType !== 'mouse' || drag) return
    const rect = hero.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / rect.width - 0.5
    const ny = (event.clientY - rect.top) / rect.height - 0.5
    parallax.targetAngle = nx * 0.11
    parallax.targetPitch = ny * 0.036
    wake(6000)
  })
  hero.addEventListener('pointerleave', () => {
    parallax.targetAngle = 0
    parallax.targetPitch = 0
    wake(3000)
  })
}

export function toggleChip() {
  change({ spread: 1 - target.spread })
}

assembly.onclick = toggleChip
reset.onclick = () => change(initial)

canvas.onpointerdown = (event) => {
  if (!event.isPrimary || event.button !== 0) return
  canvas.setPointerCapture(event.pointerId)
  drag = { x: event.clientX, y: event.clientY, ...target }
  wake()
}

canvas.onpointermove = (event) => {
  if (!drag || !event.isPrimary) return
  const dx = (event.clientX - drag.x) / canvas.clientWidth
  const dy = (event.clientY - drag.y) / canvas.clientHeight
  change({ angle: drag.angle + dx * 4, pitch: clampPitch(drag.pitch + dy * 0.7) })
}

canvas.onlostpointercapture = () => {
  drag = null
  updateReadout()
  wake(6000)
}

canvas.onkeydown = (event) => {
  const keys = {
    ArrowLeft: () => change({ angle: target.angle - Math.PI / 12 }),
    ArrowRight: () => change({ angle: target.angle + Math.PI / 12 }),
    ArrowUp: () => change({ pitch: clampPitch(target.pitch - 0.04) }),
    ArrowDown: () => change({ pitch: clampPitch(target.pitch + 0.04) }),
    Enter: toggleChip,
    ' ': toggleChip,
    Home: () => change(initial),
  }
  if (Object.hasOwn(keys, event.key)) {
    event.preventDefault()
    keys[event.key]()
  }
}

// Mirrored PCB traces behind the package. Ambient pulses travel slowly and accelerate on interaction.
const traces = [
  'M65 300h113l70 -70h95',
  'M10 310h173l70 -70h87',
  'M0 320h188l70 -70h83',
  'M100 333h190l45 45h95',
  'M0 344h286l45 45h66',
  'M86 385l30 -30h165l45 45h90',
  'M58 428h124l46 -46h56l68 68',
  'M0 441h185l47 -47h49l66 66',
  'M134 480h75l54 -54h18l44 44',
  'M180 540h55l55 -55h120',
  'M30 200h70l67 67h28l78 -78h118',
  'M120 174l75 75 72 -72h75',
  'M197 93v34l45 45 74 -74h100',
  'M151 138l43 43v25',
  'M0 242h111l41 41h32',
  'M0 504h115l46 -46h40',
  'M214 566l37 -37h97',
  'M290 600l62 -62h68',
]

const group = traces
  .map((d, i) => {
    const [x, y] = d.slice(1).split(/[hlv]/)[0].split(' ')
    return `<path d="${d}"/><circle cx="${x}" cy="${y}" r="${i % 3 ? 2.2 : 3.4}"/>
    ${i % 3 === 0 ? `<path class="signal" d="${d}" style="animation-delay:${(i % 6) * 0.48}s"/>` : ''}`
  })
  .join('')

document.querySelector('.circuit').innerHTML =
  `<svg viewBox="0 0 1000 650"><g id="traces">${group}</g><use href="#traces" transform="translate(1000 0) scale(-1 1)"/></svg>`
