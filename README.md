# Bayt Kfarchima · WELNOVA Week 1

A first-person walk through a Lebanese house in Kfarchima, built for the eTwinning project **WELNOVA** (Collège Notre Dame des Sœurs Antonines – Kfarchima).

- `index.html`, `style.css`, `app.js`, `art.js`: the house, made with CSS 3D (no libraries). Anna the ghost guides you through nine rooms, points at objects and pops each piece of information up in front of you. The arch to the next room opens only after you have read every card.
- `assets/school-campus.glb`: our campus (from the School of 2050 model, without the turbine and solar panels), shown in 3D and AR with Google's model-viewer. Rebuild it with `python3 tools/make_campus_glb.py`.
- "Read as page" shows all the content as a normal scrolling page.

**To finish:** replace the yellow `[ ]` placeholders in `app.js` (school year, students, languages, teacher letter, student names, photos) and add the official eTwinning logo.

**Page version:** `page.html` shows the same rooms and cards as one scrolling page, with the voice-overs (`page.js`, `page.css`). Room content lives in `content.js` and the oud and drum sounds in `sound.js`, shared by both versions.
