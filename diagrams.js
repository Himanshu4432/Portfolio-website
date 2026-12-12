// Project sketches share one coordinate system, inherit their ink from CSS,
// and tag logical sub-layers (stage-0/1/2) so walkthrough modals highlight each step live.
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const line = (d, style = '') => `<path d="${d}" class="${style}"/>`

function surface() {
  function point(x, y) {
    const wave = Math.sin(x * 5 + y * 3) * 0.4 + Math.cos(x * 2.8 - y * 3.5) * 0.55
    return [(97 + 81 * x - 30 * y).toFixed(1), (95 + 13 * x + 34 * y + 44 * wave).toFixed(1)].join(',')
  }
  const strand = (i, flip) =>
    'M' +
    Array.from({ length: 50 }, (_, j) => {
      const a = i / 13 - 1,
        b = j / 24.5 - 1
      return flip ? point(a, b) : point(b, a)
    }).join(' ')
  return repeat(27, (i) => {
    const cross = line(strand(i, true), `fine stage ${i < 9 ? 'stage-0' : i < 18 ? 'stage-1' : 'stage-2'}`)
    const main = line(
      strand(i, false),
      `${i % 4 ? '' : 'hot'} stage ${i % 4 === 0 ? 'stage-1' : i < 13 ? 'stage-0' : 'stage-2'}`.trim(),
    )
    return cross + main
  })
}

function bridge() {
  return repeat(
    3,
    (i) => `<g class="plate p${i} stage stage-${2 - i}" transform="translate(0 ${(2 - i) * 35})">
    ${line('M18 54v9l80 40 80-40v-9', 'solid')}
    ${line('M18 54 98 14l80 40-80 40Z', 'solid')}
    ${repeat(6, (j) => line(`M${34 + j * 7} 54 98 ${22 + 3.5 * j} ${162 - j * 7} 54 98 ${86 - j * 3.5}Z`, i === 1 ? 'hot' : 'fine'))}
    ${line('M18 54 98 94l80-40', i === 1 ? 'hot' : '')}
  </g>`,
  )
}

function storage() {
  return repeat(
    3,
    (i) => `<g class="plate p${i} stage stage-${2 - i}" transform="translate(0 ${(2 - i) * 41})">
    ${line('M39 43v24a58 22 0 0 0 116 0V43', 'solid')}
    ${repeat(4, (j) => line(`M39 ${48 + j * 5}a58 22 0 0 0 116 0`, j === 2 ? 'hot' : 'fine'))}
    <ellipse cx="97" cy="43" rx="58" ry="22" class="solid"/>
    ${repeat(7, (j) => `<ellipse cx="97" cy="43" rx="${6 + j * 7}" ry="${2.3 + j * 2.65}" class="fine"/>`)}
  </g>`,
  )
}

function cli() {
  return repeat(
    3,
    (i) => `<g class="plate p${i} stage stage-${i}" transform="translate(${23 + i * 13} ${66 + i * 11}) skewY(-21)">
    <rect width="116" height="92" rx="7" class="solid"/>
    ${line('M0 19h116M10 10h3m5 0h3m5 0h3')}
    ${i === 2 ? line('M22 39 39 55 22 71M51 71h31', 'hot command') : ''}
  </g>`,
  )
}

function activity() {
  return repeat(11, (i) => {
    const stage = i === 5 ? 'stage-2' : Math.abs(i - 5) <= 2 ? 'stage-1' : 'stage-0'
    return line(
      `M10 ${76 + i * 3} h37l11 -18 16 47 20 -92 18 114 16 -64 9 13h42`,
      `${i === 5 ? 'hot' : 'fine'} stage ${stage}`,
    )
  })
}

const sketches = {
  Inferloom: surface,
  'KVM-OP-TEE-Bridge': bridge,
  'kraken-fs': storage,
  'kubectl-ai': cli,
  FitQuest: activity,
}

export function diagram(project) {
  return `<svg aria-hidden="true" viewBox="0 0 194 194" class="diagram">${sketches[project.repo]()}</svg>`
}
