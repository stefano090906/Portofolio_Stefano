import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Built-in local CMS file-writer middleware during `npm run dev`:
 * Saving inside `/admin` automatically writes to `public/portfolio-config.json`
 * so changes persist permanently to disk and are ready for static deployment (Vercel/Netlify/GitHub Pages).
 */
function portfolioMasterSavePlugin(): Plugin {
  return {
    name: 'portfolio-master-save',
    configureServer(server) {
      server.middlewares.use('/__api/save-config', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
          return;
        }

        let body = '';
        req.on('data', (chunk) => {
          body += chunk.toString();
        });

        req.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            const targetPath = path.resolve(process.cwd(), 'public', 'portfolio-config.json');
            fs.writeFileSync(targetPath, JSON.stringify(parsed, null, 2), 'utf-8');
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true, savedTo: 'public/portfolio-config.json' }));
          } catch (err) {
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 400;
            res.end(
              JSON.stringify({
                ok: false,
                error: err instanceof Error ? err.message : 'Invalid JSON payload',
              })
            );
          }
        });
      });
    },
  };
}

function githubPagesSpaFallbackPlugin(): Plugin {
  return {
    name: 'github-pages-spa-fallback',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const indexFile = path.join(distDir, 'index.html');
      const notFoundFile = path.join(distDir, '404.html');
      if (fs.existsSync(indexFile)) {
        fs.copyFileSync(indexFile, notFoundFile);
      }
    },
  };
}

const rawBase = process.env.VITE_BASE_PATH || '/';
const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

export default defineConfig({
  base: normalizedBase,
  plugins: [react(), portfolioMasterSavePlugin(), githubPagesSpaFallbackPlugin()],
});
