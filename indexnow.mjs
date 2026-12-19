// Tells Bing and other IndexNow engines that the site's pages changed. Run after GitHub Pages has published:
//   node indexnow.mjs
// It reads sitemap.xml, so every indexable page is submitted. No dependencies.
import { readFileSync } from 'node:fs';
import { SITE } from './src/data.mjs';

const host = new URL(SITE.url).host;
const urlList = [...readFileSync(new URL('./sitemap.xml', import.meta.url), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key: SITE.indexNowKey, keyLocation: `${SITE.url}${SITE.indexNowKey}.txt`, urlList }),
});
console.log(`IndexNow: submitted ${urlList.length} URLs, HTTP ${res.status}`);
if (!res.ok && res.status !== 202) process.exitCode = 1;
