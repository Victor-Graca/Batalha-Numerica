import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PIXEL_ART_DIR = path.resolve(__dirname, 'personagens_pixel_art');

const MIME_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.bmp': 'image/bmp',
  '.svg': 'image/svg+xml',
};

/**
 * Serve arquivos de `personagens_pixel_art/` diretamente em `/personagens_pixel_art/...`
 * tanto no dev server quanto no build final, mantendo a pasta original intacta.
 */
function servePixelArtPlugin(): Plugin {
  return {
    name: 'serve-personagens-pixel-art',
    configureServer(server) {
      server.middlewares.use('/personagens_pixel_art', (req, res, next) => {
        if (!req.url) return next();
        const cleanUrl = decodeURIComponent(req.url.split('?')[0]);
        const safePath = path.normalize(cleanUrl).replace(/^(\.\.(\/|\\|$))+/, '');
        const fullPath = path.join(PIXEL_ART_DIR, safePath);

        if (!fullPath.startsWith(PIXEL_ART_DIR)) {
          res.statusCode = 403;
          res.end('Forbidden');
          return;
        }

        if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
          const ext = path.extname(fullPath).toLowerCase();
          res.setHeader('Content-Type', MIME_TYPES[ext] ?? 'application/octet-stream');
          fs.createReadStream(fullPath).pipe(res);
          return;
        }
        next();
      });
    },
    closeBundle() {
      if (!fs.existsSync(PIXEL_ART_DIR)) return;
      const outDir = path.resolve(__dirname, 'dist', 'personagens_pixel_art');
      fs.cpSync(PIXEL_ART_DIR, outDir, { recursive: true });
    },
  };
}

export default defineConfig({
  plugins: [react(), servePixelArtPlugin()],
  server: {
    port: 5173,
    open: false,
  },
});
