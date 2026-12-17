# ln-animada: Animated Landing Pages

A Claude Code skill that builds a one-page website that plays like a short film: layered scenes move at different speeds as the visitor scrolls.

## How it works

1. **Image prompts.** Describe the business, even in one line. The skill writes a prompt for every image the page needs.
2. **Finished page.** Add the images to the project. The skill optimizes them, adapts the template, tests the page and packs it in a zip ready to publish.

## Features

- **Layered 2.5D parallax** with transitions between scenes and smooth scrolling
- **Ambient animations**, with a button to turn them off
- **Horizontal gallery** with light thumbnails and a full-size viewer
- **WhatsApp booking form** that writes the message for the client
- **Pre-rendered HTML** and images that load in the order of the scroll
- **Two templates**: React with Vite, or plain HTML, CSS and JavaScript

## Use it

```text
/ln-animada a barber shop in Lima called Filo
```

The React template needs [Node.js](https://nodejs.org). The WhatsApp number and Instagram account go in `src/content.js`, and come empty. The templates use a fictional tattoo studio, Estudio Norte, as sample content, without images.

## Contents

| Path | What it holds |
| --- | --- |
| `SKILL.md` | The full process for Claude |
| `assets/` | The two page templates |
| `references/` | Scroll engine, React, image prompts and publishing guides |
| `scripts/` | Image optimization, thumbnails, local server and zip |

## Credits

The layered scroll idea follows the `nano-banana-parallax` skill from demolab.
