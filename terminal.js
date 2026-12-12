import { projects } from './projects.js'

// This console only dispatches portfolio actions. Input never leaves the page.
const commands = ['help', 'whoami', 'stack', 'projects', 'about', 'chip', 'clear', 'exit']
const shortcuts = ['whoami', 'stack', 'projects', 'chip', 'help']
const projectCommands = projects.map((p) => 'open ' + p.repo.toLowerCase())
const all = [...commands, ...projectCommands]
const welcome = 'Explore my work with a command below. Type help for the full list.'
const help = [
  'whoami       Short introduction',
  'stack        Languages and tools',
  'projects     List my five projects',
  'open 1       Inspect a project by number or repo name',
  'about        Jump to About me',
  'chip         Toggle processor layers',
  'clear        Clear output',
  'exit         Close this terminal',
  '',
  'Tab completes a command. ↑ and ↓ recall past commands.',
].join('\n')

export function setupTerminal(openProject, toggleChip) {
  const dialog = document.querySelector('#console')
  const log = document.querySelector('#history')
  const command = document.querySelector('#command')
  const suggestions = document.querySelector('#suggestions')
  const history = []
  let cursor = 0,
    projectMode = false

  function write(text, type = '') {
    const row = document.createElement('div')
    row.className = type
    row.textContent = text
    log.append(row)
    log.scrollTop = log.scrollHeight
  }

  function suggest() {
    const prefix = command.value.toLowerCase().trimStart()
    const matches = prefix
      ? all.filter((item) => item.startsWith(prefix))
      : projectMode
        ? projectCommands
        : shortcuts
    suggestions.replaceChildren()
    for (const action of matches) {
      const button = document.createElement('button')
      button.textContent = action
      button.onclick = () => run(action)
      suggestions.append(button)
    }
    return matches
  }

  function run(input) {
    const value = input.trim().toLowerCase()
    if (!value) return
    history.push(value)
    cursor = history.length
    command.value = ''
    write('hks:~$ ' + value, 'echo')
    projectMode = value === 'projects'
    switch (value) {
      case 'help':
        write(help)
        break
      case 'whoami':
        write(
          'Himanshu Kumar Suman · Systems engineer\nI work on Linux kernels, GPU inference, and distributed storage.',
        )
        break
      case 'stack':
        write(
          'Systems    C++, Go, Linux, KVM\nInference  CUDA, HIP\nTools      Python, Kubernetes\nMobile     Kotlin, Android',
        )
        break
      case 'projects':
        write(
          projects.map((p, i) => `${i + 1}  ${p.title} / ${p.field}`).join('\n') +
            '\nChoose a project below or type open 1–5.',
        )
        break
      case 'chip':
      case 'about':
        dialog.close()
        if (value === 'chip') toggleChip()
        location.hash = value === 'chip' ? 'overview' : 'about'
        break
      case 'clear':
        log.replaceChildren()
        break
      case 'exit':
        dialog.close()
        break
      default: {
        const name = value.match(/^open\s+(.+)$/)?.[1]
        const index = projects.findIndex((p, i) =>
          [String(i + 1), p.repo.toLowerCase(), p.title.toLowerCase()].includes(name),
        )
        if (index === -1) write('Unknown command. Try help or projects.')
        else {
          dialog.close()
          openProject(index)
        }
      }
    }
    suggest()
    if (dialog.open) command.focus()
  }

  function launch() {
    dialog.showModal()
    command.value = ''
    cursor = history.length
    suggest()
    command.focus()
    log.scrollTop = log.scrollHeight
  }
  write(welcome)
  document.querySelector('#launch').onclick = launch
  document.addEventListener('keydown', (event) => {
    if (
      event.key !== '/' ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      document.querySelector('dialog[open]')
    )
      return
    event.preventDefault()
    launch()
  })
  command.oninput = () => {
    if (!command.value) projectMode = false
    suggest()
  }
  command.onkeydown = (event) => {
    if (event.key === 'Tab' && !event.shiftKey && command.value) {
      const [match] = suggest()
      if (!match || match === command.value) return
      event.preventDefault()
      command.value = match
      suggest()
    }
    if (['ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault()
      cursor = Math.max(0, Math.min(history.length, cursor + (event.key === 'ArrowUp' ? -1 : 1)))
      command.value = history[cursor] ?? ''
      suggest()
    }
  }
  document.querySelector('#prompt').onsubmit = (event) => {
    event.preventDefault()
    run(command.value)
  }
}
