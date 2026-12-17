// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const PREVIEW_MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".otf": "font/otf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".txt": "text/plain; charset=utf-8",
};

function cpanelPreviewPlugin(): Plugin {
  return {
    name: "sea-cpanel-dist-preview",
    enforce: "pre",
    configurePreviewServer(server) {
      const distDir = path.resolve(server.config.root, "dist");
      server.middlewares.use((req, res, next) => {
        if (fs.existsSync(path.join(distDir, "server", "server.js"))) {
          next();
          return;
        }
        if (!fs.existsSync(distDir)) {
          res.statusCode = 503;
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end("dist/ not found. Run `npm run build` first.");
          return;
        }

        const rawPath = (req.url ?? "/").split("?")[0] ?? "/";
        let pathname = "/";
        try {
          pathname = decodeURIComponent(rawPath);
        } catch {
          res.statusCode = 400;
          res.end("Bad Request");
          return;
        }

        if (pathname === "/projects" || pathname === "/projects/") {
          res.writeHead(302, { Location: "/projects/architecture" });
          res.end();
          return;
        }

        const safeRel = pathname.replace(/^\/+/, "");
        let target = path.resolve(distDir, safeRel);
        if (target !== distDir && !target.startsWith(distDir + path.sep)) {
          res.statusCode = 403;
          res.end("Forbidden");
          return;
        }

        if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
          target = path.join(target, "index.html");
        }

        if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
          const notFound = path.join(distDir, "404.html");
          res.statusCode = 404;
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : "Not Found");
          return;
        }

        const ext = path.extname(target).toLowerCase();
        res.statusCode = 200;
        res.setHeader("Content-Type", PREVIEW_MIME_TYPES[ext] ?? "application/octet-stream");
        fs.createReadStream(target).pipe(res);
      });
    },
  };
}

export default defineConfig({
  plugins: [cpanelPreviewPlugin()],
  vite: {
    base: "/",
    environments: {
      client: {
        build: {
          rolldownOptions: {
            output: {
              entryFileNames: "assets/app-[hash].js",
              chunkFileNames: "assets/c-[hash].js",
            },
          },
        },
      },
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
