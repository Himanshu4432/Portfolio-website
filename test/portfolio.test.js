import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createCanvas } from '@napi-rs/canvas'
import { textures, processor } from '../chip-art.js'
import { schedule, analyze } from '../scheduler.js'
import { projects, repository, projectIndexBySlug } from '../projects.js'
import { diagram } from '../diagrams.js'
import { setupTerminal } from '../terminal.js'

test('changing the chunk size preserves work and changes when the first token is generated', () => {
  const expectedSwitches = { 1: 8, 2: 7, 4: 3, 8: 1 }
  for (const size of [1, 2, 4, 8]) {
    const queue = schedule(size)
    const stats = analyze(queue)
    assert.equal(queue.filter((item) => item === 'prompt').length, 8)
    assert.equal(queue.filter((item) => item === 'chat').length, 4)
    assert.equal(queue.indexOf('chat') + 1, size + 1)
    assert.equal(stats.firstChat, size + 1)
    assert.equal(stats.switches, expectedSwitches[size])
  }
  assert.throws(() => schedule(0), RangeError)
})

test('all nine walkthroughs have a repository, a stage-synced illustration, and three steps', () => {
  const repos = [
    'Inferloom',
    'GPUTrace',
    'NeuralCache',
    'WarpForge',
    'FluxSched',
    'KVM-OP-TEE-Bridge',
    'kraken-fs',
    'kubectl-ai',
    'FitQuest',
  ]
  assert.deepEqual(
    projects.map(repository),
    repos.map((repo) => 'https://github.com/Himanshu4432/' + repo),
  )
  for (const project of projects) {
    assert.equal(project.steps.length, 3)
    const svg = diagram(project)
    assert.match(svg, /<path/)
    assert.match(svg, /stage-0/)
    assert.match(svg, /stage-1/)
    assert.match(svg, /stage-2/)
    assert.doesNotMatch(svg, /NaN|undefined/)
  }
  assert.equal(projectIndexBySlug('#project/inferloom'), 0)
  assert.equal(projectIndexBySlug('#project/gputrace'), 1)
  assert.equal(projectIndexBySlug('#project/neuralcache'), 2)
  assert.equal(projectIndexBySlug('#project/warpforge'), 3)
  assert.equal(projectIndexBySlug('#project/fluxsched'), 4)
  assert.equal(projectIndexBySlug('#kvm-op-tee-bridge'), 5)
  assert.equal(projectIndexBySlug('#project/unknown'), -1)
})

test('processor artwork responds to rotation and assembly without clipping', () => {
  const surfaces = textures(createCanvas)
  const ctx = createCanvas(760, 650).getContext('2d')
  function bounds(angle, pitch, spread) {
    processor(ctx, surfaces, angle, pitch, spread)
    const { data } = ctx.getImageData(0, 0, 760, 650)
    let top = 650,
      bottom = 0,
      left = 760,
      right = 0
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 220) continue
      const y = Math.floor(i / 3040),
        x = Math.floor(i / 4) % 760
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
      left = Math.min(left, x)
      right = Math.max(right, x)
    }
    assert.ok(top > 0 && bottom < 618 && left > 76 && right < 684)
    return { height: bottom - top, width: right - left }
  }
  const exploded = bounds(0.63, 0.448, 1)
  const assembled = bounds(0.63, 0.448, 0)
  assert.ok(exploded.height > assembled.height + 150)
  assert.ok(bounds(0, 0.448, 1).width < exploded.width)
  bounds(Math.PI / 4, 0.552, 1)
  bounds(-Math.PI * 0.75, 0.22, 0)
})

test('portfolio commands use local actions, history, and safe text output', (t) => {
  const nodes = {}
  const element = () => ({
    children: [],
    value: '',
    focus() {},
    showModal() {
      this.open = true
    },
    close() {
      this.open = false
    },
    append(row) {
      this.children.push(row)
    },
    replaceChildren() {
      this.children = []
    },
  })
  const get = (selector) => (nodes[selector] ??= element())
  globalThis.document = { querySelector: get, createElement: element, addEventListener() {} }
  globalThis.location = {}
  t.after(() => {
    delete globalThis.document
    delete globalThis.location
  })
  const opened = []
  let toggles = 0
  setupTerminal(
    (index) => opened.push(index),
    () => toggles++,
  )
  const command = get('#command')
  const run = (value) => {
    command.value = value
    get('#prompt').onsubmit({ preventDefault() {} })
  }
  get('#launch').onclick()
  run('projects')
  assert.equal(get('#suggestions').children.length, 9)
  get('#suggestions').children[1].onclick()
  assert.equal(get('#console').open, false)
  get('#launch').onclick()
  run('open 9')
  assert.deepEqual(opened, [1, 8])
  get('#launch').onclick()
  command.onkeydown({ key: 'ArrowUp', preventDefault() {} })
  assert.equal(command.value, 'open 9')
  command.value = 'who'
  command.onkeydown({ key: 'Tab', preventDefault() {} })
  assert.equal(command.value, 'whoami')
  run('<em>invalid</em>')
  const log = get('#history')
  assert.equal(log.children.at(-2).textContent, 'hks:~$ <em>invalid</em>')
  assert.match(log.children.at(-1).textContent, /Unknown command/)
  run('clear')
  assert.equal(log.children.length, 0)
  run('sysinfo')
  assert.match(log.children.at(-1).textContent, /IBM India Software Labs/)
  assert.doesNotMatch(log.children.at(-1).textContent, /75%|200k/)
  run('exp')
  assert.match(log.children.at(-1).textContent, /Systems Performance & Endpoint Core/)
  assert.doesNotMatch(log.children.at(-1).textContent, /75%|200,000|40%|22%|2021/)
  run('contact')
  assert.match(log.children.at(-1).textContent, /iamhimanshu2002@gmail\.com/)
  run('chip')
  assert.equal(toggles, 1)
  assert.equal(location.hash, 'overview')
})

test('SEO metadata, LinkedIn OpenGraph tags, structured data, and static crawler assets are valid', () => {
  const html = fs.readFileSync('index.html', 'utf8')
  assert.match(html, /<link rel="canonical" href="https:\/\/himanshu-suman\.pages\.dev\/" \/>/)
  assert.match(html, /<meta name="author" content="Himanshu Kumar Suman" \/>/)
  assert.match(html, /<meta property="og:image" content="https:\/\/himanshu-suman\.pages\.dev\/og-card\.jpg" \/>/)
  assert.match(html, /<meta property="og:image:width" content="1200" \/>/)
  assert.match(html, /<meta property="og:image:height" content="630" \/>/)
  assert.match(html, /<meta name="twitter:card" content="summary_large_image" \/>/)

  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  assert.ok(ldMatch, 'JSON-LD script should exist')
  const ld = JSON.parse(ldMatch[1])
  assert.equal(ld['@context'], 'https://schema.org')
  assert.equal(ld['@graph'].length, 3)
  assert.equal(ld['@graph'][0].jobTitle, 'System Software Engineer')
  assert.equal(ld['@graph'][2].itemListElement.length, 9)
  assert.doesNotMatch(ldMatch[1], /75%|200k|200,000|40%|22%|2021/)

  for (const asset of ['public/og-card.jpg', 'public/apple-touch-icon.png', 'public/robots.txt', 'public/sitemap.xml', 'public/_headers']) {
    assert.ok(fs.existsSync(asset), `${asset} should exist`)
  }
})
