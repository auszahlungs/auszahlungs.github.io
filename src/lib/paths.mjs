/**
 * Eine Stelle für alle internen Pfade: hängt den Base-Pfad an und sorgt für den
 * abschließenden Schrägstrich. Wird von url() (Astro) und vom Markdown-Plugin genutzt.
 * @param {string} path
 * @param {string} base
 */
export function withBase(path, base = '/') {
  if (!path || /^(https?:|mailto:|tel:|geld:|#|data:)/.test(path)) return path;
  const match = path.match(/^([^?#]*)([?#].*)?$/);
  let pathname = match ? match[1] : path;
  const rest = (match && match[2]) || '';
  if (!pathname.startsWith('/')) pathname = '/' + pathname;
  const isFile = /\.[a-z0-9]{2,5}$/i.test(pathname);
  if (!isFile && !pathname.endsWith('/')) pathname += '/';
  const b = base.endsWith('/') ? base.slice(0, -1) : base;
  return b + pathname + rest;
}
