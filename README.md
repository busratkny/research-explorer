# Research Explorer

Research Explorer is a browser-based scientific publication discovery and analytics app. It searches the [OpenAlex Works API](https://docs.openalex.org/api-entities/works), lets you save papers locally, and summarizes the retrieved results.

## Features

- Search OpenAlex works with year, publication type, citation, Open Access, and sorting filters.
- Paginate search results and open paper details, including DOI and OpenAlex links.
- Save and remove favorite papers; favorites persist in browser LocalStorage.
- Review query totals separately from analytics calculated from the retrieved papers.
- Explore publication trends, citation distributions, publication types, Open Access status, and topics.

## Technology

- React and JavaScript
- Vite
- CSS with responsive layouts and inline SVG charts
- OpenAlex Works API
- LocalStorage for browser-side favorites

OpenAlex API requests are forwarded through a server-side proxy so the API key is never included in browser code. Current OpenAlex access requires an API key; create one in your OpenAlex account and configure it as `OPENALEX_API_KEY` for local development and deployment.

## Local development

Use Node.js 22.12 or newer, or Node.js 20.19 through 20.x, then run:

```sh
npm ci
```

Copy `.env.example` to `.env.local`, replace the placeholder with your key, then start Vite:

```sh
npm run dev
```

`.env.local` is ignored by Git. The development server URL is printed in the terminal.

## Checks and production build

```sh
npm run lint
npm run build
npm run preview
```

The production site is generated in `dist/`. `node_modules/` and `dist/` are excluded by `.gitignore`; commit the source, lockfile, and project configuration to GitHub.

## Deploy to Netlify

Connect the GitHub repository to Netlify and set `OPENALEX_API_KEY` in the site’s environment variables. The included `netlify.toml` configures the build command (`npm run build`), Node.js version, publish directory (`dist`), and serverless function directory. The API key stays in Netlify’s server-side environment and is not committed to GitHub or bundled into the site.
