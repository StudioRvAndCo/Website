<div align="center">
  <img src=".github/logo.webp" alt="Studio Rv & Co logo" width="112px">

  <h1>Website</h1>

  <a href="https://github.com/StudioRvAndCo/Website">Website</a> of the Studio Rv & Co association. <br />
  <a href="https://rvandco.fr"><b>Visit »</b></a>

  <div align="center">
    <a href="https://rvandco.fr">
      <img src=".github/screenshot.webp" alt="Website screenshot">
    </a>
  </div>
</div>

## ⭐️ Features

- 🎬 Every production has its own page, in its own colors, and every video has its own URL
- 🗓️ Catalogue with filters and timeline of all the productions
- 🗣️ French and English versions, without a language code in the URL
- 🔴 Twitch live alert and YouTube statistics
- 🪶 Lightweight: static pages, AVIF images, self-hosted font, YouTube loaded only on click
- ♿ Keyboard navigation, readable contrasts and reduced motion support
- 📱 Responsive

## 📚 Tech Stack

- [Astro](https://astro.build/)
- [Cloudflare Workers](https://workers.cloudflare.com/)
- [Plausible](https://plausible.io/)
- [Vitest](https://vitest.dev/)

## 🗂️ Structure

| Path                      | Content                                                      |
| :------------------------ | :----------------------------------------------------------- |
| `src/content/productions` | One folder per production: texts, colors, videos and images  |
| `src/data`                | Members, activities, social networks and legal notice        |
| `src/lib/textes.ts`       | Interface texts, in French and in English                    |
| `src/pages`               | Pages, each one generated in both languages                  |
| `src/scripts`             | Small browser scripts: menu, player, filter, transitions     |
| `src/worker`              | Cloudflare Worker: language choice, `/api/sync`, `/api/direct` |
| `test`                    | Unit tests, and checks of the generated site in `test/site`  |

### Add a production

1. Create a folder in `src/content/productions`. Its name is the end of the URL.
2. Put the images in it, with an `index.yaml` file copied from a similar production.
3. Fill in the fields. They are all described in `src/content.config.ts`, and a mistake stops the build with an explanation.
4. Add the folder name to the `aDecouvrir` list of other productions to have it suggested there.

The production page, one page per video, the catalogue, the timeline and the sitemap follow automatically.
The home page shows a hand-picked selection, set in `src/pages/[...langue]/index.astro`.

Texts between brackets, such as `[à compléter]`, are still to be written.

### Languages

Astro generates each page twice, for example `/catalogue/` and `/en/catalogue/`. Visitors only ever see `/catalogue/`:
the Worker reads the `langue` cookie, set by the FR / EN selector, and serves the matching version.
Search engines do not send cookies, so they only index the French version.

### Data synchronization

An external service calls `POST /api/sync` with the `x-api-key` header to store the YouTube statistics and the Twitch live
stream in Cloudflare KV. Pages read them from `/api/direct`. The required variables are listed in `.env.example`.

## 🎨 Color Reference

Common pages use the colors below. Each production replaces them with its own (`couleurs` in its `index.yaml`).

| Color           | Hex                                                              | Description                  |
| :-------------- | :--------------------------------------------------------------- | :--------------------------- |
| Text color      | ![#F4F1EE](https://placehold.co/15x15/F4F1EE/F4F1EE.png) `#F4F1EE` | Titles, texts, light buttons |
| Secondary color | ![#C4BDB8](https://placehold.co/15x15/C4BDB8/C4BDB8.png) `#C4BDB8` | Details and descriptions     |
| Accent color    | ![#FF8F86](https://placehold.co/15x15/FF8F86/FF8F86.png) `#FF8F86` | Key information, hovered links |
| Red             | ![#B80F0F](https://placehold.co/15x15/B80F0F/B80F0F.png) `#B80F0F` | Main buttons                 |
| Background      | ![#181717](https://placehold.co/15x15/181717/181717.png) `#181717` | Global background            |

## ⚙️ Scripts

This project use [pnpm](https://pnpm.io) as package manager.
You can also use [npm](https://www.npmjs.com) but you have to edit commands from documentation to make it work properly.

| Command          | Action                                              |
| :--------------- | :-------------------------------------------------- |
| `pnpm install`   | Installs dependencies                               |
| `pnpm dev`       | Starts local dev server at `localhost:4321`         |
| `pnpm check`     | Scan source files for warnings and errors           |
| `pnpm test`      | Run unit tests                                      |
| `pnpm coverage`  | Preview code coverage from unit tests               |
| `pnpm build`     | Build your production site to `./dist/`             |
| `pnpm test:dist` | Check the built site: links, SEO, accessibility     |
| `pnpm preview`   | Build, then run the site locally with the Worker    |
| `pnpm deploy`    | Build and deploy project to Cloudflare Workers      |

## 💼 License

GNU AGPLv3 © [Mathis Serrieres Maniecki](https://github.com/Minarox)
