// Arma la web: contenido/ + plantilla/ + assets/  ->  publico/
import fs from 'node:fs/promises';
import path from 'node:path';
import yaml from 'js-yaml';
import { Liquid } from 'liquidjs';
import { marked } from 'marked';
import sharp from 'sharp';

process.env.TZ = 'UTC';
const URL_WEB = (process.env.URL_WEB || 'https://aixa-cal.github.io/fuduca').replace(/\/$/, '');
const salida = 'publico';
const leer = t => yaml.load(t, { schema: yaml.CORE_SCHEMA }) || {};

const data = {};
for (const f of await fs.readdir('contenido'))
  if (f.endsWith('.yml')) data[f.slice(0, -4)] = leer(await fs.readFile(`contenido/${f}`, 'utf8'));

const operativos = [];
for (const f of await fs.readdir('contenido/operativos')) {
  if (!f.endsWith('.md')) continue;
  const m = (await fs.readFile(`contenido/operativos/${f}`, 'utf8')).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (m) operativos.push({ ...leer(m[1]), content: m[2] });
}

const motor = new Liquid({ root: 'plantilla', jekyllInclude: true, dynamicPartials: false, extname: '' });
const sinBarra = s => String(s ?? '').replace(/^\/+/, '');
motor.registerFilter('relative_url', s => sinBarra(s) || './');
motor.registerFilter('absolute_url', s => `${URL_WEB}/${sinBarra(s)}`);
motor.registerFilter('jsonify', s => JSON.stringify(s ?? '').replace(/</g, '\\u003c'));
motor.registerFilter('markdownify', s => marked.parse(String(s ?? '')));

const html = await motor.renderFile('index.html', { site: { data, operativos, time: new Date() } });
await fs.rm(salida, { recursive: true, force: true });
await fs.cp('assets', `${salida}/assets`, { recursive: true });
await fs.writeFile(`${salida}/index.html`, html);
await fs.writeFile(`${salida}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${URL_WEB}/sitemap.xml\n`);
await fs.writeFile(`${salida}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${URL_WEB}/</loc></url></urlset>`);

// Las fotos del celular pesan mucho: se reducen solo en la web, el original queda intacto.
for (const f of await fs.readdir(`${salida}/assets/fotos`, { recursive: true })) {
  if (!/\.(jpe?g|png|webp)$/i.test(f)) continue;
  const ruta = path.join(salida, 'assets/fotos', f);
  try {
    const { data: b } = await sharp(await fs.readFile(ruta)).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).toBuffer({ resolveWithObject: true });
    await fs.writeFile(ruta, b);
  } catch (e) { console.warn(`No se pudo optimizar ${f}: ${e.message}`); }
}
console.log('Listo:', salida);
