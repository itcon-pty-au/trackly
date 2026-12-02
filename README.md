# Trackly Website

Official website for Trackly - Your flexible metrics tracking companion.

## Tech Stack

- **Framework**: Astro 5.x
- **Styling**: Tailwind CSS 3.x
- **Design**: Material Design 3
- **Deployment**: GitHub Pages via `.github/workflows/deploy.yml` (served under `/trackly`, see `astro.config.mjs`)

## Development

### Prerequisites

- Node.js 18.20.8+ or 20.3.0+ or 22.0.0+
- npm 9.6.5+

### Getting Started

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The site will be available at `http://localhost:4321`

### Build

To create a production build:

```bash
npm run build
```

The built site will be in the `dist/` folder.

### Preview Production Build

To preview the production build locally:

```bash
npm run preview
```

## Project Structure

```
website/
├── public/              # Static assets (images, favicon, etc.)
├── src/
│   ├── layouts/         # Page layouts
│   │   └── Layout.astro # Main layout with nav and footer
│   ├── pages/           # Page routes
│   │   ├── index.astro      # Home page
│   │   ├── features.astro   # Features page
│   │   ├── screenshots.astro # Screenshots gallery
│   │   └── privacy.astro    # Privacy policy
│   ├── config.ts        # Play Store URL, app version, URL helpers
│   └── styles/
│       └── global.css   # Global styles with Material 3 tokens
├── astro.config.mjs     # Astro configuration
├── tailwind.config.mjs  # Tailwind configuration with Material 3 colors
└── package.json
```

## Adding Screenshots

To add actual app screenshots:

1. Export screenshots from your Android device (preferably with transparent backgrounds or matching Material 3 theme)
2. Optimize images for web (WebP format recommended)
3. Place images in `public/` folder
4. Update `src/pages/screenshots.astro` to reference the actual image files
5. Update `src/pages/index.astro` hero section with a hero screenshot

Recommended screenshot specifications:
- Format: WebP or PNG
- Aspect ratio: 9:16 (mobile portrait)
- Width: 400-600px (will be responsive)
- Optimize file size (use tools like Squoosh or TinyPNG)

## Customization

### Colors

Material 3 colors are defined in `tailwind.config.mjs`. To match the exact colors from your Android app:

1. Extract color values from `app/src/main/java/com/trackly/ui/theme/Color.kt`
2. Update the color tokens in `tailwind.config.mjs`

### Content

- **Home page**: `src/pages/index.astro`
- **Features**: `src/pages/features.astro`
- **Screenshots**: `src/pages/screenshots.astro`
- **Privacy Policy**: `src/pages/privacy.astro`

### Download link and app version

Set `PLAY_STORE_URL`, `APP_VERSION` and `MIN_ANDROID` in `src/config.ts`. While
`PLAY_STORE_URL` is empty the download button shows "Coming soon to Google Play".

### Templates

Each file in `public/templates/` is a template the app can import by URL. The
Templates page is generated from those files, so adding a JSON file adds a card.

### Navigation

Update navigation links in `src/layouts/Layout.astro`

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Vercel will auto-detect Astro and deploy

### Netlify

1. Connect your Git repository
2. Build command: `npm run build`
3. Publish directory: `dist`

### GitHub Pages

1. Add build script to `.github/workflows/deploy.yml`
2. Configure GitHub Pages to use GitHub Actions
3. Push to main branch to trigger deployment

### Manual Deployment

After running `npm run build`, upload the contents of the `dist/` folder to any static hosting service.

## License

Copyright © 2025 Trackly. All rights reserved.

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
