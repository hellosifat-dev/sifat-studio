# Sifat Ahmed’s studio

[Live portfolio](https://sifat-studio.sifat.codes/) · [Desktop](docs/studio.jpg) · [Mobile](docs/phone.jpg) · [MIT license](LICENSE)

![The evening workspace](docs/studio.jpg)

Explore the desk with a mouse, touch or keyboard. Select the hint to reveal the object names. On small screens swipe across the desk, or use the shortcuts. The Menu opens every section directly. Esc returns from a case study or note, then closes the panel. Ambience is opt-in and synthesized locally.

## Local development

Use Node.js 24 or newer and npm. The production assets are included.

```sh
npm ci
npm run dev
```

The development server defaults to port 3000. For a production preview, run the following.

```sh
npm run typecheck
npm run build
npm start
```

Open [127.0.0.1:3271](http://127.0.0.1:3271). Set PORT to change the preview port. The preview server applies the same content security policy as the included web server configuration.

Run `npm test` after the build. The suite uses Chrome and starts the preview if needed. Set PLAYWRIGHT_CHANNEL to chromium to use a Playwright browser, and TEST_URL to test an existing deployment. Tests cover rendering, camera transitions, desktop and mobile controls, screenshots, terminal history, case studies, navigation, reduced motion, accessibility and the non-WebGL path.

## Deployment

The Next.js App Router generates a static export. Set NEXT_PUBLIC_SITE_URL to the final origin before building if hosting on a different domain. Serve the complete contents of out at the domain root. Keep the _next directory and binary assets intact. The site has no API secrets or remote execution service.

For Docker, build from this directory and map the unprivileged web server's port 8080. The Docker build accepts NEXT_PUBLIC_SITE_URL as a build argument.

```sh
docker build -t sifat-studio .
docker run --rm -p 127.0.0.1:8080:8080 sifat-studio
```

The live site uses the exported files directly. See deploy/studio.conf for the equivalent container configuration. Allow same-origin assets, WebAssembly compilation and blob workers. The Basis Universal JS glue has two static Embind call bridges to work with a policy that disallows dynamic JavaScript evaluation. If upgrading Three, review and run `node tools/transcoder.mjs` and repeat the browser tests.

## Content

- src/content.ts contains the project copy, links, writing and hotspot coordinates. src/components/Panel.tsx holds the biography, roadmap, lab, phone demo and command responses.
- Add a supplied CV as `public/Sifat-Ahmed-CV.pdf` before the build to enable its download link.
- The Syncora demo uses five existing SyncAura screenshots. Select a tab, swipe or use the previous and next controls. The web app link opens the actual service.
- The terminal only reads a map of seven commands including clear. Input is bounded, kept in memory and rendered as text.
- The contact link opens the visitor's mail client.

## Scene and assets

Blender Cycles renders the original geometry, physically based surfaces, soft shadows and two lighting setups. The web renderer uses projective shading on the exported GLB meshes. Day and evening light are blended in real time. A second pair of KTX2 textures supplies the background revealed by camera movement. The camera follows a limited path to keep the projections aligned. Three.js renders on demand. The small model is simplified with meshoptimizer and the mobile textures are downsampled. The static fallback preserves all content and interactions.

To regenerate the scene use Blender 5.3, the Basis Universal encoder (basisu 1.16.3 on PATH), and a render directory. The original render used Windows with Consolas and Segoe Print for the desk details. Other fonts can change their appearance.

```sh
mkdir render
npm run art
blender -b -t 8 --factory-startup -P tools/studio.py -- model
blender -b -t 8 --factory-startup -P tools/studio.py -- night
blender -b -t 8 --factory-startup -P tools/studio.py -- day
npm run compress
```

The desktop wallpaper, editor and printed notes are created by tools/details.mjs. The window backgrounds are synthetic views of Dhaka. Their creation prompts are in [art/PROMPTS.md](art/PROMPTS.md).

## License

Copyright © 2026 Sifat Ahmed. The original source code, including the Blender scene scripts, is available under the [MIT License](LICENSE). Keep the copyright and license notice with copies of the code.

Sifat Ahmed reserves the rights to his portrait, personal writing, branding and application screenshots. These materials are excluded from the MIT license. When adapting the portfolio, replace them and the contact details with your own.

Surface maps and the studio environment are from [Poly Haven](https://polyhaven.com/) under CC0. Third-party components retain their own licenses, including [Basis Universal](docs/BASIS-LICENSE.txt), [Three.js](docs/THREE-LICENSE.txt), [Inter](docs/INTER-LICENSE.txt), [IBM Plex Mono](docs/PLEX-LICENSE.txt) and [GSAP](https://gsap.com/standard-license/).
