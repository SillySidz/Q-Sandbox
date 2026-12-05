import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const serverEntryPath = path.join(rootDir, 'dist-ssr', 'entry-server.js');

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceMetaTag(html, attrName, attrVal, nextContent) {
  const escapedContent = escapeAttr(nextContent);
  const regex = new RegExp(
    `(<meta\\s+${attrName}="${attrVal}"\\s+content=")[^"]*("\\s*/?>)|(<meta[\\s\\S]*?${attrName}="${attrVal}"[\\s\\S]*?content=")[\\s\\S]*?(")`,
    'i'
  );
  if (regex.test(html)) {
    return html.replace(regex, (_, g1, g2, g3, g4) => {
      if (g1 !== undefined) return `${g1}${escapedContent}${g2}`;
      return `${g3}${escapedContent}${g4}`;
    });
  }
  return html.replace(
    '</head>',
    `  <meta ${attrName}="${attrVal}" content="${escapedContent}" />\n  </head>`
  );
}

async function run() {
  const templateHtml = await fs.readFile(path.join(distDir, 'index.html'), 'utf-8');
  const ssrModule = await import(pathToFileURL(serverEntryPath).href);
  const { ROUTES, renderRoute } = ssrModule;

  for (const route of ROUTES) {
    const { appHtml, canonicalUrl, jsonLd } = renderRoute(route.canonicalPath);
    const robotsValue =
      route.indexable === false
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large';

    let pageHtml = templateHtml;

    pageHtml = pageHtml.replace(
      /<title>[\s\S]*?<\/title>/i,
      `<title>${escapeHtml(route.title)}</title>`
    );

    pageHtml = pageHtml.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`
    );

    pageHtml = replaceMetaTag(pageHtml, 'name', 'description', route.description);
    pageHtml = replaceMetaTag(pageHtml, 'name', 'keywords', route.keywords);
    pageHtml = replaceMetaTag(pageHtml, 'name', 'robots', robotsValue);
    pageHtml = replaceMetaTag(pageHtml, 'property', 'og:url', canonicalUrl);
    pageHtml = replaceMetaTag(pageHtml, 'property', 'og:title', route.title);
    pageHtml = replaceMetaTag(pageHtml, 'property', 'og:description', route.description);
    pageHtml = replaceMetaTag(pageHtml, 'name', 'twitter:title', route.title);
    pageHtml = replaceMetaTag(pageHtml, 'name', 'twitter:description', route.description);

    const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
    pageHtml = pageHtml.replace(
      /<script id="qsandbox-ld-json" type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script id="qsandbox-ld-json" type="application/ld+json">${safeJsonLd}</script>`
    );

    pageHtml = pageHtml.replace('<!--ssr-outlet-->', appHtml);

    const outRelPath =
      route.canonicalPath === '/'
        ? 'index.html'
        : `${route.canonicalPath.replace(/^\/+/, '')}.html`;
    const outFullPath = path.join(distDir, outRelPath);

    await fs.mkdir(path.dirname(outFullPath), { recursive: true });
    await fs.writeFile(outFullPath, pageHtml, 'utf-8');
    console.log(`[prerender] Wrote ${outRelPath} (${route.title})`);
  }
}

run().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
