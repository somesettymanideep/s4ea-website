import fs from "node:fs";
import path from "node:path";
import { execFileSync, execSync } from "node:child_process";

const isLovableSandbox =
  process.env.LOVABLE_SANDBOX === "1" || Boolean(process.env.DEV_SERVER__PROJECT_PATH);

function runViteBuild() {
  execSync("node --max-old-space-size=8192 ./node_modules/vite/bin/vite.js build", {
    stdio: "inherit",
    env: {
      ...process.env,
      ROUTER_BASEPATH: "",
    },
  });
}

function extractProjectSlugs() {
  const projectsSource = fs.readFileSync(path.resolve("src/lib/projects.ts"), "utf-8");
  const slugs = new Set();
  const slugPattern = /^\s*slug:\s*["']([^"']+)["']/gm;
  let match;
  while ((match = slugPattern.exec(projectsSource)) !== null) {
    if (match[1]) {
      slugs.add(match[1]);
    }
  }
  if (slugs.size === 0) {
    throw new Error("Failed to extract project slugs from src/lib/projects.ts");
  }
  return [...slugs];
}

function buildHomeHtml() {
  let studioHtml = fs.readFileSync(path.resolve("public/studio.html"), "utf-8");
  if (!studioHtml.includes("<base href=")) {
    studioHtml = studioHtml.replace("<head>", '<head>\n  <base href="/">');
  }
  return studioHtml
    .replaceAll('src="images/', 'src="/images/')
    .replaceAll('poster="videos/', 'poster="/videos/')
    .replaceAll('src="videos/', 'src="/videos/')
    .replaceAll('url("fonts/', 'url("/fonts/');
}

function buildProjectsRedirectHtml() {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <base href="/" />
    <title>Projects — SEA</title>
    <meta http-equiv="refresh" content="0; url=/projects/architecture" />
    <script>
      window.location.replace("/projects/architecture" + window.location.search + window.location.hash);
    </script>
  </head>
  <body>
    <p>Redirecting to <a href="/projects/architecture">Projects — SEA</a>...</p>
  </body>
</html>
`;
}

function buildNotFoundHtml(validRoutes) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <base href="/" />
    <title>Page Not Found — Studio for Eclectic Architecture</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: #08222b;
        color: #eef3f3;
        font-family: "DM Sans", system-ui, -apple-system, sans-serif;
        text-align: center;
        padding: 24px;
      }
      main { max-width: 440px; }
      h1 { font-size: 4rem; margin: 0 0 8px; line-height: 1; }
      h2 { font-size: 1.35rem; margin: 0 0 12px; font-weight: 500; }
      p { color: rgba(238, 243, 243, 0.78); margin: 0 0 24px; line-height: 1.5; }
      a {
        display: inline-block;
        padding: 12px 24px;
        background: #006b80;
        color: #fff;
        text-decoration: none;
        font-weight: 500;
      }
      a:hover { background: #005567; }
    </style>
    <script>
      (function() {
        var pathname = window.location.pathname.replace(/\\/+$/, "") || "/";
        var validRoutes = ${JSON.stringify(validRoutes)};
        for (var i = 0; i < validRoutes.length; i++) {
          if (pathname === validRoutes[i]) {
            window.location.replace(validRoutes[i] + "/" + window.location.search + window.location.hash);
            return;
          }
        }
      })();
    </script>
  </head>
  <body>
    <main>
      <h1>404</h1>
      <h2>Page not found</h2>
      <p>The page you are looking for does not exist or has been moved.</p>
      <a href="/">Go home</a>
    </main>
  </body>
</html>
`;
}

function buildHtaccess() {
  return `<IfModule mod_dir.c>
  DirectoryIndex index.html
  DirectorySlash Off
</IfModule>

<IfModule mod_rewrite.c>
  RewriteEngine On

  # Redirect /projects to /projects/architecture
  RewriteRule ^projects/?$ /projects/architecture [R=302,L]

  # Serve existing files directly (assets, images, videos, fonts, studio.html, etc.)
  RewriteCond %{REQUEST_FILENAME} -f
  RewriteRule ^ - [L]

  # Serve pre-rendered index.html for routes with or without a trailing slash
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteCond %{REQUEST_FILENAME}/index.html -f
  RewriteRule ^(.*?)/?$ $1/index.html [L]
</IfModule>

ErrorDocument 404 /404.html
`;
}

