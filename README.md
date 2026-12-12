# Dylan Du · XR portfolio

[Open the portfolio](https://dylandutp.github.io/portfolio/) · [Explore the projects](https://dylandutp.github.io/portfolio/#projects)

The homepage introduces my interaction design work. Select a ship, house or school to see the team’s game, the systems I developed and the relevant moments in each demo.

## Local development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`. Open the local URL ending in `/portfolio/` printed by Astro. Stop the server before switching to a production preview.

- `npm run check` checks the TypeScript and Astro components.
- `npm run build` writes the four static pages to `dist/`.
- `npm run preview` serves that build locally.
- `npm test` starts a local preview on port 4323 and runs Playwright against the built pages. The desktop suite uses an installed Google Chrome plus Playwright Firefox and WebKit. Install the latter two with `npx playwright install firefox webkit`. The CI Chrome project uses Playwright Chromium.
- The test suite checks the player address without sending traffic to YouTube. When updating a video, play it on the live page to check the actual embed.

## Editing the portfolio

The biography lives in `src/pages/index.astro`. Shared navigation and typography live in `src/layouts/Layout.astro` and `src/styles/global.css`. The right side of the desktop biography is intentionally empty.

1. Edit the ordered entries in `src/data/projects.ts`. Give each project a stable slug, team summary, build URL, repository URL, video IDs, tags and personal contributions. Set `privateRepo` for restricted repositories. Each contribution includes a skill, image alt text and a start time in seconds in the personal demo.
2. Put its SVG in `public/icons/<slug>.svg`. Export the artwork in a square view box and align its base with the other illustrations. Place a 16:9 poster named `cover.webp` and numbered gameplay stills starting at `01.webp` in `public/images/<slug>/`.
3. The route in `src/pages/projects/[slug].astro` generates the case study and its next link. The homepage scene currently places three links across the water. If the count changes, adjust the columns, mobile sizing, project-specific effects and fallback in `src/components/ProjectSea.astro`. The WebGL surface is in `src/scripts/sea.ts`.
4. Update the expected routes and video IDs in `tests/portfolio.spec.ts`. Check the live links, mobile layout, keyboard focus, reduced motion and the static scene with WebGL unavailable.

## Publishing

The source branch is `main`. GitHub Actions runs the checks, builds the site, runs Chromium tests and publishes only `dist/` through the GitHub Pages environment. Keep the Pages source set to GitHub Actions. The repository subpath is defined in `astro.config.mjs`. Use `import.meta.env.BASE_URL` for internal links and public assets.

The font is self-hosted Manrope. The interactive surface loads Three.js only near the project selector. The illustrations remain ordinary links with a static SVG water surface when rendering is unavailable. YouTube loads after a visitor activates a demo.
