export const projects = [
  {
    title: 'Inferloom',
    repo: 'Inferloom',
    slug: 'inferloom',
    field: 'AI inference',
    domain: 'ai',
    summary:
      'A C++/CUDA LLM inference engine for Llama 3.2 with custom GPU kernels, paged attention, dynamic batching, and a three-tier KV cache.',
    metric: '1.6× throughput · −23% p95 TTFT · −31% KV mem',
    metrics: ['1.6× aggregate throughput', '−23% p95 TTFT', '−31% KV-cache memory'],
    tags: ['C++', 'CUDA', 'HIP'],
    question: 'How can a long prompt share a GPU with a chat that’s already generating tokens?',
    steps: [
      [
        'Prefill',
        'Long prompts are split into smaller chunks with prefix reuse, cutting p95 time-to-first-token by 23% while letting other requests interleave.',
      ],
      [
        'Schedule',
        'Six scheduling policies dynamically batch prompt prefill chunks with active decode steps, improving aggregate token throughput by 1.6× under concurrent load.',
      ],
      [
        'Cache',
        'Paged KV allocation manages attention blocks across GPU VRAM, host RAM, and NVMe storage, reducing KV-cache memory usage by 31%.',
      ],
    ],
  },
  {
    title: 'KVM OP-TEE Bridge',
    repo: 'KVM-OP-TEE-Bridge',
    slug: 'kvm-op-tee-bridge',
    field: 'Linux kernel',
    domain: 'systems',
    summary:
      'A bridge that lets ARM64 virtual machines call trusted applications through the KVM hypervisor.',
    spec: 'ARM64 TrustZone · KVM SMC mediation',
    metrics: ['ARM64 virtualization', 'KVM SMC trap & mediate', 'OP-TEE TrustZone'],
    tags: ['Linux', 'KVM', 'ARM64'],
    question: 'How does a virtual machine reach a trusted application on the host hardware?',
    steps: [
      [
        'Guest VM',
        'A guest application requests a service from OP-TEE, the trusted execution environment. Its driver makes a secure monitor call.',
      ],
      [
        'KVM',
        'On ARM64, the hypervisor intercepts that call. The bridge mediates the request between the guest and the host’s OP-TEE driver.',
      ],
      [
        'OP-TEE',
        'The trusted application handles the request inside Arm TrustZone. The result travels back through the bridge to the guest.',
      ],
    ],
  },
  {
    title: 'KrakenFS',
    repo: 'kraken-fs',
    slug: 'kraken-fs',
    field: 'Storage',
    domain: 'systems',
    summary:
      'Distributed object storage packing small files into append-only volumes with concurrent I/O locking and page-cache benchmarks.',
    spec: 'Append-only volumes · R/W locking · Prometheus',
    metrics: ['Append-only volumes', 'Fine-grained R/W locks', 'Prometheus / Grafana'],
    tags: ['C++', 'Go', 'Linux'],
    question: 'What changes when thousands of small files share one append-only volume?',
    steps: [
      [
        'Metadata',
        'The filer maintains an in-memory index of paths and file metadata separately from stored bytes, avoiding scans across volume data.',
      ],
      [
        'Placement',
        'The master deterministically maps volumes to storage nodes so concurrent clients route directly to the target node.',
      ],
      [
        'Volume',
        'Volume nodes pack many objects into append-only files with fine-grained read-write locking, exporting I/O latency and saturation metrics to Prometheus and Grafana.',
      ],
    ],
  },
  {
    title: 'kubectl-ai',
    repo: 'kubectl-ai',
    slug: 'kubectl-ai',
    field: 'Developer tools',
    domain: 'tools',
    summary:
      'Automated Kubernetes diagnostics correlating live node/Pod states, events, and logs to triage failing workloads in the terminal.',
    metric: '−44% diagnostic collection time',
    metrics: ['−44% collection time', 'Bounded worker pools', 'Failure isolation'],
    tags: ['Go', 'Python', 'Kubernetes'],
    question: 'How can a developer triage a failing distributed workload from one command?',
    steps: [
      [
        'Inspect',
        'Bounded worker pools concurrently gather live node and Pod states, events, logs, and cluster metadata with cancellation-aware timeouts—cutting collection time by 44%.',
      ],
      [
        'Trim',
        'Failure isolation and payload trimming strip bulky runtime metadata and sensitive environment fields to keep diagnostic context focused.',
      ],
      [
        'Explain',
        'A local or hosted language model streams root-cause analysis and remediation steps directly to the developer’s terminal.',
      ],
    ],
  },
  {
    title: 'FitQuest',
    repo: 'FitQuest',
    slug: 'fitquest',
    field: 'Mobile',
    domain: 'tools',
    summary: 'A personal health app for tracking activity, hydration, and daily progress.',
    spec: 'Activity · Hydration · Daily routines',
    metrics: [],
    tags: ['Kotlin', 'Android'],
    question: 'How does FitQuest organize a day’s activity?',
    steps: [
      [
        'Track',
        'Activity tracking and water intake have separate views, so each routine can be checked on its own.',
      ],
      [
        'Review',
        'The home dashboard and daily summary give an overview of the day without having to visit each tracker.',
      ],
      ['Rewards', 'Competition and rewards screens add a game element to following a routine.'],
    ],
  },
]

export const repository = (project) => 'https://github.com/Himanshu4432/' + project.repo
export const number = (index) => String(index + 1).padStart(2, '0')
export function projectIndexBySlug(hash) {
  const clean = String(hash || '')
    .replace(/^#/, '')
    .replace(/^project\//i, '')
    .trim()
    .toLowerCase()
  if (!clean) return -1
  return projects.findIndex(
    (p) => p.slug === clean || p.repo.toLowerCase() === clean || p.title.toLowerCase() === clean,
  )
}