async function main() {
  if (isLovableSandbox) {
    runViteBuild();
    return;
  }

  for (const dir of [".output", "dist"]) {
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }

  console.log("Building Vite + Nitro production bundle...");
  runViteBuild();

  const nitroPublicDir = path.resolve(".output/public");
  const distDir = path.resolve("dist");
  if (!fs.existsSync(nitroPublicDir)) {
    throw new Error(`Expected Nitro public output at ${nitroPublicDir}`);
  }

  fs.mkdirSync(distDir, { recursive: true });
  fs.cpSync(nitroPublicDir, distDir, {
    recursive: true,
    filter: (src) => path.basename(src) !== "_headers",
  });

  const homeHtml = buildHomeHtml();
  fs.writeFileSync(path.join(distDir, "index.html"), homeHtml, "utf-8");
  fs.writeFileSync(path.join(distDir, "studio.html"), homeHtml, "utf-8");

  const serverEntryUrl = new URL(
    `file:///${path.resolve(".output/server/index.mjs").replace(/\\/g, "/")}`,
  ).href;
  const server = await import(serverEntryUrl);
  const env = { ASSETS: { fetch: async () => new Response("not found", { status: 404 }) } };
  const context = { waitUntil: () => {} };

  const projectSlugs = extractProjectSlugs();
  const routes = [
    "/about",
    "/about-copy",
    "/careers",
    "/contact",
    "/admin",
    "/admin/login",
    "/admin/signup",
    "/reset-password",
    "/projects/architecture",
    "/projects/interior",
    "/projects/landscape",
    "/projects/bim",
    "/projects/bim-copy",
    ...projectSlugs.map((slug) => `/projects/${slug}`),
  ];

  for (const route of routes) {
    const res = await server.default.fetch(new Request(`http://localhost${route}`), env, context);
    if (res.status !== 200) {
      throw new Error(`Prerender failed for ${route} with HTTP ${res.status}`);
    }
    let html = await res.text();
    if (html.includes("Page not found") || html.includes("This page couldn’t load")) {
      throw new Error(`Prerender rendered error/not-found markup for ${route}`);
    }
    if (!html.includes("<base href=")) {
      html = html.replace("<head>", '<head>\n    <base href="/">');
    }

    const outDir = path.join(distDir, route.replace(/^\//, ""));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "index.html"), html, "utf-8");
  }

  fs.mkdirSync(path.join(distDir, "projects"), { recursive: true });
  fs.writeFileSync(path.join(distDir, "projects/index.html"), buildProjectsRedirectHtml(), "utf-8");
  fs.writeFileSync(path.join(distDir, "404.html"), buildNotFoundHtml(["/projects", ...routes]), "utf-8");
  fs.writeFileSync(path.join(distDir, ".htaccess"), buildHtaccess(), "utf-8");

  optimizeDistImages(distDir);

  console.log(`Ready for cPanel deployment in dist/ (${routes.length} routes prerendered).`);
}

function optimizeDistImages(distDir) {
  const pyScript = [
    "import os, sys",
    "from PIL import Image, ImageOps",
    "dist_dir = sys.argv[1]",
    "saved = 0",
    "optimized = 0",
    "for sub in ('assets', 'images'):",
    "    folder = os.path.join(dist_dir, sub)",
    "    if not os.path.isdir(folder): continue",
    "    for dirpath, _, filenames in os.walk(folder):",
    "        for name in filenames:",
    "            p = os.path.join(dirpath, name)",
    "            ext = os.path.splitext(name)[1].lower()",
    "            if ext not in ('.jpg', '.jpeg', '.png', '.webp'): continue",
    "            orig = os.path.getsize(p)",
    "            if orig < 200 * 1024: continue",
    "            try:",
    "                os.chmod(p, 0o666)",
    "                with Image.open(p) as im:",
    "                    im = ImageOps.exif_transpose(im)",
    "                    max_dim = 2200 if 'floor' in name.lower() else 1800",
    "                    if max(im.size) > max_dim: im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)",
    "                    tmp = p + '.tmp'",
    "                    if ext in ('.jpg', '.jpeg'):",
    "                        if im.mode in ('RGBA', 'P', 'LA'): im = im.convert('RGB')",
    "                        im.save(tmp, format='JPEG', quality=82, optimize=True, progressive=True)",
    "                    elif ext == '.webp':",
    "                        im.save(tmp, format='WEBP', quality=82, method=4)",
    "                    else:",
    "                        if 'floor' in name.lower() or 'logo' in name.lower():",
    "                            im.save(tmp, format='PNG', optimize=True, compress_level=9)",
    "                        else:",
    "                            im.convert('RGBA').quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(tmp, format='PNG', optimize=True, compress_level=9)",
    "                new_size = os.path.getsize(tmp)",
    "                if new_size < orig:",
    "                    os.replace(tmp, p)",
    "                    saved += orig - new_size",
    "                    optimized += 1",
    "                else:",
    "                    os.remove(tmp)",
    "            except Exception:",
    "                if os.path.exists(p + '.tmp'): os.remove(p + '.tmp')",
    "print(f'Optimized {optimized} image(s), saved {saved / (1024 * 1024):.2f} MB')",
  ].join("\n");

  try {
    execFileSync("python", ["-c", pyScript, distDir], { stdio: "inherit" });
  } catch {
    console.log("Skipping Pillow image optimization (Python/Pillow unavailable)");
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
