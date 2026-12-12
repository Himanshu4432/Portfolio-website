import '@fontsource-variable/space-grotesk'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './style.css'
import { projects, number, repository, projectIndexBySlug } from './projects.js'
import { diagram } from './diagrams.js'
import { setupTerminal } from './terminal.js'
import { setupLab } from './scheduler.js'
import { toggleChip } from './processor.js'

const cards = document.querySelector('#cards')
const details = document.querySelector('#details')
const walkthrough = document.querySelector('#walkthrough')
const modalTags = document.querySelector('#modal-tags')
const prevProject = document.querySelector('#prev')
const nextProject = document.querySelector('#next')
const copyProjectLinkBtn = document.querySelector('#copy-project-link')
const countBadge = document.querySelector('#project-count')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const arrow = '<svg aria-hidden="true"><use href="#right"/></svg>'

let selected = 0
let activeStep = 0
let stepCount = 0
let showCurrentStep = null
let pushedModalState = false

// OS-aware command shortcut badge (⌘K on macOS/iOS, Ctrl K on Windows/Linux)
const isApple =
  /Mac|iPhone|iPad|iPod/i.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent)
const cmdKbd = document.querySelector('#cmd-kbd')
const headerTerminalBtn = document.querySelector('#header-terminal')
if (cmdKbd) cmdKbd.textContent = isApple ? '⌘K' : 'Ctrl K'
if (headerTerminalBtn) {
  headerTerminalBtn.title = isApple ? 'Open terminal (/ or ⌘K)' : 'Open terminal (/ or Ctrl+K)'
}

// Clear any <noscript> fallback before hydrating interactive cards
cards.replaceChildren()

const cardNodes = projects.map((project, i) => {
  const card = document.createElement('article')
  card.dataset.domain = project.domain
  const badge = project.metric
    ? `<div class="project-metric">${project.metric}</div>`
    : project.spec
      ? `<div class="project-metric is-spec">${project.spec}</div>`
      : ''
  card.innerHTML = `
    ${diagram(project)}
    <div class="category">${number(i)} <span>/</span> ${project.field}</div>
    <h3><button aria-haspopup="dialog">${project.title}</button></h3>
    <p>${project.summary}</p>
    ${badge}
    <div class="tags">${project.tags.map((tag) => '<span>' + tag + '</span>').join('')}</div>
    <span class="arrow">${arrow}</span>`
  card.querySelector('button').onclick = () => openProject(i)
  cards.append(card)
  return card
})

function applyGridLayout() {
  const visible = cardNodes.filter((card) => !card.hidden)
  cardNodes.forEach((card) => card.classList.remove('featured', 'wide'))
  if (visible.length === 1) {
    visible[0].classList.add('wide')
  } else if (visible.length === 2 || visible.length === 5 || visible.length === 8) {
    visible.slice(0, 2).forEach((card) => card.classList.add('featured'))
  } else if (visible.length === 4 || visible.length === 7) {
    visible.slice(0, 4).forEach((card) => card.classList.add('featured'))
  } else if (visible.length >= 9) {
    visible.slice(0, 6).forEach((card) => card.classList.add('featured'))
  }
  if (countBadge) {
    countBadge.textContent = `${String(visible.length).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`
  }
}

applyGridLayout()

// Cursor-tracked specular border & spotlight across the bento grid
cards.addEventListener('pointermove', (event) => {
  if (reduced.matches || event.pointerType !== 'mouse') return
  for (const card of cardNodes) {
    if (card.hidden) continue
    const rect = card.getBoundingClientRect()
    card.style.setProperty('--x', `${event.clientX - rect.left}px`)
    card.style.setProperty('--y', `${event.clientY - rect.top}px`)
    card.style.setProperty('--glow', '1')
  }
})

cards.addEventListener('pointerleave', () => {
  for (const card of cardNodes) {
    card.style.setProperty('--glow', '0')
  }
})

