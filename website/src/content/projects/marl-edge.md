---
title: Multi-Agent Reinforcement Learning for Edge Computing
short: Bachelor thesis
symbol: agents
category: ai
kind: academic
order: 20
context: Bachelor thesis, Universitas Indonesia
start: "2024-09"
end: "2025-07"
blurb: "Cooperating AI agents that learn to share computing work evenly between the servers of a factory network."
problem: "Devices in a factory send computing tasks to nearby servers. Without coordination some servers get overloaded, which wastes computing power and adds delay."
approach: "I built a simulated copy of the network, a digital twin, and trained cooperating AI agents in it to decide where each task should run."
result: "In the simulated network, the agents learned a policy that balances the load as conditions change."
stack: [Reinforcement learning, Digital twin, TensorFlow, PyTorch, Python]
figures:
  - src: ../../assets/projects/marl-edge/overview.png
    alt: "Three factory devices send uneven numbers of computing tasks to a group of cooperating deep reinforcement learning agents, which choose a server for each task so that three edge servers carry an equal load; below, a digital twin, a simulated copy of the same network, is where the agents train, and the learned policy passes up to the agents above."
    caption: "The idea of the thesis, tested in simulation. The number of devices, agents and servers is an illustration."
---

### Method

- Task offloading in an industrial Internet of Things (I-IoT) edge network, formulated as a Markov Decision Process.
- Cooperating deep reinforcement learning agents, trained inside a Python simulation (digital twin) of the network.

### Thesis title

*Computation System Utility Optimization Based on Multi-Agent Deep Reinforcement Learning in the Digital Twin of Industrial Internet of Things (I-IoT) Edge Networks.*
