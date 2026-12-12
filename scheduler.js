// A small, serial example. Units are work items, not elapsed time.
export function schedule(chunkSize) {
  if (![1, 2, 4, 8].includes(chunkSize)) throw new RangeError('Invalid chunk size')
  let blocks = 8,
    tokens = 4
  const queue = []
  while (blocks || tokens) {
    const count = Math.min(blocks, chunkSize)
    for (let i = 0; i < count; i++) queue.push('prompt')
    blocks -= count
    if (tokens) {
      queue.push('chat')
      tokens--
    }
  }
  return queue
}

export function analyze(queue) {
  let switches = 0
  for (let i = 1; i < queue.length; i++) {
    if (queue[i] !== queue[i - 1]) switches++
  }
  return {
    firstChat: queue.indexOf('chat') + 1,
    switches,
    total: queue.length,
  }
}

export function setupLab() {
  const sizes = document.querySelectorAll('.sizes button')
  const timeline = document.querySelector('#timeline')
  const metrics = document.querySelector('#lab-metrics')
  const inspect = document.querySelector('#slot-inspect')
  const result = document.querySelector('#result')
  const replay = document.querySelector('#replay')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const defaultHint = 'Hover any slot to inspect scheduling decision'

  function draw(size, animate) {
    const queue = schedule(size)
    const stats = analyze(queue)

    let promptSeen = 0
    let chatSeen = 0
    const stepLabels = queue.map((item, i) => {
      if (item === 'prompt') {
        promptSeen++
        return `STEP ${String(i + 1).padStart(2, '0')} // NEW PROMPT · Prefill block #${promptSeen} of 8`
      }
      chatSeen++
      return `STEP ${String(i + 1).padStart(2, '0')} // ACTIVE CHAT · Decode token #${chatSeen} of 4`
    })

    const ruler = queue
      .map((_, i) => `<span data-col="${i}">${String(i + 1).padStart(2, '0')}</span>`)
      .join('')

    const lanes = ['prompt', 'chat']
      .map(
        (lane) => `
      <div class="lane-label">
        <span>
          <i class="swatch swatch-${lane}" aria-hidden="true"></i>
          ${lane === 'chat' ? 'Active chat (decode)' : 'New prompt (prefill)'}
        </span>
        <span>${lane === 'chat' ? '4 tokens' : '8 blocks'}</span>
      </div>
      <div class="lane ${lane}">${queue
        .map(
          (item, i) =>
            `<span data-col="${i}" class="${item === lane ? 'busy' : ''}" style="--step:${i}"></span>`,
        )
        .join('')}
      </div>`,
      )
      .join('')

    timeline.innerHTML = `<div class="playhead" aria-hidden="true"></div><div class="ruler" aria-hidden="true">${ruler}</div>${lanes}`
    timeline.classList.remove('running')
    if (animate && !reduced.matches) {
      // Force reflow so the playhead and slot sweep restart cleanly on every click
      void timeline.offsetWidth
      timeline.classList.add('running')
    }

    if (metrics) {
      metrics.innerHTML = `
        <div class="metric-box">
          <span>First chat token</span>
          <strong><em>Step ${stats.firstChat}</em> / ${stats.total}</strong>
        </div>
        <div class="metric-box">
          <span>Context switches</span>
          <strong><em>${stats.switches}</em> ${stats.switches === 1 ? 'switch' : 'switches'}</strong>
        </div>`
    }

    result.innerHTML = `Next chat token at <strong>step ${stats.firstChat}</strong> of ${stats.total} (${stats.switches} ${stats.switches === 1 ? 'context switch' : 'context switches'}).`
    sizes.forEach((btn) => btn.setAttribute('aria-pressed', Number(btn.textContent) === size))

    if (inspect) {
      inspect.textContent = defaultHint
      inspect.classList.remove('active')
    }

    const cells = timeline.querySelectorAll('.lane span')
    const ticks = timeline.querySelectorAll('.ruler span')

    function highlightCol(col) {
      cells.forEach((el) => el.classList.toggle('is-col-hover', Number(el.dataset.col) === col))
      ticks.forEach((el) => el.classList.toggle('is-active', Number(el.dataset.col) === col))
      if (inspect) {
        if (col === -1) {
          inspect.textContent = defaultHint
          inspect.classList.remove('active')
        } else {
          inspect.textContent = stepLabels[col]
          inspect.classList.add('active')
        }
      }
    }

    cells.forEach((cell) => {
      cell.onpointerenter = () => highlightCol(Number(cell.dataset.col))
    })
    timeline.onpointerleave = () => highlightCol(-1)
  }

  sizes.forEach((btn) => (btn.onclick = () => draw(Number(btn.textContent), true)))
  replay.onclick = () =>
    draw(Number(document.querySelector('.sizes [aria-pressed="true"]').textContent), true)
  replay.hidden = reduced.matches
  reduced.onchange = () => {
    replay.hidden = reduced.matches
  }
  draw(2, false)
}
