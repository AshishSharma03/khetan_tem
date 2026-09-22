# Current hero

The hero uses a lightweight image and CSS scroll transitions. Three.js has been removed; the browser no longer downloads GLB models or runs WebGL. Existing models and bake scripts are retained only as source assets.

# Ajeya architectural systems

## Coastal hero

The hero uses the supplied V7 coastal home with a new sunny Blender working copy, locally hosted house geometry, textured coastal landscaping and a real-time Three.js ocean. The visual direction follows `Khetan's Ui.mp4`: oversized lettering, a coastal house composition, rounded navigation and floating controls.

KHETAN transitions to AJEYA in capitals on arrival. A sunny rendered fallback appears immediately, then the actual 3D scene loads automatically. Scrolling the pinned hero moves the camera into the aluminium handle/profile detail; there are no separate Architecture or Explore 3D controls. Palm/plant wind and ocean ripples run in the live scene, with a pause control and reduced-motion support. GPU resources are disposed on unmount, and offscreen rendering pauses. Browser PBR shading approximates the original Cycles materials rather than matching the offline render exactly.

The original Blender source is unchanged. Local authoring files, inspection reports and renders are in ignored `reference/`. `reference/Ajeya_Sunny_Local.blend` is the sunny working copy. The environment uses the source's actual palm/plant/terrain meshes with optimized WebP image maps. No external model service is used. This revision is for local review only: do not push or deploy without the user's explicit instruction.

A responsive Next.js website based on the supplied 20-page Ajeya catalogue. Includes an animated hero, product filters, original technical specification dialogs, FAQ accordion, catalogue download and email enquiry links.

## Run

### Local Cycles bake

The live hero now loads `coastal-home-baked.glb`: 198 original opaque surfaces share a 4096-pixel Cycles diffuse atlas containing material color, direct sunlight and indirect lighting. The bake uses 128 samples and albedo-guided Open Image Denoise. Original per-object procedural coordinates are retained before merging surfaces. The 2048-pixel beach atlas comes from the same sunny scene. These display-referred AgX textures supply emissive color with zero diffuse color in the browser, with tone mapping disabled, to avoid lighting the baked diffuse contribution twice. Glass and aluminium remain live PBR materials, with a scene reflection probe for glazing. The original source rocks are included to match their baked contact shadows.

House geometry and atlas total approximately 8.4 MB; baked beach 1.4 MB; scanned rocks 0.5 MB, in addition to the existing 10.3 MB vegetation environment. Bake metadata and asset hashes are in `public/models/coastal-bake.json` and `coastal-ground-bake.json`. The original source file is unchanged. Offline working copies, EXR bakes and diagnostic renders are in ignored `reference/bake/`.

The hero remains real 3D with wind, water and scroll camera movement. Baked lighting is static; moving foliage does not update baked shadows. Runtime glass/water and simplified vegetation still differ from the full Cycles render. This is a local review build, not a claim of pixel-identical rendering.

The hero is scroll driven: centered KHETAN transitions to AJEYA in front of the home, followed by a camera zoom into the aluminium details. Scrolling back reverses the sequence. The sunny scene includes moving clouds, blue water, no fog and responsive framing. Replay intro returns to the top. The continuous shoreline replaces the exposed terrain edge; a softened source sand texture and reflective water replace the earlier repeating wave material. Water uses the Three.js Water addon and its [example normal texture](https://threejs.org/examples/textures/waternormals.jpg), from the MIT-licensed Three.js project.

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

## Website pages

`/catalogue` presents all six systems with filters and expandable technical sheets, without PDF downloads. `/contact` offers contact numbers, social links and a validated form that opens an email draft; it does not send or store enquiries on a server.

## Private publishing studio

Visit `/admin` to manage blog articles and gallery photos. The local admin account is configured with a salted scrypt hash in ignored `.env.local`. Never commit this file. SQLite posts, sessions and uploaded WebP images are stored together in ignored `.data/ajeya.sqlite`; back up the entire data directory while the server is stopped. Use Node 22.13+ (tested with Node 24). Set `CMS_DATA_DIR` to a permanent writable directory on your Node hosting server, `CMS_ORIGIN` to the exact HTTPS website origin, and configure `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH` in server environment variables. HTTPS is required for production session cookies.

This local SQLite setup cannot publish persistently on Vercel serverless functions. The CMS explicitly rejects Vercel storage use; migrate to a managed database/object store before deploying these admin changes on Vercel. No deployment has been performed.
