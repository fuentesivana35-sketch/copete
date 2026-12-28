import { defineConfig } from 'vite';
import { pete } from './src/pete.js';

// Para PageSpeed: Pete va en el HTML, el CSS en línea y las fuentes de la portada se piden de entrada.
const portada = () => ({
  name: 'portada',
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle }) {
      html = html.replace('<!--PETE-->', pete);
      if (!bundle) return html;
      const archivos = Object.values(bundle);
      const base = html.match(/src="([^"]*\/)assets\//)?.[1] ?? '/';
      const css = archivos.find((a) => a.fileName.endsWith('.css'));
      html = html.replace(/\s*<link rel="stylesheet"[^>]*>/, '').replace('</head>', () => `  <style>${css.source}</style>\n</head>`);
      delete bundle[css.fileName];
      const fuentes = archivos
        .filter((a) => /(bagel-fat-one-latin-400|bricolage-grotesque-latin-(400|700))[^/]*\.woff2$/.test(a.fileName))
        .map((a) => `  <link rel="preload" href="${base}${a.fileName}" as="font" type="font/woff2" crossorigin>`);
      const escenas = archivos.find((a) => a.name === 'escenas' && a.fileName.endsWith('.js'));
      if (escenas) fuentes.push(`  <link rel="prefetch" href="${base}${escenas.fileName}" as="script" crossorigin>`);
      return html.replace('</title>', () => `</title>\n${fuentes.join('\n')}`);
    },
  },
});

export default defineConfig({ plugins: [portada()] });
