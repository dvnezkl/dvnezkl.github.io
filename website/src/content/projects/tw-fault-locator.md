---
title: AI Fault Locator for Power Lines
short: Line fault locator
symbol: line
category: ai
coverFocus: "20.6% 13.5%"
coverZoom: 1.16
kind: professional
order: 4
context: Client project for a power utility
start: "2025"
blurb: "Estimates how far along a power line a fault lies, from one substation recording, to help the utility restore supply fast."
role: Researched and developed the physics-informed machine learning model.
problem: "A fault sends waves along the line at close to the speed of light, and their timing gives the distance. Noise and reflections in real recordings can make a calculation from timing alone inaccurate."
approach: "We combined two methods. Signal processing picks the wave arrivals out of the recording, and a neural network trained on simulated faults turns them into a distance in kilometres."
result: "On faults kept out of training, the locator was off by 8.3 km on average. The simulated faults lay between 10 km and 290 km along the line. The client received the trained model, the data and a user guide."
stack: [PSCAD, MATLAB, Python, TensorFlow]
facts:
  - { label: Dataset, value: "1,944 simulated faults, 11 fault types" }
  - { label: Fault positions, value: "10 km to 290 km, Rf 0.01 Ω to 40 Ω" }
  - { label: Sampling, value: "Three phase voltages at 100 kHz" }
  - { label: Accuracy (unseen faults), value: "R² 96.7%, MAE 8.3 km, RMSE 15.1 km" }
figures:
  - src: ../../assets/projects/tw-fault-locator/principle.png
    alt: A transmission line between two grids with a fault part-way along; wavefronts travel to both ends, a recorder at bus A captures them and the fault locator outputs the distance d.
    caption: The principle. Wavefronts from the fault reach the recorder, and the locator turns them into a distance.
  - src: ../../assets/projects/tw-fault-locator/hybrid-method.png
    alt: Pipeline from PSCAD simulation and phase voltages, through Clarke transform, Teager energy and arrival times, to a feature vector, a neural network and the fault distance with R² 96.7 percent.
    caption: The hybrid method, from simulated faults through travelling-wave features to the neural network.
---

### Challenge

Real recordings carry noise, reflections and fault resistance, which blur the arrival times that travelling-wave location depends on.

### Method

1. **Field data.** Power quality recorders at the utility's feeder outlets supplied it.
2. **Simulation.** PSCAD models of the utility network and of a test transmission line, with automated runs to generate the fault dataset.
3. **Travelling-wave location.** Single-ended and two-ended location, prototyped in MATLAB.
4. **Hybrid model.** Clarke transform, Teager energy and wavefront arrival times extract features from the recording. A deep neural network, built and trained in Python and TensorFlow, turns them into a fault distance.

### Validation

- On faults the model never saw in training: R² of 96.7%, mean absolute error (MAE) of 8.3 km and root mean square error (RMSE) of 15.1 km.
- The client received the trained model, the scripts, the PSCAD dataset and a user guide.
