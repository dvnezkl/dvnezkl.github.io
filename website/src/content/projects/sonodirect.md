---
title: SonoDirect
short: SonoDirect
symbol: speaker
category: iot
kind: academic
order: 21
context: Electrical Engineering capstone project
start: "2024-10"
end: "2024-12"
blurb: "A system that measures the sound in a room and predicts a better place for the speakers, made for small businesses."
problem: "Small venues set up speakers by ear, which leaves uneven sound and distortion."
approach: "Small microphone boards measure the room. A trained model predicts better speaker placement, and a web dashboard monitors and adjusts the setup."
result: "A suggested speaker position that comes from measurements, shown on a web dashboard. The dashboard code is public."
stack: [ESP32, MEMS microphones, Flutter, scikit-learn, TensorFlow]
links:
  - { label: Source code, href: "https://github.com/dvnezkl/sonodirect-web-flutter" }
figures:
  - src: ../../assets/projects/sonodirect/overview.png
    alt: "Plan of a room seen from above with three microphones on ESP32 boards and a speaker moving from where it was placed by ear to a better place; the measured sound goes to a machine-learning prediction model, its suggestion goes to a web dashboard, and the dashboard leads back to adjusting the speaker in the room."
    caption: "Microphones measure the room, a model predicts a better speaker position, and a web dashboard guides the change. The room layout is an illustration."
---

### Method

- ESP32 boards with MEMS microphones stream the room measurements.
- Machine-learning models in scikit-learn and TensorFlow predict better speaker placement.
- A Flutter web dashboard monitors and adjusts the setup.
