import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function isBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '::1' ||
    lower === '[::1]' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

function canvasProxyPlugin(): Plugin {
  return {
    name: 'canvas-lms-proxy',
    configureServer(server) {
      server.middlewares.use('/api/canvas-proxy', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        let rawBody = '';
        req.on('data', (chunk) => {
          rawBody += chunk;
          if (rawBody.length > 64 * 1024) {
            res.statusCode = 413;
            res.end(JSON.stringify({ error: 'Payload too large' }));
            req.destroy();
          }
        });

        req.on('end', async () => {
          res.setHeader('Content-Type', 'application/json');
          try {
            const parsed = JSON.parse(rawBody || '{}') as {
              baseUrl?: string;
              token?: string;
              path?: string;
            };
            const baseUrlRaw = (parsed.baseUrl || '').trim().replace(/\/+$/, '');
            const token = (parsed.token || '').trim();
            const path = (parsed.path || '').trim();

            if (!baseUrlRaw || !token || !path) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Missing baseUrl, token, or path' }));
              return;
            }

            let base: URL;
            try {
              base = new URL(baseUrlRaw);
            } catch {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Invalid Canvas URL' }));
              return;
            }

            if (base.protocol !== 'https:' || isBlockedHost(base.hostname)) {
              res.statusCode = 400;
              res.end(
                JSON.stringify({ error: 'Canvas URL must be a public https:// domain' })
              );
              return;
            }

            if (!/^\/api\/v1\/courses(\/|$|\?)/.test(path)) {
              res.statusCode = 400;
              res.end(
                JSON.stringify({ error: 'Only read-only Canvas courses/assignments paths are allowed' })
              );
              return;
            }

            const targetUrl = `${base.origin}${path}`;
            const upstream = await fetch(targetUrl, {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
              },
            });

            const text = await upstream.text();
            res.statusCode = upstream.status;
            res.end(text);
          } catch (err) {
            res.statusCode = 502;
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Unable to reach Canvas server',
              })
            );
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), canvasProxyPlugin()],
});
