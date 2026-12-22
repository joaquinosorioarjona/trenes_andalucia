import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { createRequire } from 'node:module';

// En desarrollo, Vite no ejecuta la carpeta api/ (eso lo hace Vercel al publicar).
// Este plugin sirve /api/<capa> con el mismo código, leyendo DATABASE_URL de .env
const apiEnDesarrollo = (env) => ({
  name: 'api-en-desarrollo',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const m = req.url.match(/^\/api\/([\w-]+)/);
      if (!m) return next();
      process.env.DATABASE_URL = env.DATABASE_URL;
      const handler = createRequire(import.meta.url)('./api/[capa].js');
      req.query = { capa: m[1] };
      res.status = (c) => { res.statusCode = c; return res; };
      res.json = (o) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); };
      await handler(req, res);
    });
  },
});

export default defineConfig(({ mode }) => ({
  plugins: [react(), apiEnDesarrollo(loadEnv(mode, process.cwd(), ''))],
  server: { port: 3000, open: true },
}));
