---
title: SCANOCR
short: SCANOCR
symbol: scan
category: ai
kind: academic
order: 22
context: Control Laboratory assistant selection project
start: "2023-08"
end: "2023-09"
blurb: "A desktop app that scans paper documents in real time and turns them into digital text."
problem: "Copying data from paper documents by hand is slow and error-prone."
approach: "The app finds the page in the picture, flattens it and reads the words."
result: "The words on a paper page become digital text, without typing them again. The code is public."
role: Built the back end of the main menu, format conversion, save-as and text recognition, in a team of four.
stack: [Python, OpenCV, Tesseract OCR, PyQt5]
links:
  - { label: Source code, href: "https://github.com/alexandermaxim8/SCANOCR" }
figures:
  - src: ../../assets/projects/scanocr/overview.png
    alt: "Four pictures inside one desktop app built with PyQt5: a photo of a page taken at an angle, the page edges found with OpenCV, the page flattened with OpenCV, and the same words as digital text read by Tesseract."
    caption: "The app finds the page in a photo, flattens it and reads the words as digital text."
---

### Method

- OpenCV finds the edges of the page and flattens it.
- Tesseract reads the text (optical character recognition, OCR).
- The desktop interface is built with PyQt5.
