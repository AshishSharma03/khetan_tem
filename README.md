# Ajeya architectural systems

## Coastal hero

The hero uses the supplied coastal-home render and a locally hosted 6.3 MB GLB exported from the supplied V7 Blender source. The visual direction follows `Khetan's Ui.mp4`: oversized lettering, a coastal house composition, rounded navigation and floating controls. The Three.js viewer is adapted from the supplied `Web_Component/src/three-coastal-viewer.js`.

The render appears immediately; Three.js and the model load only when the visitor selects **Explore the home in 3D**. The viewer supports orbiting, architecture/detail camera transitions, illustrative black/bronze finishes and a return to the coastal render. Browser rendering approximates the Blender materials. Reduced motion is respected, and GPU resources are disposed when the view closes. The original Blender source is unchanged.

A responsive Next.js website based on the supplied 20-page Ajeya catalogue. Includes an animated hero, product filters, original technical specification dialogs, FAQ accordion, catalogue download and email enquiry links.

## Run

```sh
npm install
npm run dev
```

Open http://localhost:3000. For production, run `npm run build` then `npm start`.

Product images and technical sheets are extracted from the supplied catalogue. The enquiry link opens the user's email application addressed to the catalogue's sales email; there is no backend enquiry service. Fonts load from Google Fonts with local system fallbacks. Motion respects the reduced-motion accessibility preference.

## Deploy on Vercel

1. Push the website source, including `package-lock.json`, `vercel.json` and the entire `public` folder, to your Git repository.
2. Import that repository in Vercel.
3. If the repository contains the parent KXE folder, select `temrprory website` as the Root Directory. If the website files are at the repository root, leave Root Directory as `.`.
4. The included `vercel.json` selects Next.js, installs with `npm ci`, and builds with `npm run build`. Leave Output Directory at the framework default.
5. Click Deploy. This website does not require environment variables.

For a CLI deployment, run `npx vercel` from this website folder for a preview, or `npx vercel --prod` for production. Reference page renders and test artifacts are excluded from CLI uploads through `.vercelignore`.

Configuration reference: https://vercel.com/docs/project-configuration