function animateVisibleCards() {
  if (reduced.matches) return
  const visible = cardNodes.filter((card) => !card.hidden)
  visible.forEach((card, j) => {
    card.animate(
      [
        { opacity: 0.2, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 240, delay: j * 32, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
    )
  })
}

// Domain filter buttons
const filterButtons = document.querySelectorAll('.filters button')
filterButtons.forEach((button) => {
  button.onclick = () => {
    const filter = button.dataset.filter
    filterButtons.forEach((el) => el.setAttribute('aria-pressed', String(el === button)))
    cardNodes.forEach((card) => {
      card.hidden = filter !== 'all' && card.dataset.domain !== filter
    })
    applyGridLayout()
    animateVisibleCards()
  }
})

// Grid / List view switcher
const views = document.querySelectorAll('.views button')
views.forEach(
  (button, i) =>
    (button.onclick = () => {
      cards.classList.toggle('list', i === 1)
      views.forEach((el) => el.setAttribute('aria-pressed', String(el === button)))
      animateVisibleCards()
    }),
)

// Clipboard helper with fallback
async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const area = document.createElement('textarea')
  area.value = text
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.append(area)
  area.select()
  document.execCommand('copy')
  area.remove()
}

function flashCopied(button, tempLabel) {
  const label = button.querySelector('.copy-label')
  const original = label?.dataset.original ?? label?.textContent
  if (label && !label.dataset.original) label.dataset.original = original
  button.classList.add('is-copied')
  if (label && tempLabel) label.textContent = tempLabel
  clearTimeout(button._copyTimer)
  button._copyTimer = setTimeout(() => {
    button.classList.remove('is-copied')
    if (label && label.dataset.original) label.textContent = label.dataset.original
  }, 2100)
}

for (const button of document.querySelectorAll('.copy-email')) {
  button.onclick = async () => {
    const email = button.dataset.email
    if (!email) return
    try {
      await copyText(email)
      flashCopied(button, 'Copied!')
    } catch {
      location.href = 'mailto:' + email
    }
  }
}

// Interactive step-synced engineering walkthrough modal with deep-link URL sync
function openProject(index, { syncUrl = true } = {}) {
  selected = index
  const project = projects[index]
  document.querySelector('#source').href = repository(project)
  document.querySelector('#category').textContent = `${number(index)} / ${project.field}`
  if (modalTags) {
    modalTags.innerHTML = project.tags.map((tag) => `<span>${tag}</span>`).join('')
  }

  const metricsHtml = project.metrics?.length
    ? `<div class="modal-metrics">${project.metrics.map((m) => `<span>${m}</span>`).join('')}</div>`
    : ''

  walkthrough.innerHTML = `
    <div class="modal-hero">
      <div>
        <h2 id="project-title">${project.title}</h2>
        <p class="modal-question">${project.question}</p>
        ${metricsHtml}
      </div>
      <div class="modal-stage" data-step="0" aria-hidden="true">
        <span class="stage-badge"></span>
        ${diagram(project)}
      </div>
    </div>
    <div class="steps" role="group" aria-label="Walkthrough">
      ${project.steps
        .map(
          ([title], i) =>
            `<button type="button" aria-controls="explanation"><span>${number(i)}</span>${title}</button>`,
        )
        .join('')}
    </div>
    <p id="explanation" aria-live="polite"></p>`

  const explanation = walkthrough.querySelector('#explanation')
  const stage = walkthrough.querySelector('.modal-stage')
  const stageBadge = walkthrough.querySelector('.stage-badge')
  const steps = walkthrough.querySelectorAll('.steps button')
  stepCount = steps.length

  function showStep(i) {
    activeStep = i
    steps.forEach((el, j) => el.setAttribute('aria-pressed', String(j === i)))
    stage.dataset.step = String(i)
    stageBadge.textContent = `STAGE ${number(i)} // ${project.steps[i][0]}`
    explanation.textContent = project.steps[i][1]
    if (!reduced.matches) {
      explanation.animate(
        [
          { opacity: 0.25, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      )
    }
  }

  showCurrentStep = showStep
  steps.forEach((button, i) => (button.onclick = () => showStep(i)))
  showStep(0)

  const wasOpen = details.open
  if (!wasOpen) details.showModal()
  else details.querySelector('.close').focus()
  details.scrollTop = 0

  if (syncUrl) {
    const targetHash = `#project/${project.slug}`
    if (location.hash !== targetHash) {
      if (wasOpen) {
        history.replaceState({ project: project.slug }, '', targetHash)
      } else {
        history.pushState({ project: project.slug }, '', targetHash)
        pushedModalState = true
      }
    }
  }
}

function syncFromHash() {
  const index = projectIndexBySlug(location.hash)
  if (index !== -1) {
    openProject(index, { syncUrl: false })
  } else if (details.open) {
    pushedModalState = false
    details.close()
  }
}

details.addEventListener('close', () => {
  if (projectIndexBySlug(location.hash) === -1) return
  if (pushedModalState) {
    pushedModalState = false
    history.back()
  } else {
    history.replaceState(null, '', location.pathname + location.search)
  }
})

addEventListener('hashchange', syncFromHash)
addEventListener('popstate', syncFromHash)

if (copyProjectLinkBtn) {
  copyProjectLinkBtn.onclick = async () => {
    const slug = projects[selected]?.slug
    const url = `${location.origin}${location.pathname}#project/${slug}`
    try {
      await copyText(url)
      flashCopied(copyProjectLinkBtn)
    } catch {
      // Ignore clipboard failure silently
    }
  }
}

if (prevProject) {
  prevProject.onclick = () => openProject((selected - 1 + projects.length) % projects.length)
}
nextProject.onclick = () => openProject((selected + 1) % projects.length)
document.querySelector('#about-project').onclick = () => openProject(0)

// Arrow key stepping inside project walkthrough modal
document.addEventListener('keydown', (event) => {
  if (!details.open || !showCurrentStep) return
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    showCurrentStep((activeStep + 1) % stepCount)
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    showCurrentStep((activeStep - 1 + stepCount) % stepCount)
  }
})

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      dialog.close()
  })
}

