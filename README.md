# Nikhil Patil — Portfolio

An animated one-page portfolio built with **Next.js 15**, **React 19**, **Tailwind CSS 4**, **Framer Motion** and **Swiper** — laid out after [sanidhyy/modern-portfolio](https://github.com/sanidhyy/modern-portfolio), with a white background and yellow highlights.

Sections: Home · About · Services · Work · Experience · Contact. The side nav (bottom bar on phones) scrolls to each section and highlights the one on screen; content fades in as you scroll.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

For a production build: `npm run build`, then `npx serve out` to view it. The site is a static export, so `npm start` does not work.

## Make changes

All content lives in **`lib/data.ts`** (taken from the resume): contact details, summary, counters, skills, tools, education, services, projects and work experience.

- **Portrait:** the hero shows `public/avatar-800.webp` and `public/avatar-480.webp` (transparent). Replace both files to change it, or set `avatar: null` in `site` to show the animated orb with your initials instead.
- **LinkedIn / GitHub:** paste the URLs into `socials` — links left empty are hidden.
- **Project screenshots:** live screenshots are in `public/projects/`. Add `image: "/projects/<file>.webp"` to a project to use one; without it a gradient thumbnail is generated from `colors` and the icon.
- **Contact form:** sends messages to your inbox through [Web3Forms](https://web3forms.com), using the public `web3formsKey` in `lib/data.ts`. hCaptcha blocks bots, but only if it is also selected as the spam protection in the Web3Forms form settings. If the key is empty, the form opens the visitor's email app instead.
- **New outside services:** the site has a Content Security Policy, added to the built pages by `scripts/add-csp.mjs`. To use a new outside script, font, image host or API, allow its address there or the browser will block it.
- **SEO:** the search title, description and share image are in `seo` in `lib/data.ts`. The structured data is in `app/page.tsx`, and the sitemap and robots files are made at build time from `app/sitemap.ts` and `app/robots.ts`. If the web address changes, update `seo.url`.
- **Colours:** the yellow highlight, text and background tones are in `app/globals.css` under `@theme`. Wrap any word in `<span className="highlight">` to give it the yellow marker effect.
- **Favicon:** `app/icon.svg`.

## Deploy

Run `npm run deploy`. It builds the site and force-pushes the result to the `gh-pages` branch, which GitHub Pages serves at https://nikhil3297.github.io/. Pushing to `main` alone does not update the live site.

## Structure

```
app/                  layout, the single page, global styles
components/sections/  Hero, About, Services, Work, Experience, Contact
components/           Header, Nav, Footer, sliders, particles, avatar and decorative pieces
lib/data.ts           all site content
scripts/add-csp.mjs   adds the Content Security Policy after each build
public/projects/      project screenshots
variants.ts           shared Framer Motion fade-in + scroll-reveal settings
```
