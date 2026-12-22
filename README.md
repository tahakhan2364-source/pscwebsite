# Precedent School & College, Attock

Responsive React, TypeScript, Vite and Tailwind website with React Router, Framer Motion and Lucide icons.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm exec tsc --noEmit
pnpm build
```

Deploy `dist/` to a static host with an SPA fallback to `index.html` for direct links to routes. For a subdirectory, use `pnpm build --base=/your-directory/` and configure the fallback under that directory.

The admissions planner is a browser-only checklist generator. It does not submit applications, take payments or book visits. Confirm admissions availability, contact details, fees and transport arrangements before publishing.

The supplied [school reference site](https://hananrahimdev.github.io/precedent/) is the source of the logo, school photography and published school information. Images are bundled locally in WebP format.
