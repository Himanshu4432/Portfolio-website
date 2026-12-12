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

export function setupLab() {
  const sizes = document.querySelectorAll('.sizes button')
  const timeline = document.querySelector('#timeline')
  const result = document.querySelector('#result')
  const replay = document.querySelector('#replay')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function draw(size, animate) {
    const queue = schedule(size)
    const first = queue.indexOf('chat') + 1
    timeline.innerHTML = ['prompt', 'chat']
      .map(
        (lane) => `
      <div>${lane === 'chat' ? 'Active chat' : 'New prompt'}</div>
      <div class="lane ${lane}">${queue
        .map((item, i) => `<span class="${item === lane ? 'busy' : ''}" style="--step:${i}"></span>`)
        .join('')}
      </div>`,
      )
      .join('')
    timeline.classList.toggle('running', animate)
    result.innerHTML = `Next chat token at <strong>step ${first}</strong> of ${queue.length}.`
    sizes.forEach((btn) => btn.setAttribute('aria-pressed', Number(btn.textContent) === size))
  }
  sizes.forEach((btn) => (btn.onclick = () => draw(Number(btn.textContent), true)))
  replay.onclick = () => draw(Number(document.querySelector('.sizes [aria-pressed=true]').textContent), true)
  replay.hidden = reduced.matches
  reduced.onchange = () => {
    replay.hidden = reduced.matches
  }
  draw(2, false)
}
