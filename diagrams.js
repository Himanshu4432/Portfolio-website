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

function trace() {
  const lanes = `<g class="plate p2 stage stage-0">
    ${line('M16 38h162M16 66h162', 'fine')}
    <rect x="24" y="28" width="38" height="14" rx="3" class="solid"/>
    <rect x="74" y="28" width="28" height="14" rx="3" class="solid"/>
    <rect x="132" y="28" width="40" height="14" rx="3" class="solid"/>
    <rect x="28" y="56" width="46" height="14" rx="3" class="solid"/>
    <rect x="118" y="56" width="52" height="14" rx="3" class="solid"/>
  </g>`
  const correlate = `<g class="plate p1 stage stage-1">
    ${line('M48 42 C58 58 64 78 72 96', 'hot')}
    ${line('M88 42 C96 64 114 74 128 96', 'hot')}
    ${line('M76 96h40', 'hot')}
    ${line('M76 89v14M116 89v14', 'hot')}
    <rect x="20" y="90" width="52" height="14" rx="3" class="solid"/>
    <rect x="120" y="90" width="54" height="14" rx="3" class="solid"/>
  </g>`
  const hist = `<g class="plate p0 stage stage-2">
    ${line('M18 164h158', 'fine')}
    ${repeat(9, (i) => {
      const heights = [14, 24, 38, 52, 42, 28, 19, 32, 16]
      const h = heights[i]
      return `<rect x="${24 + i * 17}" y="${164 - h}" width="11" height="${h}" rx="2" class="${i === 3 || i === 7 ? 'solid hot' : 'solid'}"/>`
    })}
  </g>`
  return lanes + correlate + hist
}

function tieredCache() {
  // 3-tier KV cache hierarchy: VRAM (top narrow), Pinned RAM (mid), NVMe io_uring (wide base)
  const vram = `<g class="plate p2 stage stage-0">
    <rect x="46" y="24" width="102" height="30" rx="6" class="solid hot"/>
    ${repeat(4, (i) => `<rect x="${54 + i * 23}" y="31" width="17" height="16" rx="2" class="${i < 2 ? 'solid hot' : 'fine'}"/>`)}
  </g>`
  const ram = `<g class="plate p1 stage stage-1">
    ${line('M78 54v26M116 80V54', 'hot')}
    ${line('M74 74l4 6 4-6M112 60l4-6 4 6', 'hot')}
    <rect x="30" y="80" width="134" height="32" rx="6" class="solid"/>
    ${repeat(6, (i) => `<rect x="${38 + i * 20}" y="88" width="14" height="16" rx="2" class="${i % 2 === 0 ? 'solid hot' : 'fine'}"/>`)}
  </g>`
  const nvme = `<g class="plate p0 stage stage-2">
    ${line('M66 112v26M128 138v-26', 'fine')}
    <rect x="16" y="138" width="162" height="34" rx="6" class="solid"/>
    ${repeat(8, (i) => `<rect x="${24 + i * 19}" y="147" width="13" height="16" rx="2" class="fine"/>`)}
    ${line('M166 155 C184 120 184 68 152 39', 'hot')}
  </g>`
  return vram + ram + nvme
}

function warpGrid() {
  // Shared-memory 4x4 CUDA thread-block tile + warp-shuffle reduction butterfly + fused output lane
  const tile = `<g class="plate p2 stage stage-0">
    ${repeat(4, (r) =>
      repeat(4, (c) => {
        const isDiag = r === c || r + c === 3
        return `<rect x="${18 + c * 22}" y="${34 + r * 22}" width="18" height="18" rx="3" class="${isDiag ? 'solid hot' : 'solid'}"/>`
      }),
    )}
    ${line('M14 30h94v94H14Z', 'fine')}
  </g>`
  const reduce = `<g class="plate p1 stage stage-1">
    ${line('M108 43 C124 43 124 65 138 65', 'hot')}
    ${line('M108 65h30', 'hot')}
    ${line('M108 87 C124 87 124 109 138 109', 'fine')}
    ${line('M108 109h30', 'fine')}
    ${line('M138 65 C148 65 148 87 154 87', 'hot')}
    ${line('M138 109 C148 109 148 87 154 87', 'hot')}
  </g>`
  const fuse = `<g class="plate p0 stage stage-2">
    <rect x="154" y="34" width="24" height="90" rx="6" class="solid hot"/>
    ${repeat(4, (i) => line(`M160 ${48 + i * 20}h12`, 'hot'))}
    ${line('M22 152h150', 'fine')}
    ${line('M22 162h96', 'hot')}
  </g>`
  return tile + reduce + fuse
}

function scheduler() {
  const classify = `<g class="plate p2 stage stage-0">
    ${line('M16 64h26l20-20h18', 'hot')}
    ${line('M16 98h26l20 26h18', 'fine')}
    <rect x="16" y="56" width="16" height="16" rx="3" class="solid hot"/>
    <rect x="16" y="90" width="16" height="16" rx="3" class="solid"/>
    <rect x="16" y="114" width="16" height="16" rx="3" class="solid"/>
  </g>`
  const dispatch = `<g class="plate p1 stage stage-1">
    <rect x="78" y="32" width="44" height="24" rx="5" class="solid hot"/>
    ${line('M86 44h28', 'hot')}
    <rect x="78" y="112" width="44" height="24" rx="5" class="solid"/>
    ${line('M86 124h28', 'fine')}
    ${line('M122 44h18l10 16M122 124h18l10-18', 'fine')}
    ${line('M100 56v56', 'fine')}
  </g>`
  const cores = `<g class="plate p0 stage stage-2">
    <rect x="148" y="42" width="28" height="28" rx="5" class="solid hot"/>
    <rect x="148" y="80" width="28" height="28" rx="5" class="solid hot"/>
    <rect x="148" y="118" width="28" height="28" rx="5" class="solid"/>
    ${line('M155 56h14M162 49v14M155 94h14M162 87v14', 'hot')}
    ${line('M162 146 C140 172 104 172 98 138', 'fine')}
  </g>`
  return classify + dispatch + cores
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
  GPUTrace: trace,
  NeuralCache: tieredCache,
  WarpForge: warpGrid,
  FluxSched: scheduler,
  'KVM-OP-TEE-Bridge': bridge,
  'kraken-fs': storage,
  'kubectl-ai': cli,
  FitQuest: activity,
}

export function diagram(project) {
  return `<svg aria-hidden="true" viewBox="0 0 194 194" class="diagram">${sketches[project.repo]()}</svg>`
}
