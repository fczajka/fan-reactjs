import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';
import { GET as searchFoods } from './api/search';

// Serves the Vercel functions from api/ on the Vite dev and preview servers.
function apiRoutes(): Plugin {
  const handler: Connect.NextHandleFunction = (req, res) => {
    const url = new URL(req.originalUrl ?? '/', 'http://localhost');
    searchFoods(new Request(url))
      .then(async (response) => {
        res.statusCode = response.status;
        response.headers.forEach((value, key) => res.setHeader(key, value));
        res.end(await response.text());
      })
      .catch((error: unknown) => {
        console.error(error);
        res.statusCode = 500;
        res.end();
      });
  };

  return {
    name: 'api-routes',
    configureServer: (server) => {
      server.middlewares.use('/api/search', handler);
    },
    configurePreviewServer: (server) => {
      server.middlewares.use('/api/search', handler);
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Server-only variables (no VITE_ prefix) for the api/ handlers.
  const env = loadEnv(mode, process.cwd(), '');
  process.env.FDC_API_KEY ??= env.FDC_API_KEY;

  return {
    plugins: [react(), tailwindcss(), apiRoutes()],
    resolve: {
      // Path aliases are defined once, in tsconfig.app.json "paths".
      tsconfigPaths: true,
    },
  };
});
