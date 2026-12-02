export const careerRoles = [
  {
    id: "gpu-tpu-systems",
    title: "Member of Technical Staff — GPU/TPU Systems & Kernels",
    skills: "Triton, Pallas/JAX, CUDA, multi-node HPC",
    description: "Build the kernels and distributed systems behind our scientific workloads. Own performance from the hardware to a reproducible benchmark, with numerical correctness intact.",
    requirements: ["Write and profile GPU/TPU kernels against trusted references", "Diagnose precision drift, memory bottlenecks, and distributed failures", "Use agents to accelerate work, then verify the result yourself"],
  },
  {
    id: "frontier-models",
    title: "Member of Technical Staff — Frontier Models & Scientific ML",
    skills: "Sparse MoEs, scientific tokenizers, fail-closed evaluation",
    description: "Build foundation models and scientific representations that survive adversarial evaluation. Own the experiment, the training system, and the evidence behind every claim.",
    requirements: ["Build sparse models and physically meaningful representations", "Design falsification tests that expose leakage and misleading metrics", "Take an ambiguous research question through to verified evidence"],
  },
  {
    id: "computational-physics-biologics",
    title: "Member of Technical Staff — Computational Physics & Biologics",
    skills: "CFD, molecular dynamics, structural biology, differentiable solvers",
    description: "Connect numerical physics and biology to models we can trust. Build solvers, design controls, and test whether a convincing result survives changes in precision, scale, and representation.",
    requirements: ["Build and validate physical or biological simulation workflows", "Distinguish numerical agreement from physical correctness", "Own hard problems across scientific and software boundaries"],
  },
  {
    id: "wildcard",
    title: "Open Application",
    skills: "For engineers, researchers, and former founders with experience across disciplines",
    description: "Tell us about a technical project you took from idea to working result and what you’d like to build at Shodh.",
    requirements: ["Share a substantial project and describe your contribution", "Explain a difficult decision or problem you worked through", "Describe how you tested the result"],
  },
] as const;

export const PROOF_WORD_LIMIT = 120;
