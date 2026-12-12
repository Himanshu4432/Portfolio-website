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
    title: 'GPUTrace',
    repo: 'GPUTrace',
    slug: 'gputrace',
    field: 'GPU observability',
    domain: 'ai',
    summary:
      'Linux eBPF and NVIDIA CUPTI inference profiler that correlates kernel scheduling, PCIe transfers, and GPU idle bubbles into Perfetto traces.',
    spec: 'eBPF ringbuf · CUPTI · Perfetto JSON',
    metrics: ['eBPF CO-RE probes', 'CUPTI activity flows', 'Perfetto trace export'],
    tags: ['C++', 'eBPF', 'CUPTI'],
    question: 'Why is the GPU sitting idle while the inference server has pending requests?',
    steps: [
      [
        'Capture',
        'CO-RE eBPF probes trace Linux run-queue wait, NVMe block I/O, and page allocations over a ring buffer while CUPTI records concurrent CUDA kernels and PCIe transfers.',
      ],
      [
        'Correlate',
        'The C++20 engine aligns kernel, CUDA API launch, and LLM request lifecycles on one monotonic clock to locate GPU idle bubbles while requests are queued.',
      ],
      [
        'Diagnose',
        'Each idle gap is attributed to CPU starvation, PCIe H2D copies, or NVMe I/O stalls, emitting P50/P95/P99 breakdowns and flow-linked Perfetto Chrome Trace JSON.',
      ],
    ],
  },
  {
    title: 'NeuralCache',
    repo: 'NeuralCache',
    slug: 'neuralcache',
    field: 'AI memory',
    domain: 'ai',
    summary:
      'Tiered LLM KV cache engine moving prefix-hashed blocks across GPU VRAM, pinned host RAM, and NVMe SSDs via io_uring with cost-aware eviction.',
    spec: 'VRAM / RAM / NVMe · io_uring · Cost-aware',
    metrics: ['Prefix-hashed KV blocks', 'Cost-aware eviction', 'io_uring NVMe offload'],
    tags: ['C++', 'io_uring', 'NVMe'],
    question: 'How do you keep hot shared prompt prefixes in VRAM without losing cold KV context?',
    steps: [
      [
        'Prefix Index',
        'Fixed-size KV blocks are keyed by a rolling content-addressed prefix chain hash so shared system and RAG prompts deduplicate automatically across sessions.',
      ],
      [
        'Cost Evict',
        'Transfer-cost-aware eviction scores blocks by frequency, prefix depth, recompute cost, and recency—preventing long streaming scans from thrashing VRAM.',
      ],
      [
        'NVMe Offload',
        'Demoted blocks spill from VRAM to pinned Host RAM and Linux io_uring NVMe slots with FNV-1a checksums and predictive child-block prefetching on hit.',
      ],
    ],
  },
  {
    title: 'WarpForge',
    repo: 'WarpForge',
    slug: 'warpforge',
    field: 'GPU kernels',
    domain: 'ai',
    summary:
      'From-scratch CUDA LLM inference kernel library spanning tiled GEMM, warp Softmax, fused Add+RMSNorm, RoPE, INT8 GEMM, Flash & Paged Attention.',
    spec: '8 CUDA kernels · Warp shuffles · Roofline',
    metrics: ['Fused Add + RMSNorm', 'Online FlashAttention', 'PagedAttention decode'],
    tags: ['CUDA', 'C++', 'Python'],
    question: 'How do tiling, warp primitives, and fusion push transformer kernels toward roofline limits?',
    steps: [
      [
        'Tile',
        'Shared-memory 32×32 SGEMM and INT8 weight GEMM kernels pad shared tiles (+1) to eliminate bank conflicts and cut global HBM traffic.',
      ],
      [
        'Reduce',
        'Softmax, RMSNorm, and online FlashAttention use warp-shuffle primitives (__shfl_down_sync) to aggregate maxima and norms without materializing O(N²) score matrices.',
      ],
      [
        'Fuse',
        'Fused residual Add + RMSNorm eliminates an extra HBM pass while block-table PagedAttention decodes directly over non-contiguous KV cache blocks.',
      ],
    ],
  },
  {
    title: 'FluxSched',
    repo: 'FluxSched',
    slug: 'fluxsched',
    field: 'Linux kernel',
    domain: 'systems',
    summary:
      'A GPU-aware Linux sched_ext CPU scheduler that prioritizes inference feeder threads on NUMA-local CPUs with bounded anti-starvation fairness.',
    spec: 'Linux sched_ext · Dual DSQ · NUMA',
    metrics: ['sched_ext BPF ops', 'Dual priority DSQs', 'Anti-starve aging'],
    tags: ['C', 'eBPF', 'C++', 'Linux'],
    question: 'How do you keep GPU-feeding CPU threads responsive without starving background jobs?',
    steps: [
      [
        'Classify',
        'A userspace classifier scans Linux /proc file descriptors for open /dev/nvidia* or /dev/kfd handles and registers active inference workers into BPF hash maps.',
      ],
      [
        'Dispatch',
        'Inside Linux sched_ext, feeder threads take an idle LLC-local fast path or a low-latency 2 ms FIFO dispatch queue while background jobs run in a vtime-ordered queue.',
      ],
      [
        'Balance',
        'Bounded consecutive feeder bursts and starvation thresholds periodically yield slots to background workloads while recording per-CPU log2 latency histograms.',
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
