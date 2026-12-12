import { processor, textures } from './chip-art.js'

const canvas = document.querySelector('#processor')
const ctx = canvas.getContext('2d')
const assembly = document.querySelector('#assemble')
const reset = document.querySelector('#reset-view')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const surfaces = textures((width, height) =>
  Object.assign(document.createElement('canvas'), { width, height }),
)
const initial = { angle: 0.63, pitch: 0.448, spread: 1 }
const target = { ...initial }
const current = { ...initial, spread: reduced.matches ? 1 : 0 }
const clampPitch = (n) => Math.max(0.22, Math.min(0.552, n))
let drag, frame, last

function render(now) {
  const dt = Math.min(60, now - (last || now - 16))
  last = now
  let moving = false
  for (const key in target) {
    const delta = target[key] - current[key]
    if (reduced.matches || Math.abs(delta) < 0.001) {
      current[key] = target[key]
    } else {
      current[key] += delta * (1 - Math.exp(-dt / (drag ? 28 : key === 'spread' ? 150 : 98)))
      moving = true
    }
  }
  processor(ctx, surfaces, current.angle, current.pitch, current.spread)
  frame = moving ? requestAnimationFrame(render) : null
}

function change(values) {
  Object.assign(target, values)
  if (!frame) frame = requestAnimationFrame(render)
  assembly.querySelector('span').textContent = target.spread ? 'Assemble' : 'Explode'
  reset.disabled = Object.keys(initial).every((key) => target[key] === initial[key])
}

new ResizeObserver(() => {
  const scale = (Math.min(2, devicePixelRatio) * canvas.clientWidth) / 760
  canvas.width = Math.round(760 * scale)
  canvas.height = Math.round(650 * scale)
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  change({})
}).observe(canvas)

export function toggleChip() {
  change({ spread: 1 - target.spread })
}

assembly.onclick = toggleChip
reset.onclick = () => change(initial)

canvas.onpointerdown = (event) => {
  if (!event.isPrimary || event.button !== 0) return
  canvas.setPointerCapture(event.pointerId)
  drag = { x: event.clientX, y: event.clientY, ...target }
}
canvas.onpointermove = (event) => {
  if (!drag || !event.isPrimary) return
  const dx = (event.clientX - drag.x) / canvas.clientWidth
  const dy = (event.clientY - drag.y) / canvas.clientHeight
  change({ angle: drag.angle + dx * 4, pitch: clampPitch(drag.pitch + dy * 0.7) })
}
canvas.onlostpointercapture = () => {
  drag = null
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

// Mirrored PCB traces behind the package. Short pulses travel on hover.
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
    ${i % 3 === 0 ? `<path class="signal" d="${d}" style="animation-delay:${(i % 5) * 0.13}s"/>` : ''}`
  })
  .join('')
document.querySelector('.circuit').innerHTML =
  `<svg viewBox="0 0 1000 650"><g id="traces">${group}</g><use href="#traces" transform="translate(1000 0) scale(-1 1)"/></svg>`
