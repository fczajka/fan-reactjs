import {
  defineConfig,
  loadEnv,
  type Connect,
  type Logger,
  type Plugin,
} from 'vite';
import { configDefaults } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { GET as getFood } from './api/food.ts';
import { GET as searchFoods } from './api/search.ts';

const API_ROUTES: Partial<
  Record<string, (request: Request) => Promise<Response>>
> = {
  '/api/search': searchFoods,
  '/api/food': getFood,
};

// Serves the Vercel Functions from api/ on the Vite dev and preview servers.
function apiRoutes(): Plugin {
  const middleware =
    (logger: Logger): Connect.NextHandleFunction =>
    (req, res, next) => {
      const url = new URL(req.originalUrl ?? '/', 'http://localhost');
      const route = API_ROUTES[url.pathname];
      if (!route) {
        next();
        return;
      }
      route(new Request(url))
        .then(async (response) => {
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(await response.text());
        })
        .catch((error: unknown) => {
          logger.error(String(error));
          res.statusCode = 500;
          res.end();
        });
    };

  return {
    name: 'api-routes',
    configureServer: (server) => {
      server.middlewares.use(middleware(server.config.logger));
    },
    configurePreviewServer: (server) => {
      server.middlewares.use(middleware(server.config.logger));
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
    test: {
      environment: 'jsdom',
      // Claude Code worktrees hold copies of the project.
      exclude: [...configDefaults.exclude, '.claude/**'],
      setupFiles: ['./src/test/setup.ts'],
      restoreMocks: true,
      unstubGlobals: true,
      unstubEnvs: true,
      coverage: {
        include: ['src/**', 'api/**'],
        exclude: ['**/*.test.*', 'src/test/**', 'api/_tests/**'],
      },
    },
  };
});
