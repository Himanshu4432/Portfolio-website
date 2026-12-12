import { projects } from './projects.js'

// This console only dispatches portfolio actions. Input never leaves the page.
const EMAIL = 'iamhimanshu2002@gmail.com'
const commands = [
  'help',
  'sysinfo',
  'whoami',
  'exp',
  'stack',
  'projects',
  'contact',
  'email',
  'lab',
  'about',
  'chip',
  'clear',
  'exit',
]
const shortcuts = ['sysinfo', 'exp', 'stack', 'projects', 'contact', 'help']
const projectCommands = projects.map((p) => 'open ' + p.repo.toLowerCase())
const all = [...commands, ...projectCommands]
const welcome = 'Local portfolio shell ready. Type help, sysinfo, exp, or choose a command below.'

const help = [
  'sysinfo      Hardware-style engineering profile',
  'whoami       Short introduction',
  'exp          Experience & education (IBM, PES University)',
  'stack        OS, tracing, storage, GPU & language skills',
  'projects     List all seven projects',
  'open 1       Inspect a project by number or repo name',
  'contact      Email, LinkedIn, and GitHub links',
  'email        Display & copy email address',
  'lab          Jump to the Inference scheduler lab',
  'about        Jump to About me',
  'chip         Toggle 3D processor layers',
  'clear        Clear output',
  'exit         Close this terminal',
  '',
  'Shortcuts: / or Ctrl/Cmd+K opens shell · Tab completes · ↑/↓ history.',
].join('\n')

const sysinfo = [
  '  [H]  HKS // SYSTEM SOFTWARE ENGINEER',
  '  ───  ────────────────────────────────────────',
  '       Role      System Software Engineer @ IBM India Software Labs',
  '       Focus     Linux Kernel · GPU Inference · Distributed Storage',
  '       Core      C++17/20 · CUDA · Linux · eBPF · Go · KVM',
  '       Email     iamhimanshu2002@gmail.com',
  '       GitHub    github.com/Himanshu4432',
].join('\n')

const experience = [
  'IBM India Software Labs · Bengaluru (Jul 2025 – Present)',
  '  System Software Engineer — Systems Performance & Endpoint Core',
  '  · CPU stack sampling, kernel tracing, and lock-contention profiling',
  '  · Concurrent file-system & kernel event ingestion with backpressure',
  '  · Encrypted local SQLCipher persistence (WAL) & mTLS telemetry',
  '',
  'IBM India Software Labs · Bengaluru (Jan – Jul 2025)',
  '  Software Engineer Intern — High-Throughput Networking (Linux/C++)',
  '  · Multithreaded C++ Boost.Asio SSL/TLS proxy + Suricata inspection',
  '  · Syscall and packet-path profiling with perf & strace',
  '',
  'PES University · Bengaluru',
  '  B.Tech in Computer Science and Engineering',
].join('\n')

export function setupTerminal(openProject, toggleChip) {
  const dialog = document.querySelector('#console')
  const log = document.querySelector('#history')
  const command = document.querySelector('#command')
  const suggestions = document.querySelector('#suggestions')
  const history = []
  let cursor = 0
  let projectMode = false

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
      case 'sysinfo':
      case 'neofetch':
        write(sysinfo, 'sys-card')
        break
      case 'whoami':
        write(
          'Himanshu Kumar Suman · System Software Engineer @ IBM India Software Labs (Bengaluru)\nLinux kernel & performance tracing, C++ networking, CUDA inference, and distributed storage.',
        )
        break
      case 'exp':
      case 'experience':
        write(experience)
        break
      case 'stack':
        write(
          'OS & Perf     Linux Kernel, perf, strace, eBPF, ETW, WinDbg\nStorage       Distributed FS, POSIX/NTFS I/O, NVMe Tiering, SQLCipher\nInference     C++17/20, CUDA, HIP, Paged Attention\nNetworking    Boost.Asio, TCP/IP, TLS/mTLS, Suricata\nInfra & Obs   Go, Python, Kubernetes, Docker, Prometheus, Grafana',
        )
        break
      case 'projects':
        write(
          projects.map((p, i) => `${i + 1}  ${p.title} / ${p.field}`).join('\n') +
            `\nChoose a project below or type open 1–${projects.length}.`,
        )
        break
      case 'email':
        globalThis.navigator?.clipboard?.writeText?.(EMAIL).catch(() => {})
        write(`${EMAIL} (copied if clipboard permitted)`)
        break
      case 'links':
      case 'contact':
        write(
          `Email      ${EMAIL}\nLinkedIn   https://www.linkedin.com/in/himanshu-kumar-suman-b4430818b\nGitHub     https://github.com/Himanshu4432\nLocation   Bengaluru, Karnataka, India`,
        )
        break
      case 'chip':
      case 'about':
      case 'lab':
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
        if (index === -1) write('Unknown command. Try help, sysinfo, exp, or projects.')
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
    if (dialog.open) {
      dialog.close()
      return
    }
    dialog.showModal()
    command.value = ''
    cursor = history.length
    suggest()
    command.focus()
    log.scrollTop = log.scrollHeight
  }

  write(welcome)

  for (const selector of ['#launch', '#header-terminal', '#telemetry-shell', '#footer-terminal']) {
    const trigger = document.querySelector(selector)
    if (trigger) trigger.onclick = launch
  }

  document.addEventListener('keydown', (event) => {
    const isCmdK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'
    const tag = event.target?.tagName
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable
    if (isCmdK) {
      event.preventDefault()
      const otherOpen = document.querySelector('dialog[open]')
      if (otherOpen && otherOpen !== dialog) otherOpen.close()
      launch()
      return
    }
    if (
      event.key !== '/' ||
      typing ||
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
