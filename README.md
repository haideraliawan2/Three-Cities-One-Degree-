# Three Cities, One Degree

A single-page journal by HA for students considering a semester away at NYU. It connects four places in Shanghai, a suggested school day around Washington Square in New York, and a letter written ahead of spring 2027 in Abu Dhabi.

## Getting Started

Extract the ZIP and open `index.html` in a browser. For a local preview with a consistent origin for saved passport stamps, open Terminal in the extracted folder and run the following command.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [the local preview](http://127.0.0.1:8000/) and choose a city. No build or package installation is required.

### Full feature list

- A photographic cover with expanding city panels and direct chapter links
- Responsive editorial layouts built with CSS Grid and Flexbox
- A fixed header, active chapter indicator, progress bar and animated travel route
- Four personal Shanghai notes with photographs, Chinese names and pinyin
- A five-stop, interactive New York itinerary from 08:00 to 21:00
- Three flip postcards and a letter in an animated envelope
- A passport that saves reading progress in the browser when available
- A twelve-image gallery with keyboard controls, captions and credits
- Locally hosted photography and fonts, a skip link, visible focus and reduced-motion support

## Project files

| File or directory | Purpose |
| --- | --- |
| `index.html` | Journal, accessible controls, itinerary and dialogs |
| `styles.css` | Typography, layout, city colors, breakpoints and transitions |
| `script.js` | Navigation, gallery, passport, timeline, letter and postcards |
| `assets/` | Photographs, favicon, font files, font stylesheet and licenses |
| [FEATURES.md](FEATURES.md) | Component checklist |
| [PROMPT_LOG.md](PROMPT_LOG.md) | Development prompts and outcomes |

## Publishing

The [i6 project address](https://i6.cims.nyu.edu/~ha2969/final/index.html) serves the files placed directly inside `/web/ha2969/final/`. Upload `index.html`, `styles.css`, `script.js` and the `assets` folder there. Keep the full ZIP, including documentation, for the course submission. For the optional GitHub bonus, include a repository link with the committed project.

## Editorial and design notes

The Shanghai notes reflect on learning Chinese and meeting people. The New York times describe a suggested day and the Abu Dhabi letter looks forward to a future semester. Photographs illustrate the places and are credited to their sources. The digital passport records chapters read. It makes no claim that the reader has traveled to those cities.

The project uses HTML, CSS, JavaScript and SVG. OpenAI Codex assisted with implementation and editing. The development log describes the changes.
# Three-Cities-One-Degree-
