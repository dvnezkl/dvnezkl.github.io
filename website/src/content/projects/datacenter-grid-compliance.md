---
title: Grid Compliance Model for a Hyperscale Data Center
short: Data center
symbol: rack
category: grid
kind: professional
order: 1
coverFocus: "50% 6%"
coverZoom: 1.4
context: Client project, grid connection study
start: "2025"
blurb: "A computer model that shows the grid operator how a data center with over 100 MW of IT load rides through disturbances on the grid."
role: Built the MATLAB and PSCAD models, developed the benchmark measurement test bench and validated the model against it.
problem: "A site this large must prove, before it connects, how it rides through voltage dips and other grid disturbances. Almost all of its load is tens of thousands of small power supplies that feed the computers, each with its own electronics and protection."
approach: "We modelled one power supply in detail and checked it against laboratory measurements. Then we scaled it up into a model of the whole site, from the grid connection down to the computers."
result: "The owner has a compliance case built on a measured device, covering faults, voltage, frequency and harmonics. The grid operator has a model and a manual it can use in its own studies."
stack: [MATLAB/Simulink, PSCAD/EMTDC, PowerFactory]
facts:
  - { label: Facility, value: "Over 100 MW of IT load, two buildings" }
  - { label: Grid connection, value: "High-voltage transmission network" }
  - { label: Main load, value: "Tens of thousands of single-phase 3 kW PSUs" }
  - { label: Framework, value: "Grid code for demand connection" }
figures:
  - src: ../../assets/projects/datacenter-grid-compliance/facility-overview.png
    alt: Single-line diagram from the high-voltage grid connection through HV/MV and MV/LV transformers to banks of power supply units, with one representative PSU expanded into rectifier, DC link and DC/DC converter.
    caption: From the grid connection down to the representative power supply unit.
  - src: ../../assets/projects/datacenter-grid-compliance/psu-topology.png
    alt: Power supply unit topology, an AC/DC rectifier with power factor correction feeding a DC link capacitor and a DC/DC converter.
    caption: The PSU modelled in EMT, from AC input to the DC output that feeds the IT load.
---

### Challenge

Under the grid code for demand connection, the site counts as a large demand facility and must prove its behaviour in simulation. The load is tens of thousands of single-phase 3 kW power supply units (PSUs), each a small converter with its own control and protection. The facility model therefore starts from a measured converter in place of a generic load.

### Method

1. **PSU model.** A detailed electromagnetic transient (EMT) model in MATLAB/Simulink: the AC/DC rectifier with power factor correction, the DC link, the DC/DC converter, the control loops and the shutdown logic.
2. **Facility EMT model.** The validated PSU moved into PSCAD inside a model of the complete network: the HV grid equivalent, HV/MV and MV/LV transformers, cables, and cooling, UPS and auxiliary loads. Identical feeders and PSUs were aggregated into representative units, as the network code allows. This keeps simulations fast without changing what the grid sees.
3. **RMS model.** An equivalent RMS model in PowerFactory for the planning and stability studies of the transmission system operator (TSO), delivered as a black box with a user manual.
4. **Harmonics.** The facility's harmonic emission at the point of connection, checked against the applicable limits.

### Validation

- The PSU model was compared with laboratory measurements for normal operation, low- and high-voltage ride-through, load steps, phase jumps and rate-of-change-of-frequency (RoCoF) events, and tuned until it met the accuracy requirements.
- The grid-code test cases ran on the facility model. The response at the point of connection is documented against the TSO requirements.
