# Precedent School & College, Attock

React, TypeScript, Vite and Tailwind website with React Router.

```sh
npm install
npm run dev      # opens on http://localhost:8443
npm run build    # writes the finished site to dist/
```

## Connect SoftSchool

The site starts with sample content (`VITE_DATA=demo` in `.env`). To show what you manage in SoftSchool:

1. In SoftSchool, open Settings, Website Management, API Keys & Docs. Turn the API on and add your website's address.
2. In `.env`, check the School ID and public key for each campus. The Dhok Sharfa Branch needs its own.
3. Set `VITE_DATA=live` and run `npm run build` again.

`.env` is not saved to Git, so add the same four keys and `VITE_DATA` in your web host's environment settings. The public key is visible to visitors once the site is live. SoftSchool allows this because it only reads public content. Never put the API password here.

A campus with no key keeps showing its sample content and the yellow preview line. In live mode a section that is empty or fails to load is never filled with sample content.

Used: every section in the API document except student results. `All website content` is not called because the site asks for each section separately, only when a page needs it, and keeps it for ten minutes.

## Where to change things

- `public/images/hero-main.jpg` and `hero-dhoksharfa.jpg`: the large home page picture for each campus. Replace the file and keep its name. A landscape photo at least 1920 pixels wide works best. In live mode, upload it in SoftSchool under Hero Section instead.
- `src/campus.tsx`: campus names, WhatsApp numbers, Facebook and TikTok links, and admission fee. SoftSchool does not provide these.
- `src/data/main.ts` and `src/data/dhoksharfa.ts`: sample content for each campus.
- `src/site.ts`: the SoftSchool credit and logo, learning stages and the menu.
- `src/index.css`: theme colours, at the top.
- `src/textSize.ts`: the three text sizes visitors can choose.
- `src/pages/`: one file for each part of the site.

To add a third campus, copy one entry in `campuses` in `src/campus.tsx` and give it its own `base` address.

## How moving around works

- **Page links** (`PageLink`) change the page without reloading the browser. Back returns to the same scroll position.
- **Side panels** (`PanelLink`) open over the current page. Each has a link that can be shared, such as `/?panel=fees`.
- **Scrolling** is used for the home page and for reading within a page.

## Putting it online

Upload `dist/` to a static host. The host must serve `index.html` for every address, or refreshing `/about` will show an error. `public/_redirects` (Netlify) and `vercel.json` (Vercel) already do this. For a subfolder, build with `npm run build -- --base=/your-folder/`.

WebP photos are deliberately kept out of Git LFS in `.gitattributes`. With LFS, ZIP downloads and some hosts receive small text files in place of the photos.

Main Campus facts and all photos come from the [original school site](https://hananrahimdev.github.io/precedent/) as of March 2025. The Dhok Sharfa Branch pages use photos from the same collection as stand-ins.
