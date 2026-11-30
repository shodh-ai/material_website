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
    title: "Wildcard — Exceptional Builders / Former Founders",
    skills: "Don’t fit a box? Show us the hardest thing you’ve built from scratch.",
    description: "Bring a problem you have owned from zero to something real. We care about initiative, depth, and proof that you can build under uncertainty.",
    requirements: ["Show one substantial artifact you personally shipped", "Explain the failures you found and the decisions you owned", "Show how you verify the systems you build"],
  },
] as const;

export const PROOF_WORD_LIMIT = 120;
