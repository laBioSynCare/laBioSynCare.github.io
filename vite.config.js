import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { sveltekit } from '@sveltejs/kit/vite'
import { defineConfig } from 'vite'
import { canonicalBase, deploymentBase } from './deployment.config.js'

// GitHub Pages resolves `/dir/` to `/dir/index.html`; the dev server does not,
// so a static directory index is reachable in production and 404s locally. That
// is how `/ontology/docs/` — the WIDOCO reference, linked from the entrance, the
// About page and the top-bar menu — stayed broken under `make dev` even after a
// placeholder was added for exactly this reason. Dev only: the production build
// is served by the real host and never sees this.
const staticDirectoryIndex = {
  name: 'bsc-static-directory-index',
  apply: 'serve',
  // `pre`, and first in the array: plugin middlewares are installed in plugin
  // order, and SvelteKit's own 404 answers the request before any middleware
  // registered after it can rewrite the URL.
  enforce: 'pre',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const [path, query = ''] = (req.url ?? '').split('?')
      const unmountedPath = deploymentBase === ''
        ? path
        : path === deploymentBase
          ? '/'
          : path.startsWith(`${deploymentBase}/`)
            ? path.slice(deploymentBase.length)
            : null

      if (
        unmountedPath?.endsWith('/') &&
        existsSync(join('static', unmountedPath.slice(1), 'index.html'))
      ) {
        req.url = `${path}index.html${query && `?${query}`}`
      }
      next()
    })
  },
}

export default defineConfig({
  plugins: [staticDirectoryIndex, sveltekit()],

  // Application code and command-line RDF tooling share source inventories.
  // Inject the browser mount at compile time instead of importing `$app/paths`
  // into those inventories: direct Node validators then keep logical `/...`
  // repository paths while every Vite-built browser URL receives one base.
  define: {
    'globalThis.__SSTIM_DEPLOYMENT_BASE__': JSON.stringify(deploymentBase),
    'globalThis.__SSTIM_CANONICAL_BASE__': JSON.stringify(canonicalBase),
  },

  // Vite loads `.env` from the project root in every mode, so unsetting
  // VITE_FIREBASE_* in the shell is not enough to produce a genuinely
  // unconfigured build — a developer's local .env still gets inlined.
  // `make smoke-static` points this at an empty directory to build the app
  // exactly as a third party without credentials would. Never set it by hand;
  // leaving it unset keeps the normal root-.env behaviour.
  envDir: process.env.BSC_ENV_DIR || undefined,

  // SvelteKit sets publicDir automatically; explicit override is not needed.
  // static/ is served at the root in both dev and production (dist/).
  // Ontology .ttl files placed in static/ontology/ are served same-origin,
  // satisfying COEP (require-corp). See CLAUDE.md §9 and src/README.md.

  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },

  build: {
    target: 'es2022',
  },

  test: {
    // Several suites run real SHACL validation over the parsed ontology modules,
    // which takes 1–2 s alone and has been observed above 5 s when the rest of
    // the suite competes for CPU. Those are slow correct runs, not hangs, and
    // against Vitest's 5 s default they surface as an intermittent "timed out"
    // that says nothing about the ontology — and, worse, moves between files, so
    // raising it per-test just relocates the flake.
    testTimeout: 30_000,
    // examples/tools/jspsych-assr.js imports the builder the way an adopter
    // would, by its published name. The suite runs it against this checkout's
    // source, so the example is tested before it is published, not after.
    // The bare '@sstim/core' comes last: an alias matches its subpaths too, so
    // it must not see '@sstim/core/session' first. @sstim/mcp loads it for
    // sstim_validate.
    alias: {
      '@sstim/core/session': fileURLToPath(new URL('./packages/sstim-js/src/session.js', import.meta.url)),
      '@sstim/core/terms': fileURLToPath(new URL('./packages/sstim-js/src/terms.js', import.meta.url)),
      '@sstim/core': fileURLToPath(new URL('./packages/sstim-js/src/index.js', import.meta.url)),
    },
  },
})
