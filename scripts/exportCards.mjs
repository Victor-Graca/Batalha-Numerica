import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(PROJECT_ROOT, 'cartas');

// Proporção exata 63:88 -> 252x352 CSS px com deviceScaleFactor=3 => 756x1056 px (~305 DPI)
const CARD_CSS_W = 252;
const CARD_CSS_H = 352;
const DEVICE_SCALE = 3;

function findBrowserExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    'chromium',
    'chromium-browser',
    'google-chrome',
    'google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (path.isAbsolute(candidate)) {
      if (fs.existsSync(candidate)) return candidate;
      continue;
    }
    try {
      const resolved = execFileSync('which', [candidate], { encoding: 'utf8' }).trim();
      if (resolved) return resolved;
    } catch {
      // tenta próximo
    }
  }

  throw new Error(
    'Nenhum navegador Chromium/Chrome encontrado. Instale chromium ou defina CHROME_PATH.',
  );
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener('open', () => resolve());
      this.ws.addEventListener('error', (err) => reject(err));
      this.ws.addEventListener('message', (event) => {
        const msg = JSON.parse(String(event.data));
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(`CDP ${msg.error.code}: ${msg.error.message}`));
          else res(msg.result);
        } else if (msg.method && this.listeners.has(msg.method)) {
          for (const fn of this.listeners.get(msg.method)) {
            fn(msg.params);
          }
        }
      });
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  once(method, timeoutMs = 20000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Timeout aguardando evento CDP: ${method}`));
      }, timeoutMs);

      const handler = (params) => {
        clearTimeout(timer);
        const set = this.listeners.get(method);
        if (set) set.delete(handler);
        resolve(params);
      };

      if (!this.listeners.has(method)) {
        this.listeners.set(method, new Set());
      }
      this.listeners.get(method).add(handler);
    });
  }

  close() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.close();
    }
  }
}

async function launchChromium(executable) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'batalha-numerica-cdp-'));
  const proc = spawn(
    executable,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--hide-scrollbars',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );

  const port = await new Promise((resolve, reject) => {
    let stderrBuf = '';
    const timer = setTimeout(() => {
      reject(new Error(`Timeout iniciando Chromium.\n${stderrBuf}`));
    }, 15000);

    proc.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString();
      const match = stderrBuf.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//);
      if (match) {
        clearTimeout(timer);
        resolve(Number(match[1]));
      }
    });

    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chromium encerrou prematuramente (code=${code}).\n${stderrBuf}`));
    });
  });

  const cleanup = () => {
    try {
      proc.kill('SIGTERM');
    } catch {
      // ignora
    }
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // ignora
    }
  };

  return { port, cleanup };
}

async function main() {
  const browserExecutable = findBrowserExecutable();
  const viteServer = await createServer({
    root: PROJECT_ROOT,
    logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, strictPort: false },
  });

  await viteServer.listen();
  const address = viteServer.httpServer.address();
  const port = typeof address === 'object' && address ? address.port : 5173;
  const exportUrl = `http://127.0.0.1:${port}/?exportCards=1`;

  let browser;
  let cdp;

  try {
    browser = await launchChromium(browserExecutable);

    const targetsRes = await fetch(`http://127.0.0.1:${browser.port}/json/list`);
    const targets = await targetsRes.json();
    const pageTarget = targets.find((t) => t.type === 'page') ?? targets[0];
    if (!pageTarget?.webSocketDebuggerUrl) {
      throw new Error('Não foi possível localizar target de página no Chromium.');
    }

    cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1400,
      height: 5800,
      deviceScaleFactor: DEVICE_SCALE,
      mobile: false,
    });
    await cdp.send('Emulation.setDefaultBackgroundColorOverride', {
      color: { r: 0, g: 0, b: 0, a: 0 },
    });

    const loaded = cdp.once('Page.loadEventFired');
    await cdp.send('Page.navigate', { url: exportUrl });
    await loaded;

    // Aguarda fontes web (ou fallback) e todas as pixel arts carregarem completamente
    const cardsMetaResult = await cdp.send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        if (document.fonts && document.fonts.ready) {
          await Promise.race([
            document.fonts.ready,
            new Promise((r) => setTimeout(r, 4000)),
          ]);
        }
        const imgs = Array.from(document.querySelectorAll('img'));
        await Promise.all(
          imgs.map((img) => {
            if (img.complete && img.naturalWidth > 0) return Promise.resolve();
            return new Promise((resolve) => {
              img.addEventListener('load', resolve, { once: true });
              img.addEventListener('error', resolve, { once: true });
              setTimeout(resolve, 4000);
            });
          })
        );
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

        const failedImgs = imgs
          .filter((img) => img.naturalWidth === 0)
          .map((img) => img.getAttribute('src'));

        const slots = Array.from(document.querySelectorAll('[data-export-path]')).map((el) => {
          const rect = el.getBoundingClientRect();
          return {
            exportPath: el.getAttribute('data-export-path'),
            x: rect.left + window.scrollX,
            y: rect.top + window.scrollY,
            width: rect.width,
            height: rect.height,
          };
        });

        return { slots, failedImgs };
      })()`,
    });

    const { slots, failedImgs } = cardsMetaResult.result.value;
    if (failedImgs.length > 0) {
      throw new Error(`Falha ao carregar imagens: ${failedImgs.join(', ')}`);
    }

    fs.mkdirSync(OUTPUT_DIR, { recursive: true });

    let exportedCount = 0;
    for (const slot of slots) {
      const targetPath = path.join(OUTPUT_DIR, slot.exportPath);
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });

      const { data } = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
        captureBeyondViewport: true,
        clip: {
          x: slot.x,
          y: slot.y,
          width: CARD_CSS_W,
          height: CARD_CSS_H,
          scale: 1,
        },
      });

      fs.writeFileSync(targetPath, Buffer.from(data, 'base64'));
      exportedCount++;
      console.log(`Carta salva: cartas/${slot.exportPath}`);
    }

    console.log(
      `\nTotal exportado: ${exportedCount} cartas (${CARD_CSS_W * DEVICE_SCALE}x${CARD_CSS_H * DEVICE_SCALE}px | proporção exata 63:88).`,
    );
  } finally {
    cdp?.close();
    browser?.cleanup();
    await viteServer.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
