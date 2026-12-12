import '@fontsource-variable/space-grotesk'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './style.css'
import { projects, number, repository } from './projects.js'
import { diagram } from './diagrams.js'
import { setupTerminal } from './terminal.js'
import { setupLab } from './scheduler.js'
import { toggleChip } from './processor.js'

const cards = document.querySelector('#cards')
const details = document.querySelector('#details')
const walkthrough = document.querySelector('#walkthrough')
const nextProject = document.querySelector('#next')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const arrow = '<svg aria-hidden="true"><use href="#right"/></svg>'
let selected = 0

projects.forEach((project, i) => {
  const card = document.createElement('article')
  card.innerHTML = `
    ${diagram(project)}
    <div class="category">${number(i)} <span>/</span> ${project.field}</div>
    <h3><button aria-haspopup="dialog">${project.title}</button></h3>
    <p>${project.summary}</p>
    <div class="tags">${project.tags.map((tag) => '<span>' + tag + '</span>').join('')}</div>
    <span class="arrow">${arrow}</span>`
  card.querySelector('button').onclick = () => openProject(i)
  card.onpointermove = (event) => {
    if (reduced.matches || event.pointerType !== 'mouse') return
    const rect = card.getBoundingClientRect()
    card.style.setProperty('--x', event.clientX - rect.left + 'px')
    card.style.setProperty('--y', event.clientY - rect.top + 'px')
  }
  cards.append(card)
})

function openProject(index) {
  selected = index
  const project = projects[index]
  document.querySelector('#source').href = repository(project)
  document.querySelector('#category').textContent = number(index) + ' / ' + project.field
  walkthrough.innerHTML = `
    <h2 id="project-title">${project.title}</h2>
    <p>${project.question}</p>
    <div class="steps" role="group" aria-label="Walkthrough">
      ${project.steps.map(([title], i) => `<button aria-controls="explanation"><span>${number(i)}</span>${title}</button>`).join('')}
    </div>
    <p id="explanation" aria-live="polite"></p>`
  const explanation = walkthrough.querySelector('#explanation')
  const steps = walkthrough.querySelectorAll('button')
  function showStep(i) {
    steps.forEach((el, j) => el.setAttribute('aria-pressed', j === i))
    explanation.textContent = project.steps[i][1]
    if (!reduced.matches)
      explanation.animate(
        [
          { opacity: 0.2, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'none' },
        ],
        240,
      )
  }
  steps.forEach((button, i) => (button.onclick = () => showStep(i)))
  showStep(0)
  if (!details.open) details.showModal()
  else details.querySelector('.close').focus()
  details.scrollTop = 0
}

nextProject.onclick = () => openProject((selected + 1) % projects.length)
document.querySelector('#about-project').onclick = () => openProject(0)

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

const views = document.querySelectorAll('.views button')
views.forEach(
  (button, i) =>
    (button.onclick = () => {
      cards.classList.toggle('list', i === 1)
      views.forEach((el) => el.setAttribute('aria-pressed', el === button))
      if (!reduced.matches)
        for (const [j, card] of [...cards.children].entries()) {
          card.animate(
            [
              { opacity: 0.25, transform: 'translateY(8px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 230, delay: j * 35, fill: 'backwards' },
          )
        }
    }),
)

const links = document.querySelectorAll('nav a')
const sections = [...links].map((link) => document.querySelector(link.hash))
const progress = document.querySelector('#progress')
function highlight() {
  const end = document.documentElement.scrollHeight - innerHeight
  const index =
    scrollY >= end - 3
      ? 2
      : sections.findLastIndex((section) => section.getBoundingClientRect().top <= innerHeight * 0.36)
  links.forEach((a, i) => {
    if (i === index) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  })
  progress.style.transform = 'scaleX(' + Math.min(1, scrollY / Math.max(end, 1)) + ')'
}
addEventListener('scroll', highlight, { passive: true })
new ResizeObserver(highlight).observe(document.body)
highlight()
setupTerminal(openProject, toggleChip)
setupLab()