// Gliding frosted nav pill & scroll progress rail
const links = [...document.querySelectorAll('nav a')]
const navPill = document.querySelector('.nav-pill')
const sections = links.map((link) => document.querySelector(link.hash))
const progress = document.querySelector('#progress')

function moveNavPill(activeLink) {
  if (!navPill || !activeLink) return
  navPill.style.width = `${activeLink.offsetWidth}px`
  navPill.style.transform = `translateX(${activeLink.offsetLeft}px)`
  navPill.style.opacity = '1'
}

function highlight() {
  const end = document.documentElement.scrollHeight - innerHeight
  const index =
    scrollY >= end - 3
      ? sections.length - 1
      : Math.max(
          0,
          sections.findLastIndex((section) => section.getBoundingClientRect().top <= innerHeight * 0.36),
        )
  links.forEach((a, i) => {
    if (i === index) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  })
  moveNavPill(links[index])
  progress.style.transform = 'scaleX(' + Math.min(1, scrollY / Math.max(end, 1)) + ')'
}

addEventListener('scroll', highlight, { passive: true })
addEventListener('resize', highlight, { passive: true })
new ResizeObserver(highlight).observe(document.body)
highlight()

// Progressive-enhancement scroll reveal: content stays visible by default without JS
const reveals = [...document.querySelectorAll('.reveal')]
if (!reduced.matches && 'IntersectionObserver' in window) {
  for (const el of reveals) {
    if (el.getBoundingClientRect().top < innerHeight * 0.92) {
      el.classList.add('is-visible')
    }
  }
  document.documentElement.classList.add('js-reveal')
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      }
    },
    { threshold: 0.06, rootMargin: '0px 0px -24px 0px' },
  )
  for (const el of reveals) {
    if (!el.classList.contains('is-visible')) observer.observe(el)
  }
}

setupTerminal(openProject, toggleChip)
setupLab()
syncFromHash()
