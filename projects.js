export const projects = [
  {
    title: 'Inferloom',
    repo: 'Inferloom',
    field: 'AI inference',
    summary: 'An LLM inference engine with custom GPU kernels, dynamic batching, and a three-tier KV cache.',
    tags: ['C++', 'CUDA', 'HIP'],
    question: 'How can a long prompt share a GPU with a chat that’s already generating tokens?',
    steps: [
      [
        'Prefill',
        'The engine splits a long prompt into smaller chunks. That gives the scheduler a chance to run other requests before the whole prompt is processed.',
      ],
      [
        'Schedule',
        'The scheduler can batch chunks of new prompts with decode steps from active chats. A chat can keep generating tokens while the next prompt works its way through the queue.',
      ],
      [
        'Cache',
        'Attention keys and values live in pages. The cache manager can move those pages between GPU memory, host RAM, and an SSD as demand changes.',
      ],
    ],
  },
  {
    title: 'KVM OP-TEE Bridge',
    repo: 'KVM-OP-TEE-Bridge',
    field: 'Linux kernel',
    summary:
      'A bridge that lets ARM64 virtual machines call trusted applications through the KVM hypervisor.',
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
    field: 'Storage',
    summary: 'Distributed object storage that packs small files into larger volumes.',
    tags: ['C++', 'Go'],
    question: 'What changes when thousands of small files share one volume?',
    steps: [
      [
        'Metadata',
        'The filer tracks paths and file metadata separately from the stored bytes. It can look up a file without scanning its contents.',
      ],
      [
        'Placement',
        'The master keeps track of the volumes and the nodes that host them. Clients can find the right storage node through that mapping.',
      ],
      [
        'Volume',
        'Volume nodes append many objects to a larger file. This cuts down on the number of separate files the underlying file system has to manage.',
      ],
    ],
  },
  {
    title: 'kubectl-ai',
    repo: 'kubectl-ai',
    field: 'Developer tools',
    summary: 'A kubectl plugin that diagnoses failing workloads and streams fixes to the terminal.',
    tags: ['Go', 'Kubernetes'],
    question: 'How can a developer investigate a failing pod from the command line?',
    steps: [
      [
        'Inspect',
        'The plugin uses the current Kubernetes context and namespace to collect information about a pod, deployment, or replica set.',
      ],
      [
        'Trim',
        'It removes bulky runtime metadata and sensitive environment fields to keep the model’s input focused on the workload.',
      ],
      [
        'Explain',
        'A local or hosted language model streams a diagnosis and suggested remediation steps for the developer to review in the terminal.',
      ],
    ],
  },
  {
    title: 'FitQuest',
    repo: 'FitQuest',
    field: 'Mobile',
    summary: 'A personal health app for tracking activity, hydration, and daily progress.',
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
